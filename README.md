# Recall – spaced repetition quiz trainer

Recall is a quiz trainer that schedules questions based on how well I know them. Questions I get wrong come back soon; questions I know well come back days or weeks later (spaced repetition, SM-2 algorithm).

**Who it's for:** me, for learning the theory part of my courses. The first deck has real questions from Internet Programming.

**Live app:** https://recall-16i5.netlify.app

## Features

- Deck list with card counts and "due today" counts
- Deck page (`/deck/:id`) with filters (all, due today, struggling, mastered), search, add, edit and delete cards
- Study session (`/deck/:id/study`): reveal the answer, rate it Again / Hard / Good / Easy, keyboard shortcuts (Space, 1–4)
- SM-2 scheduling: each rating updates the card's ease, interval and next due date
- Session limits: at most 20 reviews (most overdue first) and 10 new cards per session, so a missed week doesn't become hundreds of cards at once
- Stats page (`/deck/:id/stats`): new / learning / mastered counts, average ease, and a chart of reviews for the next 7 days
- Data saved in the browser (localStorage), with export to a JSON backup file and import with validation
- Reusable `Message` component for empty and error states; loading and success messages for import; responsive layout for phones

## Technologies

- **Angular + TypeScript.** Covered in class; components for screens, services for logic.
- **Signals** for state (in `DeckService`). One user, no server, so NgRx would be unnecessary.
- **localStorage** for data, because the data is personal and single-user. Because it can be lost, export/import is included.
- **Netlify** for hosting, with SPA fallback (`public/_redirects`) and `netlify.toml`.

## The hard part

The scheduling in `src/app/scheduler.ts`:
- `schedule()`: the SM-2 algorithm as a pure function, separate from the UI
- `buildSessionQueue()`: picks the cards for a session (due cards only, limits for reviews and new cards)
- `localDateString()`: "today" in my local time zone, not UTC (otherwise, between 00:00 and 01:00 in Skopje, the app would think it's still yesterday)

All three are covered by unit tests in `scheduler.spec.ts`. The backup validation (`import-export.ts`) is tested in `import-export.spec.ts`, and the `Message` component's screen-reader roles in `message.spec.ts`. 18 tests in total.

## Running it locally

```
npm install
ng serve
ng test --watch=false
```

## AI usage

- **Claude (chat):** guided me step by step through setup (Angular, Git, GitHub, Netlify), explained errors, and wrote most of the code, which I pasted in, tested, and committed in small pieces. I asked it to explain each part (signals, routing, SM-2, validation) so I can explain and change it myself.
- **GitHub Copilot (in VS Code):** fixed a missing closing brace after a bad paste in `deck.service.ts`.
- I did not use an agent with a project instruction file, so there is no AGENTS.md / CLAUDE.md to commit.

## Known limitations

- Questions are answered by revealing and self-rating, not by multiple choice or typing the answer.
- The stats page shows the current state of the cards and upcoming reviews; it doesn't keep a history of past reviews (no "reviews per day" or accuracy over time).