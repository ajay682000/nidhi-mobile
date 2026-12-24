# Nidhi mobile

The Android and iOS app for [Nidhi](https://github.com/ajay682000/nidhi), money calculators for India. Built with React Native and Expo, in the web app's Modern theme.

**Status:** the savings calculators (PPF, FD, RD, Sukanya Samriddhi, Post Office MIS, NSC), the investing ones (SIP, PF, NPS, CAGR) the planning ones (Budget & savings, Inflation, Simple & compound interest, Rent vs buy) the loans and tax ones (Loan EMI, Income tax, HRA, TDS, GST) are finished. The other 4 calculators have their maths and saved inputs in place, and show a placeholder until their screens are built.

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

## Structure

```
src/
  app/                 screens (Expo Router)
    [calculator].tsx   stands in for calculators without a screen yet
    <name>-calculator.tsx  one screen per finished calculator
  components/
    ui/                shared inputs, charts, table and screen frame
    <name>/            synced use*.ts hooks
  lib/                 synced maths and the list of calculators
  theme/               colours and the aurora backdrop
scripts/               sync and answer-recording scripts
tests/                 parity tests against the website
```

## License

[MIT](LICENSE)
