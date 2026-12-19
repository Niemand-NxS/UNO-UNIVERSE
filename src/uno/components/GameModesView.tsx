import React, { useState } from 'react';
import { ArrowLeft, Flame, Play, Users } from 'lucide-react';
import { GAME_MODES } from '../modes';
import { BotDifficulty, GameModeId, PlayerProfile } from '../types';
import { getBgThemeClass } from '../cosmetics';

interface GameModesViewProps {
  profile: PlayerProfile;
  onBack: () => void;
  onPlayMode: (modeId: GameModeId, botCount: number, difficulty: BotDifficulty) => void;
  onCreateLobby: (modeId: GameModeId) => void;
}

export const GameModesView: React.FC<GameModesViewProps> = ({
  profile,
  onBack,
  onPlayMode,
  onCreateLobby,
}) => {
  const [filter, setFilter] = useState<'all' | 'classic' | 'extended'>('all');
  const [botCount, setBotCount] = useState(3);
  const [difficulty, setDifficulty] = useState<BotDifficulty>('normal');

  const modes = GAME_MODES.filter((m) => filter === 'all' || m.category === filter);

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white p-4 sm:p-6 overflow-y-auto`}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Spielmodi</h1>
              <p className="text-xs sm:text-sm text-white/60">
                Wähle eine der 11 UNO-Varianten oder starte eine Multiplayer-Lobby.
              </p>
            </div>
          </div>

          {/* Quick Bot Settings */}
          <div className="flex flex-wrap items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2">
            <span className="text-xs text-white/60 font-semibold">Bots:</span>
            {[1, 2, 3, 5].map((n) => (
              <button
                key={n}
                onClick={() => setBotCount(n)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                  botCount === n ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                {n}
              </button>
            ))}
            <span className="text-xs text-white/60 font-semibold ml-2">KI:</span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as BotDifficulty)}
              className="bg-slate-900 border border-white/15 rounded-lg px-2 py-1 text-xs font-bold text-white cursor-pointer"
            >
              <option value="easy">Easy</option>
              <option value="normal">Normal</option>
              <option value="hard">Hard</option>
              <option value="expert">Expert</option>
            </select>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 mb-6">
          {[
            { id: 'all', label: 'Alle (11)' },
            { id: 'classic', label: 'Klassische Varianten' },
            { id: 'extended', label: 'Erweiterte Varianten' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition ${
                filter === tab.id
                  ? 'bg-white text-slate-950 shadow-lg'
                  : 'bg-white/10 text-white/75 hover:bg-white/15'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-10">
          {modes.map((mode) => {
            const wins = profile.stats.modeWins[mode.id] ?? 0;
            const adjustedBots = Math.max(
              mode.defaultRules.minPlayers - 1,
              Math.min(botCount, mode.defaultRules.maxPlayers - 1)
            );
            return (
              <div
                key={mode.id}
                className="group relative rounded-3xl overflow-hidden bg-slate-900/75 border border-white/10 hover:border-white/30 backdrop-blur-md flex flex-col transition hover:-translate-y-1 shadow-xl"
              >
                {/* Gradient Banner */}
                <div className={`h-24 bg-gradient-to-br ${mode.gradient} p-4 flex flex-col justify-between relative overflow-hidden`}>
                  <div className="flex items-center justify-between relative z-10">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/30 backdrop-blur text-[10px] font-black uppercase tracking-wider text-white">
                      {mode.badge ?? mode.category}
                    </span>
                    <div className="flex items-center gap-0.5 bg-black/25 rounded-full px-2 py-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Flame
                          key={i}
                          className={`w-3 h-3 ${i < mode.chaosLevel ? 'text-amber-300 fill-amber-300' : 'text-white/25'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="relative z-10">
                    <h2 className="text-xl font-black text-white drop-shadow">{mode.name}</h2>
                    <div className="text-xs font-semibold text-white/90">{mode.tagline}</div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs text-white/70 leading-relaxed mb-3">{mode.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {mode.highlights.map((h) => (
                      <span
                        key={h}
                        className="px-2 py-0.5 rounded-md bg-white/8 border border-white/10 text-[11px] text-white/85"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center justify-between text-[11px] text-white/50 mb-3">
                    <span>{mode.defaultRules.minPlayers}–{mode.defaultRules.maxPlayers} Spieler</span>
                    <span>{wins} Siege</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onPlayMode(mode.id, adjustedBots, difficulty)}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white text-slate-950 hover:bg-amber-300 font-black text-sm transition cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      Spielen ({adjustedBots + 1}P)
                    </button>
                    <button
                      onClick={() => onCreateLobby(mode.id)}
                      title="Lobby erstellen"
                      className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white cursor-pointer transition"
                    >
                      <Users className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
