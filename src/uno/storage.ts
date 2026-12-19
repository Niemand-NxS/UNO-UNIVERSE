import {
  CustomModePreset,
  GameSettings,
  MatchHistoryEntry,
  PlayerProfile,
  RoomState,
  RuleSet,
} from './types';

const KEYS = {
  profile: 'uno_universe_profile_v1',
  settings: 'uno_universe_settings_v1',
  customModes: 'uno_universe_custom_modes_v1',
  activeRoom: 'uno_universe_active_room_v1',
};

export function createDefaultProfile(): PlayerProfile {
  return {
    id: `player_${Math.random().toString(36).slice(2, 9)}`,
    name: 'Spieler',
    avatar: 'crown',
    level: 1,
    xp: 0,
    coins: 250,
    unlockedCosmetics: [
      'back_classic',
      'design_modern',
      'table_emerald',
      'bg_universe',
      'frame_default',
      'title_rookie',
    ],
    equipped: {
      cardBack: 'back_classic',
      cardDesign: 'design_modern',
      tableTheme: 'table_emerald',
      bgTheme: 'bg_universe',
      profileFrame: 'frame_default',
      title: 'title_rookie',
    },
    stats: {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      cardsPlayed: 0,
      penaltyCardsDealt: 0,
      maxPenaltyStack: 0,
      unoCalls: 0,
      winStreak: 0,
      bestWinStreak: 0,
      modeWins: {},
      fastestWinSeconds: null,
      challengesCompleted: 0,
    },
    matchHistory: [],
  };
}

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.75,
  sfxVolume: 0.85,
  sfxEnabled: true,
  animationSpeed: 'normal',
  showPlayableHints: true,
  autoSortHand: true,
  confirmLeave: true,
  reduceMotion: false,
};

export function xpForNextLevel(level: number): number {
  return 150 + (level - 1) * 80;
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(KEYS.profile);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const def = createDefaultProfile();
    const safeAvatar =
      parsed.avatar && /^[a-z]+$/.test(parsed.avatar) ? parsed.avatar : def.avatar;
    return {
      ...def,
      ...parsed,
      avatar: safeAvatar,
      equipped: { ...def.equipped, ...(parsed.equipped ?? {}) },
      stats: { ...def.stats, ...(parsed.stats ?? {}) },
      unlockedCosmetics: Array.isArray(parsed.unlockedCosmetics)
        ? Array.from(new Set([...def.unlockedCosmetics, ...parsed.unlockedCosmetics]))
        : def.unlockedCosmetics,
      matchHistory: Array.isArray(parsed.matchHistory) ? parsed.matchHistory : [],
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(KEYS.profile, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function applyMatchResult(
  profile: PlayerProfile,
  entry: Omit<MatchHistoryEntry, 'id' | 'date'>,
  extra: { unoCalls: number; challengesCompleted: number; durationSeconds: number }
): PlayerProfile {
  const next: PlayerProfile = {
    ...profile,
    stats: {
      ...profile.stats,
      modeWins: { ...profile.stats.modeWins },
    },
    matchHistory: [
      { ...entry, id: `mh_${Date.now()}`, date: Date.now() },
      ...profile.matchHistory,
    ].slice(0, 40),
  };

  next.stats.gamesPlayed += 1;
  next.stats.cardsPlayed += entry.cardsPlayed;
  next.stats.penaltyCardsDealt += entry.penaltiesDealt;
  next.stats.maxPenaltyStack = Math.max(next.stats.maxPenaltyStack, entry.maxStack);
  next.stats.unoCalls += extra.unoCalls;
  next.stats.challengesCompleted += extra.challengesCompleted;

  if (entry.won) {
    next.stats.wins += 1;
    next.stats.winStreak += 1;
    next.stats.bestWinStreak = Math.max(next.stats.bestWinStreak, next.stats.winStreak);
    next.stats.modeWins[entry.modeId] = (next.stats.modeWins[entry.modeId] ?? 0) + 1;
    if (
      next.stats.fastestWinSeconds === null ||
      extra.durationSeconds < next.stats.fastestWinSeconds
    ) {
      next.stats.fastestWinSeconds = extra.durationSeconds;
    }
  } else {
    next.stats.losses += 1;
    next.stats.winStreak = 0;
  }

  next.coins += entry.coinsEarned;
  next.xp += entry.xpEarned;
  while (next.xp >= xpForNextLevel(next.level)) {
    next.xp -= xpForNextLevel(next.level);
    next.level += 1;
    next.coins += 75; // level-up bonus
  }

  saveProfile(next);
  return next;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadCustomModes(): CustomModePreset[] {
  try {
    const raw = localStorage.getItem(KEYS.customModes);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomModes(presets: CustomModePreset[]): void {
  try {
    localStorage.setItem(KEYS.customModes, JSON.stringify(presets));
  } catch {
    // ignore
  }
}

export function encodeShareCode(rules: RuleSet): string {
  try {
    const json = JSON.stringify(rules);
    return 'UNO-' + btoa(unescape(encodeURIComponent(json)));
  } catch {
    return '';
  }
}

export function decodeShareCode(code: string): RuleSet | null {
  try {
    const trimmed = code.trim();
    const payload = trimmed.startsWith('UNO-') ? trimmed.slice(4) : trimmed;
    const json = decodeURIComponent(escape(atob(payload)));
    const parsed = JSON.parse(json) as RuleSet;
    if (!parsed || typeof parsed.name !== 'string' || !parsed.deckConfig) return null;
    return { ...parsed, modeId: 'custom' };
  } catch {
    return null;
  }
}

export function saveActiveRoom(room: RoomState | null): void {
  try {
    if (!room) {
      localStorage.removeItem(KEYS.activeRoom);
    } else {
      localStorage.setItem(KEYS.activeRoom, JSON.stringify(room));
    }
  } catch {
    // ignore
  }
}

export function loadActiveRoom(): RoomState | null {
  try {
    const raw = localStorage.getItem(KEYS.activeRoom);
    if (!raw) return null;
    return JSON.parse(raw) as RoomState;
  } catch {
    return null;
  }
}

export function resetAllData(): { profile: PlayerProfile; settings: GameSettings } {
  try {
    localStorage.removeItem(KEYS.profile);
    localStorage.removeItem(KEYS.settings);
    localStorage.removeItem(KEYS.customModes);
    localStorage.removeItem(KEYS.activeRoom);
  } catch {
    // ignore
  }
  return { profile: createDefaultProfile(), settings: DEFAULT_SETTINGS };
}
