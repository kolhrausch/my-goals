# My Goals

An iPhone app for monthly, quarterly and yearly goals, with the share completed and charts by month and quarter. English by default, with Portuguese in Settings.

It is a web app that you add to the iPhone home screen. It has its own icon, opens full screen and works without internet. Goals are stored only on the phone: there is no account, no sync and no backup, and removing the app deletes them.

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
- `src/i18n.ts`: English and Portuguese text
- `src/app/`: one file for each tab
- `src/connection.web.ts`: where the home screen app stores goals
- `public/`, `scripts/service-worker.mjs`: installing and offline use

The code also builds as a native iPhone app with [Expo](https://docs.expo.dev) (SDK 58), which stores goals in SQLite (`src/database.ts`, `src/connection.ts`). That route needs the paid Apple Developer Program and has not been run on a device. `.github/workflows/ios-simulator.yml` can be started by hand to build it and use it on a simulator.
