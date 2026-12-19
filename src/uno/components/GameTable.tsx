import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Clock,
  Info,
  MessageSquare,
  RotateCcw,
  RotateCw,
  ScrollText,
  Smile,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  COLOR_HEX,
  COLOR_LABELS_DE,
  callUno,
  canPlayCard,
  catchUno,
  drawCard,
  findJumpInCard,
  getEffectiveFace,
  getSideColors,
  handleTimeout,
  passTurn,
  playCard,
  sendEmote,
  sortHand,
} from '../engine';
import { decideBotMove } from '../bot';
import { sound } from '../audio';
import { EMOTES, getTableThemeClass } from '../cosmetics';
import { Card, CardColor, GameSettings, GameState, PlayerProfile } from '../types';
import { CardBack, UnoCard } from './UnoCard';
import { AvatarBadge } from './AvatarBadge';

interface GameTableProps {
  initialState: GameState;
  profile: PlayerProfile;
  settings: GameSettings;
  onStateChange?: (state: GameState) => void;
  onGameFinished: (finalState: GameState) => void;
  onExit: () => void;
  onPlayAgain: () => void;
  onBackToLobby?: () => void;
}

export const GameTable: React.FC<GameTableProps> = ({
  initialState,
  profile,
  settings,
  onStateChange,
  onGameFinished,
  onExit,
  onPlayAgain,
  onBackToLobby,
}) => {
  const [state, setState] = useState<GameState>(initialState);
  const [autoSort, setAutoSort] = useState(settings.autoSortHand);
  const [showRules, setShowRules] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showEmotes, setShowEmotes] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const finishedReportedRef = useRef(false);
  const lastBannerIdRef = useRef<string | null>(null);

  const localPlayerIndex = state.players.findIndex((p) => p.id === profile.id);
  const localPlayer = localPlayerIndex >= 0 ? state.players[localPlayerIndex] : state.players[0];
  const currentPlayer = state.players[state.currentPlayerIndex];
  const isMyTurn = currentPlayer?.id === localPlayer?.id;
  const topCard = state.discardPile[state.discardPile.length - 1];
  const jumpInCard = localPlayer ? findJumpInCard(localPlayer, state) : null;

  const commitState = (next: GameState) => {
    setState(next);
    onStateChange?.(next);
  };

  // Trigger audio & reaction banner animations on new actions
  useEffect(() => {
    if (state.reactionBanner && state.reactionBanner.id !== lastBannerIdRef.current) {
      lastBannerIdRef.current = state.reactionBanner.id;
      setBannerVisible(true);
      const t = setTimeout(() => setBannerVisible(false), settings.animationSpeed === 'fast' ? 1100 : 1700);
      return () => clearTimeout(t);
    }
  }, [state.reactionBanner, settings.animationSpeed]);

  // Report game over once
  useEffect(() => {
    if (state.phase === 'game_over' && !finishedReportedRef.current) {
      finishedReportedRef.current = true;
      const won =
        state.winnerId === localPlayer?.id ||
        Boolean(state.winningTeam && localPlayer?.team === state.winningTeam);
      if (won) sound.victory();
      else sound.defeat();
      onGameFinished(state);
    }
  }, [state, localPlayer?.id, localPlayer?.team, onGameFinished]);

  // Bot turn scheduler
  useEffect(() => {
    if (state.phase !== 'playing') return;
    if (!currentPlayer || !currentPlayer.isBot || currentPlayer.eliminated) return;

    const baseDelay =
      settings.animationSpeed === 'fast' ? 420 : settings.animationSpeed === 'dramatic' ? 1100 : 750;
    const delay = baseDelay + Math.random() * 260;

    const timer = setTimeout(() => {
      const decision = decideBotMove(state, currentPlayer);
      let next = state;
      if (decision.shouldCallUno) {
        next = callUno(next, currentPlayer.id, false);
        sound.uno();
      }
      if (decision.action === 'play' && decision.cardId) {
        next = playCard(next, currentPlayer.id, decision.cardId, {
          chosenColor: decision.chosenColor,
          targetPlayerId: decision.targetPlayerId,
        });
        playActionSound(next);
      } else if (decision.action === 'pass') {
        next = passTurn(next, currentPlayer.id);
      } else {
        const hadPenalty = next.pendingDraw;
        next = drawCard(next, currentPlayer.id);
        if (hadPenalty > 0) sound.penalty(hadPenalty);
        else sound.cardDraw();
      }
      commitState(next);
    }, delay);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentPlayerIndex, state.turnCount, state.hasDrawnThisTurn, state.phase, state.pendingDraw]);

  // Turn timer (Speed, Survival, or Custom timer)
  useEffect(() => {
    const limit = state.rules.turnTimerSeconds;
    if (limit <= 0 || state.phase === 'game_over') {
      setSecondsLeft(null);
      return;
    }

    const update = () => {
      const elapsed = (Date.now() - state.turnStartedAt) / 1000;
      const remain = Math.max(0, Math.ceil(limit - elapsed));
      setSecondsLeft(remain);
      if (remain <= 3 && remain > 0 && isMyTurn) {
        sound.timerTick();
      }
      if (remain === 0 && isMyTurn && currentPlayer && !currentPlayer.isBot) {
        const next = handleTimeout(state, currentPlayer.id);
        sound.cardDraw();
        commitState(next);
      }
    };

    update();
    const interval = setInterval(update, 500);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.turnStartedAt, state.rules.turnTimerSeconds, state.phase, isMyTurn, currentPlayer?.id]);

  // Play sound based on lastAction
  function playActionSound(s: GameState) {
    const act = s.lastAction;
    if (!act) {
      sound.cardPlay();
      return;
    }
    switch (act.type) {
      case 'skip': sound.skip(); break;
      case 'reverse': sound.reverse(); break;
      case 'flip': sound.flip(); break;
      case 'penalty': sound.penalty(s.pendingDraw || act.amount || 2); break;
      case 'chaos': sound.chaos(); break;
      case 'eliminate': sound.eliminate(); break;
      default: sound.cardPlay(); break;
    }
  }

  const handleCardClick = (card: Card) => {
    if (!localPlayer) return;
    if (jumpInCard && jumpInCard.id === card.id && !isMyTurn) {
      const next = playCard(state, localPlayer.id, card.id, { isLocalHuman: true, isJumpIn: true });
      playActionSound(next);
      commitState(next);
      return;
    }
    if (!isMyTurn || state.phase !== 'playing') return;
    if (!canPlayCard(card, state, localPlayer)) return;
    const next = playCard(state, localPlayer.id, card.id, { isLocalHuman: true });
    if (next.phase === 'playing') {
      playActionSound(next);
    } else {
      sound.click();
    }
    commitState(next);
  };

  const handleChooseColor = (color: CardColor) => {
    if (!state.pendingColorCardId || !localPlayer) return;
    const next = playCard(state, localPlayer.id, state.pendingColorCardId, {
      chosenColor: color,
      isLocalHuman: true,
    });
    sound.colorChange();
    playActionSound(next);
    commitState(next);
  };

  const handleChooseTarget = (targetId: string) => {
    if (!state.pendingTarget || !localPlayer) return;
    const next = playCard(state, localPlayer.id, state.pendingTarget.cardId, {
      chosenColor: state.pendingTarget.chosenColor,
      targetPlayerId: targetId,
      isLocalHuman: true,
    });
    playActionSound(next);
    commitState(next);
  };

  const handleDraw = () => {
    if (!isMyTurn || !localPlayer || state.phase !== 'playing') return;
    const hadPenalty = state.pendingDraw;
    const next = drawCard(state, localPlayer.id);
    if (hadPenalty > 0) sound.penalty(hadPenalty);
    else sound.cardDraw();
    commitState(next);
  };

  const handlePass = () => {
    if (!isMyTurn || !localPlayer || !state.hasDrawnThisTurn) return;
    const next = passTurn(state, localPlayer.id);
    sound.click();
    commitState(next);
  };

  const handleUno = () => {
    if (!localPlayer) return;
    const next = callUno(state, localPlayer.id, true);
    sound.uno();
    commitState(next);
  };

  const handleCatchUno = (targetId: string) => {
    if (!localPlayer) return;
    const next = catchUno(state, localPlayer.id, targetId);
    sound.penalty(state.rules.unoCallPenalty);
    commitState(next);
  };

  const handleSendEmote = (emoji: string) => {
    if (!localPlayer) return;
    const next = sendEmote(state, localPlayer.id, emoji);
    sound.click();
    commitState(next);
    setShowEmotes(false);
  };

  const handleLeave = () => {
    if (settings.confirmLeave && state.phase !== 'game_over') {
      if (!window.confirm('Möchtest du die laufende Partie wirklich verlassen?')) return;
    }
    onExit();
  };

  const displayedHand = useMemo(() => {
    if (!localPlayer) return [];
    return autoSort ? sortHand(localPlayer.hand, state.side) : localPlayer.hand;
  }, [localPlayer, autoSort, state.side]);

  // Opponents positioned clockwise excluding local player
  const opponents = useMemo(() => {
    const res = [];
    const total = state.players.length;
    const startIdx = localPlayerIndex >= 0 ? localPlayerIndex : 0;
    for (let i = 1; i < total; i++) {
      res.push(state.players[(startIdx + i) % total]);
    }
    return res;
  }, [state.players, localPlayerIndex]);

  const myChallenge = localPlayer ? state.challenges[localPlayer.id] : undefined;
  const activeHex = COLOR_HEX[state.currentColor];
  const canCallUnoNow = Boolean(localPlayer && localPlayer.hand.length <= 2 && !localPlayer.saidUno);
  const myEmote = localPlayer ? state.emoteBubbles[localPlayer.id] : undefined;
  const showMyEmote = myEmote && Date.now() - myEmote.timestamp < 3200;

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex flex-col justify-between relative text-white bg-gradient-to-br ${
        state.side === 'dark'
          ? 'from-[#1a0526] via-[#0e0720] to-[#29061d]'
          : getTableThemeClass(profile.equipped.tableTheme)
      } transition-colors duration-700`}
    >
      {/* Ambient Color Glow matching current active color */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25 transition-all duration-500"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${activeHex}, transparent 58%)`,
        }}
      />

      {/* Top HUD Bar */}
      <header className="relative z-20 flex items-center justify-between px-3 sm:px-5 pt-3 gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={handleLeave}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/35 hover:bg-black/55 border border-white/15 text-xs font-bold cursor-pointer backdrop-blur-md transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Menü</span>
          </button>

          <div className="px-3 py-1.5 rounded-xl bg-black/35 border border-white/10 backdrop-blur-md flex items-center gap-2">
            <span className="font-black text-xs sm:text-sm tracking-wide">{state.rules.name}</span>
            {state.rules.flipEnabled && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                  state.side === 'dark'
                    ? 'bg-fuchsia-500/30 text-fuchsia-200 border border-fuchsia-400/40'
                    : 'bg-cyan-500/30 text-cyan-200 border border-cyan-400/40'
                }`}
              >
                {state.side === 'dark' ? 'Dunkel' : 'Hell'}
              </span>
            )}
          </div>
        </div>

        {/* Center active badges (timer / pending stack) */}
        <div className="flex items-center gap-2">
          {secondsLeft !== null && (
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black backdrop-blur-md ${
                secondsLeft <= 3
                  ? 'bg-red-500/35 border-red-400 text-red-100 animate-pulse'
                  : 'bg-black/35 border-white/15 text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {secondsLeft}s
            </div>
          )}
          {state.rules.eliminationLimit > 0 && (
            <div className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-950/60 border border-rose-500/35 text-[11px] font-bold text-rose-200">
              Limit: {state.rules.eliminationLimit}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setAutoSort((v) => !v)}
            title="Hand sortieren"
            className={`p-2 rounded-xl border cursor-pointer backdrop-blur-md transition ${
              autoSort ? 'bg-amber-400/25 border-amber-400/50 text-amber-200' : 'bg-black/35 border-white/15 text-white/75 hover:bg-black/55'
            }`}
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowRules((v) => !v)}
            title="Aktive Regeln"
            className="p-2 rounded-xl bg-black/35 hover:bg-black/55 border border-white/15 text-white/85 cursor-pointer backdrop-blur-md"
          >
            <Info className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowLog((v) => !v)}
            title="Spielverlauf"
            className="p-2 rounded-xl bg-black/35 hover:bg-black/55 border border-white/15 text-white/85 cursor-pointer backdrop-blur-md"
          >
            <ScrollText className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Opponents Row */}
      <div className="relative z-10 px-2 sm:px-6 pt-2 flex items-start justify-center gap-2 sm:gap-5 flex-wrap">
        {opponents.map((opp) => {
          const isTurn = currentPlayer?.id === opp.id;
          const canCatch =
            state.unoCatchWindowPlayerId === opp.id && opp.hand.length === 1 && !opp.saidUno;
          const bubble = state.emoteBubbles[opp.id];
          const showBubble = bubble && Date.now() - bubble.timestamp < 3200;

          return (
            <div
              key={opp.id}
              className={`relative flex items-center gap-2.5 px-3 py-2 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                opp.eliminated
                  ? 'opacity-40 grayscale bg-black/30 border-white/10'
                  : isTurn
                  ? 'bg-white/15 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.4)] scale-105'
                  : 'bg-black/35 border-white/12'
              }`}
            >
              {/* Emote Bubble */}
              {showBubble && (
                <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-md bg-white text-zinc-950 text-[10px] font-black uppercase tracking-wider shadow-lg z-30">
                  {bubble.emote}
                </div>
              )}

              <div className="relative">
                <AvatarBadge avatar={opp.avatar} frame={opp.frame} size="md" />
                {opp.team && (
                  <span
                    className={`absolute -bottom-1 -right-1 text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                      opp.team === 'A' ? 'bg-blue-500 text-white' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {opp.team}
                  </span>
                )}
              </div>

              <div className="min-w-[70px]">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs sm:text-sm truncate max-w-[90px]">{opp.name}</span>
                  {opp.hand.length === 1 && !opp.eliminated && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[9px] animate-pulse">
                      UNO!
                    </span>
                  )}
                </div>

                {/* Mini card fan + count */}
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex -space-x-2">
                    {Array.from({ length: Math.min(5, opp.hand.length) }).map((_, idx) => (
                      <div
                        key={idx}
                        className="w-3.5 h-5 rounded-sm bg-gradient-to-br from-red-500 to-rose-700 border border-white/70 shadow"
                      />
                    ))}
                  </div>
                  <span
                    className={`text-xs font-black ${
                      state.rules.eliminationLimit > 0 && opp.hand.length >= state.rules.eliminationLimit - 4
                        ? 'text-red-400 animate-pulse'
                        : 'text-white/90'
                    }`}
                  >
                    {opp.eliminated ? 'RAUS' : `${opp.hand.length}`}
                  </span>
                </div>
              </div>

              {canCatch && (
                <button
                  onClick={() => handleCatchUno(opp.id)}
                  className="ml-1 px-2 py-1 rounded-lg bg-red-500 hover:bg-red-400 text-white font-black text-[10px] uppercase animate-bounce cursor-pointer shadow"
                >
                  Erwischen!
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Center Table Arena */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        {/* Challenge Card (Challenge Mode) */}
        {myChallenge && !myChallenge.completed && (
          <div className="hidden lg:flex absolute left-5 top-1/2 -translate-y-1/2 w-52 flex-col gap-1.5 p-3.5 rounded-2xl bg-teal-950/75 border border-teal-400/40 backdrop-blur-md shadow-xl">
            <div className="flex items-center gap-1.5 text-teal-300 font-black text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Challenge
            </div>
            <div className="font-bold text-sm">{myChallenge.title}</div>
            <div className="text-xs text-white/75">{myChallenge.description}</div>
            <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-teal-400 to-amber-300 transition-all"
                style={{ width: `${Math.min(100, (myChallenge.progress / myChallenge.target) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-white/60">
              <span>{myChallenge.progress} / {myChallenge.target}</span>
              <span className="text-amber-300">{myChallenge.rewardText}</span>
            </div>
          </div>
        )}

        {/* Direction Ring + Piles */}
        <div className="relative flex items-center justify-center gap-6 sm:gap-10 p-8 sm:p-12 rounded-full">
          {/* Outer Rotating Direction Ring */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed transition-colors duration-500"
            style={{
              borderColor: `${activeHex}77`,
              animation: settings.reduceMotion ? 'none' : `spin ${state.direction === 1 ? '22s' : '22s'} linear infinite ${state.direction === -1 ? 'reverse' : ''}`,
            }}
          />

          {/* Draw Pile */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={handleDraw}
              disabled={!isMyTurn || state.phase !== 'playing' || state.hasDrawnThisTurn}
              className={`relative transition-transform duration-200 focus:outline-none ${
                isMyTurn && state.phase === 'playing' && !state.hasDrawnThisTurn
                  ? 'hover:scale-105 cursor-pointer'
                  : 'opacity-80 cursor-default'
              }`}
            >
              {/* Stacked deck depth */}
              <div className="absolute -bottom-1 -right-1 opacity-75">
                <CardBack cardBack={profile.equipped.cardBack} size="lg" />
              </div>
              <CardBack cardBack={profile.equipped.cardBack} size="lg" className="relative z-10" />
              {state.pendingDraw > 0 && isMyTurn && (
                <div className="absolute inset-0 z-20 rounded-2xl bg-red-600/80 border-2 border-amber-300 flex flex-col items-center justify-center animate-pulse">
                  <span className="font-black text-2xl text-white">+{state.pendingDraw}</span>
                  <span className="text-[10px] font-bold uppercase text-amber-200">Ziehen</span>
                </div>
              )}
            </button>
            <span className="text-[11px] font-bold text-white/65">
              Stapel ({state.drawPile.length})
            </span>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative">
              {state.discardPile.slice(-3).map((card, i, arr) => (
                <div
                  key={card.id}
                  style={{
                    transform: `rotate(${card.rotation ?? 0}deg)`,
                    position: i === arr.length - 1 ? 'relative' : 'absolute',
                    inset: 0,
                    zIndex: i,
                  }}
                >
                  <UnoCard
                    card={card}
                    side={state.side}
                    cardDesign={profile.equipped.cardDesign}
                    size="lg"
                  />
                </div>
              ))}
              {/* Active Penalty Badge */}
              {state.pendingDraw > 0 && (
                <div className="absolute -top-4 -right-4 z-30 px-3 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-orange-500 border-2 border-amber-300 shadow-[0_0_24px_rgba(239,68,68,0.85)] animate-bounce">
                  <span className="font-black text-base text-white">+{state.pendingDraw}</span>
                </div>
              )}
            </div>

            {/* Current Color Pill */}
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/45 border border-white/15">
              <span
                className="w-3 h-3 rounded-full shadow"
                style={{ backgroundColor: activeHex }}
              />
              <span className="text-[11px] font-black uppercase tracking-wider">
                {COLOR_LABELS_DE[state.currentColor]}
              </span>
              {state.direction === 1 ? (
                <RotateCw className="w-3 h-3 text-white/70" />
              ) : (
                <RotateCcw className="w-3 h-3 text-white/70" />
              )}
            </div>
          </div>
        </div>

        {/* Floating Reaction Banner */}
        {bannerVisible && state.reactionBanner && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-40 px-6 py-2.5 rounded-2xl bg-black/75 border-2 shadow-2xl backdrop-blur-md text-center animate-bounce"
            style={{ borderColor: state.reactionBanner.color }}
          >
            <div className="font-black text-lg sm:text-2xl tracking-wider" style={{ color: state.reactionBanner.color }}>
              {state.reactionBanner.text}
            </div>
            {state.reactionBanner.subtext && (
              <div className="text-xs text-white/85 font-semibold">{state.reactionBanner.subtext}</div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Local Player Area */}
      <footer className="relative z-20 px-2 sm:px-6 pb-3 pt-1 flex flex-col items-center gap-2">
        {/* Turn / Action Status Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div
            className={`px-3.5 py-1.5 rounded-full text-xs font-black tracking-wide flex items-center gap-2 border backdrop-blur-md ${
              isMyTurn
                ? 'bg-amber-400 text-slate-950 border-white shadow-[0_0_20px_rgba(251,191,36,0.5)]'
                : 'bg-black/40 text-white/80 border-white/15'
            }`}
          >
            {isMyTurn ? (
              <>
                <Zap className="w-3.5 h-3.5 fill-slate-950" />
                {state.pendingDraw > 0
                  ? `Du bist dran! Kontern oder +${state.pendingDraw} ziehen`
                  : state.hasDrawnThisTurn
                  ? 'Gezogene Karte spielen oder Passen'
                  : 'Du bist dran!'}
              </>
            ) : (
              `${currentPlayer?.name} ist am Zug...`
            )}
          </div>

          {showMyEmote && (
            <div className="px-2.5 py-1 rounded-md bg-white text-zinc-950 text-[11px] font-black uppercase tracking-wider shadow">
              {myEmote.emote}
            </div>
          )}

          {isMyTurn && state.hasDrawnThisTurn && (
            <button
              onClick={handlePass}
              className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-bold cursor-pointer transition"
            >
              Passen
            </button>
          )}

          {jumpInCard && !isMyTurn && (
            <button
              onClick={() => handleCardClick(jumpInCard)}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg"
            >
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              Jump-In
            </button>
          )}

          <button
            onClick={handleUno}
            disabled={!canCallUnoNow}
            className={`px-5 py-1.5 rounded-full font-black text-sm tracking-wider transition cursor-pointer ${
              canCallUnoNow
                ? 'bg-gradient-to-r from-red-500 to-amber-400 text-slate-950 shadow-[0_0_24px_rgba(249,115,22,0.85)] animate-pulse scale-105'
                : 'bg-black/35 text-white/35 border border-white/10 cursor-not-allowed'
            }`}
          >
            UNO!
          </button>

          <div className="relative">
            <button
              onClick={() => setShowEmotes((v) => !v)}
              className="p-2 rounded-full bg-black/40 hover:bg-black/60 border border-white/15 text-white cursor-pointer"
              title="Reaktionen"
            >
              <Smile className="w-4 h-4" />
            </button>
            {showEmotes && (
              <div className="absolute bottom-11 right-0 grid grid-cols-4 gap-1.5 p-2 rounded-xl bg-zinc-900/95 border border-white/15 shadow-2xl z-40 w-64">
                {EMOTES.map((em) => (
                  <button
                    key={em.id}
                    onClick={() => handleSendEmote(em.short)}
                    title={em.label}
                    className={`px-2 py-1.5 rounded-lg border text-[10px] font-black tracking-wider cursor-pointer transition hover:brightness-125 ${em.color}`}
                  >
                    {em.short}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Player's Card Hand */}
        <div className="w-full max-w-6xl overflow-x-auto pb-2 pt-5 px-2">
          <div className="flex items-end justify-center min-w-max mx-auto px-4">
            {displayedHand.map((card, i) => {
              const playable =
                (isMyTurn && state.phase === 'playing' && canPlayCard(card, state, localPlayer)) ||
                (jumpInCard?.id === card.id && !isMyTurn);
              const overlap =
                displayedHand.length > 14 ? -44 : displayedHand.length > 9 ? -34 : displayedHand.length > 6 ? -20 : -8;
              return (
                <div
                  key={card.id}
                  style={{ marginLeft: i === 0 ? 0 : overlap }}
                  className="transition-all duration-200 hover:z-30"
                >
                  <UnoCard
                    card={card}
                    side={state.side}
                    cardDesign={profile.equipped.cardDesign}
                    size="md"
                    playable={settings.showPlayableHints ? playable : false}
                    dimmed={settings.showPlayableHints && isMyTurn && !playable && state.phase === 'playing'}
                    onClick={() => handleCardClick(card)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </footer>

      {/* Active Rules Popover */}
      {showRules && (
        <div className="absolute top-16 right-4 z-40 w-72 p-4 rounded-2xl bg-slate-900/95 border border-white/20 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-black text-sm">{state.rules.name}</h3>
            <button onClick={() => setShowRules(false)} className="text-xs text-white/60 hover:text-white cursor-pointer">
              ✕
            </button>
          </div>
          <p className="text-xs text-white/70 mb-3">{state.rules.description}</p>
          <div className="space-y-1 text-xs">
            <RuleRow label="Stapeln" active={state.rules.stacking} />
            <RuleRow label="Alles stapeln" active={state.rules.stackAnyPenalty} />
            <RuleRow label="7-0-Regel" active={state.rules.sevenZeroRule} />
            <RuleRow label="Jump-In" active={state.rules.jumpIn} />
            <RuleRow label="Ziehen bis passend" active={state.rules.drawUntilMatch} />
            <RuleRow label="UNO Flip (Hell/Dunkel)" active={state.rules.flipEnabled} />
            <RuleRow label="Chaos-Ereignisse" active={state.rules.chaosEvents} />
            <RuleRow label="Reverse kontert Strafe" active={state.rules.reverseHeavy} />
            {state.rules.turnTimerSeconds > 0 && (
              <div className="flex justify-between text-amber-300">
                <span>Zug-Timer</span>
                <span className="font-bold">{state.rules.turnTimerSeconds}s</span>
              </div>
            )}
            {state.rules.eliminationLimit > 0 && (
              <div className="flex justify-between text-rose-300">
                <span>Eliminierung ab</span>
                <span className="font-bold">{state.rules.eliminationLimit} Karten</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Game Log Drawer */}
      {showLog && (
        <div className="absolute top-16 right-4 z-40 w-80 max-h-96 flex flex-col rounded-2xl bg-slate-900/95 border border-white/20 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2 font-black text-sm">
              <MessageSquare className="w-4 h-4" />
              Spielverlauf
            </div>
            <button onClick={() => setShowLog(false)} className="text-xs text-white/60 hover:text-white cursor-pointer">
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5 text-xs">
            {[...state.log].reverse().map((entry) => (
              <div key={entry.id} className="px-2.5 py-1.5 rounded-lg bg-white/5 text-white/85">
                {entry.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Color Picker Modal */}
      {state.phase === 'choosing_color' && isMyTurn && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/20 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl">
            <h2 className="text-xl font-black mb-1">Farbe wählen</h2>
            <p className="text-xs text-white/60 mb-5">
              {state.side === 'dark' ? 'Dunkle Seite aktiv' : 'Welche Farbe soll weitergespielt werden?'}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {getSideColors(state.side).map((col) => (
                <button
                  key={col}
                  onClick={() => handleChooseColor(col)}
                  className="h-20 rounded-2xl font-black text-base text-white shadow-lg transition transform hover:scale-105 active:scale-95 cursor-pointer border-2 border-white/30"
                  style={{ backgroundColor: COLOR_HEX[col] }}
                >
                  {COLOR_LABELS_DE[col]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Target Player Picker Modal */}
      {state.phase === 'choosing_target' && state.pendingTarget && isMyTurn && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/20 rounded-3xl p-6 max-w-md w-full text-center shadow-2xl">
            <h2 className="text-xl font-black mb-1">
              {state.pendingTarget.type === 'targeted_draw2' ? 'Ziel für +2 wählen' : 'Mit wem Karten tauschen?'}
            </h2>
            <p className="text-xs text-white/60 mb-5">Wähle einen Mitspieler:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.players
                .filter((p) => !p.eliminated && p.id !== localPlayer?.id)
                .map((opp) => (
                  <button
                    key={opp.id}
                    onClick={() => handleChooseTarget(opp.id)}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 hover:border-amber-300 cursor-pointer transition text-left"
                  >
                    <AvatarBadge avatar={opp.avatar} frame={opp.frame} size="sm" />
                    <div>
                      <div className="font-bold text-sm">{opp.name}</div>
                      <div className="text-xs text-white/60">{opp.hand.length} Karten</div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Victory / Game Over Modal */}
      {state.phase === 'game_over' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          {(() => {
            const winner = state.players.find((p) => p.id === state.winnerId);
            const iWon =
              state.winnerId === localPlayer?.id ||
              Boolean(state.winningTeam && localPlayer?.team === state.winningTeam);
            const xpEarned = iWon ? 120 : 45;
            const coinsEarned = iWon ? 80 + Math.min(60, state.maxStackReached * 3) : 25;
            return (
              <div className="bg-slate-900/95 border border-white/20 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg mb-3">
                  <Trophy className="w-8 h-8" />
                </div>
                <h2 className={`text-3xl font-black tracking-tight ${iWon ? 'text-amber-300' : 'text-white'}`}>
                  {iWon ? 'SIEG!' : 'NIEDERLAGE'}
                </h2>
                <p className="text-sm text-white/75 mt-1 mb-5">
                  {state.winningTeam
                    ? `Team ${state.winningTeam} gewinnt die Partie!`
                    : `${winner?.name ?? 'Ein Spieler'} hat gewonnen!`}
                </p>

                <div className="grid grid-cols-2 gap-2.5 mb-5 text-left">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[11px] text-white/55">Gespielte Karten</div>
                    <div className="text-lg font-black">{state.localStats.cardsPlayed}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[11px] text-white/55">Max. Strafstapel</div>
                    <div className="text-lg font-black text-orange-400">+{state.maxStackReached}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/25">
                    <div className="text-[11px] text-amber-200/80">Belohnung</div>
                    <div className="text-lg font-black text-amber-300">+{coinsEarned} Coins</div>
                  </div>
                  <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/25">
                    <div className="text-[11px] text-cyan-200/80">Erfahrung</div>
                    <div className="text-lg font-black text-cyan-300">+{xpEarned} XP</div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    onClick={onPlayAgain}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm hover:brightness-110 cursor-pointer transition"
                  >
                    Nochmal spielen
                  </button>
                  {onBackToLobby && (
                    <button
                      onClick={onBackToLobby}
                      className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer transition"
                    >
                      Zur Lobby
                    </button>
                  )}
                  <button
                    onClick={onExit}
                    className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 font-bold text-sm cursor-pointer transition"
                  >
                    Menü
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Keep unused topCard reference clean */}
      <span className="sr-only">{topCard?.id}</span>
    </div>
  );
};

function RuleRow({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-white/70">{label}</span>
      <span className={`font-bold ${active ? 'text-emerald-400' : 'text-white/30'}`}>
        {active ? 'An' : 'Aus'}
      </span>
    </div>
  );
}
