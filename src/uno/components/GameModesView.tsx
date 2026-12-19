import React, { useState } from 'react';
import { ArrowLeft, Play, Users } from 'lucide-react';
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
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-zinc-100 p-4 sm:p-8 overflow-y-auto`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 cursor-pointer transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Spielmodi</h1>
              <p className="text-xs sm:text-sm text-zinc-400">
                11 UNO-Varianten mit eigenem Regelwerk und angepasstem Kartendeck.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-zinc-900/90 border border-white/10 rounded-xl px-3.5 py-2">
            <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold">Bots</span>
            {[1, 2, 3, 5].map((n) => (
              <button
                key={n}
                onClick={() => setBotCount(n)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold tabular-nums cursor-pointer transition ${
                  botCount === n ? 'bg-white text-zinc-950' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                {n}
              </button>
            ))}
            <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold ml-2">KI</span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as BotDifficulty)}
              className="bg-zinc-950 border border-white/15 rounded-md px-2 py-1 text-xs font-bold text-white cursor-pointer"
            >
              <option value="easy">Easy</option>
              <option value="normal">Normal</option>
              <option value="hard">Hard</option>
              <option value="expert">Expert</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-6">
          {[
            { id: 'all', label: 'Alle (11)' },
            { id: 'classic', label: 'Klassisch' },
            { id: 'extended', label: 'Erweitert' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer transition border ${
                filter === tab.id
                  ? 'bg-white text-zinc-950 border-white'
                  : 'bg-zinc-900/80 text-zinc-400 border-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-10">
          {modes.map((mode) => {
            const wins = profile.stats.modeWins[mode.id] ?? 0;
            const adjustedBots = Math.max(
              mode.defaultRules.minPlayers - 1,
              Math.min(botCount, mode.defaultRules.maxPlayers - 1)
            );
            return (
              <div
                key={mode.id}
                className="group relative rounded-2xl overflow-hidden bg-zinc-900/80 border border-white/[0.08] hover:border-white/25 flex flex-col transition"
              >
                <div className="h-1 w-full" style={{ backgroundColor: mode.accentColor }} />

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                        {mode.badge ?? mode.category}
                      </span>
                      <h2 className="text-lg font-black text-white tracking-tight mt-0.5">{mode.name}</h2>
                    </div>
                    <div className="flex items-center gap-1 pt-1" title={`Intensität ${mode.chaosLevel}/5`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span
                          key={i}
                          className="w-1.5 h-3.5 rounded-sm transition"
                          style={{
                            backgroundColor:
                              i < mode.chaosLevel ? mode.accentColor : 'rgba(255,255,255,0.12)',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">{mode.description}</p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {mode.highlights.map((h) => (
                      <span
                        key={h}
                        className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] text-zinc-300"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-500 mb-3 tabular-nums">
                    <span>{mode.defaultRules.minPlayers}–{mode.defaultRules.maxPlayers} Spieler</span>
                    <span>{wins} Siege</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onPlayMode(mode.id, adjustedBots, difficulty)}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white text-zinc-950 hover:bg-amber-300 font-black text-xs uppercase tracking-wider transition cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-zinc-950" />
                      Spielen ({adjustedBots + 1}P)
                    </button>
                    <button
                      onClick={() => onCreateLobby(mode.id)}
                      title="Lobby erstellen"
                      className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-200 cursor-pointer transition"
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
