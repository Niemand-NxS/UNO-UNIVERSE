import React, { useState } from 'react';
import { ArrowLeft, Check, Coins, Lock } from 'lucide-react';
import { COSMETICS, getBgThemeClass } from '../cosmetics';
import { CosmeticItem, PlayerProfile } from '../types';
import { CardBack, UnoCard } from './UnoCard';

interface CollectionViewProps {
  profile: PlayerProfile;
  onBack: () => void;
  onUpdateProfile: (next: PlayerProfile) => void;
}

const TABS: { id: CosmeticItem['category']; label: string }[] = [
  { id: 'cardBack', label: 'Kartenrückseiten' },
  { id: 'cardDesign', label: 'Kartendesigns' },
  { id: 'tableTheme', label: 'Tische' },
  { id: 'bgTheme', label: 'Hintergründe' },
  { id: 'profileFrame', label: 'Rahmen' },
  { id: 'title', label: 'Titel' },
];

const RARITY_STYLES: Record<CosmeticItem['rarity'], string> = {
  common: 'text-slate-300 bg-white/10',
  rare: 'text-cyan-300 bg-cyan-500/20',
  epic: 'text-violet-300 bg-violet-500/20',
  legendary: 'text-amber-300 bg-amber-500/20',
};

export const CollectionView: React.FC<CollectionViewProps> = ({
  profile,
  onBack,
  onUpdateProfile,
}) => {
  const [category, setCategory] = useState<CosmeticItem['category']>('cardBack');
  const items = COSMETICS.filter((c) => c.category === category);

  const isEquipped = (item: CosmeticItem) => {
    const key = item.category as keyof PlayerProfile['equipped'];
    return profile.equipped[key] === item.id;
  };

  const handleEquip = (item: CosmeticItem) => {
    const key = item.category as keyof PlayerProfile['equipped'];
    onUpdateProfile({
      ...profile,
      equipped: { ...profile.equipped, [key]: item.id },
    });
  };

  const handleBuy = (item: CosmeticItem) => {
    if (profile.coins < item.cost) return;
    const key = item.category as keyof PlayerProfile['equipped'];
    onUpdateProfile({
      ...profile,
      coins: profile.coins - item.cost,
      unlockedCosmetics: Array.from(new Set([...profile.unlockedCosmetics, item.id])),
      equipped: { ...profile.equipped, [key]: item.id },
    });
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white p-4 sm:p-6 overflow-y-auto`}
    >
      <div className="max-w-6xl mx-auto pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">Sammlung</h1>
              <p className="text-xs sm:text-sm text-white/60">
                Schalte rein kosmetische Kartenrückseiten, Designs, Tische und Titel frei.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 font-black">
            <Coins className="w-5 h-5" />
            {profile.coins} Coins
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setCategory(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition ${
                category === t.id
                  ? 'bg-white text-slate-950 shadow'
                  : 'bg-white/10 text-white/75 hover:bg-white/15'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const unlocked = profile.unlockedCosmetics.includes(item.id);
            const equipped = isEquipped(item);
            const canAfford = profile.coins >= item.cost;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-3xl bg-slate-900/75 border backdrop-blur-md flex flex-col items-center text-center transition ${
                  equipped ? 'border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.2)]' : 'border-white/10'
                }`}
              >
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-3 ${RARITY_STYLES[item.rarity]}`}>
                  {item.rarity}
                </span>

                {/* Preview */}
                <div className="h-32 flex items-center justify-center mb-3">
                  {item.category === 'cardBack' && <CardBack cardBack={item.id} size="md" />}
                  {item.category === 'cardDesign' && (
                    <UnoCard card={{ id: 'prev', color: 'red', value: '7' }} cardDesign={item.id} size="md" />
                  )}
                  {(item.category === 'tableTheme' || item.category === 'bgTheme') && (
                    <div className={`w-44 h-24 rounded-2xl bg-gradient-to-br ${item.previewClass} border border-white/20 shadow-inner`} />
                  )}
                  {item.category === 'profileFrame' && (
                    <div className={`w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center text-4xl ring-4 ${item.previewClass}`}>
                      {profile.avatar}
                    </div>
                  )}
                  {item.category === 'title' && (
                    <div className="px-5 py-2.5 rounded-2xl bg-white/10 border border-white/20 font-black text-lg text-amber-300">
                      « {item.name} »
                    </div>
                  )}
                </div>

                <h3 className="font-black text-base">{item.name}</h3>
                <p className="text-xs text-white/60 mt-1 mb-4">{item.description}</p>

                <div className="mt-auto w-full">
                  {equipped ? (
                    <div className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-black text-sm flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4" />
                      Ausgerüstet
                    </div>
                  ) : unlocked ? (
                    <button
                      onClick={() => handleEquip(item)}
                      className="w-full py-2.5 rounded-xl bg-white text-slate-950 hover:bg-amber-300 font-black text-sm cursor-pointer transition"
                    >
                      Ausrüsten
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuy(item)}
                      disabled={!canAfford}
                      className={`w-full py-2.5 rounded-xl font-black text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        canAfford
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110'
                          : 'bg-white/10 text-white/40 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? <Coins className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      {item.cost} Coins
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
