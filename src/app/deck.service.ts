import { Injectable, signal } from '@angular/core';
import { Card, Deck } from './models';
import { localDateString } from './scheduler';
import { SEED_CARDS, SEED_DECKS } from './seed-data';

const STORAGE_KEY = 'recall-data';

// What we save in localStorage: all decks and all cards.
interface StoredData {
  decks: Deck[];
  cards: Card[];
}

// Today's date as "YYYY-MM-DD", in my local time zone.
export function todayString(): string {
  return localDateString();
}

@Injectable({ providedIn: 'root' })
export class DeckService {
  // Signals: values that automatically update the screen when they change.
  private readonly _decks = signal<Deck[]>([]);
  private readonly _cards = signal<Card[]>([]);

  // Components can read these, but only the service can change them.
  readonly decks = this._decks.asReadonly();
  readonly cards = this._cards.asReadonly();

  // A message to show if saving or loading goes wrong.
  readonly storageError = signal<string | null>(null);

  constructor() {
    this.load();
  }

  getDeck(id: string): Deck | undefined {
    return this._decks().find((deck) => deck.id === id);
  }

  cardsInDeck(deckId: string): Card[] {
    return this._cards().filter((card) => card.deckId === deckId);
  }

  // Cards whose due date is today or earlier.
  dueCards(deckId: string): Card[] {
    const today = todayString();
    return this.cardsInDeck(deckId).filter((card) => card.dueDate <= today);
  }

  addDeck(name: string, description: string): Deck {
    const deck: Deck = { id: crypto.randomUUID(), name, description };
    this._decks.update((decks) => [...decks, deck]);
    this.save();
    return deck;
  }

  addCard(deckId: string, question: string, answer: string): void {
    const card: Card = {
      id: crypto.randomUUID(),
      deckId,
      question,
      answer,
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: todayString(),
    };
    this._cards.update((cards) => [...cards, card]);
    this.save();
  }

  updateCard(updated: Card): void {
    this._cards.update((cards) =>
      cards.map((card) => (card.id === updated.id ? updated : card)),
    );
    this.save();
  }

  deleteCard(id: string): void {
    this._cards.update((cards) => cards.filter((card) => card.id !== id));
    this.save();
  }

  // Replace everything with imported data (used by Import).
  replaceAll(decks: Deck[], cards: Card[]): void {
    this._decks.set(decks);
    this._cards.set(cards);
    this.save();
  }

  // Load saved data. On the very first visit, start with the seed deck.
  private load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this._decks.set(SEED_DECKS);
        this._cards.set(SEED_CARDS);
        this.save();
        return;
      }
      const data = JSON.parse(raw) as StoredData;
      this._decks.set(data.decks);
      this._cards.set(data.cards);
    } catch {
      this.storageError.set('Your saved data could not be read, so the example deck was loaded instead.');
      this._decks.set(SEED_DECKS);
      this._cards.set(SEED_CARDS);
    }
  }

  private save(): void {
    try {
      const data: StoredData = { decks: this._decks(), cards: this._cards() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      this.storageError.set('Your changes could not be saved in this browser.');
    }
  }
}