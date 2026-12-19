import {
  BotDifficulty,
  GameModeId,
  LobbyPlayer,
  PlayerProfile,
  RoomState,
  RuleSet,
} from './types';
import { getModeMeta } from './modes';
import { AVATARS } from './cosmetics';

const BOT_NAMES = [
  'Nova', 'Blaze', 'Kira', 'Zeno', 'Luna', 'Riko', 'Mila', 'Axel', 'Vex', 'Sora',
];

const ROOM_STORAGE_KEY = 'uno_universe_rooms_registry_v1';
const CHANNEL_NAME = 'uno_universe_sync_v1';

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function createBotLobbyPlayer(
  index: number,
  difficulty: BotDifficulty = 'normal',
  team?: 'A' | 'B'
): LobbyPlayer {
  const name = BOT_NAMES[index % BOT_NAMES.length];
  const avatar = AVATARS[(index + 3) % AVATARS.length];
  return {
    id: `bot_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 5)}`,
    name: `${name} (Bot)`,
    avatar,
    frame: difficulty === 'expert' ? 'frame_flame' : difficulty === 'hard' ? 'frame_gold' : difficulty === 'normal' ? 'frame_cyan' : 'frame_default',
    title: difficulty === 'expert' ? 'UNO-Legende' : difficulty === 'hard' ? 'Kartenhai' : undefined,
    isBot: true,
    difficulty,
    team,
    isHost: false,
    ready: true,
    connected: true,
  };
}

export function profileToLobbyPlayer(profile: PlayerProfile, isHost: boolean, team?: 'A' | 'B'): LobbyPlayer {
  return {
    id: profile.id,
    name: profile.name || 'Spieler',
    avatar: profile.avatar,
    frame: profile.equipped.profileFrame,
    title: undefined,
    isBot: false,
    team,
    isHost,
    ready: true,
    connected: true,
  };
}

export function createRoom(
  host: PlayerProfile,
  modeId: GameModeId,
  isPublic: boolean,
  customRules?: RuleSet,
  botCount = 3,
  botDifficulty: BotDifficulty = 'normal'
): RoomState {
  const mode = getModeMeta(modeId);
  const rules = customRules ?? mode.defaultRules;
  const maxPlayers = rules.maxPlayers;
  const code = generateRoomCode();
  const players: LobbyPlayer[] = [
    profileToLobbyPlayer(host, true, rules.teamsEnabled ? 'A' : undefined),
  ];

  const desiredBots = Math.min(botCount, maxPlayers - 1);
  for (let i = 0; i < desiredBots; i++) {
    const team = rules.teamsEnabled ? (i % 2 === 0 ? 'B' : 'A') : undefined;
    players.push(createBotLobbyPlayer(i, botDifficulty, team));
  }

  const room: RoomState = {
    code,
    name: `${host.name}s ${mode.shortName}-Raum`,
    hostId: host.id,
    isPublic,
    modeId,
    customRules,
    players,
    maxPlayers,
    status: 'waiting',
    createdAt: Date.now(),
    chat: [
      {
        id: `sys_${Date.now()}`,
        sender: 'System',
        text: `Raum ${code} erstellt. Teile den Code mit Freunden oder starte direkt mit Bots!`,
        timestamp: Date.now(),
      },
    ],
  };

  broadcastRoom(room);
  return room;
}

export function getPublicRoomsRegistry(): RoomState[] {
  try {
    const raw = localStorage.getItem(ROOM_STORAGE_KEY);
    const localRooms: RoomState[] = raw ? JSON.parse(raw) : [];
    const fresh = localRooms.filter((r) => Date.now() - r.createdAt < 1000 * 60 * 60 * 4 && r.isPublic && r.status === 'waiting');
    return fresh;
  } catch {
    return [];
  }
}

export function findRoomByCode(code: string): RoomState | null {
  try {
    const raw = localStorage.getItem(ROOM_STORAGE_KEY);
    const localRooms: RoomState[] = raw ? JSON.parse(raw) : [];
    return localRooms.find((r) => r.code.toUpperCase() === code.trim().toUpperCase()) ?? null;
  } catch {
    return null;
  }
}

export function saveRoomToRegistry(room: RoomState): void {
  try {
    const raw = localStorage.getItem(ROOM_STORAGE_KEY);
    const rooms: RoomState[] = raw ? JSON.parse(raw) : [];
    const filtered = rooms.filter((r) => r.code !== room.code);
    filtered.unshift(room);
    localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify(filtered.slice(0, 20)));
  } catch {
    // ignore
  }
}

let channel: BroadcastChannel | null = null;
function getChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
  return channel;
}

export function broadcastRoom(room: RoomState): void {
  saveRoomToRegistry(room);
  try {
    getChannel()?.postMessage({ type: 'room_update', room });
  } catch {
    // ignore
  }
}

export function subscribeToRooms(onUpdate: (room: RoomState) => void): () => void {
  const ch = getChannel();
  if (!ch) return () => {};
  const handler = (ev: MessageEvent) => {
    if (ev.data?.type === 'room_update' && ev.data?.room) {
      onUpdate(ev.data.room as RoomState);
    }
  };
  ch.addEventListener('message', handler);
  return () => ch.removeEventListener('message', handler);
}

// Simulated lively public lobbies so the browser always has joinable rooms immediately
export function getSimulatedPublicLobbies(): RoomState[] {
  const now = Date.now();
  return [
    {
      code: 'FLX92K',
      name: 'Abendrunde Classic',
      hostId: 'sim_1',
      isPublic: true,
      modeId: 'classic',
      maxPlayers: 4,
      status: 'waiting',
      createdAt: now - 120000,
      players: [
        { id: 'sim_1', name: 'Lukas', avatar: 'flame', frame: 'frame_gold', isBot: true, difficulty: 'hard', isHost: true, ready: true, connected: true },
        { id: 'sim_2', name: 'Mia', avatar: 'orbit', frame: 'frame_cyan', isBot: true, difficulty: 'normal', isHost: false, ready: true, connected: true },
      ],
      chat: [],
    },
    {
      code: 'MRC66X',
      name: 'Keine Gnade Lobby!',
      hostId: 'sim_3',
      isPublic: true,
      modeId: 'no_mercy',
      maxPlayers: 4,
      status: 'waiting',
      createdAt: now - 240000,
      players: [
        { id: 'sim_3', name: 'Kaito', avatar: 'swords', frame: 'frame_flame', isBot: true, difficulty: 'expert', isHost: true, ready: true, connected: true },
        { id: 'sim_4', name: 'Elena', avatar: 'zap', frame: 'frame_bronze', isBot: true, difficulty: 'hard', isHost: false, ready: true, connected: true },
        { id: 'sim_5', name: 'Timo', avatar: 'hexagon', frame: 'frame_default', isBot: true, difficulty: 'normal', isHost: false, ready: true, connected: true },
      ],
      chat: [],
    },
    {
      code: 'FLP44Q',
      name: 'UNO Flip Turnier',
      hostId: 'sim_6',
      isPublic: true,
      modeId: 'flip',
      maxPlayers: 4,
      status: 'waiting',
      createdAt: now - 60000,
      players: [
        { id: 'sim_6', name: 'Sofia', avatar: 'diamond', frame: 'frame_cyan', isBot: true, difficulty: 'normal', isHost: true, ready: true, connected: true },
      ],
      chat: [],
    },
    {
      code: 'STK88B',
      name: 'Monster-Stapel Party',
      hostId: 'sim_7',
      isPublic: true,
      modeId: 'stack',
      maxPlayers: 6,
      status: 'waiting',
      createdAt: now - 90000,
      players: [
        { id: 'sim_7', name: 'Jonas', avatar: 'crown', frame: 'frame_gold', isBot: true, difficulty: 'hard', isHost: true, ready: true, connected: true },
        { id: 'sim_8', name: 'Nora', avatar: 'compass', frame: 'frame_default', isBot: true, difficulty: 'normal', isHost: false, ready: true, connected: true },
      ],
      chat: [],
    },
  ];
}
