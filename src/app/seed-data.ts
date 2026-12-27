import { Card, Deck } from './models';
import { localDateString } from './scheduler';

// The first deck the app starts with. Real questions from my course.
export const SEED_DECKS: Deck[] = [
  {
    id: 'internet-programming',
    name: 'Internet Programming',
    description: 'Theory questions from the Internet Programming course',
  },
];

// Today's date as "YYYY-MM-DD" in my local time zone, so every new card is due today.
const today = localDateString();

// Helper: builds a card with the starting spaced repetition values.
function card(id: string, question: string, answer: string): Card {
  return {
    id,
    deckId: 'internet-programming',
    question,
    answer,
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    dueDate: today,
  };
}

export const SEED_CARDS: Card[] = [
  card('ip-1', 'What does HTML stand for?', 'HyperText Markup Language'),
  card('ip-2', 'What does CSS stand for?', 'Cascading Style Sheets'),
  card('ip-3', 'Which HTTP method is usually used to send form data to a server?', 'POST'),
  card('ip-4', 'What does HTTP status code 404 mean?', 'Not Found'),
  card('ip-5', 'What does HTTP status code 500 mean?', 'Internal Server Error'),
  card('ip-6', 'What does HTTP status code 200 mean?', 'OK (the request succeeded)'),
  card('ip-7', 'Which command creates a new Angular project?', 'ng new'),
  card('ip-8', 'Which command runs an Angular app locally?', 'ng serve'),
  card('ip-9', 'What is TypeScript?', 'JavaScript with types, compiled to JavaScript'),
  card('ip-10', 'What is a SPA?', 'A Single Page Application: one HTML page where views change without full page reloads'),
  card('ip-11', 'What does JSON stand for?', 'JavaScript Object Notation'),
  card('ip-12', 'Where does localStorage keep data?', 'In the browser, for one site, until it is cleared'),
  card('ip-13', 'What does the Angular router do?', 'Shows a different component depending on the URL'),
];