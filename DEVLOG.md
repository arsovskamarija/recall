# DEVLOG

## 2026-12-14 (late night)
- Set up the project: Angular app, GitHub repo, Netlify deploy.
- Started later than I should have; the goal for the checkpoint is a minimal working skeleton.
- Used Claude (AI) to guide me through the setup step by step.

Problems and how I fixed them:
- Installing Angular globally failed with EACCES (permission denied). Fixed by installing with sudo.
- Creating the project failed because npm's cache folder had files owned by root (side effect of the sudo install). Fixed with chown on ~/.npm, then ran npm install again.
- Because project creation failed halfway, Git was never initialized. Ran git init and made the first commit manually.
- First Netlify deploy failed: "Publish directory is configured incorrectly". Angular builds into dist/recall/browser, not dist/. Fixed by adding netlify.toml with the correct publish folder.
- Added a _redirects file so refreshing a page on the deployed site doesn't give a 404. Tested by opening /test on the live site.

Next: data model, local storage service, and the first screens (deck list, deck page, study session).
- Added editing of cards. Saving keeps the card's ease, interval and due date, so fixing a typo doesn't reset progress.
- Added a reusable Message component for empty and error states, used on the deck list and study screens. Errors get role="alert" so screen readers announce them; 2 tests check this (14 tests total).
- Decided not to add more visual polish at the end; finishing and submitting on time was more important.
## 2026-12-27 (later)
- Saw the professor's status note: still missing export/import with validation, the stats page, and the edge cases of the hard part. Export/import was already committed but not pushed yet, so I pushed it.
- Edge cases from my proposal:
  - Found a real bug: todayString() used toISOString(), which is UTC. In Skopje between 00:00 and 01:00 the app would think it's still yesterday. Switched to localDateString() (local date).
  - A missed week shouldn't give 300 cards at once: buildSessionQueue() takes at most 20 reviews (most overdue first) and 10 new cards per session.
  - Tests for both (18 tests total).
- Added a stats page: new / learning / mastered counts, average ease, and a 7-day upcoming reviews chart made with plain CSS bars. No chart library, to keep it simple and avoid a new dependency at the last minute. It can't show past reviews because I don't store a review history; that would be the next step.
- Mistake: the test file still imported only the old functions, so the new tests had errors until I fixed the import line.