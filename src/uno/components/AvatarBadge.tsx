import React from 'react';
import {
  Compass,
  Crown,
  Diamond,
  Feather,
  Flame,
  Hexagon,
  Orbit,
  Shield,
  Sparkles,
  Star,
  Swords,
  Zap,
} from 'lucide-react';
import { AVATAR_DEFS, getFrameClass } from '../cosmetics';

interface AvatarBadgeProps {
  avatar: string;
  frame?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  xs: { wrap: 'w-7 h-7', icon: 'w-3.5 h-3.5' },
  sm: { wrap: 'w-9 h-9', icon: 'w-4 h-4' },
  md: { wrap: 'w-10 h-10', icon: 'w-5 h-5' },
  lg: { wrap: 'w-12 h-12', icon: 'w-6 h-6' },
  xl: { wrap: 'w-20 h-20', icon: 'w-9 h-9' },
};

function renderAvatarIcon(id: string, className: string) {
  switch (id) {
    case 'flame': return <Flame className={className} />;
    case 'zap': return <Zap className={className} />;
    case 'shield': return <Shield className={className} />;
    case 'star': return <Star className={className} />;
    case 'diamond': return <Diamond className={className} />;
    case 'compass': return <Compass className={className} />;
    case 'hexagon': return <Hexagon className={className} />;
    case 'orbit': return <Orbit className={className} />;
    case 'swords': return <Swords className={className} />;
    case 'feather': return <Feather className={className} />;
    case 'sparkles': return <Sparkles className={className} />;
    case 'crown':
    default:
      return <Crown className={className} />;
  }
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  avatar,
  frame = 'frame_default',
  size = 'md',
  className = '',
}) => {
  const def = AVATAR_DEFS.find((a) => a.id === avatar) ?? AVATAR_DEFS[0];
  const s = SIZE_MAP[size];
  return (
    <div
      className={`${s.wrap} rounded-full bg-gradient-to-br ${def.gradient} bg-zinc-900 border border-white/10 ring-2 ${getFrameClass(
        frame
      )} flex items-center justify-center text-white shrink-0 ${className}`}
    >
      {renderAvatarIcon(def.id, `${s.icon} stroke-[2]`)}
    </div>
  );
};
