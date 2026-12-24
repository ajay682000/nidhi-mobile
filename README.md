# Nidhi mobile

The Android and iOS app for [Nidhi](https://github.com/ajay682000/nidhi), money calculators for India. Built with React Native and Expo, in the web app's Modern theme.

**Status:** all 23 calculators from the website have their screens. The app isn't in the stores yet.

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
