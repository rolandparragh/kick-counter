# Kick counter

A small offline web app for counting a baby's kicks, made for the iPhone Home Screen. English and Hungarian.

- One tap records a kick. The button then locks for 60 seconds.
- Only the last kick can be undone, once.
- The names and the daily goal are asked for on first start and can be changed in Settings.
- The daily summary opens in Mail or is shared as a text file, always in Hungarian.
- All data stays on the phone. This repository contains no personal data.

## Install on an iPhone

Open the web address in Safari, tap **Share**, then **Add to Home Screen**. Open the new icon once while online.

## Change something

There is no build step. After changing any file, raise `VERSION` in `sw.js`, otherwise phones keep the old copy.
Never change `KEY` in `app.js`: it is where existing kicks are stored.
A phone downloads an update when the app is opened online and uses it after the app has been fully closed and opened again.

Fonts: Baloo 2 and Nunito, under the SIL Open Font License (`fonts/LICENSES.txt`).
