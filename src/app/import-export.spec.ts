import { parseBackup, toBackupJson } from './import-export';
import { SEED_CARDS, SEED_DECKS } from './seed-data';

describe('parseBackup', () => {
  it('reads back a file made by toBackupJson', () => {
    const json = toBackupJson({ decks: SEED_DECKS, cards: SEED_CARDS });
    const result = parseBackup(json);
    expect(result.decks.length).toBe(SEED_DECKS.length);
    expect(result.cards.length).toBe(SEED_CARDS.length);
  });

  it('rejects text that is not JSON', () => {
    expect(() => parseBackup('hello')).toThrowError('This file is not valid JSON.');
  });

  it('rejects a file without decks and cards', () => {
    expect(() => parseBackup('{"name": "something else"}')).toThrowError(
      'The file must contain a "decks" list and a "cards" list.',
    );
  });

  it('rejects a card with a wrong date', () => {
    const badCard = { ...SEED_CARDS[0], dueDate: 'tomorrow' };
    const json = JSON.stringify({ decks: SEED_DECKS, cards: [badCard] });
    expect(() => parseBackup(json)).toThrowError('Card number 1 is missing a field or has a wrong value.');
  });

  it('rejects a card whose deck is not in the file', () => {
    const orphan = { ...SEED_CARDS[0], deckId: 'missing-deck' };
    const json = JSON.stringify({ decks: SEED_DECKS, cards: [orphan] });
    expect(() => parseBackup(json)).toThrowError("Card number 1 belongs to a deck that isn't in the file.");
  });
});