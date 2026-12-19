import React from 'react';
import {
  ArrowUpRight,
  Coins,
  Layers,
  Play,
  Settings,
  ShoppingBag,
  Sliders,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { AppScreen, PlayerProfile, RoomState } from '../types';
import { getBgThemeClass, getCosmetic } from '../cosmetics';
import { UnoCard } from './UnoCard';
import { AvatarBadge } from './AvatarBadge';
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
    accentBar: string;
  }[] = [
    {
      screen: 'modes',
      label: 'Spielmodi',
      desc: '11 Varianten von Classic bis No Mercy',
      icon: <Layers className="w-5 h-5" />,
      accentBar: 'bg-rose-500',
    },
    {
      screen: 'multiplayer',
      label: 'Multiplayer',
      desc: 'Private Räume, Codes, Lobbys & Bots',
      icon: <Users className="w-5 h-5" />,
      accentBar: 'bg-cyan-400',
    },
    {
      screen: 'custom',
      label: 'Custom Game',
      desc: 'Eigene Regeln erstellen & teilen',
      icon: <Sliders className="w-5 h-5" />,
      accentBar: 'bg-violet-400',
    },
    {
      screen: 'collection',
      label: 'Sammlung',
      desc: 'Kartenrückseiten, Designs & Tische',
      icon: <ShoppingBag className="w-5 h-5" />,
      accentBar: 'bg-amber-400',
    },
    {
      screen: 'profile',
      label: 'Profil',
      desc: 'Statistiken, Rekorde & Historie',
      icon: <User className="w-5 h-5" />,
      accentBar: 'bg-emerald-400',
    },
    {
      screen: 'settings',
      label: 'Einstellungen',
      desc: 'Audio, Tempo & Spielhilfen',
      icon: <Settings className="w-5 h-5" />,
      accentBar: 'bg-zinc-400',
    },
  ];

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(
        profile.equipped.bgTheme
      )} text-zinc-100 relative overflow-hidden flex flex-col`}
    >
      {/* Subtle architectural grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none absolute -top-40 right-[-10%] w-[520px] h-[520px] rounded-full bg-red-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-[-10%] w-[480px] h-[480px] rounded-full bg-amber-500/8 blur-[120px]" />

      {/* Top Navigation Header */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]" />
          <span className="text-xs font-black tracking-[0.26em] uppercase text-zinc-300">
            UNO UNIVERSE
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('profile')}
            className="hidden sm:flex items-center gap-1.5 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-200 tabular-nums cursor-pointer transition"
          >
            <Trophy className="w-3.5 h-3.5 text-emerald-400" />
            {profile.stats.wins} Siege
          </button>
          <button
            onClick={() => onNavigate('collection')}
            className="flex items-center gap-1.5 bg-zinc-900/80 hover:bg-zinc-800 border border-amber-400/25 rounded-lg px-3 py-1.5 text-xs font-bold text-amber-300 tabular-nums cursor-pointer transition"
          >
            <Coins className="w-3.5 h-3.5" />
            {profile.coins}
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-2.5 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 rounded-xl pl-1.5 pr-3 py-1 cursor-pointer transition"
          >
            <AvatarBadge
              avatar={profile.avatar}
              frame={profile.equipped.profileFrame}
              size="xs"
            />
            <div className="text-left leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-white">{profile.name}</span>
                <span className="text-[10px] font-bold text-amber-300 tabular-nums">
                  Lv.{profile.level}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-zinc-400">{titleName}</span>
                <div className="w-12 h-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-amber-400"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
              </div>
            </div>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 flex flex-col justify-center gap-10">
        {activeRoom && activeRoom.status === 'playing' && (
          <div className="w-full bg-cyan-950/40 border border-cyan-400/30 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-cyan-200 text-xs uppercase tracking-wider">
                Laufende Partie gefunden
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">
                Raum {activeRoom.code} &middot; {activeRoom.name}
              </div>
            </div>
            <button
              onClick={onReconnect}
              className="px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-bold text-xs uppercase tracking-wide cursor-pointer transition"
            >
              Fortsetzen
            </button>
          </div>
        )}

        {/* Asymmetric Editorial Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/[0.04] border border-white/10 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-300 mb-5">
              Edition 2026 &middot; 11 Spielmodi
            </div>
            <h1 className="text-5xl sm:text-7xl font-black tracking-[-0.04em] leading-[0.95] text-white">
              UNO
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-amber-400 to-amber-200">
                UNIVERSE
              </span>
            </h1>
            <p className="mt-5 text-zinc-400 max-w-lg text-sm sm:text-base leading-relaxed">
              Klassische Partien, Flip, No Mercy, All Wild und eigene Regelwerke in einer
              präzisen, schnellen Oberfläche. Gegen Bots, Freunde oder in öffentlichen Lobbys.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={onQuickPlay}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-white hover:bg-amber-300 text-zinc-950 font-black text-sm tracking-wide uppercase transition cursor-pointer shadow-[0_8px_30px_rgba(255,255,255,0.12)]"
              >
                <Play className="w-4 h-4 fill-zinc-950" />
                Jetzt spielen
              </button>
              <button
                onClick={() => onNavigate('modes')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-white/15 text-zinc-100 font-bold text-sm transition cursor-pointer"
              >
                Alle Modi
                <ArrowUpRight className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
          </div>

          {/* Fanned Card Display */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end h-44 sm:h-52">
            <div className="flex items-center">
              {SHOWCASE_CARDS.map((card, i) => {
                const angle = (i - 2) * 10;
                const offsetY = Math.abs(i - 2) * 8;
                return (
                  <div
                    key={card.id}
                    style={{
                      transform: `rotate(${angle}deg) translateY(${offsetY}px)`,
                      marginLeft: i === 0 ? 0 : -28,
                    }}
                    className="transition-transform duration-300 hover:-translate-y-5 hover:scale-110 hover:z-20"
                  >
                    <UnoCard
                      card={card}
                      size="md"
                      cardDesign={profile.equipped.cardDesign}
                      className="shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Structured Navigation Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {menuItems.map((item) => (
            <button
              key={item.screen}
              onClick={() => onNavigate(item.screen)}
              className="group relative overflow-hidden flex items-start gap-4 p-4 rounded-xl bg-zinc-900/65 hover:bg-zinc-900 border border-white/[0.08] hover:border-white/25 text-left transition cursor-pointer backdrop-blur-md"
            >
              <div className={`absolute top-0 left-0 right-0 h-[2px] ${item.accentBar} opacity-70 group-hover:opacity-100 transition`} />
              <div className="p-2.5 rounded-lg bg-white/[0.05] text-zinc-200 group-hover:text-white transition">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white text-sm tracking-tight">{item.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </div>
                <div className="text-xs text-zinc-400 mt-1 leading-snug">{item.desc}</div>
              </div>
            </button>
          ))}
        </section>
      </main>
    </div>
  );
};
