import React, { useState } from 'react';
import { ArrowLeft, Award, Flame, Trophy } from 'lucide-react';
import { AVATARS, getBgThemeClass, getCosmetic, getFrameClass } from '../cosmetics';
import { GAME_MODES } from '../modes';
import { xpForNextLevel } from '../storage';
import { PlayerProfile } from '../types';

interface ProfileViewProps {
  profile: PlayerProfile;
  onBack: () => void;
  onUpdateProfile: (next: PlayerProfile) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onBack,
  onUpdateProfile,
}) => {
  const [name, setName] = useState(profile.name);
  const nextXp = xpForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / nextXp) * 100));
  const winRate =
    profile.stats.gamesPlayed > 0
      ? Math.round((profile.stats.wins / profile.stats.gamesPlayed) * 100)
      : 0;
  const titleName = getCosmetic(profile.equipped.title)?.name ?? 'Neuling';

  const handleSaveName = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onUpdateProfile({ ...profile, name: trimmed.slice(0, 18) });
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white p-4 sm:p-6 overflow-y-auto`}
    >
      <div className="max-w-5xl mx-auto pb-12">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black">Profil & Statistiken</h1>
            <p className="text-xs sm:text-sm text-white/60">Deine Laufbahn, Rekorde und Spielhistorie.</p>
          </div>
        </div>

        {/* Profile Identity Card */}
        <div className="p-6 rounded-3xl bg-slate-900/75 border border-white/10 backdrop-blur-md mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div
              className={`w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center text-4xl ring-4 ${getFrameClass(
                profile.equipped.profileFrame
              )}`}
            >
              {profile.avatar}
            </div>
            <div className="flex-1 w-full text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={handleSaveName}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  className="bg-slate-950 border border-white/15 rounded-xl px-3 py-1.5 text-lg font-black focus:outline-none focus:border-amber-400"
                />
                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black">
                  Level {profile.level}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/80 text-xs font-bold">
                  {titleName}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 transition-all"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
              <div className="text-xs text-white/55 mt-1">
                {profile.xp} / {nextXp} XP bis Level {profile.level + 1}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/10">
            <div className="text-xs text-white/60 font-semibold mb-2">Avatar wählen</div>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((av) => (
                <button
                  key={av}
                  onClick={() => onUpdateProfile({ ...profile, avatar: av })}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center cursor-pointer transition ${
                    profile.avatar === av
                      ? 'bg-amber-400/30 ring-2 ring-amber-400 scale-110'
                      : 'bg-white/5 hover:bg-white/15'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-6">
          <StatCard label="Siege" value={profile.stats.wins} icon={<Trophy className="w-4 h-4 text-amber-400" />} />
          <StatCard label="Niederlagen" value={profile.stats.losses} />
          <StatCard label="Siegesquote" value={`${winRate}%`} accent="text-emerald-300" />
          <StatCard label="Beste Serie" value={profile.stats.bestWinStreak} icon={<Flame className="w-4 h-4 text-orange-400" />} />
          <StatCard label="Gespielte Karten" value={profile.stats.cardsPlayed} />
          <StatCard label="Strafkarten verteilt" value={profile.stats.penaltyCardsDealt} />
          <StatCard label="Größter Stapel" value={`+${profile.stats.maxPenaltyStack}`} accent="text-rose-400" />
          <StatCard label="UNO-Rufe" value={profile.stats.unoCalls} accent="text-amber-300" />
        </div>

        {/* Mode Wins + Match History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10">
            <h2 className="font-black text-lg flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-amber-400" />
              Siege pro Modus
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {GAME_MODES.map((m) => (
                <div key={m.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5">
                  <span className="text-white/80 truncate">{m.shortName}</span>
                  <span className="font-black text-amber-300">{profile.stats.modeWins[m.id] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10">
            <h2 className="font-black text-lg mb-3">Letzte Partien</h2>
            {profile.matchHistory.length === 0 ? (
              <p className="text-xs text-white/50">Noch keine abgeschlossenen Partien. Starte dein erstes Match!</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {profile.matchHistory.slice(0, 12).map((h) => (
                  <div
                    key={h.id}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs ${
                      h.won ? 'bg-emerald-500/10 border-emerald-400/30' : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div>
                      <div className="font-bold">
                        {h.modeName}{' '}
                        <span className={h.won ? 'text-emerald-300' : 'text-white/50'}>
                          ({h.won ? 'Sieg' : 'Niederlage'})
                        </span>
                      </div>
                      <div className="text-[11px] text-white/55">
                        {h.cardsPlayed} Karten • Max +{h.maxStack}
                      </div>
                    </div>
                    <div className="text-right text-[11px]">
                      <div className="font-bold text-amber-300">+{h.coinsEarned} Coins</div>
                      <div className="text-cyan-300">+{h.xpEarned} XP</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function StatCard({
  label,
  value,
  icon,
  accent = 'text-white',
}: {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="p-4 rounded-2xl bg-slate-900/75 border border-white/10">
      <div className="flex items-center justify-between text-[11px] text-white/60 mb-1">
        <span>{label}</span>
        {icon}
      </div>
      <div className={`text-2xl font-black ${accent}`}>{value}</div>
    </div>
  );
}
