# Kick counter

A small offline web app for counting a baby's kicks, made for the iPhone Home Screen. English and Hungarian.

- One tap records a kick. The button then locks for 60 seconds.
- Only the last kick can be undone, once.
- The names and the daily goal are asked for on first start and can be changed in Settings.
- Daily, weekly and monthly summaries open in Mail or are shared as a text file, always in Hungarian.
- Pregnancy week and typical size, worked out from the due date. Weight uses the Hadlock 1991 formula; lengths are rounded averages.
- Contraction timer, hospital bag list, appointments, notes for the doctor and a keepsake picture.
- All data stays on the phone. This repository contains no personal data.

## Install on an iPhone

Open the web address in Safari, tap **Share**, then **Add to Home Screen**. Open the new icon once while online.

## Change something

`text.js` holds all texts, `app.js` the data and kick counter, `extras.js` everything else.
Size pictures go in `img/size/`; add their names to `PICTURES` in `extras.js` and the files to `sw.js`.

There is no build step. After changing any file, raise `VERSION` in `sw.js`, otherwise phones keep the old copy.
Never change `KEY` in `app.js`: it is where existing kicks are stored.
A phone downloads an update when the app is opened online and uses it after the app has been fully closed and opened again.

Fonts: Baloo 2 and Nunito, under the SIL Open Font License (`fonts/LICENSES.txt`).
