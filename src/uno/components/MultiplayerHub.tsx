import React, { useEffect, useState } from 'react';
import { ArrowLeft, Globe, Lock, Plus, RefreshCw, Search, Users, Zap } from 'lucide-react';
import { GAME_MODES, getModeMeta } from '../modes';
import { getBgThemeClass } from '../cosmetics';
import {
  findRoomByCode,
  getPublicRoomsRegistry,
  getSimulatedPublicLobbies,
  subscribeToRooms,
} from '../multiplayer';
import { GameModeId, PlayerProfile, RoomState } from '../types';

interface MultiplayerHubProps {
  profile: PlayerProfile;
  onBack: () => void;
  onCreateRoom: (modeId: GameModeId, isPublic: boolean) => void;
  onJoinRoom: (room: RoomState) => void;
  onQuickMatch: () => void;
}

export const MultiplayerHub: React.FC<MultiplayerHubProps> = ({
  profile,
  onBack,
  onCreateRoom,
  onJoinRoom,
  onQuickMatch,
}) => {
  const [selectedMode, setSelectedMode] = useState<GameModeId>('classic');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [rooms, setRooms] = useState<RoomState[]>([]);

  const refreshRooms = () => {
    const local = getPublicRoomsRegistry();
    const sim = getSimulatedPublicLobbies();
    const merged = [...local, ...sim.filter((s) => !local.some((l) => l.code === s.code))];
    setRooms(merged);
  };

  useEffect(() => {
    refreshRooms();
    const unsub = subscribeToRooms(() => refreshRooms());
    return unsub;
  }, []);

  const handleJoinByCode = () => {
    setError('');
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setError('Bitte gib einen Einladungscode ein.');
      return;
    }
    const found =
      findRoomByCode(code) ?? getSimulatedPublicLobbies().find((r) => r.code === code) ?? null;
    if (!found) {
      setError(`Raum "${code}" wurde nicht gefunden. Prüfe den Code oder erstelle einen neuen Raum.`);
      return;
    }
    onJoinRoom(found);
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white p-4 sm:p-6 overflow-y-auto`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Multiplayer</h1>
              <p className="text-xs sm:text-sm text-white/60">
                Erstelle private Räume mit Code, tritt Lobbys bei oder starte Quick Matchmaking.
              </p>
            </div>
          </div>

          <button
            onClick={onQuickMatch}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-sm shadow-lg hover:brightness-110 cursor-pointer transition"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            Schnelles Spiel (Matchmaking)
          </button>
        </div>

        {/* Create & Join Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          {/* Create Room Card */}
          <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2 font-black text-lg mb-3">
              <Plus className="w-5 h-5 text-amber-400" />
              Neuen Raum erstellen
            </div>
            <label className="block text-xs text-white/60 mb-1.5 font-semibold">Spielmodus wählen</label>
            <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value as GameModeId)}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white mb-4"
            >
              {GAME_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.tagline}
                </option>
              ))}
            </select>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => onCreateRoom(selectedMode, false)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm cursor-pointer transition"
              >
                <Lock className="w-4 h-4" />
                Privater Raum
              </button>
              <button
                onClick={() => onCreateRoom(selectedMode, true)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer transition"
              >
                <Globe className="w-4 h-4" />
                Öffentliche Lobby
              </button>
            </div>
          </div>

          {/* Join by Code Card */}
          <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 font-black text-lg mb-3">
                <Search className="w-5 h-5 text-cyan-400" />
                Mit Einladungscode beitreten
              </div>
              <p className="text-xs text-white/60 mb-4">
                Gib den 6-stelligen Raumcode deiner Freunde ein (synchronisiert auch live zwischen Browser-Tabs!).
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  maxLength={6}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="z.B. UNO7K2"
                  className="flex-1 bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-base font-black tracking-widest uppercase text-center focus:outline-none focus:border-cyan-400"
                />
                <button
                  onClick={handleJoinByCode}
                  className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer transition"
                >
                  Beitreten
                </button>
              </div>
              {error && <p className="text-xs text-rose-400 mt-2 font-semibold">{error}</p>}
            </div>
          </div>
        </div>

        {/* Public Lobbies List */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              Öffentliche Lobbys ({rooms.length})
            </h2>
            <button
              onClick={refreshRooms}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Aktualisieren
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pb-10">
            {rooms.map((room) => {
              const mode = getModeMeta(room.modeId);
              const full = room.players.length >= room.maxPlayers;
              return (
                <div
                  key={room.code}
                  className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/75 border border-white/10 hover:border-white/25 backdrop-blur-md transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base truncate">{room.name}</span>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono text-white/70">
                        {room.code}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-white/65">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: mode.accentColor }}
                      />
                      <span>{mode.name}</span>
                      <span>•</span>
                      <span>
                        {room.players.length}/{room.maxPlayers} Spieler
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onJoinRoom(room)}
                    disabled={full}
                    className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer shrink-0 ${
                      full
                        ? 'bg-white/10 text-white/30 cursor-not-allowed'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {full ? 'Voll' : 'Beitreten'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
