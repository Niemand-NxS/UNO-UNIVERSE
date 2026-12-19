import React from 'react';
import { getEffectiveFace } from '../engine';
import { Card, CardColor, CardValue, Side } from '../types';
import {
  Ban,
  Flame,
  Layers,
  RefreshCw,
  Repeat,
  Shuffle,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';

interface UnoCardProps {
  card: Card;
  side?: Side;
  faceDown?: boolean;
  cardBack?: string;
  cardDesign?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  playable?: boolean;
  dimmed?: boolean;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const SIZE_CLASSES = {
  xs: 'w-10 h-14 text-xs rounded-md',
  sm: 'w-14 h-20 text-sm rounded-lg',
  md: 'w-[78px] h-[116px] sm:w-[88px] sm:h-[130px] text-lg rounded-xl',
  lg: 'w-24 h-36 sm:w-28 sm:h-40 text-2xl rounded-2xl',
};

const BG_MAP: Record<CardColor, string> = {
  red: 'from-[#f43f5e] via-[#ef4444] to-[#b91c1c]',
  yellow: 'from-[#fde047] via-[#facc15] to-[#ca8a04]',
  green: 'from-[#4ade80] via-[#22c55e] to-[#15803d]',
  blue: 'from-[#60a5fa] via-[#3b82f6] to-[#1d4ed8]',
  pink: 'from-[#f472b6] via-[#ec4899] to-[#9d174d]',
  teal: 'from-[#2dd4bf] via-[#14b8a6] to-[#0f766e]',
  orange: 'from-[#fb923c] via-[#f97316] to-[#c2410c]',
  purple: 'from-[#c084fc] via-[#a855f7] to-[#6b21a8]',
  wild: 'from-slate-900 via-zinc-900 to-slate-950',
};

const TEXT_MAP: Record<CardColor, string> = {
  red: 'text-[#dc2626]',
  yellow: 'text-[#ca8a04]',
  green: 'text-[#16a34a]',
  blue: 'text-[#2563eb]',
  pink: 'text-[#db2777]',
  teal: 'text-[#0d9488]',
  orange: 'text-[#ea580c]',
  purple: 'text-[#9333ea]',
  wild: 'text-slate-900',
};

function cornerText(value: CardValue): string {
  switch (value) {
    case 'draw2': return '+2';
    case 'draw5': return '+5';
    case 'draw6': return '+6';
    case 'draw10': return '+10';
    case 'wild4': return '+4';
    case 'wild_targeted_draw2': return '⊕2';
    case 'wild_reverse_draw4': return '↺4';
    case 'wild_skip2': return '⊘2';
    case 'wild_roulette': return '◎';
    case 'wild': return 'W';
    case 'skip': return '⊘';
    case 'skip_all': return '⊘∞';
    case 'reverse': return '⇄';
    case 'flip': return '↻';
    case 'discard_all': return '⇓';
    case 'swap_hands': return '⇄';
    case 'chaos_event': return 'CH';
    default: return value;
  }
}

function renderCenterIcon(value: CardValue, color: CardColor, size: 'xs' | 'sm' | 'md' | 'lg') {
  const iconCls =
    size === 'xs' ? 'w-4 h-4' : size === 'sm' ? 'w-6 h-6' : size === 'md' ? 'w-9 h-9' : 'w-11 h-11';
  const strokeCls = color === 'wild' ? 'text-white' : TEXT_MAP[color];

  switch (value) {
    case 'skip':
      return <Ban className={`${iconCls} ${strokeCls} stroke-[2.6]`} />;
    case 'skip_all':
      return (
        <div className="flex flex-col items-center leading-none">
          <Ban className={`${iconCls} ${strokeCls} stroke-[2.6]`} />
          {size !== 'xs' && <span className={`text-[9px] font-black uppercase ${strokeCls}`}>ALLE</span>}
        </div>
      );
    case 'reverse':
      return <Repeat className={`${iconCls} ${strokeCls} stroke-[2.6]`} />;
    case 'flip':
      return (
        <div className="flex flex-col items-center leading-none">
          <RefreshCw className={`${iconCls} ${strokeCls} stroke-[2.5]`} />
          {size !== 'xs' && <span className={`text-[9px] font-black uppercase ${strokeCls}`}>FLIP</span>}
        </div>
      );
    case 'discard_all':
      return (
        <div className="flex flex-col items-center leading-none">
          <Layers className={`${iconCls} ${strokeCls} stroke-[2.4]`} />
          {size !== 'xs' && <span className={`text-[8px] font-black uppercase ${strokeCls}`}>ALLE AB</span>}
        </div>
      );
    case 'swap_hands':
      return (
        <div className="flex flex-col items-center leading-none text-white">
          <Shuffle className={`${iconCls} stroke-[2.4] text-cyan-300`} />
          {size !== 'xs' && <span className="text-[8px] font-black uppercase text-cyan-200 mt-0.5">TAUSCH</span>}
        </div>
      );
    case 'wild_targeted_draw2':
      return (
        <div className="flex flex-col items-center leading-none">
          <Target className={`${iconCls} text-orange-400 stroke-[2.5]`} />
          {size !== 'xs' && <span className="text-[10px] font-black text-white mt-0.5">ZIEL +2</span>}
        </div>
      );
    case 'wild_reverse_draw4':
      return (
        <div className="flex flex-col items-center leading-none">
          <Repeat className={`${size === 'xs' ? 'w-3.5 h-3.5' : 'w-6 h-6'} text-purple-300 stroke-[2.6]`} />
          <span className={`font-black text-white ${size === 'xs' ? 'text-[10px]' : 'text-lg'} leading-none`}>+4</span>
        </div>
      );
    case 'wild_skip2':
      return (
        <div className="flex flex-col items-center leading-none">
          <Ban className={`${size === 'xs' ? 'w-3.5 h-3.5' : 'w-6 h-6'} text-pink-400 stroke-[2.6]`} />
          <span className={`font-black text-white ${size === 'xs' ? 'text-[10px]' : 'text-sm'} leading-none`}>×2</span>
        </div>
      );
    case 'wild_roulette':
      return (
        <div className="flex flex-col items-center leading-none">
          <Flame className={`${iconCls} text-red-400 stroke-[2.5]`} />
          {size !== 'xs' && <span className="text-[8px] font-black text-amber-200 uppercase">ROULETTE</span>}
        </div>
      );
    case 'chaos_event':
      return (
        <div className="flex flex-col items-center leading-none">
          <Zap className={`${iconCls} text-amber-300 fill-amber-300 stroke-[2]`} />
          {size !== 'xs' && <span className="text-[9px] font-black text-amber-200 uppercase">CHAOS</span>}
        </div>
      );
    case 'draw2':
    case 'draw5':
    case 'draw6':
    case 'draw10':
    case 'wild4': {
      const label = value === 'wild4' ? '+4' : value.replace('draw', '+');
      const isWildPen = color === 'wild';
      return (
        <div className="flex flex-col items-center justify-center leading-none">
          <span
            className={`font-black tracking-tighter ${
              size === 'xs' ? 'text-xs' : size === 'sm' ? 'text-lg' : size === 'md' ? 'text-3xl' : 'text-4xl'
            } ${isWildPen ? 'text-white drop-shadow-[0_2px_6px_rgba(255,255,255,0.35)]' : TEXT_MAP[color]}`}
          >
            {label}
          </span>
        </div>
      );
    }
    case 'wild':
      return (
        <div className={`grid grid-cols-2 gap-0.5 rounded-full overflow-hidden p-0.5 bg-white shadow-inner ${size === 'xs' ? 'w-6 h-6' : size === 'sm' ? 'w-9 h-9' : size === 'md' ? 'w-12 h-12' : 'w-14 h-14'}`}>
          <div className="bg-red-500 rounded-tl-full" />
          <div className="bg-yellow-400 rounded-tr-full" />
          <div className="bg-blue-500 rounded-bl-full" />
          <div className="bg-emerald-500 rounded-br-full" />
        </div>
      );
    default:
      return (
        <span
          className={`font-black leading-none tracking-tight ${
            size === 'xs' ? 'text-base' : size === 'sm' ? 'text-2xl' : size === 'md' ? 'text-4xl' : 'text-5xl'
          } ${strokeCls}`}
        >
          {value}
        </span>
      );
  }
}

export function CardBack({
  cardBack = 'back_classic',
  size = 'md',
  className = '',
}: {
  cardBack?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const styles: Record<string, { bg: string; inner: string; ring: string; label: string }> = {
    back_classic: {
      bg: 'bg-zinc-950',
      inner: 'from-red-600 via-red-500 to-rose-700',
      ring: 'border-white/90',
      label: 'text-amber-300',
    },
    back_galaxy: {
      bg: 'bg-indigo-950',
      inner: 'from-fuchsia-600 via-purple-700 to-indigo-800',
      ring: 'border-cyan-300/80',
      label: 'text-cyan-200',
    },
    back_gold: {
      bg: 'bg-neutral-950',
      inner: 'from-amber-500 via-yellow-400 to-amber-700',
      ring: 'border-yellow-200',
      label: 'text-neutral-950',
    },
    back_cyber: {
      bg: 'bg-slate-950',
      inner: 'from-cyan-500 via-sky-600 to-blue-800',
      ring: 'border-cyan-300',
      label: 'text-white',
    },
    back_emerald: {
      bg: 'bg-emerald-950',
      inner: 'from-emerald-500 via-teal-600 to-emerald-800',
      ring: 'border-amber-200/80',
      label: 'text-amber-200',
    },
    back_prism: {
      bg: 'bg-slate-950',
      inner: 'from-pink-500 via-amber-400 to-cyan-500',
      ring: 'border-white',
      label: 'text-white',
    },
  };
  const s = styles[cardBack] ?? styles.back_classic;

  return (
    <div
      className={`relative ${SIZE_CLASSES[size]} ${s.bg} border-2 ${s.ring} shadow-xl flex items-center justify-center overflow-hidden select-none ${className}`}
    >
      <div
        className={`w-[82%] h-[78%] rounded-[999px] -rotate-[24deg] bg-gradient-to-br ${s.inner} border-2 border-white/40 flex items-center justify-center shadow-inner`}
      >
        <span
          className={`font-black italic tracking-tighter rotate-[24deg] drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] ${s.label} ${
            size === 'xs' ? 'text-[9px]' : size === 'sm' ? 'text-xs' : size === 'md' ? 'text-lg' : 'text-2xl'
          }`}
        >
          UNO
        </span>
      </div>
      {cardBack === 'back_galaxy' && (
        <Sparkles className="absolute top-1 right-1 w-3 h-3 text-cyan-200/80" />
      )}
    </div>
  );
}

export const UnoCard: React.FC<UnoCardProps> = ({
  card,
  side = 'light',
  faceDown = false,
  cardBack = 'back_classic',
  cardDesign = 'design_modern',
  size = 'md',
  playable = false,
  dimmed = false,
  selected = false,
  onClick,
  className = '',
  style,
}) => {
  if (faceDown) {
    return <CardBack cardBack={cardBack} size={size} className={className} />;
  }

  const { color, value } = getEffectiveFace(card, side);
  const isWild = color === 'wild';
  const corner = cornerText(value);

  const borderClass =
    cardDesign === 'design_neon'
      ? 'border-2 border-cyan-300/90 shadow-[0_0_16px_rgba(34,211,238,0.4)]'
      : cardDesign === 'design_luxe'
      ? 'border-2 border-amber-300/90 shadow-[0_8px_22px_rgba(0,0,0,0.55)]'
      : cardDesign === 'design_vintage'
      ? 'border-[3px] border-amber-50/95 shadow-lg'
      : 'border-[3px] border-white/95 shadow-xl';

  const ovalClass = isWild
    ? 'bg-gradient-to-br from-slate-800/95 via-zinc-900 to-black border border-white/25'
    : cardDesign === 'design_neon'
    ? 'bg-slate-950/92 border-2 border-white/70'
    : 'bg-white/96';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      style={style}
      className={`group relative ${SIZE_CLASSES[size]} bg-gradient-to-br ${BG_MAP[color]} ${borderClass} flex items-center justify-center overflow-hidden select-none transition-all duration-200 focus:outline-none ${
        playable
          ? 'ring-2 ring-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.65)] hover:-translate-y-4 hover:scale-105 cursor-pointer z-10'
          : onClick
          ? 'hover:-translate-y-1.5 cursor-pointer'
          : 'cursor-default'
      } ${selected ? '-translate-y-5 scale-105 ring-4 ring-white' : ''} ${
        dimmed ? 'brightness-[0.58] saturate-[0.75]' : ''
      } ${className}`}
    >
      {/* Subtle glossy shine */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/28 via-transparent to-black/25" />

      {/* Center tilted oval */}
      <div
        className={`relative w-[78%] h-[74%] rounded-[999px] -rotate-[22deg] flex items-center justify-center shadow-inner ${ovalClass}`}
      >
        <div className="rotate-[22deg] flex items-center justify-center">
          {renderCenterIcon(value, color, size)}
        </div>
      </div>

      {/* Top-left corner */}
      {size !== 'xs' && (
        <span className="absolute top-1 left-1.5 font-black leading-none text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] text-[10px] sm:text-xs">
          {corner}
        </span>
      )}

      {/* Bottom-right corner */}
      {size !== 'xs' && (
        <span className="absolute bottom-1 right-1.5 font-black leading-none text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] rotate-180 text-[10px] sm:text-xs">
          {corner}
        </span>
      )}

      {/* Dark side subtle indicator for UNO Flip */}
      {side === 'dark' && size !== 'xs' && (
        <span className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_6px_#e879f9]" />
      )}
    </button>
  );
};
