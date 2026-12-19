import {
  getEffectiveFace,
  getNextPlayerIndex,
  getPlayableCards,
  getSideColors,
  isPenaltyCard,
  needsColorChoice,
  penaltyAmountOf,
} from './engine';
import { BotDifficulty, Card, CardColor, GameState, Player } from './types';

export interface BotDecision {
  action: 'play' | 'draw' | 'pass';
  cardId?: string;
  chosenColor?: CardColor;
  targetPlayerId?: string;
  shouldCallUno: boolean;
}

function chooseBestColor(hand: Card[], state: GameState, difficulty: BotDifficulty): CardColor {
  const sideColors = getSideColors(state.side);
  if (difficulty === 'easy') {
    return sideColors[Math.floor(Math.random() * sideColors.length)];
  }
  const counts: Record<CardColor, number> = {
    red: 0, yellow: 0, green: 0, blue: 0,
    pink: 0, teal: 0, orange: 0, purple: 0,
    wild: 0,
  };
  for (const c of hand) {
    const face = getEffectiveFace(c, state.side);
    counts[face.color] = (counts[face.color] ?? 0) + 1;
  }
  let best = sideColors[0];
  let bestCount = -1;
  for (const col of sideColors) {
    if (counts[col] > bestCount) {
      bestCount = counts[col];
      best = col;
    }
  }
  return best;
}

function chooseTargetPlayer(player: Player, state: GameState, difficulty: BotDifficulty, isHarmful: boolean): string | undefined {
  const candidates = state.players.filter((p) => !p.eliminated && p.id !== player.id);
  if (candidates.length === 0) return undefined;

  if (difficulty === 'easy') {
    return candidates[Math.floor(Math.random() * candidates.length)].id;
  }

  // Filter enemies in team mode
  const enemies = state.rules.teamsEnabled && player.team
    ? candidates.filter((p) => p.team !== player.team)
    : candidates;
  const pool = enemies.length > 0 ? enemies : candidates;

  if (isHarmful) {
    // Target player with fewest cards!
    return [...pool].sort((a, b) => a.hand.length - b.hand.length)[0].id;
  }
  // Hand swap: take the smallest hand!
  return [...pool].sort((a, b) => a.hand.length - b.hand.length)[0].id;
}

export function decideBotMove(state: GameState, player: Player): BotDecision {
  const difficulty: BotDifficulty = player.difficulty ?? 'normal';
  const playable = getPlayableCards(player, state);

  // If bot already drew and can pass
  if (state.hasDrawnThisTurn && playable.length === 0) {
    return { action: 'pass', shouldCallUno: false };
  }

  if (playable.length === 0) {
    return { action: 'draw', shouldCallUno: false };
  }

  const shouldCallUno =
    player.hand.length === 2 &&
    (difficulty === 'expert' ||
      difficulty === 'hard' ||
      (difficulty === 'normal' && Math.random() < 0.85) ||
      (difficulty === 'easy' && Math.random() < 0.45));

  // Easy: random legal card
  if (difficulty === 'easy') {
    const pick = playable[Math.floor(Math.random() * playable.length)];
    const face = getEffectiveFace(pick, state.side);
    return {
      action: 'play',
      cardId: pick.id,
      chosenColor: needsColorChoice(face.value) ? chooseBestColor(player.hand, state, difficulty) : undefined,
      targetPlayerId: chooseTargetPlayer(player, state, difficulty, face.value === 'wild_targeted_draw2'),
      shouldCallUno,
    };
  }

  // Score each playable card for Normal / Hard / Expert
  const nextPlayer = state.players[getNextPlayerIndex(state, 1)];
  const nextIsTeammate = Boolean(
    state.rules.teamsEnabled && player.team && nextPlayer?.team === player.team
  );
  const nextDanger = Boolean(nextPlayer && !nextIsTeammate && nextPlayer.hand.length <= 2);

  let bestCard = playable[0];
  let bestScore = -999;

  for (const card of playable) {
    const face = getEffectiveFace(card, state.side);
    let score = 0;

    // Color matching bonus (prefer keeping wilds)
    if (face.color !== 'wild') {
      score += 12;
    } else {
      score += difficulty === 'normal' ? 4 : 1;
    }

    // Penalize next player if dangerous
    if (isPenaltyCard(face.value)) {
      const amt = penaltyAmountOf(face.value);
      if (state.pendingDraw > 0) {
        score += 50 + amt; // Always stack to survive!
      } else if (nextIsTeammate) {
        score -= 40;
      } else if (nextDanger) {
        score += 35 + amt * 2;
      } else if (difficulty === 'expert') {
        score += 6 + amt;
      } else {
        score += 10;
      }
    }

    if (face.value === 'skip' || face.value === 'skip_all' || face.value === 'wild_skip2') {
      if (nextIsTeammate) score -= 25;
      else if (nextDanger) score += 28;
      else score += 9;
    }

    if (face.value === 'reverse') {
      if (state.rules.reverseHeavy && state.pendingDraw > 0) score += 60;
      else if (nextDanger) score += 22;
      else score += 8;
    }

    if (face.value === 'discard_all') {
      const sameColorCount = player.hand.filter((c) => getEffectiveFace(c, state.side).color === face.color).length;
      score += sameColorCount * 15;
    }

    if (face.value === 'swap_hands' || (state.rules.sevenZeroRule && face.value === '7')) {
      const smallestOpp = state.players
        .filter((p) => !p.eliminated && p.id !== player.id)
        .reduce((min, p) => Math.min(min, p.hand.length), 99);
      if (player.hand.length > smallestOpp + 2) score += 32;
      else if (player.hand.length <= 2) score -= 35;
    }

    if (face.value === 'flip') {
      score += state.side === 'light' ? 14 : 6;
    }

    if (/^\d$/.test(face.value)) {
      // Play high numbers early to avoid holding high point cards
      score += parseInt(face.value, 10) * 0.6;
    }

    // Prefer colors we have more of
    if (difficulty === 'hard' || difficulty === 'expert') {
      const sameCol = player.hand.filter((c) => getEffectiveFace(c, state.side).color === face.color).length;
      score += sameCol * 2.5;
    }

    // Tiny randomness to avoid robotic repetition
    score += Math.random() * (difficulty === 'expert' ? 1.5 : 5);

    if (score > bestScore) {
      bestScore = score;
      bestCard = card;
    }
  }

  const bestFace = getEffectiveFace(bestCard, state.side);
  return {
    action: 'play',
    cardId: bestCard.id,
    chosenColor: needsColorChoice(bestFace.value)
      ? chooseBestColor(player.hand.filter((c) => c.id !== bestCard.id), state, difficulty)
      : undefined,
    targetPlayerId: chooseTargetPlayer(player, state, difficulty, bestFace.value === 'wild_targeted_draw2'),
    shouldCallUno,
  };
}
