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