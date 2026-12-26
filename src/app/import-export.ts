import { Card, Deck } from './models';

export interface BackupData {
  decks: Deck[];
  cards: Card[];
}

// Turns my data into the text of a backup file.
export function toBackupJson(data: BackupData): string {
  return JSON.stringify({ app: 'recall', version: 1, ...data }, null, 2);
}

// Checks an imported file. Returns the data if it's valid,
// otherwise throws an Error with a message I can show to the user.
export function parseBackup(text: string): BackupData {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  if (typeof data !== 'object' || data === null) {
    throw new Error('This file is not a Recall backup.');
  }
  const { decks, cards } = data as Record<string, unknown>;
  if (!Array.isArray(decks) || !Array.isArray(cards)) {
    throw new Error('The file must contain a "decks" list and a "cards" list.');
  }

  decks.forEach((deck, i) => {
    if (!isDeck(deck)) throw new Error(`Deck number ${i + 1} is missing a field or has a wrong value.`);
  });
  cards.forEach((card, i) => {
    if (!isCard(card)) throw new Error(`Card number ${i + 1} is missing a field or has a wrong value.`);
  });

  const deckIds = new Set((decks as Deck[]).map((deck) => deck.id));
  (cards as Card[]).forEach((card, i) => {
    if (!deckIds.has(card.deckId)) {
      throw new Error(`Card number ${i + 1} belongs to a deck that isn't in the file.`);
    }
  });

  return { decks: decks as Deck[], cards: cards as Card[] };
}

function isDeck(value: unknown): value is Deck {
  const d = value as Deck;
  return (
    typeof d === 'object' && d !== null &&
    typeof d.id === 'string' &&
    typeof d.name === 'string' &&
    typeof d.description === 'string'
  );
}

function isCard(value: unknown): value is Card {
  const c = value as Card;
  return (
    typeof c === 'object' && c !== null &&
    typeof c.id === 'string' &&
    typeof c.deckId === 'string' &&
    typeof c.question === 'string' &&
    typeof c.answer === 'string' &&
    Number.isFinite(c.ease) &&
    Number.isFinite(c.interval) &&
    Number.isFinite(c.repetitions) &&
    typeof c.dueDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(c.dueDate) // must look like 2026-12-26
  );
}