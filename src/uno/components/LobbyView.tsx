import React, { useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Copy,
  Crown,
  Play,
  Send,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { GAME_MODES, getModeMeta } from '../modes';
import { getBgThemeClass, getFrameClass } from '../cosmetics';
import { createBotLobbyPlayer } from '../multiplayer';
import { BotDifficulty, GameModeId, PlayerProfile, RoomState } from '../types';

interface LobbyViewProps {
  room: RoomState;
  profile: PlayerProfile;
  onUpdateRoom: (next: RoomState) => void;
  onStartGame: () => void;
  onLeave: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  room,
  profile,
  onUpdateRoom,
  onStartGame,
  onLeave,
}) => {
  const [copied, setCopied] = useState(false);
  const [chatText, setChatText] = useState('');
  const [botDiff, setBotDiff] = useState<BotDifficulty>('normal');

  const isHost = room.hostId === profile.id;
  const mode = getModeMeta(room.modeId);
  const rules = room.customRules ?? mode.defaultRules;
  const canStart = room.players.length >= rules.minPlayers;

  const copyCode = () => {
    navigator.clipboard?.writeText(room.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleModeChange = (modeId: GameModeId) => {
    const m = getModeMeta(modeId);
    onUpdateRoom({
      ...room,
      modeId,
      customRules: undefined,
      maxPlayers: m.defaultRules.maxPlayers,
      players: room.players.slice(0, m.defaultRules.maxPlayers).map((p, i) => ({
        ...p,
        team: m.defaultRules.teamsEnabled ? (p.team ?? (i % 2 === 0 ? 'A' : 'B')) : undefined,
      })),
    });
  };

  const handleAddBot = () => {
    if (room.players.length >= room.maxPlayers) return;
    const team = rules.teamsEnabled
      ? room.players.filter((p) => p.team === 'A').length <=
        room.players.filter((p) => p.team === 'B').length
        ? 'A'
        : 'B'
      : undefined;
    const nextBot = createBotLobbyPlayer(room.players.length, botDiff, team);
    onUpdateRoom({
      ...room,
      players: [...room.players, nextBot],
    });
  };

  const handleRemovePlayer = (id: string) => {
    if (id === room.hostId) return;
    onUpdateRoom({
      ...room,
      players: room.players.filter((p) => p.id !== id),
    });
  };

  const handleChangeBotDifficulty = (id: string, difficulty: BotDifficulty) => {
    onUpdateRoom({
      ...room,
      players: room.players.map((p) => (p.id === id ? { ...p, difficulty } : p)),
    });
  };

  const handleToggleTeam = (id: string) => {
    onUpdateRoom({
      ...room,
      players: room.players.map((p) =>
        p.id === id ? { ...p, team: p.team === 'A' ? 'B' : 'A' } : p
      ),
    });
  };

  const handleSendChat = () => {
    const txt = chatText.trim();
    if (!txt) return;
    onUpdateRoom({
      ...room,
      chat: [
        ...room.chat.slice(-30),
        { id: `msg_${Date.now()}`, sender: profile.name, text: txt, timestamp: Date.now() },
      ],
    });
    setChatText('');
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white p-4 sm:p-6 overflow-y-auto`}
    >
      <div className="max-w-6xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onLeave}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black">{room.name}</h1>
              <div className="text-xs text-white/60">
                {room.isPublic ? 'Öffentliche Lobby' : 'Privater Raum'} • {room.players.length}/{room.maxPlayers} Spieler
              </div>
            </div>
          </div>

          <button
            onClick={copyCode}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 font-black tracking-widest cursor-pointer transition"
          >
            <span>CODE: {room.code}</span>
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pb-10">
          {/* Left 2 cols: Players & Mode */}
          <div className="lg:col-span-2 space-y-5">
            {/* Players Grid */}
            <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-black text-lg">Spieler ({room.players.length}/{room.maxPlayers})</h2>
                {isHost && room.players.length < room.maxPlayers && (
                  <div className="flex items-center gap-2">
                    <select
                      value={botDiff}
                      onChange={(e) => setBotDiff(e.target.value as BotDifficulty)}
                      className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                    >
                      <option value="easy">Easy Bot</option>
                      <option value="normal">Normal Bot</option>
                      <option value="hard">Hard Bot</option>
                      <option value="expert">Expert Bot</option>
                    </select>
                    <button
                      onClick={handleAddBot}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Bot hinzufügen
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.players.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-full bg-slate-800 flex items-center justify-center text-xl ring-2 shrink-0 ${getFrameClass(
                          p.frame
                        )}`}
                      >
                        {p.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm truncate">{p.name}</span>
                          {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          {p.isBot && <Bot className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {p.isBot && isHost ? (
                            <select
                              value={p.difficulty ?? 'normal'}
                              onChange={(e) => handleChangeBotDifficulty(p.id, e.target.value as BotDifficulty)}
                              className="bg-slate-950 border border-white/15 rounded px-1.5 py-0.5 text-[10px] font-bold"
                            >
                              <option value="easy">Easy</option>
                              <option value="normal">Normal</option>
                              <option value="hard">Hard</option>
                              <option value="expert">Expert</option>
                            </select>
                          ) : (
                            <span className="text-[11px] text-emerald-400 font-semibold">Bereit</span>
                          )}
                          {rules.teamsEnabled && (
                            <button
                              onClick={() => isHost && handleToggleTeam(p.id)}
                              className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                                p.team === 'A' ? 'bg-blue-500/30 text-blue-200' : 'bg-rose-500/30 text-rose-200'
                              }`}
                            >
                              Team {p.team ?? 'A'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {isHost && p.id !== room.hostId && (
                      <button
                        onClick={() => handleRemovePlayer(p.id)}
                        className="p-2 rounded-lg text-white/40 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Mode & Rules Card */}
            <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h2 className="font-black text-lg">Spielmodus & Regeln</h2>
                {isHost && room.modeId !== 'custom' && (
                  <select
                    value={room.modeId}
                    onChange={(e) => handleModeChange(e.target.value as GameModeId)}
                    className="bg-slate-950 border border-white/15 rounded-xl px-3 py-1.5 text-sm font-bold"
                  >
                    {GAME_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className={`p-4 rounded-2xl bg-gradient-to-br ${mode.gradient} mb-4`}>
                <div className="font-black text-xl">{rules.name}</div>
                <p className="text-xs text-white/90 mt-1">{rules.description}</p>
              </div>

              <div className="flex flex-wrap gap-2 text-xs mb-5">
                <span className="px-2.5 py-1 rounded-lg bg-white/10">Startkarten: {rules.startingCards}</span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10">Stapeln: {rules.stacking ? 'An' : 'Aus'}</span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10">7-0: {rules.sevenZeroRule ? 'An' : 'Aus'}</span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10">Jump-In: {rules.jumpIn ? 'An' : 'Aus'}</span>
                {rules.turnTimerSeconds > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-200">
                    Timer: {rules.turnTimerSeconds}s
                  </span>
                )}
                {rules.eliminationLimit > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-200">
                    Limit: {rules.eliminationLimit}
                  </span>
                )}
              </div>

              <button
                onClick={onStartGame}
                disabled={!canStart}
                className={`w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition cursor-pointer ${
                  canStart
                    ? 'bg-gradient-to-r from-red-500 via-amber-400 to-orange-500 text-slate-950 shadow-xl hover:brightness-110'
                    : 'bg-white/10 text-white/40 cursor-not-allowed'
                }`}
              >
                <Play className="w-6 h-6 fill-slate-950" />
                {canStart ? 'SPIEL STARTEN' : `Mind. ${rules.minPlayers} Spieler benötigt`}
              </button>
            </div>
          </div>

          {/* Right col: Lobby Chat */}
          <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 backdrop-blur-md flex flex-col max-h-[540px]">
            <h2 className="font-black text-lg mb-3">Lobby-Chat</h2>
            <div className="flex-1 overflow-y-auto space-y-2 mb-3 pr-1">
              {room.chat.map((m) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-white/5 text-xs">
                  <span className="font-bold text-amber-300">{m.sender}: </span>
                  <span className="text-white/85">{m.text}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Nachricht schreiben..."
                className="flex-1 bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-400"
              />
              <button
                onClick={handleSendChat}
                className="p-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
