import React, { useEffect, useState } from 'react';
import {
  AppScreen,
  BotDifficulty,
  GameModeId,
  GameSettings,
  GameState,
  PlayerProfile,
  RoomState,
  RuleSet,
} from './uno/types';
import { getModeMeta } from './uno/modes';
import { createInitialGameState } from './uno/engine';
import {
  applyMatchResult,
  loadActiveRoom,
  loadProfile,
  loadSettings,
  resetAllData,
  saveActiveRoom,
  saveProfile,
  saveSettings,
} from './uno/storage';
import {
  broadcastRoom,
  createBotLobbyPlayer,
  createRoom,
  profileToLobbyPlayer,
  subscribeToRooms,
} from './uno/multiplayer';
import { sound, updateAudioSettings } from './uno/audio';
import { MainMenu } from './uno/components/MainMenu';
import { GameModesView } from './uno/components/GameModesView';
import { CustomGameEditor } from './uno/components/CustomGameEditor';
import { MultiplayerHub } from './uno/components/MultiplayerHub';
import { LobbyView } from './uno/components/LobbyView';
import { GameTable } from './uno/components/GameTable';
import { ProfileView } from './uno/components/ProfileView';
import { CollectionView } from './uno/components/CollectionView';
import { SettingsView } from './uno/components/SettingsView';

export function App() {
  const [screen, setScreen] = useState<AppScreen>('menu');
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [activeRoom, setActiveRoom] = useState<RoomState | null>(() => loadActiveRoom());
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [lastPlayConfig, setLastPlayConfig] = useState<{
    modeId: GameModeId;
    customRules?: RuleSet;
    botCount: number;
    difficulty: BotDifficulty;
  }>({ modeId: 'classic', botCount: 3, difficulty: 'normal' });

  // Sync audio settings whenever changed
  useEffect(() => {
    updateAudioSettings(settings.masterVolume, settings.sfxVolume, settings.sfxEnabled);
  }, [settings]);

  // Listen for live room updates across browser tabs
  useEffect(() => {
    const unsub = subscribeToRooms((updated) => {
      setActiveRoom((curr) => {
        if (!curr || curr.code !== updated.code) return curr;
        if (updated.gameState) {
          setGameState(updated.gameState);
        }
        return updated;
      });
    });
    return unsub;
  }, []);

  const updateProfile = (next: PlayerProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  const updateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const startDirectMatch = (
    modeId: GameModeId,
    botCount = 3,
    difficulty: BotDifficulty = 'normal',
    customRules?: RuleSet
  ) => {
    const mode = getModeMeta(modeId);
    const rules = customRules ?? mode.defaultRules;
    const clampedBots = Math.max(rules.minPlayers - 1, Math.min(botCount, rules.maxPlayers - 1));

    const human = profileToLobbyPlayer(profile, true, rules.teamsEnabled ? 'A' : undefined);
    const players = [human];
    for (let i = 0; i < clampedBots; i++) {
      const team = rules.teamsEnabled ? (i % 2 === 0 ? 'B' : 'A') : undefined;
      players.push(createBotLobbyPlayer(i, difficulty, team));
    }

    const initial = createInitialGameState(
      players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        frame: p.frame,
        title: p.title,
        isBot: p.isBot,
        difficulty: p.difficulty,
        team: p.team,
        connected: true,
        isHost: p.isHost,
        ready: true,
      })),
      rules
    );

    setLastPlayConfig({ modeId, customRules, botCount: clampedBots, difficulty });
    setGameState(initial);
    setScreen('game');
    sound.click();
  };

  const startFromRoom = (room: RoomState) => {
    const mode = getModeMeta(room.modeId);
    const rules = room.customRules ?? mode.defaultRules;
    const initial = createInitialGameState(
      room.players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        frame: p.frame,
        title: p.title,
        isBot: p.isBot,
        difficulty: p.difficulty,
        team: p.team,
        connected: p.connected,
        isHost: p.isHost,
        ready: p.ready,
      })),
      rules
    );

    const updatedRoom: RoomState = {
      ...room,
      status: 'playing',
      gameState: initial,
    };
    setActiveRoom(updatedRoom);
    saveActiveRoom(updatedRoom);
    broadcastRoom(updatedRoom);
    setGameState(initial);
    setScreen('game');
    sound.click();
  };

  const handleCreateRoom = (modeId: GameModeId, isPublic: boolean, customRules?: RuleSet) => {
    const room = createRoom(profile, modeId, isPublic, customRules, 3, 'normal');
    setActiveRoom(room);
    saveActiveRoom(room);
    setScreen('lobby');
    sound.click();
  };

  const handleJoinRoom = (room: RoomState) => {
    const alreadyIn = room.players.some((p) => p.id === profile.id);
    const updatedPlayers = alreadyIn
      ? room.players
      : [
          ...room.players.slice(0, room.maxPlayers - 1),
          profileToLobbyPlayer(profile, false, undefined),
        ];
    const nextRoom: RoomState = {
      ...room,
      players: updatedPlayers,
      hostId: room.hostId.startsWith('sim_') ? profile.id : room.hostId,
      chat: [
        ...room.chat,
        {
          id: `join_${Date.now()}`,
          sender: 'System',
          text: `${profile.name} ist der Lobby beigetreten.`,
          timestamp: Date.now(),
        },
      ],
    };
    setActiveRoom(nextRoom);
    saveActiveRoom(nextRoom);
    broadcastRoom(nextRoom);
    setScreen('lobby');
    sound.click();
  };

  const handleUpdateRoom = (next: RoomState) => {
    setActiveRoom(next);
    saveActiveRoom(next);
    broadcastRoom(next);
  };

  const handleGameStateChange = (nextState: GameState) => {
    setGameState(nextState);
    if (activeRoom) {
      const updatedRoom: RoomState = {
        ...activeRoom,
        status: nextState.phase === 'game_over' ? 'finished' : 'playing',
        gameState: nextState,
      };
      setActiveRoom(updatedRoom);
      saveActiveRoom(updatedRoom);
      broadcastRoom(updatedRoom);
    }
  };

  const handleGameFinished = (finalState: GameState) => {
    const localPlayer =
      finalState.players.find((p) => p.id === profile.id) ?? finalState.players[0];
    const won =
      finalState.winnerId === localPlayer?.id ||
      Boolean(finalState.winningTeam && localPlayer?.team === finalState.winningTeam);
    const xpEarned = won ? 120 : 45;
    const coinsEarned = won ? 80 + Math.min(60, finalState.maxStackReached * 3) : 25;
    const durationSeconds = Math.max(
      1,
      Math.round(((finalState.finishedAt ?? Date.now()) - finalState.startedAt) / 1000)
    );

    const updated = applyMatchResult(
      profile,
      {
        modeId: finalState.rules.modeId,
        modeName: finalState.rules.name,
        won,
        placement: won ? 1 : 2,
        totalPlayers: finalState.players.length,
        cardsPlayed: finalState.localStats.cardsPlayed,
        penaltiesDealt: finalState.localStats.penaltiesDealt,
        maxStack: finalState.maxStackReached,
        xpEarned,
        coinsEarned,
      },
      {
        unoCalls: finalState.localStats.unoCalls,
        challengesCompleted: finalState.localStats.challengesCompleted,
        durationSeconds,
      }
    );
    setProfile(updated);
  };

  const handleResetData = () => {
    const fresh = resetAllData();
    setProfile(fresh.profile);
    setSettings(fresh.settings);
    setActiveRoom(null);
    setGameState(null);
  };

  const navigate = (next: AppScreen) => {
    sound.click();
    setScreen(next);
  };

  switch (screen) {
    case 'modes':
      return (
        <GameModesView
          profile={profile}
          onBack={() => navigate('menu')}
          onPlayMode={(modeId, botCount, diff) => startDirectMatch(modeId, botCount, diff)}
          onCreateLobby={(modeId) => handleCreateRoom(modeId, false)}
        />
      );
    case 'custom':
      return (
        <CustomGameEditor
          profile={profile}
          onBack={() => navigate('menu')}
          onPlayCustom={(rules) => startDirectMatch('custom', 3, 'normal', rules)}
          onCreateCustomLobby={(rules) => handleCreateRoom('custom', false, rules)}
        />
      );
    case 'multiplayer':
      return (
        <MultiplayerHub
          profile={profile}
          onBack={() => navigate('menu')}
          onCreateRoom={(modeId, isPublic) => handleCreateRoom(modeId, isPublic)}
          onJoinRoom={handleJoinRoom}
          onQuickMatch={() => startDirectMatch('classic', 3, 'normal')}
        />
      );
    case 'lobby':
      if (!activeRoom) {
        return (
          <MainMenu
            profile={profile}
            activeRoom={null}
            onNavigate={navigate}
            onQuickPlay={() => startDirectMatch('classic', 3, 'normal')}
            onReconnect={() => {}}
          />
        );
      }
      return (
        <LobbyView
          room={activeRoom}
          profile={profile}
          onUpdateRoom={handleUpdateRoom}
          onStartGame={() => startFromRoom(activeRoom)}
          onLeave={() => {
            setActiveRoom(null);
            saveActiveRoom(null);
            navigate('multiplayer');
          }}
        />
      );
    case 'game':
      if (!gameState) {
        return (
          <MainMenu
            profile={profile}
            activeRoom={activeRoom}
            onNavigate={navigate}
            onQuickPlay={() => startDirectMatch('classic', 3, 'normal')}
            onReconnect={() => {}}
          />
        );
      }
      return (
        <GameTable
          key={gameState.id}
          initialState={gameState}
          profile={profile}
          settings={settings}
          onStateChange={handleGameStateChange}
          onGameFinished={handleGameFinished}
          onExit={() => {
            setGameState(null);
            navigate('menu');
          }}
          onPlayAgain={() => {
            if (activeRoom) startFromRoom(activeRoom);
            else
              startDirectMatch(
                lastPlayConfig.modeId,
                lastPlayConfig.botCount,
                lastPlayConfig.difficulty,
                lastPlayConfig.customRules
              );
          }}
          onBackToLobby={
            activeRoom
              ? () => {
                  const waiting = { ...activeRoom, status: 'waiting' as const, gameState: undefined };
                  handleUpdateRoom(waiting);
                  setGameState(null);
                  navigate('lobby');
                }
              : undefined
          }
        />
      );
    case 'profile':
      return (
        <ProfileView
          profile={profile}
          onBack={() => navigate('menu')}
          onUpdateProfile={updateProfile}
        />
      );
    case 'collection':
      return (
        <CollectionView
          profile={profile}
          onBack={() => navigate('menu')}
          onUpdateProfile={updateProfile}
        />
      );
    case 'settings':
      return (
        <SettingsView
          profile={profile}
          settings={settings}
          onBack={() => navigate('menu')}
          onUpdateSettings={updateSettings}
          onResetData={handleResetData}
        />
      );
    case 'menu':
    default:
      return (
        <MainMenu
          profile={profile}
          activeRoom={activeRoom}
          onNavigate={navigate}
          onQuickPlay={() => startDirectMatch('classic', 3, 'normal')}
          onReconnect={() => {
            if (activeRoom?.gameState) {
              setGameState(activeRoom.gameState);
              setScreen('game');
            }
          }}
        />
      );
  }
}

export default App;
