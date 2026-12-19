import React from 'react';
import {
  Coins,
  Layers,
  Play,
  Settings,
  ShoppingBag,
  Sliders,
  Sparkles,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { AppScreen, PlayerProfile, RoomState } from '../types';
import { getBgThemeClass, getCosmetic, getFrameClass } from '../cosmetics';
import { UnoCard } from './UnoCard';
import { xpForNextLevel } from '../storage';

interface MainMenuProps {
  profile: PlayerProfile;
  activeRoom: RoomState | null;
  onNavigate: (screen: AppScreen) => void;
  onQuickPlay: () => void;
  onReconnect: () => void;
}

const SHOWCASE_CARDS = [
  { id: 's1', color: 'red' as const, value: '7' as const },
  { id: 's2', color: 'yellow' as const, value: 'reverse' as const },
  { id: 's3', color: 'wild' as const, value: 'wild4' as const },
  { id: 's4', color: 'green' as const, value: 'draw2' as const },
  { id: 's5', color: 'blue' as const, value: 'skip' as const },
];

export const MainMenu: React.FC<MainMenuProps> = ({
  profile,
  activeRoom,
  onNavigate,
  onQuickPlay,
  onReconnect,
}) => {
  const titleName = getCosmetic(profile.equipped.title)?.name ?? 'Neuling';
  const nextXp = xpForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / nextXp) * 100));

  const menuItems: {
    screen: AppScreen;
    label: string;
    desc: string;
    icon: React.ReactNode;
    accent: string;
  }[] = [
    {
      screen: 'modes',
      label: 'Spielmodi',
      desc: '11 Varianten von Classic bis No Mercy',
      icon: <Layers className="w-6 h-6" />,
      accent: 'from-rose-500/20 to-amber-500/10 border-rose-400/30 hover:border-rose-400/70 text-rose-300',
    },
    {
      screen: 'multiplayer',
      label: 'Multiplayer',
      desc: 'Private Räume, Codes, Lobbys & Bots',
      icon: <Users className="w-6 h-6" />,
      accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-400/30 hover:border-cyan-400/70 text-cyan-300',
    },
    {
      screen: 'custom',
      label: 'Custom Game',
      desc: 'Eigene Regeln erstellen & teilen',
      icon: <Sliders className="w-6 h-6" />,
      accent: 'from-violet-500/20 to-fuchsia-500/10 border-violet-400/30 hover:border-violet-400/70 text-violet-300',
    },
    {
      screen: 'collection',
      label: 'Sammlung',
      desc: 'Kartenrückseiten, Designs & Tische',
      icon: <ShoppingBag className="w-6 h-6" />,
      accent: 'from-amber-500/20 to-yellow-500/10 border-amber-400/30 hover:border-amber-400/70 text-amber-300',
    },
    {
      screen: 'profile',
      label: 'Profil',
      desc: 'Statistiken, Rekorde & Historie',
      icon: <User className="w-6 h-6" />,
      accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-400/30 hover:border-emerald-400/70 text-emerald-300',
    },
    {
      screen: 'settings',
      label: 'Einstellungen',
      desc: 'Audio, Tempo & Spielhilfen',
      icon: <Settings className="w-6 h-6" />,
      accent: 'from-slate-500/20 to-zinc-500/10 border-white/20 hover:border-white/50 text-slate-200',
    },
  ];

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white relative overflow-hidden flex flex-col`}
    >
      {/* Ambient colorful glow orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-red-600/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/4 -right-24 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 w-[500px] h-96 rounded-full bg-amber-500/15 blur-3xl" />

      {/* Top Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between gap-4">
        <button
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl px-3.5 py-2 transition backdrop-blur-md cursor-pointer"
        >
          <div
            className={`w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xl ring-2 ${getFrameClass(
              profile.equipped.profileFrame
            )}`}
          >
            {profile.avatar}
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm">{profile.name}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                Lv.{profile.level}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] text-white/60">{titleName}</span>
              <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-400 to-rose-400" style={{ width: `${xpPct}%` }} />
              </div>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('profile')}
            className="hidden sm:flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-sm font-semibold text-emerald-300 cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
            {profile.stats.wins} Siege
          </button>
          <button
            onClick={() => onNavigate('collection')}
            className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 rounded-xl px-3.5 py-2 text-sm font-bold text-amber-300 cursor-pointer"
          >
            <Coins className="w-4 h-4" />
            {profile.coins}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col items-center justify-center">
        {/* Reconnect banner if active room exists */}
        {activeRoom && activeRoom.status === 'playing' && (
          <div className="w-full max-w-xl mb-6 bg-cyan-500/15 border border-cyan-400/40 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-md">
            <div>
              <div className="font-bold text-cyan-200 text-sm">Laufende Partie gefunden</div>
              <div className="text-xs text-white/70">Raum {activeRoom.code} • {activeRoom.name}</div>
            </div>
            <button
              onClick={onReconnect}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm cursor-pointer transition"
            >
              Weiter
            </button>
          </div>
        )}

        {/* Hero Title & Floating Card Fan */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wider uppercase text-amber-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            The Ultimate UNO Collection
          </div>
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-none bg-gradient-to-r from-red-400 via-amber-300 to-cyan-300 bg-clip-text text-transparent drop-shadow-[0_6px_30px_rgba(251,191,36,0.2)]">
            UNO UNIVERSE
          </h1>
          <p className="mt-3 text-white/70 max-w-xl text-sm sm:text-base">
            11 explosive Spielmodi, eigener Regel-Editor, Multiplayer-Lobbys, smarte Bots und sammelbare Designs – alles an einem Ort.
          </p>

          {/* Animated Fanned Card Showcase */}
          <div className="flex items-center justify-center mt-6 mb-7 h-32 sm:h-36">
            {SHOWCASE_CARDS.map((card, i) => {
              const angle = (i - 2) * 11;
              const offsetY = Math.abs(i - 2) * 7;
              return (
                <div
                  key={card.id}
                  style={{
                    transform: `rotate(${angle}deg) translateY(${offsetY}px)`,
                    marginLeft: i === 0 ? 0 : -22,
                  }}
                  className="transition-transform duration-300 hover:-translate-y-4 hover:scale-110 hover:z-20"
                >
                  <UnoCard
                    card={card}
                    size="sm"
                    cardDesign={profile.equipped.cardDesign}
                    className="sm:w-[76px] sm:h-[112px] shadow-2xl"
                  />
                </div>
              );
            })}
          </div>

          {/* Primary Play Button */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onQuickPlay}
              className="group relative inline-flex items-center gap-3 px-9 py-4 rounded-2xl bg-gradient-to-r from-red-500 via-amber-500 to-orange-500 hover:from-red-400 hover:to-amber-400 text-slate-950 font-black text-lg tracking-wide shadow-[0_10px_35px_rgba(249,115,22,0.45)] transition transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Play className="w-6 h-6 fill-slate-950" />
              JETZT SPIELEN
            </button>
            <button
              onClick={() => onNavigate('modes')}
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-base transition cursor-pointer"
            >
              <Layers className="w-5 h-5" />
              Modi wählen
            </button>
          </div>
        </div>

        {/* Navigation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 w-full max-w-4xl">
          {menuItems.map((item) => (
            <button
              key={item.screen}
              onClick={() => onNavigate(item.screen)}
              className={`group flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br border backdrop-blur-md text-left transition transform hover:-translate-y-0.5 cursor-pointer ${item.accent}`}
            >
              <div className="p-3 rounded-xl bg-black/25 group-hover:scale-110 transition">
                {item.icon}
              </div>
              <div>
                <div className="font-bold text-white text-base">{item.label}</div>
                <div className="text-xs text-white/65 mt-0.5">{item.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};
