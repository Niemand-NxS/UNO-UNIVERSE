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

export const EMOTES = [
  { id: 'emote_gg', emoji: '👍', label: 'GG!' },
  { id: 'emote_fire', emoji: '🔥', label: 'Stark!' },
  { id: 'emote_laugh', emoji: '😂', label: 'Haha!' },
  { id: 'emote_shock', emoji: '😱', label: 'Oh nein!' },
  { id: 'emote_cool', emoji: '😎', label: 'Easy!' },
  { id: 'emote_cry', emoji: '😭', label: 'Autsch!' },
  { id: 'emote_party', emoji: '🎉', label: 'Party!' },
  { id: 'emote_clown', emoji: '🤡', label: 'Chaos!' },
];

export const AVATARS = ['😎', '🦊', '🐯', '🐼', '🚀', '⚡', '👑', '🔥', '🎲', '🐉', '🌙', '💎'];

export function getCosmetic(id: string): CosmeticItem | undefined {
  return COSMETICS.find((c) => c.id === id);
}

export function getTableThemeClass(id: string): string {
  switch (id) {
    case 'table_cosmos':
      return 'from-indigo-950 via-[#0d102b] to-purple-950';
    case 'table_crimson':
      return 'from-rose-950 via-[#2a0a10] to-zinc-950';
    case 'table_sapphire':
      return 'from-sky-950 via-[#091c3a] to-slate-950';
    case 'table_sunset':
      return 'from-orange-950 via-[#2b0f26] to-indigo-950';
    case 'table_emerald':
    default:
      return 'from-emerald-950 via-[#062820] to-slate-950';
  }
}

export function getBgThemeClass(id: string): string {
  switch (id) {
    case 'bg_arcade':
      return 'from-fuchsia-950 via-slate-950 to-cyan-950';
    case 'bg_goldhall':
      return 'from-amber-950 via-stone-950 to-neutral-950';
    case 'bg_universe':
    default:
      return 'from-slate-950 via-[#0c122e] to-slate-950';
  }
}

export function getFrameClass(id: string): string {
  return getCosmetic(id)?.previewClass ?? 'ring-white/25';
}
