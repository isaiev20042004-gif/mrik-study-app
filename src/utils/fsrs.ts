import { CardMemoryState, Rating } from '../types';

/**
 * FSRS-inspired Three-Component Memory Model (Retrievability, Stability, Difficulty).
 * Adapted for client-side exam prep (collokvium mode with accelerated sub-day & multi-day intervals).
 */
const MS_PER_DAY = 86_400_000;

export function createInitialCardState(id: string): CardMemoryState {
  return {
    id,
    stability: 0,
    difficulty: 5.0,
    reps: 0,
    lapses: 0,
    lastReview: 0,
    due: 0,
  };
}

/**
 * Power-law / exponential forgetting curve: R(t, S) = (1 + (t / (9 * S)))^-1 (FSRS v4.5 style)
 * At t = S, R ≈ 0.90 (90% retention).
 */
export function calculateRetrievability(state: CardMemoryState, now = Date.now()): number {
  if (state.reps === 0 || state.stability <= 0 || state.lastReview === 0) return 0;
  const elapsedDays = Math.max(0, (now - state.lastReview) / MS_PER_DAY);
  return Math.pow(1 + elapsedDays / (9 * state.stability), -1);
}

export function isDue(state: CardMemoryState, now = Date.now()): boolean {
  if (state.reps === 0) return true;
  return state.due <= now;
}

const INITIAL_STABILITY: Record<Rating, number> = {
  1: 0.01, // ~15 minutes (re-learn in session)
  2: 0.25, // 6 hours
  3: 1.0,  // 1 day
  4: 3.0,  // 3 days
};

export function scheduleCard(
  prev: CardMemoryState | undefined,
  id: string,
  rating: Rating,
  now = Date.now()
): CardMemoryState {
  const state = prev ? { ...prev } : createInitialCardState(id);
  const currentR = state.reps > 0 ? calculateRetrievability(state, now) : 0.9;

  // Update difficulty (mean reversion toward 5.0)
  const deltaD = (3 - rating) * 0.65;
  const nextDifficulty = Math.min(10, Math.max(1, state.difficulty + deltaD * 0.8 + (5 - state.difficulty) * 0.1));

  let nextStability: number;
  let nextLapses = state.lapses;
  let nextReps = state.reps + 1;

  if (state.reps === 0) {
    nextStability = INITIAL_STABILITY[rating];
  } else if (rating === 1) {
    // Lapse: stability shrinks significantly, forcing active re-encoding
    nextLapses += 1;
    nextStability = Math.max(0.015, state.stability * 0.25);
  } else {
    // Spacing gain: higher when retrieved at lower R (desirable difficulty - Bjork / Make It Stick)
    const difficultyFactor = Math.max(1.15, (11 - nextDifficulty) * 0.35);
    const retrievabilityBonus = 1 + (1 - currentR) * 1.8;
    const ratingMultiplier = rating === 2 ? 0.65 : rating === 3 ? 1.0 : 1.45;
    const growth = 1 + difficultyFactor * retrievabilityBonus * ratingMultiplier * 0.45;
    nextStability = Math.min(180, Math.max(0.15, state.stability * growth));
  }

  // Next interval in days to hit ~90% target retention (t = S for R = 0.9)
  const intervalDays = rating === 1 ? 0.007 : nextStability; // ~10 min for "Again"

  return {
    id,
    stability: Number(nextStability.toFixed(3)),
    difficulty: Number(nextDifficulty.toFixed(2)),
    reps: nextReps,
    lapses: nextLapses,
    lastReview: now,
    due: now + intervalDays * MS_PER_DAY,
    lastRating: rating,
  };
}

export function formatIntervalPreview(
  prev: CardMemoryState | undefined,
  id: string,
  rating: Rating,
  now = Date.now()
): string {
  const simulated = scheduleCard(prev, id, rating, now);
  const diffMs = Math.max(0, simulated.due - now);
  const mins = Math.round(diffMs / 60_000);
  if (mins < 60) return `${Math.max(1, mins)} мин`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} ч`;
  const days = Math.round(hours / 24);
  return `${days} дн`;
}
