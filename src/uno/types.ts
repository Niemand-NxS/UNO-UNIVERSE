export type LightColor = 'red' | 'yellow' | 'green' | 'blue';
export type DarkColor = 'pink' | 'teal' | 'orange' | 'purple';
export type CardColor = LightColor | DarkColor | 'wild';

export type CardValue =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | 'skip'
  | 'reverse'
  | 'draw2'
  | 'wild'
  | 'wild4'
  | 'flip'
  | 'draw5'
  | 'skip_all'
  | 'draw6'
  | 'draw10'
  | 'discard_all'
  | 'swap_hands'
  | 'wild_roulette'
  | 'wild_targeted_draw2'
  | 'wild_reverse_draw4'
  | 'wild_skip2'
  | 'chaos_event';

export interface Card {
  id: string;
  color: CardColor;
  value: CardValue;
  darkColor?: CardColor;
  darkValue?: CardValue;
  rotation?: number; // subtle discard pile angle
}

export type Side = 'light' | 'dark';

export type GameModeId =
  | 'classic'
  | 'flip'
  | 'no_mercy'
  | 'all_wild'
  | 'teams'
  | 'chaos'
  | 'speed'
  | 'reverse'
  | 'survival'
  | 'stack'
  | 'challenge'
  | 'custom';

export type BotDifficulty = 'easy' | 'normal' | 'hard' | 'expert';
export type WinCondition = 'first_empty' | 'points_500' | 'last_standing';
export type AnimationSpeed = 'fast' | 'normal' | 'dramatic';

export interface DeckConfig {
  includeNumbers: boolean;
  numberSets: number; // usually 2 (one 0, two of 1-9 per set/2)
  skipCount: number; // per color
  reverseCount: number; // per color
  draw2Count: number; // per color
  wildCount: number;
  wild4Count: number;
  flipCount: number; // per color
  draw6Count: number;
  draw10Count: number;
  discardAllCount: number; // per color
  swapHandsCount: number;
  wildRouletteCount: number;
  wildTargetedDraw2Count: number;
  wildReverseDraw4Count: number;
  wildSkip2Count: number;
  chaosEventCount: number;
}

export interface RuleSet {
  modeId: GameModeId;
  name: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  startingCards: number;
  turnTimerSeconds: number; // 0 = no limit
  stacking: boolean;
  stackAnyPenalty: boolean;
  allowDraw4OnDraw2: boolean;
  sevenZeroRule: boolean;
  jumpIn: boolean;
  drawUntilMatch: boolean;
  eliminationLimit: number; // 0 = disabled
  flipEnabled: boolean;
  allWildDeck: boolean;
  teamsEnabled: boolean;
  chaosEvents: boolean;
  challengeMode: boolean;
  reverseHeavy: boolean;
  unoCallPenalty: number;
  winCondition: WinCondition;
  deckConfig: DeckConfig;
}

export interface GameModeMeta {
  id: GameModeId;
  name: string;
  shortName: string;
  category: 'classic' | 'extended';
  tagline: string;
  description: string;
  highlights: string[];
  accentColor: string;
  gradient: string;
  badge?: string;
  chaosLevel: 1 | 2 | 3 | 4 | 5;
  defaultRules: RuleSet;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  frame: string;
  title?: string;
  isBot: boolean;
  difficulty?: BotDifficulty;
  team?: 'A' | 'B';
  hand: Card[];
  eliminated: boolean;
  score: number;
  saidUno: boolean;
  connected: boolean;
  isHost: boolean;
  ready?: boolean;
  cardsPlayedCount: number;
  penaltiesDealt: number;
}

export interface ActiveChallenge {
  id: string;
  title: string;
  description: string;
  type: 'play_color' | 'play_action' | 'play_number_high' | 'stack_card' | 'draw_and_play';
  targetColor?: CardColor;
  progress: number;
  target: number;
  completed: boolean;
  rewardText: string;
}

export interface ChaosEventInfo {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  timestamp: number;
}

export interface GameLogEntry {
  id: string;
  text: string;
  type: 'play' | 'draw' | 'penalty' | 'uno' | 'flip' | 'chaos' | 'elimination' | 'win' | 'system' | 'challenge' | 'emote';
  color?: string;
  timestamp: number;
}

export interface ReactionBanner {
  id: string;
  text: string;
  subtext?: string;
  color: string;
  timestamp: number;
}

export interface PendingTargetSelection {
  type: 'swap_hands' | 'targeted_draw2';
  sourcePlayerId: string;
  cardId: string;
  chosenColor?: CardColor;
}

export interface LastAction {
  type: 'play' | 'draw' | 'skip' | 'reverse' | 'flip' | 'penalty' | 'uno' | 'catch_uno' | 'eliminate' | 'chaos' | 'swap';
  playerId: string;
  targetPlayerId?: string;
  card?: Card;
  amount?: number;
  color?: CardColor;
  timestamp: number;
}

export interface GameState {
  id: string;
  rules: RuleSet;
  phase: 'playing' | 'choosing_color' | 'choosing_target' | 'round_over' | 'game_over';
  players: Player[];
  drawPile: Card[];
  discardPile: Card[];
  currentPlayerIndex: number;
  direction: 1 | -1;
  currentColor: CardColor;
  side: Side;
  pendingDraw: number;
  pendingDrawSourceId: string | null;
  pendingDrawType: CardValue | null;
  pendingColorCardId: string | null;
  pendingTarget: PendingTargetSelection | null;
  hasDrawnThisTurn: boolean;
  drawnCardId: string | null;
  turnCount: number;
  roundNumber: number;
  turnStartedAt: number;
  maxStackReached: number;
  activeEvent: ChaosEventInfo | null;
  challenges: Record<string, ActiveChallenge>;
  winnerId: string | null;
  winningTeam: 'A' | 'B' | null;
  log: GameLogEntry[];
  reactionBanner: ReactionBanner | null;
  lastAction: LastAction | null;
  startedAt: number;
  finishedAt?: number;
  emoteBubbles: Record<string, { emote: string; timestamp: number }>;
  unoCatchWindowPlayerId: string | null;
  localStats: {
    cardsPlayed: number;
    penaltiesDealt: number;
    maxStackCombo: number;
    unoCalls: number;
    eliminations: number;
    flipsTriggered: number;
    challengesCompleted: number;
  };
}

export interface CustomModePreset {
  id: string;
  name: string;
  createdAt: number;
  rules: RuleSet;
  shareCode?: string;
}

export interface MatchHistoryEntry {
  id: string;
  modeId: GameModeId;
  modeName: string;
  date: number;
  won: boolean;
  placement: number;
  totalPlayers: number;
  cardsPlayed: number;
  penaltiesDealt: number;
  maxStack: number;
  xpEarned: number;
  coinsEarned: number;
}

export interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  cardsPlayed: number;
  penaltyCardsDealt: number;
  maxPenaltyStack: number;
  unoCalls: number;
  winStreak: number;
  bestWinStreak: number;
  modeWins: Partial<Record<GameModeId, number>>;
  fastestWinSeconds: number | null;
  challengesCompleted: number;
}

export interface CosmeticItem {
  id: string;
  category: 'cardBack' | 'cardDesign' | 'tableTheme' | 'bgTheme' | 'profileFrame' | 'title' | 'emote';
  name: string;
  description: string;
  cost: number;
  unlockRequirement?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  previewClass?: string;
  emoji?: string;
}

export interface PlayerProfile {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  coins: number;
  unlockedCosmetics: string[];
  equipped: {
    cardBack: string;
    cardDesign: string;
    tableTheme: string;
    bgTheme: string;
    profileFrame: string;
    title: string;
  };
  stats: PlayerStats;
  matchHistory: MatchHistoryEntry[];
}

export interface GameSettings {
  masterVolume: number;
  sfxVolume: number;
  sfxEnabled: boolean;
  animationSpeed: AnimationSpeed;
  showPlayableHints: boolean;
  autoSortHand: boolean;
  confirmLeave: boolean;
  reduceMotion: boolean;
}

export interface LobbyPlayer {
  id: string;
  name: string;
  avatar: string;
  frame: string;
  title?: string;
  isBot: boolean;
  difficulty?: BotDifficulty;
  team?: 'A' | 'B';
  isHost: boolean;
  ready: boolean;
  connected: boolean;
}

export interface RoomState {
  code: string;
  name: string;
  hostId: string;
  isPublic: boolean;
  modeId: GameModeId;
  customRules?: RuleSet;
  players: LobbyPlayer[];
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
  createdAt: number;
  chat: { id: string; sender: string; text: string; isEmote?: boolean; timestamp: number }[];
  gameState?: GameState;
}

export type AppScreen =
  | 'menu'
  | 'modes'
  | 'custom'
  | 'multiplayer'
  | 'lobby'
  | 'game'
  | 'profile'
  | 'collection'
  | 'settings';
