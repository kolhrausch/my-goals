# My Goals

An iPhone app with a boxing theme for daily tasks and for monthly, quarterly and yearly goals. Tasks repeat every day or on chosen weekdays, and charts show what is done by day, month and quarter. English by default, with Portuguese in Settings.

It is a web app that you add to the iPhone home screen. It has its own icon, opens full screen and works without internet. Goals and tasks are stored only on the phone: there is no account, no sync and no backup, and removing the app deletes them.

## Install

1. Open <https://kolhrausch.github.io/my-goals/> in Safari on the iPhone.
2. Tap Share, then Add to Home Screen.
3. Open the app from its new icon and add your goals there. Goals added in Safari do not move to it.

## Publish

`.github/workflows/pages.yml` tests, builds and publishes every push. It needs Settings > Pages > Source set to "GitHub Actions".

## Develop

```sh
npm install
npx expo start --web
npm run typecheck
npm test
```

- `src/goals.ts`: goal rules and totals
- `src/tasks.ts`: daily tasks, repeats and the streak
- `src/i18n.ts`: English and Portuguese text
- `src/app/`: one file for each tab
- `src/storage.ts`: what is saved on the phone
- `public/`, `scripts/service-worker.mjs`: installing and offline use

An installed app downloads a new version in the background and shows an Update button when it is ready.
