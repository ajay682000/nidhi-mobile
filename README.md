# Nidhi mobile

The Android and iOS app for [Nidhi](https://github.com/ajay682000/nidhi), money calculators for India. Built with React Native and Expo, in the web app's Modern theme.

It has 23 calculators for savings, investing, loans, tax and salary. There are no accounts, ads or tracking, and what you type stays on your phone ([privacy policy](https://nidhicalculator.vercel.app/privacy)).

<p>
  <img src="store/play/1-home.png" width="200" alt="Home screen">
  <img src="store/play/2-sip.png" width="200" alt="SIP calculator">
  <img src="store/play/4-income-tax.png" width="200" alt="Income tax calculator">
  <img src="store/play/7-menu.png" width="200" alt="Menu of calculators">
</p>

## Install on Android

1. On your phone, open the [latest release](https://github.com/ajay682000/nidhi-mobile/releases/latest) and download the `.apk` file.
2. Open the file. If Android asks, allow your browser to install apps.
3. Tap Install. Play Protect may warn that it doesn't know the app, because it isn't from the Play Store.

It needs Android 7 or later. To update, install the newer `.apk` over the old one, and your saved numbers stay. The app doesn't check for updates itself; on GitHub, choose **Watch → Custom → Releases** to hear about new ones.

On an iPhone, use the [website](https://nidhicalculator.vercel.app), which has the same calculators.

Nidhi isn't a government app. Results are estimates to help you plan, not financial, tax or legal advice.

## Run it

```bash
npm install
npm start          # then open it on a phone, or press w for a browser preview
```

You need [Node.js](https://nodejs.org) 24 (22.13 or later also works, but 23 doesn't).

## Shared code

The web repo owns the maths, rates and tax rules. `src/lib` and `src/components/*/use*.ts` are copies: **don't edit them here.** Change them on the web, then:

```bash
npm run sync       # copy the shared files and record the website's answers
npm test           # check this app gives the same answers
npm run sync:check # has the web repo changed since the last sync?
```

The web repo is expected at `../nidhi`. Set `NIDHI_WEB` if it is somewhere else.

## Checks

```bash
npm run check      # sync check, tests, type-check and lint
```

## Release

```bash
npx eas-cli@latest build -p android -e github   # the .apk for GitHub Releases
```

Every release must be signed with the same key, which Expo stores, or it won't install over the last one. Raise `version` in `app.json` first and tag the release to match, such as `v1.0.1`. The `production` profile makes the file for Google Play instead.

`app.json` holds the icon, splash screen and permissions; `eas.json` the build types. Store text and pictures are in `store/`, and the privacy policy is in `PRIVACY.md` (the app shows the same words from `src/content/about.ts`).

## Structure

```
src/
  app/                 screens (Expo Router)
    [calculator].tsx   stands in for a calculator the website adds before it has a screen here
    <name>-calculator.tsx  one screen per finished calculator
  components/
    nav/               top bar and the slide-in calculators menu
    ui/                shared inputs, charts, table and screen frame
    <name>/            synced use*.ts hooks
  content/             About and privacy text
  lib/                 synced maths and the list of calculators
  theme/               colours and the aurora backdrop
scripts/               sync and answer-recording scripts
tests/                 parity tests against the website
```

## License

[MIT](LICENSE)
