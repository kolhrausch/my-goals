# My Goals

An iPhone app for monthly, quarterly and yearly goals, with the share completed and charts by month and quarter. English by default, with Portuguese in Settings.

Goals are stored in a SQLite database on the iPhone. There is no account and no sync.

Built with [Expo](https://docs.expo.dev) (SDK 58), so it can be built without a Mac.

## Try it for free

You need [Node.js](https://nodejs.org) 22.13 or newer on a computer, and the Expo Go app from the App Store on the iPhone.

```sh
npm install
npx expo start
```

Scan the QR code with the iPhone camera. Both devices must be on the same Wi-Fi, and the computer must stay on while you use the app.

## Install it as its own app

This needs a free [Expo account](https://expo.dev) and the paid [Apple Developer Program](https://developer.apple.com/programs/). The build runs on Expo's servers.

```sh
npx eas-cli@latest login
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile preview
```

For the App Store or TestFlight, use `--profile production` and then `npx eas-cli@latest submit --platform ios`.

## Develop

```sh
npm run typecheck
npm test
```

- `src/goals.ts`: goal rules and totals
- `src/database.ts`: SQLite schema and queries
- `src/i18n.ts`: English and Portuguese text
- `src/app/`: one file for each tab
- `src/connection.web.ts`: browser preview for development only
- `.github/workflows/ios-simulator.yml`: builds the app and uses it on an iPhone simulator
