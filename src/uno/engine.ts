import {
  ActiveChallenge,
  Card,
  CardColor,
  CardValue,
  DarkColor,
  GameLogEntry,
  GameState,
  LightColor,
  Player,
  RuleSet,
  Side,
} from './types';

export const LIGHT_COLORS: LightColor[] = ['red', 'yellow', 'green', 'blue'];
export const DARK_COLORS: DarkColor[] = ['pink', 'teal', 'orange', 'purple'];

export const COLOR_LABELS_DE: Record<CardColor, string> = {
  red: 'Rot',
  yellow: 'Gelb',
  green: 'Grün',
  blue: 'Blau',
  pink: 'Pink',
  teal: 'Türkis',
  orange: 'Orange',
  purple: 'Lila',
  wild: 'Wild',
};

export const COLOR_HEX: Record<CardColor, string> = {
  red: '#ef4444',
  yellow: '#facc15',
  green: '#22c55e',
  blue: '#3b82f6',
  pink: '#ec4899',
  teal: '#14b8a6',
  orange: '#f97316',
  purple: '#a855f7',
  wild: '#1f2937',
};

let cardUid = 1;
function uid(prefix = 'c'): string {
  return `${prefix}_${cardUid++}_${Math.random().toString(36).slice(2, 6)}`;
}

function logEntry(text: string, type: GameLogEntry['type'], color?: string): GameLogEntry {
  return { id: uid('log'), text, type, color, timestamp: Date.now() };
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getSideColors(side: Side): CardColor[] {
  return side === 'dark' ? [...DARK_COLORS] : [...LIGHT_COLORS];
}

export function getEffectiveFace(card: Card, side: Side): { color: CardColor; value: CardValue } {
  if (side === 'dark' && card.darkColor && card.darkValue) {
    return { color: card.darkColor, value: card.darkValue };
  }
  return { color: card.color, value: card.value };
}

function randomDarkPair(index: number): { darkColor: CardColor; darkValue: CardValue } {
  const darkColor = DARK_COLORS[index % DARK_COLORS.length];
  const r = Math.random();
  if (r < 0.08) return { darkColor: 'wild', darkValue: 'wild' };
  if (r < 0.14) return { darkColor: 'wild', darkValue: 'draw6' };
  if (r < 0.23) return { darkColor, darkValue: 'draw5' };
  if (r < 0.32) return { darkColor, darkValue: 'skip_all' };
  if (r < 0.42) return { darkColor, darkValue: 'flip' };
  if (r < 0.50) return { darkColor, darkValue: 'reverse' };
  const num = String((index % 9) + 1) as CardValue;
  return { darkColor, darkValue: num };
}

export function createDeck(rules: RuleSet): Card[] {
  const cfg = rules.deckConfig;
  const deck: Card[] = [];

  const pushCard = (color: CardColor, value: CardValue) => {
    const card: Card = { id: uid('card'), color, value };
    if (rules.flipEnabled) {
      if (value === 'flip') {
        card.darkColor = DARK_COLORS[deck.length % DARK_COLORS.length];
        card.darkValue = 'flip';
      } else if (color === 'wild') {
        card.darkColor = 'wild';
        card.darkValue = value === 'wild4' ? 'draw6' : 'wild';
      } else {
        const pair = randomDarkPair(deck.length);
        card.darkColor = pair.darkColor;
        card.darkValue = pair.darkValue;
      }
    }
    deck.push(card);
  };

  if (!rules.allWildDeck) {
    for (const color of LIGHT_COLORS) {
      if (cfg.includeNumbers) {
        pushCard(color, '0');
        for (let s = 0; s < cfg.numberSets; s++) {
          for (let n = 1; n <= 9; n++) {
            pushCard(color, String(n) as CardValue);
          }
        }
      }
      for (let i = 0; i < cfg.skipCount; i++) pushCard(color, 'skip');
      for (let i = 0; i < cfg.reverseCount; i++) pushCard(color, 'reverse');
      for (let i = 0; i < cfg.draw2Count; i++) pushCard(color, 'draw2');
      for (let i = 0; i < cfg.flipCount; i++) pushCard(color, 'flip');
      for (let i = 0; i < cfg.discardAllCount; i++) pushCard(color, 'discard_all');
    }
  }

  for (let i = 0; i < cfg.wildCount; i++) pushCard('wild', 'wild');
  for (let i = 0; i < cfg.wild4Count; i++) pushCard('wild', 'wild4');
  for (let i = 0; i < cfg.draw6Count; i++) pushCard('wild', 'draw6');
  for (let i = 0; i < cfg.draw10Count; i++) pushCard('wild', 'draw10');
  for (let i = 0; i < cfg.swapHandsCount; i++) pushCard('wild', 'swap_hands');
  for (let i = 0; i < cfg.wildRouletteCount; i++) pushCard('wild', 'wild_roulette');
  for (let i = 0; i < cfg.wildTargetedDraw2Count; i++) pushCard('wild', 'wild_targeted_draw2');
  for (let i = 0; i < cfg.wildReverseDraw4Count; i++) pushCard('wild', 'wild_reverse_draw4');
  for (let i = 0; i < cfg.wildSkip2Count; i++) pushCard('wild', 'wild_skip2');
  for (let i = 0; i < cfg.chaosEventCount; i++) pushCard('wild', 'chaos_event');

  // Ensure a healthy minimum deck size
  if (deck.length < 40) {
    const base = [...deck];
    while (deck.length < 56 && base.length > 0) {
      const sample = base[deck.length % base.length];
      pushCard(sample.color, sample.value);
    }
  }

  return shuffle(deck);
}

export function isPenaltyCard(value: CardValue): boolean {
  return (
    value === 'draw2' ||
    value === 'wild4' ||
    value === 'draw5' ||
    value === 'draw6' ||
    value === 'draw10' ||
    value === 'wild_targeted_draw2' ||
    value === 'wild_reverse_draw4'
  );
}

export function penaltyAmountOf(value: CardValue): number {
  switch (value) {
    case 'draw2':
    case 'wild_targeted_draw2':
      return 2;
    case 'wild4':
    case 'wild_reverse_draw4':
      return 4;
    case 'draw5':
      return 5;
    case 'draw6':
      return 6;
    case 'draw10':
      return 10;
    default:
      return 0;
  }
}

export function isWildCard(card: Card, side: Side): boolean {
  return getEffectiveFace(card, side).color === 'wild';
}

export function needsColorChoice(value: CardValue): boolean {
  return (
    value === 'wild' ||
    value === 'wild4' ||
    value === 'draw6' ||
    value === 'draw10' ||
    value === 'swap_hands' ||
    value === 'wild_roulette' ||
    value === 'wild_targeted_draw2' ||
    value === 'wild_reverse_draw4' ||
    value === 'wild_skip2' ||
    value === 'chaos_event'
  );
}

export function getCardDisplayLabel(value: CardValue): string {
  switch (value) {
    case 'skip': return 'Aussetzen';
    case 'skip_all': return 'Alle Aussetzen';
    case 'reverse': return 'Richtung';
    case 'draw2': return '+2';
    case 'draw5': return '+5';
    case 'draw6': return '+6';
    case 'draw10': return '+10';
    case 'wild': return 'Farbwahl';
    case 'wild4': return '+4 Wild';
    case 'flip': return 'FLIP';
    case 'discard_all': return 'Alle ab!';
    case 'swap_hands': return 'Tausch';
    case 'wild_roulette': return 'Roulette';
    case 'wild_targeted_draw2': return 'Ziel +2';
    case 'wild_reverse_draw4': return 'Rev +4';
    case 'wild_skip2': return '2× Skip';
    case 'chaos_event': return 'CHAOS';
    default: return value;
  }
}

export function calculateCardPoints(card: Card, side: Side): number {
  const { value } = getEffectiveFace(card, side);
  if (/^\d$/.test(value)) return parseInt(value, 10);
  if (value === 'wild' || value === 'wild4' || value === 'draw6' || value === 'draw10' || value === 'swap_hands' || value === 'wild_roulette') {
    return 50;
  }
  return 20;
}

export function calculateHandPoints(hand: Card[], side: Side): number {
  return hand.reduce((sum, c) => sum + calculateCardPoints(c, side), 0);
}

export function sortHand(hand: Card[], side: Side): Card[] {
  const colorOrder: Record<CardColor, number> = {
    red: 0, yellow: 1, green: 2, blue: 3,
    pink: 0, teal: 1, orange: 2, purple: 3,
    wild: 4,
  };
  const valOrder = (v: CardValue): number => {
    if (/^\d$/.test(v)) return parseInt(v, 10);
    const specials: CardValue[] = [
      'skip', 'skip_all', 'reverse', 'flip', 'discard_all', 'draw2', 'draw5',
      'wild', 'swap_hands', 'wild_skip2', 'wild_targeted_draw2', 'wild4',
      'wild_reverse_draw4', 'draw6', 'draw10', 'wild_roulette', 'chaos_event',
    ];
    return 10 + Math.max(0, specials.indexOf(v));
  };
  return [...hand].sort((a, b) => {
    const fa = getEffectiveFace(a, side);
    const fb = getEffectiveFace(b, side);
    const cd = colorOrder[fa.color] - colorOrder[fb.color];
    if (cd !== 0) return cd;
    return valOrder(fa.value) - valOrder(fb.value);
  });
}

function drawFromPile(state: GameState): Card | null {
  if (state.drawPile.length === 0) {
    if (state.discardPile.length <= 1) return null;
    const top = state.discardPile[state.discardPile.length - 1];
    const rest = state.discardPile.slice(0, -1).map((c) => ({ ...c, rotation: undefined }));
    state.drawPile = shuffle(rest);
    state.discardPile = [top];
    state.log.push(logEntry('Ablagestapel wurde neu gemischt.', 'system'));
  }
  return state.drawPile.pop() ?? null;
}

function activePlayerIndices(state: GameState): number[] {
  return state.players
    .map((p, idx) => (!p.eliminated ? idx : -1))
    .filter((idx) => idx >= 0);
}

export function getNextPlayerIndex(state: GameState, steps = 1, fromIndex?: number): number {
  const n = state.players.length;
  let idx = fromIndex ?? state.currentPlayerIndex;
  let remaining = steps;
  let guard = 0;
  while (remaining > 0 && guard < n * 6) {
    idx = (idx + state.direction + n) % n;
    if (!state.players[idx].eliminated) {
      remaining--;
    }
    guard++;
  }
  return idx;
}

function generateChallenge(side: Side): ActiveChallenge {
  const sideColors = getSideColors(side);
  const randColor = sideColors[Math.floor(Math.random() * sideColors.length)];
  const templates: Omit<ActiveChallenge, 'id' | 'progress' | 'completed'>[] = [
    {
      title: 'Farbmeister',
      description: `Spiele 2 ${COLOR_LABELS_DE[randColor]}e Karten`,
      type: 'play_color',
      targetColor: randColor,
      target: 2,
      rewardText: 'Wirf 1 Karte gratis ab!',
    },
    {
      title: 'Aktions-Profi',
      description: 'Spiele 2 Aktions- oder Wild-Karten',
      type: 'play_action',
      target: 2,
      rewardText: 'Wirf 1 Karte gratis ab!',
    },
    {
      title: 'Hohe Zahlen',
      description: 'Spiele 2 Zahlenkarten (≥ 6)',
      type: 'play_number_high',
      target: 2,
      rewardText: 'Wirf 1 Karte gratis ab!',
    },
  ];
  const pick = templates[Math.floor(Math.random() * templates.length)];
  return { ...pick, id: uid('ch'), progress: 0, completed: false };
}

export function createInitialGameState(
  playersInput: Omit<Player, 'hand' | 'eliminated' | 'score' | 'saidUno' | 'cardsPlayedCount' | 'penaltiesDealt'>[],
  rules: RuleSet
): GameState {
  const deck = createDeck(rules);
  const players: Player[] = playersInput.map((p, i) => ({
    ...p,
    team: rules.teamsEnabled ? (p.team ?? (i % 2 === 0 ? 'A' : 'B')) : undefined,
    hand: [],
    eliminated: false,
    score: 0,
    saidUno: false,
    cardsPlayedCount: 0,
    penaltiesDealt: 0,
  }));

  for (let i = 0; i < rules.startingCards; i++) {
    for (const p of players) {
      const card = deck.pop();
      if (card) p.hand.push(card);
    }
  }

  // Pick starter card (prefer number card for clean start unless All Wild)
  let starterIndex = deck.findIndex((c) => /^\d$/.test(c.value) && c.color !== 'wild');
  if (starterIndex === -1) starterIndex = deck.length - 1;
  const starter = deck.splice(starterIndex, 1)[0];
  starter.rotation = (Math.random() - 0.5) * 14;

  const initialColor: CardColor =
    starter.color === 'wild'
      ? LIGHT_COLORS[Math.floor(Math.random() * LIGHT_COLORS.length)]
      : starter.color;

  const challenges: Record<string, ActiveChallenge> = {};
  if (rules.challengeMode) {
    for (const p of players) {
      challenges[p.id] = generateChallenge('light');
    }
  }

  return {
    id: uid('game'),
    rules,
    phase: 'playing',
    players,
    drawPile: deck,
    discardPile: [starter],
    currentPlayerIndex: 0,
    direction: 1,
    currentColor: initialColor,
    side: 'light',
    pendingDraw: 0,
    pendingDrawSourceId: null,
    pendingDrawType: null,
    pendingColorCardId: null,
    pendingTarget: null,
    hasDrawnThisTurn: false,
    drawnCardId: null,
    turnCount: 0,
    roundNumber: 1,
    turnStartedAt: Date.now(),
    maxStackReached: 0,
    activeEvent: null,
    challenges,
    winnerId: null,
    winningTeam: null,
    log: [logEntry(`Spiel gestartet: ${rules.name}!`, 'system')],
    reactionBanner: {
      id: uid('rx'),
      text: rules.name.toUpperCase(),
      subtext: 'Los geht’s!',
      color: '#facc15',
      timestamp: Date.now(),
    },
    lastAction: null,
    startedAt: Date.now(),
    emoteBubbles: {},
    unoCatchWindowPlayerId: null,
    localStats: {
      cardsPlayed: 0,
      penaltiesDealt: 0,
      maxStackCombo: 0,
      unoCalls: 0,
      eliminations: 0,
      flipsTriggered: 0,
      challengesCompleted: 0,
    },
  };
}

export function canPlayCard(card: Card, state: GameState, player: Player): boolean {
  if (player.eliminated) return false;
  if (state.phase !== 'playing') return false;
  const topCard = state.discardPile[state.discardPile.length - 1];
  if (!topCard) return true;

  const face = getEffectiveFace(card, state.side);
  const topFace = getEffectiveFace(topCard, state.side);

  // If a penalty stack is active
  if (state.pendingDraw > 0) {
    if (!state.rules.stacking) return false;

    // Reverse-heavy mode allows Reverse card to deflect penalty!
    if (state.rules.reverseHeavy && face.value === 'reverse') {
      return face.color === state.currentColor || face.color === 'wild';
    }

    if (!isPenaltyCard(face.value)) return false;

    if (state.rules.stackAnyPenalty) {
      return true;
    }

    const pType = state.pendingDrawType;
    if (pType === face.value) return true;
    if (state.rules.allowDraw4OnDraw2 && (face.value === 'wild4' || face.value === 'draw6' || face.value === 'draw10' || face.value === 'wild_reverse_draw4')) {
      return true;
    }
    if (pType === 'draw2' && face.value === 'wild_targeted_draw2') return true;
    return false;
  }

  // All Wild mode: everything is playable!
  if (state.rules.allWildDeck || face.color === 'wild') return true;

  // Normal matching by color or value
  if (face.color === state.currentColor) return true;
  if (face.value === topFace.value) return true;

  return false;
}

export function getPlayableCards(player: Player, state: GameState): Card[] {
  return player.hand.filter((c) => canPlayCard(c, state, player));
}

export function findJumpInCard(player: Player, state: GameState): Card | null {
  if (!state.rules.jumpIn) return null;
  if (state.phase !== 'playing' || state.pendingDraw > 0 || player.eliminated) return null;
  const current = state.players[state.currentPlayerIndex];
  if (current?.id === player.id) return null;
  const topCard = state.discardPile[state.discardPile.length - 1];
  if (!topCard) return null;
  const topFace = getEffectiveFace(topCard, state.side);
  if (topFace.color === 'wild') return null;
  return (
    player.hand.find((c) => {
      const f = getEffectiveFace(c, state.side);
      return f.color === topFace.color && f.value === topFace.value;
    }) ?? null
  );
}

function setBanner(state: GameState, text: string, subtext: string | undefined, color: string) {
  state.reactionBanner = { id: uid('rx'), text, subtext, color, timestamp: Date.now() };
}

function checkElimination(state: GameState, player: Player) {
  if (state.rules.eliminationLimit <= 0 || player.eliminated) return;
  if (player.hand.length >= state.rules.eliminationLimit) {
    player.eliminated = true;
    // Return cards to draw pile
    state.drawPile.unshift(...shuffle(player.hand));
    player.hand = [];
    state.localStats.eliminations++;
    state.log.push(logEntry(`${player.name} wurde mit ${state.rules.eliminationLimit}+ Karten eliminiert!`, 'elimination', '#ef4444'));
    setBanner(state, 'ELIMINIERT!', `${player.name} ist raus!`, '#ef4444');
    state.lastAction = { type: 'eliminate', playerId: player.id, timestamp: Date.now() };
  }
}

function checkWin(state: GameState, candidate: Player): boolean {
  // Check last standing
  const alive = activePlayerIndices(state);
  if (alive.length === 1) {
    const survivor = state.players[alive[0]];
    state.winnerId = survivor.id;
    state.winningTeam = survivor.team ?? null;
    state.phase = 'game_over';
    state.finishedAt = Date.now();
    state.log.push(logEntry(`${survivor.name} hat als letzter Überlebender gewonnen!`, 'win', '#facc15'));
    setBanner(state, 'SIEG!', `${survivor.name} überlebt!`, '#facc15');
    return true;
  }

  // Team win check: if candidate emptied hand, their whole team wins!
  if (!candidate.eliminated && candidate.hand.length === 0) {
    if (state.rules.teamsEnabled && candidate.team) {
      state.winningTeam = candidate.team;
      state.winnerId = candidate.id;
      state.phase = 'game_over';
      state.finishedAt = Date.now();
      state.log.push(logEntry(`Team ${candidate.team} gewinnt dank ${candidate.name}!`, 'win', '#10b981'));
      setBanner(state, `TEAM ${candidate.team} SIEGT!`, `${candidate.name} ist fertig!`, '#10b981');
      return true;
    }

    // Standard win or points win
    if (state.rules.winCondition === 'points_500') {
      const gained = state.players
        .filter((p) => p.id !== candidate.id && !p.eliminated)
        .reduce((s, p) => s + calculateHandPoints(p.hand, state.side), 0);
      candidate.score += gained;
      if (candidate.score >= 500) {
        state.winnerId = candidate.id;
        state.phase = 'game_over';
        state.finishedAt = Date.now();
        state.log.push(logEntry(`${candidate.name} erreicht ${candidate.score} Punkte und gewinnt!`, 'win', '#facc15'));
        return true;
      }
      state.winnerId = candidate.id;
      state.phase = 'game_over';
      state.finishedAt = Date.now();
      return true;
    }

    state.winnerId = candidate.id;
    state.phase = 'game_over';
    state.finishedAt = Date.now();
    state.log.push(logEntry(`${candidate.name} hat alle Karten abgelegt und gewinnt!`, 'win', '#facc15'));
    setBanner(state, 'UNO SIEG!', `${candidate.name} gewinnt!`, '#facc15');
    return true;
  }

  return false;
}

function triggerChaosEvent(state: GameState) {
  const events = [
    {
      title: 'FARBENSTURM!',
      description: 'Die aktive Farbe ändert sich zufällig!',
      icon: 'COLOR',
      color: '#ec4899',
      apply: () => {
        const colors = getSideColors(state.side);
        state.currentColor = colors[Math.floor(Math.random() * colors.length)];
        state.log.push(logEntry(`CHAOS: Neue Farbe ist ${COLOR_LABELS_DE[state.currentColor]}!`, 'chaos', '#ec4899'));
      },
    },
    {
      title: 'KARTE FÜR ALLE!',
      description: 'Jeder Spieler zieht sofort 1 Karte.',
      icon: 'DRAW',
      color: '#f59e0b',
      apply: () => {
        for (const p of state.players) {
          if (p.eliminated) continue;
          const c = drawFromPile(state);
          if (c) p.hand.push(c);
          checkElimination(state, p);
        }
        state.log.push(logEntry('CHAOS: Jeder Spieler zieht 1 Karte!', 'chaos', '#f59e0b'));
      },
    },
    {
      title: 'RICHTUNGS-SCHOCK!',
      description: 'Spielrichtung wird umgekehrt!',
      icon: 'DIR',
      color: '#8b5cf6',
      apply: () => {
        state.direction = state.direction === 1 ? -1 : 1;
        state.log.push(logEntry('CHAOS: Spielrichtung gedreht!', 'chaos', '#8b5cf6'));
      },
    },
    {
      title: 'HAND-KARUSSELL!',
      description: 'Alle Hände rotieren eine Position weiter!',
      icon: 'SWAP',
      color: '#06b6d4',
      apply: () => {
        const active = activePlayerIndices(state);
        if (active.length >= 2) {
          const hands = active.map((i) => state.players[i].hand);
          active.forEach((pIdx, k) => {
            const src = (k - state.direction + active.length) % active.length;
            state.players[pIdx].hand = hands[src];
          });
          state.log.push(logEntry('CHAOS: Alle Hände wurden rotiert!', 'chaos', '#06b6d4'));
        }
      },
    },
  ];
  const chosen = events[Math.floor(Math.random() * events.length)];
  chosen.apply();
  state.activeEvent = {
    id: uid('evt'),
    title: chosen.title,
    description: chosen.description,
    icon: chosen.icon,
    color: chosen.color,
    timestamp: Date.now(),
  };
  setBanner(state, chosen.title, chosen.description, chosen.color);
  state.lastAction = { type: 'chaos', playerId: state.players[state.currentPlayerIndex]?.id ?? '', timestamp: Date.now() };
}

function updateChallengeProgress(state: GameState, player: Player, card: Card, isHuman: boolean) {
  if (!state.rules.challengeMode) return;
  const ch = state.challenges[player.id];
  if (!ch || ch.completed) return;
  const face = getEffectiveFace(card, state.side);

  let hit = false;
  if (ch.type === 'play_color' && face.color === ch.targetColor) hit = true;
  if (ch.type === 'play_action' && !/^\d$/.test(face.value)) hit = true;
  if (ch.type === 'play_number_high' && /^\d$/.test(face.value) && parseInt(face.value, 10) >= 6) hit = true;

  if (hit) {
    ch.progress++;
    if (ch.progress >= ch.target) {
      ch.completed = true;
      if (isHuman) state.localStats.challengesCompleted++;
      if (player.hand.length > 0) {
        // Discard a random non-wild or first card as reward!
        const dropIdx = player.hand.findIndex((c) => c.color !== 'wild');
        const removed = player.hand.splice(dropIdx >= 0 ? dropIdx : 0, 1)[0];
        if (removed) {
          state.drawPile.unshift(removed);
        }
      }
      state.log.push(logEntry(`Challenge erfüllt! ${player.name} wirft 1 Karte gratis ab!`, 'challenge', '#14b8a6'));
      setBanner(state, 'CHALLENGE!', `${player.name}: -1 Karte!`, '#14b8a6');
      // Assign next challenge
      state.challenges[player.id] = generateChallenge(state.side);
    }
  }
}

export function cloneState(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((p) => ({ ...p, hand: [...p.hand] })),
    drawPile: [...state.drawPile],
    discardPile: [...state.discardPile],
    log: [...state.log.slice(-60)],
    challenges: { ...state.challenges },
    emoteBubbles: { ...state.emoteBubbles },
    localStats: { ...state.localStats },
  };
}

export interface PlayCardOptions {
  chosenColor?: CardColor;
  targetPlayerId?: string;
  isLocalHuman?: boolean;
  isJumpIn?: boolean;
}

export function playCard(rawState: GameState, playerId: string, cardId: string, opts: PlayCardOptions = {}): GameState {
  const state = cloneState(rawState);
  if (state.phase === 'game_over') return state;

  const playerIdx = state.players.findIndex((p) => p.id === playerId);
  if (playerIdx === -1) return state;
  const player = state.players[playerIdx];
  if (player.eliminated) return state;

  const isTurn = playerIdx === state.currentPlayerIndex;
  if (!isTurn && !opts.isJumpIn) return state;

  const cardIdx = player.hand.findIndex((c) => c.id === cardId);
  if (cardIdx === -1) return state;
  const card = player.hand[cardIdx];

  if (!opts.isJumpIn && !canPlayCard(card, state, player)) return state;

  const face = getEffectiveFace(card, state.side);

  // If choosing color is needed and not provided yet, pause in choosing_color
  if (needsColorChoice(face.value) && !opts.chosenColor) {
    state.currentPlayerIndex = playerIdx;
    state.pendingColorCardId = card.id;
    state.phase = 'choosing_color';
    return state;
  }

  // If target selection needed (7-swap or targeted draw2) and not provided yet
  const aliveOpponents = state.players.filter((p) => !p.eliminated && p.id !== player.id);
  const needsTarget =
    (face.value === 'swap_hands' ||
      face.value === 'wild_targeted_draw2' ||
      (state.rules.sevenZeroRule && face.value === '7')) &&
    aliveOpponents.length > 1;

  if (needsTarget && !opts.targetPlayerId) {
    state.currentPlayerIndex = playerIdx;
    state.pendingTarget = {
      type: face.value === 'wild_targeted_draw2' ? 'targeted_draw2' : 'swap_hands',
      sourcePlayerId: player.id,
      cardId: card.id,
      chosenColor: opts.chosenColor,
    };
    state.phase = 'choosing_target';
    return state;
  }

  // Consume card from hand and place on discard pile
  state.currentPlayerIndex = playerIdx;
  player.hand.splice(cardIdx, 1);
  const placedCard: Card = { ...card, rotation: (Math.random() - 0.5) * 18 };
  state.discardPile.push(placedCard);
  state.hasDrawnThisTurn = false;
  state.drawnCardId = null;
  state.pendingColorCardId = null;
  state.pendingTarget = null;
  state.phase = 'playing';
  state.turnCount++;
  state.turnStartedAt = Date.now();
  player.cardsPlayedCount++;
  if (opts.isLocalHuman) state.localStats.cardsPlayed++;

  if (opts.isJumpIn) {
    state.log.push(logEntry(`Jump-In: ${player.name} springt mit ${COLOR_LABELS_DE[face.color]} ${getCardDisplayLabel(face.value)} dazwischen!`, 'play', '#facc15'));
    setBanner(state, 'JUMP-IN', `${player.name} dazwischen!`, '#facc15');
  }

  // Update active color
  if (face.color === 'wild') {
    state.currentColor = opts.chosenColor ?? getSideColors(state.side)[0];
  } else {
    state.currentColor = face.color;
  }

  // Log play
  state.log.push(
    logEntry(
      `${player.name} spielt ${face.color === 'wild' ? COLOR_LABELS_DE[state.currentColor] + ' ' : COLOR_LABELS_DE[face.color] + ' '}${getCardDisplayLabel(face.value)}.`,
      'play',
      COLOR_HEX[state.currentColor]
    )
  );
  state.lastAction = {
    type: 'play',
    playerId: player.id,
    card: placedCard,
    color: state.currentColor,
    timestamp: Date.now(),
  };

  // Challenge progress
  updateChallengeProgress(state, player, placedCard, Boolean(opts.isLocalHuman));

  // Track UNO catch window
  if (player.hand.length === 1 && !player.saidUno) {
    state.unoCatchWindowPlayerId = player.id;
  } else if (player.hand.length > 1) {
    player.saidUno = false;
    if (state.unoCatchWindowPlayerId === player.id) {
      state.unoCatchWindowPlayerId = null;
    }
  }

  // Apply special card effects
  let advanceSteps = 1;
  const aliveCount = activePlayerIndices(state).length;

  switch (face.value) {
    case 'skip': {
      advanceSteps = 2;
      state.lastAction = { type: 'skip', playerId: player.id, timestamp: Date.now() };
      state.log.push(logEntry(`${state.players[getNextPlayerIndex(state, 1)].name} wird ausgesetzt!`, 'play', COLOR_HEX[state.currentColor]));
      break;
    }
    case 'wild_skip2': {
      advanceSteps = Math.min(3, aliveCount > 2 ? 3 : 2);
      setBanner(state, 'DOPPEL-SKIP!', `${player.name} überspringt!`, COLOR_HEX[state.currentColor]);
      break;
    }
    case 'skip_all': {
      advanceSteps = 0; // player plays again!
      setBanner(state, 'ALLE AUSGESETZT!', `${player.name} ist nochmal dran!`, '#ec4899');
      break;
    }
    case 'reverse': {
      if (state.rules.reverseHeavy && state.pendingDraw > 0) {
        state.direction = state.direction === 1 ? -1 : 1;
        setBanner(state, 'STRAFE ZURÜCK!', `+${state.pendingDraw} zurückgeworfen!`, '#a855f7');
        state.log.push(logEntry(`${player.name} wirft den +${state.pendingDraw}-Stapel zurück!`, 'penalty', '#a855f7'));
        state.lastAction = { type: 'reverse', playerId: player.id, amount: state.pendingDraw, timestamp: Date.now() };
      } else if (aliveCount === 2) {
        advanceSteps = 2;
        state.lastAction = { type: 'reverse', playerId: player.id, timestamp: Date.now() };
      } else {
        state.direction = state.direction === 1 ? -1 : 1;
        state.lastAction = { type: 'reverse', playerId: player.id, timestamp: Date.now() };
        setBanner(state, 'RICHTUNGSWECHSEL!', state.direction === 1 ? 'Im Uhrzeigersinn' : 'Gegen den Uhrzeigersinn', '#a855f7');
      }
      break;
    }
    case 'flip': {
      state.side = state.side === 'light' ? 'dark' : 'light';
      state.localStats.flipsTriggered++;
      const newColors = getSideColors(state.side);
      const newFace = getEffectiveFace(placedCard, state.side);
      state.currentColor = newFace.color === 'wild' ? newColors[0] : newFace.color;
      state.lastAction = { type: 'flip', playerId: player.id, timestamp: Date.now() };
      setBanner(
        state,
        state.side === 'dark' ? 'DUNKLE SEITE!' : 'HELLE SEITE!',
        state.side === 'dark' ? 'Jetzt wird’s hart!' : 'Zurück ins Licht!',
        state.side === 'dark' ? '#d946ef' : '#06b6d4'
      );
      state.log.push(logEntry(`UNO FLIP! Der Tisch wechselt auf die ${state.side === 'dark' ? 'DUNKLE' : 'HELLE'} Seite!`, 'flip', '#d946ef'));
      break;
    }
    case 'discard_all': {
      const sameColor = player.hand.filter((c) => getEffectiveFace(c, state.side).color === state.currentColor);
      if (sameColor.length > 0) {
        player.hand = player.hand.filter((c) => getEffectiveFace(c, state.side).color !== state.currentColor);
        state.discardPile.push(...sameColor.map((c) => ({ ...c, rotation: (Math.random() - 0.5) * 18 })));
        player.cardsPlayedCount += sameColor.length;
        if (opts.isLocalHuman) state.localStats.cardsPlayed += sameColor.length;
        setBanner(state, 'ALLES ABGEWORFEN!', `${sameColor.length + 1}× ${COLOR_LABELS_DE[state.currentColor]}!`, COLOR_HEX[state.currentColor]);
        state.log.push(logEntry(`${player.name} wirft zusätzlich ${sameColor.length} ${COLOR_LABELS_DE[state.currentColor]}e Karten ab!`, 'play', COLOR_HEX[state.currentColor]));
      }
      break;
    }
    case 'draw2':
    case 'draw5':
    case 'draw6':
    case 'draw10':
    case 'wild4':
    case 'wild_reverse_draw4': {
      const amt = penaltyAmountOf(face.value);
      if (face.value === 'wild_reverse_draw4' && aliveCount > 2) {
        state.direction = state.direction === 1 ? -1 : 1;
      }
      if (state.rules.stacking) {
        state.pendingDraw += amt;
        state.pendingDrawSourceId = player.id;
        state.pendingDrawType = face.value;
        player.penaltiesDealt += amt;
        if (opts.isLocalHuman) {
          state.localStats.penaltiesDealt += amt;
          state.localStats.maxStackCombo = Math.max(state.localStats.maxStackCombo, state.pendingDraw);
        }
        state.maxStackReached = Math.max(state.maxStackReached, state.pendingDraw);
        if (state.pendingDraw >= 4) {
          setBanner(state, `+${state.pendingDraw} STAPEL!`, state.pendingDraw >= 10 ? 'MONSTER-KOMBO!' : 'Kann jemand kontern?', '#f97316');
        }
      } else {
        const victim = state.players[getNextPlayerIndex(state, 1)];
        for (let i = 0; i < amt; i++) {
          const d = drawFromPile(state);
          if (d) victim.hand.push(d);
        }
        player.penaltiesDealt += amt;
        if (opts.isLocalHuman) state.localStats.penaltiesDealt += amt;
        state.maxStackReached = Math.max(state.maxStackReached, amt);
        state.log.push(logEntry(`${victim.name} zieht ${amt} Strafkarten!`, 'penalty', '#ef4444'));
        setBanner(state, `+${amt}!`, `${victim.name} zieht!`, '#ef4444');
        checkElimination(state, victim);
        advanceSteps = 2;
      }
      state.lastAction = { type: 'penalty', playerId: player.id, amount: amt, timestamp: Date.now() };
      break;
    }
    case 'wild_targeted_draw2': {
      const target =
        state.players.find((p) => p.id === opts.targetPlayerId && !p.eliminated) ??
        aliveOpponents[0];
      if (target) {
        for (let i = 0; i < 2; i++) {
          const d = drawFromPile(state);
          if (d) target.hand.push(d);
        }
        player.penaltiesDealt += 2;
        if (opts.isLocalHuman) state.localStats.penaltiesDealt += 2;
        state.log.push(logEntry(`${player.name} schickt +2 gezielt an ${target.name}!`, 'penalty', '#f97316'));
        setBanner(state, `ZIEL +2!`, `${target.name} zieht 2!`, '#f97316');
        checkElimination(state, target);
      }
      break;
    }
    case 'wild_roulette': {
      const victim = state.players[getNextPlayerIndex(state, 1)];
      let pulled = 0;
      for (let i = 0; i < 12; i++) {
        const d = drawFromPile(state);
        if (!d) break;
        victim.hand.push(d);
        pulled++;
        if (getEffectiveFace(d, state.side).color === state.currentColor) break;
      }
      player.penaltiesDealt += pulled;
      if (opts.isLocalHuman) state.localStats.penaltiesDealt += pulled;
      state.log.push(logEntry(`ROULETTE! ${victim.name} zieht ${pulled} Karten bis ${COLOR_LABELS_DE[state.currentColor]}!`, 'penalty', '#dc2626'));
      setBanner(state, `ROULETTE +${pulled}!`, `${victim.name} bis ${COLOR_LABELS_DE[state.currentColor]}!`, '#dc2626');
      checkElimination(state, victim);
      advanceSteps = 2;
      break;
    }
    case 'swap_hands':
    case '7': {
      if (face.value === 'swap_hands' || state.rules.sevenZeroRule) {
        const target =
          state.players.find((p) => p.id === opts.targetPlayerId && !p.eliminated) ??
          aliveOpponents[0];
        if (target && target.id !== player.id) {
          const temp = player.hand;
          player.hand = target.hand;
          target.hand = temp;
          state.log.push(logEntry(`${player.name} tauscht die Kartenhand mit ${target.name}!`, 'play', '#06b6d4'));
          setBanner(state, 'HANDTAUSCH!', `${player.name} ⇄ ${target.name}`, '#06b6d4');
          state.lastAction = { type: 'swap', playerId: player.id, targetPlayerId: target.id, timestamp: Date.now() };
        }
      }
      break;
    }
    case '0': {
      if (state.rules.sevenZeroRule && aliveCount >= 2) {
        const active = activePlayerIndices(state);
        const hands = active.map((i) => state.players[i].hand);
        active.forEach((pIdx, k) => {
          const src = (k - state.direction + active.length) % active.length;
          state.players[pIdx].hand = hands[src];
        });
        state.log.push(logEntry('7-0-Regel: Alle Hände rotieren weiter!', 'play', '#3b82f6'));
        setBanner(state, '0-ROTATION!', 'Alle Hände weitergegeben!', '#3b82f6');
      }
      break;
    }
    case 'chaos_event': {
      triggerChaosEvent(state);
      break;
    }
  }

  // Random Chaos event every 5 turns in Chaos mode
  if (state.rules.chaosEvents && state.turnCount > 0 && state.turnCount % 5 === 0 && face.value !== 'chaos_event') {
    triggerChaosEvent(state);
  }

  // Check victory
  if (checkWin(state, player)) return state;

  // Advance turn
  state.currentPlayerIndex = getNextPlayerIndex(state, advanceSteps, playerIdx);
  return state;
}

export function drawCard(rawState: GameState, playerId: string): GameState {
  const state = cloneState(rawState);
  if (state.phase !== 'playing') return state;
  const playerIdx = state.players.findIndex((p) => p.id === playerId);
  if (playerIdx !== state.currentPlayerIndex) return state;
  const player = state.players[playerIdx];
  if (player.eliminated) return state;

  // Must draw pending penalty stack
  if (state.pendingDraw > 0) {
    const amount = state.pendingDraw;
    for (let i = 0; i < amount; i++) {
      const c = drawFromPile(state);
      if (c) player.hand.push(c);
    }
    state.log.push(logEntry(`${player.name} zieht den Strafstapel (+${amount})!`, 'penalty', '#ef4444'));
    setBanner(state, `+${amount} GEZOGEN!`, `${player.name} muss schlucken!`, '#ef4444');
    state.pendingDraw = 0;
    state.pendingDrawSourceId = null;
    state.pendingDrawType = null;
    player.saidUno = false;
    state.lastAction = { type: 'draw', playerId: player.id, amount, timestamp: Date.now() };
    checkElimination(state, player);
    if (checkWin(state, player)) return state;
    state.currentPlayerIndex = getNextPlayerIndex(state, 1);
    state.hasDrawnThisTurn = false;
    state.drawnCardId = null;
    state.turnStartedAt = Date.now();
    return state;
  }

  if (state.hasDrawnThisTurn) return state;

  if (state.rules.drawUntilMatch) {
    let drawn = 0;
    let lastCard: Card | null = null;
    let foundMatch = false;
    while (drawn < 15) {
      const c = drawFromPile(state);
      if (!c) break;
      player.hand.push(c);
      lastCard = c;
      drawn++;
      if (canPlayCard(c, state, player)) {
        foundMatch = true;
        break;
      }
      if (state.rules.eliminationLimit > 0 && player.hand.length >= state.rules.eliminationLimit) {
        break;
      }
    }
    state.log.push(logEntry(`${player.name} zieht ${drawn} Karte${drawn === 1 ? '' : 'n'}.`, 'draw'));
    player.saidUno = false;
    checkElimination(state, player);
    if (checkWin(state, player)) return state;
    if (foundMatch && lastCard) {
      state.hasDrawnThisTurn = true;
      state.drawnCardId = lastCard.id;
    } else {
      state.currentPlayerIndex = getNextPlayerIndex(state, 1);
      state.hasDrawnThisTurn = false;
      state.drawnCardId = null;
    }
    state.turnStartedAt = Date.now();
    state.lastAction = { type: 'draw', playerId: player.id, amount: drawn, timestamp: Date.now() };
    return state;
  }

  const c = drawFromPile(state);
  if (c) {
    player.hand.push(c);
    state.log.push(logEntry(`${player.name} zieht 1 Karte.`, 'draw'));
    player.saidUno = false;
    state.lastAction = { type: 'draw', playerId: player.id, amount: 1, timestamp: Date.now() };
    checkElimination(state, player);
    if (checkWin(state, player)) return state;

    if (canPlayCard(c, state, player)) {
      state.hasDrawnThisTurn = true;
      state.drawnCardId = c.id;
    } else {
      state.currentPlayerIndex = getNextPlayerIndex(state, 1);
      state.hasDrawnThisTurn = false;
      state.drawnCardId = null;
    }
    state.turnStartedAt = Date.now();
  } else {
    state.currentPlayerIndex = getNextPlayerIndex(state, 1);
    state.turnStartedAt = Date.now();
  }

  return state;
}

export function passTurn(rawState: GameState, playerId: string): GameState {
  const state = cloneState(rawState);
  if (state.phase !== 'playing' || !state.hasDrawnThisTurn) return state;
  const playerIdx = state.players.findIndex((p) => p.id === playerId);
  if (playerIdx !== state.currentPlayerIndex) return state;
  state.hasDrawnThisTurn = false;
  state.drawnCardId = null;
  state.currentPlayerIndex = getNextPlayerIndex(state, 1);
  state.turnStartedAt = Date.now();
  return state;
}

export function callUno(rawState: GameState, playerId: string, isLocalHuman = false): GameState {
  const state = cloneState(rawState);
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.eliminated) return state;
  if (player.hand.length <= 2) {
    player.saidUno = true;
    if (state.unoCatchWindowPlayerId === player.id) {
      state.unoCatchWindowPlayerId = null;
    }
    if (isLocalHuman) state.localStats.unoCalls++;
    state.log.push(logEntry(`${player.name} ruft UNO!`, 'uno', '#facc15'));
    setBanner(state, 'UNO!', `${player.name} hat nur noch 1 Karte!`, '#facc15');
    state.lastAction = { type: 'uno', playerId: player.id, timestamp: Date.now() };
  }
  return state;
}

export function catchUno(rawState: GameState, catcherId: string, targetId: string): GameState {
  const state = cloneState(rawState);
  const catcher = state.players.find((p) => p.id === catcherId);
  const target = state.players.find((p) => p.id === targetId);
  if (!catcher || !target || target.eliminated) return state;
  if (target.hand.length === 1 && !target.saidUno) {
    const pen = state.rules.unoCallPenalty;
    for (let i = 0; i < pen; i++) {
      const c = drawFromPile(state);
      if (c) target.hand.push(c);
    }
    state.unoCatchWindowPlayerId = null;
    state.log.push(logEntry(`${catcher.name} erwischt ${target.name}! +${pen} Strafkarten!`, 'uno', '#ef4444'));
    setBanner(state, 'UNO ERWISCHT!', `${target.name} zieht +${pen}!`, '#ef4444');
    checkElimination(state, target);
    checkWin(state, target);
  }
  return state;
}

export function handleTimeout(rawState: GameState, playerId: string): GameState {
  const state = cloneState(rawState);
  if (state.phase === 'choosing_color' || state.phase === 'choosing_target') {
    const colors = getSideColors(state.side);
    const chosen = colors[Math.floor(Math.random() * colors.length)];
    if (state.phase === 'choosing_color' && state.pendingColorCardId) {
      return playCard(state, playerId, state.pendingColorCardId, { chosenColor: chosen });
    }
    if (state.phase === 'choosing_target' && state.pendingTarget) {
      const opponents = state.players.filter((p) => !p.eliminated && p.id !== playerId);
      return playCard(state, playerId, state.pendingTarget.cardId, {
        chosenColor: state.pendingTarget.chosenColor ?? chosen,
        targetPlayerId: opponents[0]?.id,
      });
    }
  }
  state.log.push(logEntry(`Zeit abgelaufen für ${state.players[state.currentPlayerIndex]?.name}!`, 'system', '#f97316'));
  if (state.hasDrawnThisTurn) {
    return passTurn(state, playerId);
  }
  return drawCard(state, playerId);
}

export function sendEmote(rawState: GameState, playerId: string, emote: string): GameState {
  const state = cloneState(rawState);
  state.emoteBubbles[playerId] = { emote, timestamp: Date.now() };
  return state;
}
