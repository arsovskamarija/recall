import { Card } from './models';

// How well I knew the answer, from worst to best.
export type Rating = 'again' | 'hard' | 'good' | 'easy';

// SM-2 uses a "quality" score from 0 to 5. 3 or more means I remembered it.
const QUALITY: Record<Rating, number> = { again: 1, hard: 3, good: 4, easy: 5 };

const MIN_EASE = 1.3; // the ease factor never goes below this

// Session limits, so a missed week doesn't become 300 cards at once.
export const MAX_REVIEWS_PER_SESSION = 20;
export const MAX_NEW_PER_SESSION = 10;

// Today's date as "YYYY-MM-DD" in MY time zone (not UTC).
// toISOString() would use UTC, so in Skopje between 00:00 and 01:00 it would still say "yesterday".
export function localDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Adds days to a "YYYY-MM-DD" date. Uses UTC so daylight saving time can't shift the date.
export function addDays(date: string, days: number): string {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// The SM-2 algorithm: returns a NEW card with updated scheduling fields.
// It's a "pure function": same input -> same output, and it changes nothing else.
export function schedule(card: Card, rating: Rating, today: string): Card {
  const q = QUALITY[rating];
  let { ease, interval, repetitions } = card;

  if (q < 3) {
    // Forgot it: start over, and see it again tomorrow.
    repetitions = 0;
    interval = 1;
  } else {
    // Remembered it: each correct answer stretches the gap.
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * ease);
    }
    repetitions += 1;
  }

  // Easy answers raise the ease factor, hard or wrong ones lower it.
  ease = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  ease = Math.max(MIN_EASE, Math.round(ease * 100) / 100);

  return { ...card, ease, interval, repetitions, dueDate: addDays(today, interval) };
}

// Picks the cards for one study session:
// - only cards that are due (due date today or earlier)
// - reviews first, the most overdue first, at most maxReviews
// - then new cards (never studied, interval 0), at most maxNew
export function buildSessionQueue(
  cards: Card[],
  today: string,
  maxReviews = MAX_REVIEWS_PER_SESSION,
  maxNew = MAX_NEW_PER_SESSION,
): Card[] {
  const due = cards.filter((card) => card.dueDate <= today);

  const reviews = due
    .filter((card) => card.interval > 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, maxReviews);

  const newCards = due.filter((card) => card.interval === 0).slice(0, maxNew);

  return [...reviews, ...newCards];
}