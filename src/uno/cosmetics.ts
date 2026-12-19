import { CosmeticItem } from './types';

export const COSMETICS: CosmeticItem[] = [
  // Card Backs
  {
    id: 'back_classic',
    category: 'cardBack',
    name: 'Klassik Rot',
    description: 'Der ikonische schwarze Rahmen mit rotem Oval.',
    cost: 0,
    rarity: 'common',
  },
  {
    id: 'back_galaxy',
    category: 'cardBack',
    name: 'Galaxie Nebel',
    description: 'Tiefes Kosmos-Violett mit funkelnden Sternen.',
    cost: 150,
    rarity: 'rare',
  },
  {
    id: 'back_gold',
    category: 'cardBack',
    name: 'Goldene Krone',
    description: 'Edles Schwarz-Gold für echte Champions.',
    cost: 300,
    rarity: 'epic',
  },
  {
    id: 'back_cyber',
    category: 'cardBack',
    name: 'Cyber Grid',
    description: 'Futuristisches Neon-Cyan Raster.',
    cost: 200,
    rarity: 'rare',
  },
  {
    id: 'back_emerald',
    category: 'cardBack',
    name: 'Smaragd Royal',
    description: 'Königliches Grün mit feiner Geometrie.',
    cost: 180,
    rarity: 'rare',
  },
  {
    id: 'back_prism',
    category: 'cardBack',
    name: 'Prisma Legende',
    description: 'Schillernder Regenbogen-Verlauf mit Glanz.',
    cost: 500,
    rarity: 'legendary',
  },

  // Card Designs
  {
    id: 'design_modern',
    category: 'cardDesign',
    name: 'Modern Vivid',
    description: 'Klare Farben, weiche Schatten und scharfe Typografie.',
    cost: 0,
    rarity: 'common',
  },
  {
    id: 'design_vintage',
    category: 'cardDesign',
    name: 'Classic Vintage',
    description: 'Das vertraute Retro-Kartenfeeling mit klassischem Rand.',
    cost: 120,
    rarity: 'common',
  },
  {
    id: 'design_neon',
    category: 'cardDesign',
    name: 'Neon Glow',
    description: 'Leuchtende Ränder und dunkler Arcade-Kontrast.',
    cost: 280,
    rarity: 'epic',
  },
  {
    id: 'design_luxe',
    category: 'cardDesign',
    name: 'Minimal Luxe',
    description: 'Reduziertes Design mit goldenen Akzenten.',
    cost: 400,
    rarity: 'legendary',
  },

  // Table Themes
  {
    id: 'table_emerald',
    category: 'tableTheme',
    name: 'Smaragd-Samt',
    description: 'Klassischer, warmer Spieltisch im Casino-Stil.',
    cost: 0,
    rarity: 'common',
    previewClass: 'from-emerald-900 via-emerald-950 to-slate-950',
  },
  {
    id: 'table_cosmos',
    category: 'tableTheme',
    name: 'Mitternacht Kosmos',
    description: 'Dunkles Indigoblau mit sanftem Sternenlicht.',
    cost: 160,
    rarity: 'rare',
    previewClass: 'from-indigo-950 via-slate-950 to-purple-950',
  },
  {
    id: 'table_crimson',
    category: 'tableTheme',
    name: 'Crimson Lounge',
    description: 'Dramatisches Tiefrot für heiße No-Mercy-Matches.',
    cost: 220,
    rarity: 'rare',
    previewClass: 'from-rose-950 via-red-950 to-zinc-950',
  },
  {
    id: 'table_sapphire',
    category: 'tableTheme',
    name: 'Royal Saphir',
    description: 'Eleganter tiefblauer Tisch mit Cyan-Glow.',
    cost: 240,
    rarity: 'epic',
    previewClass: 'from-sky-950 via-blue-950 to-slate-950',
  },
  {
    id: 'table_sunset',
    category: 'tableTheme',
    name: 'Sunset Arena',
    description: 'Warmes Abendrot trifft dunkles Violett.',
    cost: 350,
    rarity: 'legendary',
    previewClass: 'from-orange-950 via-rose-950 to-indigo-950',
  },

  // Background Themes
  {
    id: 'bg_universe',
    category: 'bgTheme',
    name: 'Sternenlicht Universe',
    description: 'Der klassische lebendige UNO UNIVERSE Hintergrund.',
    cost: 0,
    rarity: 'common',
    previewClass: 'from-slate-950 via-indigo-950 to-slate-900',
  },
  {
    id: 'bg_arcade',
    category: 'bgTheme',
    name: 'Neon Arcade',
    description: 'Farbenfrohe Leuchtakzente in Pink und Cyan.',
    cost: 180,
    rarity: 'rare',
    previewClass: 'from-fuchsia-950 via-slate-950 to-cyan-950',
  },
  {
    id: 'bg_goldhall',
    category: 'bgTheme',
    name: 'Goldene Halle',
    description: 'Warmes Bernstein und tiefes Anthrazit.',
    cost: 320,
    rarity: 'epic',
    previewClass: 'from-amber-950 via-stone-950 to-neutral-950',
  },

  // Profile Frames
  {
    id: 'frame_default',
    category: 'profileFrame',
    name: 'Standard',
    description: 'Schlichter, sauberer Rahmen.',
    cost: 0,
    rarity: 'common',
    previewClass: 'ring-white/25',
  },
  {
    id: 'frame_bronze',
    category: 'profileFrame',
    name: 'Bronze',
    description: 'Warmer Metall-Glanz für Aufsteiger.',
    cost: 100,
    rarity: 'common',
    previewClass: 'ring-amber-600 shadow-[0_0_12px_rgba(217,119,6,0.5)]',
  },
  {
    id: 'frame_cyan',
    category: 'profileFrame',
    name: 'Neon Cyan',
    description: 'Elektrisierendes Cyan-Leuchten.',
    cost: 200,
    rarity: 'rare',
    previewClass: 'ring-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.65)]',
  },
  {
    id: 'frame_gold',
    category: 'profileFrame',
    name: 'Champion Gold',
    description: 'Strahlender Goldrahmen für Sieger.',
    cost: 350,
    rarity: 'epic',
    previewClass: 'ring-yellow-400 shadow-[0_0_18px_rgba(250,204,21,0.75)]',
  },
  {
    id: 'frame_flame',
    category: 'profileFrame',
    name: 'Inferno',
    description: 'Feurige Aura für No-Mercy-Veteranen.',
    cost: 480,
    rarity: 'legendary',
    previewClass: 'ring-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.85)]',
  },

  // Titles
  {
    id: 'title_rookie',
    category: 'title',
    name: 'Neuling',
    description: 'Jeder Meister hat einmal angefangen.',
    cost: 0,
    rarity: 'common',
  },
  {
    id: 'title_shark',
    category: 'title',
    name: 'Kartenhai',
    description: 'Immer einen Zug voraus.',
    cost: 140,
    rarity: 'rare',
  },
  {
    id: 'title_flipmaster',
    category: 'title',
    name: 'Flip-Meister',
    description: 'Beherrscht Licht und Schatten.',
    cost: 220,
    rarity: 'rare',
  },
  {
    id: 'title_stackking',
    category: 'title',
    name: 'Stapel-König',
    description: 'Kennt keine Gnade bei +4-Ketten.',
    cost: 300,
    rarity: 'epic',
  },
  {
    id: 'title_legend',
    category: 'title',
    name: 'UNO-Legende',
    description: 'Respektiert im gesamten Universum.',
    cost: 600,
    rarity: 'legendary',
  },
];

export interface EmoteDef {
  id: string;
  label: string;
  short: string;
  color: string;
}

export const EMOTES: EmoteDef[] = [
  { id: 'emote_gg', short: 'GG', label: 'Good Game', color: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10' },
  { id: 'emote_fire', short: 'STARK', label: 'Starker Zug', color: 'text-amber-300 border-amber-400/30 bg-amber-500/10' },
  { id: 'emote_laugh', short: 'NICE', label: 'Nice!', color: 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10' },
  { id: 'emote_shock', short: 'WHOA', label: 'Unerwartet', color: 'text-violet-300 border-violet-400/30 bg-violet-500/10' },
  { id: 'emote_cool', short: 'EASY', label: 'Locker', color: 'text-sky-300 border-sky-400/30 bg-sky-500/10' },
  { id: 'emote_cry', short: 'AUTSCH', label: 'Das tat weh', color: 'text-rose-300 border-rose-400/30 bg-rose-500/10' },
  { id: 'emote_party', short: 'REV', label: 'Revanche!', color: 'text-orange-300 border-orange-400/30 bg-orange-500/10' },
  { id: 'emote_clown', short: 'CHAOS', label: 'Reines Chaos', color: 'text-fuchsia-300 border-fuchsia-400/30 bg-fuchsia-500/10' },
];

export interface AvatarDef {
  id: string;
  label: string;
  gradient: string;
}

export const AVATAR_DEFS: AvatarDef[] = [
  { id: 'crown', label: 'Krone', gradient: 'from-amber-500/30 to-yellow-600/20' },
  { id: 'flame', label: 'Flamme', gradient: 'from-orange-500/30 to-rose-600/20' },
  { id: 'zap', label: 'Blitz', gradient: 'from-cyan-500/30 to-blue-600/20' },
  { id: 'shield', label: 'Schild', gradient: 'from-emerald-500/30 to-teal-600/20' },
  { id: 'star', label: 'Stern', gradient: 'from-violet-500/30 to-purple-600/20' },
  { id: 'diamond', label: 'Diamant', gradient: 'from-sky-500/30 to-indigo-600/20' },
  { id: 'compass', label: 'Kompass', gradient: 'from-teal-500/30 to-emerald-600/20' },
  { id: 'hexagon', label: 'Hexagon', gradient: 'from-slate-500/30 to-zinc-600/20' },
  { id: 'orbit', label: 'Orbit', gradient: 'from-fuchsia-500/30 to-pink-600/20' },
  { id: 'swords', label: 'Klingen', gradient: 'from-red-500/30 to-orange-600/20' },
  { id: 'feather', label: 'Feder', gradient: 'from-indigo-500/30 to-sky-600/20' },
  { id: 'sparkles', label: 'Funken', gradient: 'from-amber-400/30 to-pink-500/20' },
];

export const AVATARS: string[] = AVATAR_DEFS.map((a) => a.id);

export function getCosmetic(id: string): CosmeticItem | undefined {
  return COSMETICS.find((c) => c.id === id);
}

export function getTableThemeClass(id: string): string {
  switch (id) {
    case 'table_cosmos':
      return 'from-[#0d1024] via-[#090b18] to-[#130d24]';
    case 'table_crimson':
      return 'from-[#1f0b10] via-[#120709] to-[#0c0a0c]';
    case 'table_sapphire':
      return 'from-[#091529] via-[#070f1d] to-[#090b10]';
    case 'table_sunset':
      return 'from-[#1f1018] via-[#120912] to-[#0c0c18]';
    case 'table_emerald':
    default:
      return 'from-[#081f1a] via-[#061411] to-[#090b0f]';
  }
}

export function getBgThemeClass(id: string): string {
  switch (id) {
    case 'bg_arcade':
      return 'from-[#0e0a16] via-[#09090d] to-[#081318]';
    case 'bg_goldhall':
      return 'from-[#14100a] via-[#0a0a0c] to-[#0c0b09]';
    case 'bg_universe':
    default:
      return 'from-[#09090c] via-[#0d0f17] to-[#09090c]';
  }
}

export function getFrameClass(id: string): string {
  return getCosmetic(id)?.previewClass ?? 'ring-white/25';
}
