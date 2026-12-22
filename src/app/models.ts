// A deck is a group of cards about one topic, e.g. "Internet Programming".
export interface Deck {
  id: string;
  name: string;
  description: string;
}

// A card is one question with its answer.
export interface Card {
  id: string;
  deckId: string; // which deck this card belongs to
  question: string;
  answer: string;

  // Spaced repetition fields (used later by the SM-2 algorithm):
  ease: number; // how easy the card is for me; starts at 2.5
  interval: number; // how many days until the card comes back
  repetitions: number; // how many times in a row I got it right
  dueDate: string; // the date it should come back, e.g. "2026-12-22"
}