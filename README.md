# Mrs. Magda Ahmed Fouad Alsaify — one-page introduction

A static, bilingual (English / Arabic) introduction page for an online Quran, Tajweed and
Islamic Studies tutor. No build step, no framework, no CDN. Open `index.html` in a browser
and it works; upload the folder to any static host and it works there too.

## Files

```
index.html      all the content and markup
styles.css      all the styling (colours and sizes are variables at the top)
script.js       language switch, audio player, recitation list
assets/
  logo.png                       the emblem, transparent background
  magda-introduction.mp3         her voice introduction (1:17)
  Magda-Ahmad-Alsaify-CV.pdf     her CV, served under this readable name
  fonts/                         self-hosted webfonts
```

## Running it locally

Double-clicking `index.html` works, but some browsers block `localStorage` on `file://`,
which means the language choice will not be remembered. To test it properly:

```
python3 -m http.server 8000
```

then open <http://localhost:8000>.

## How the two languages work

Every translatable element carries the English and Arabic text in its own attributes:

```html
<h2 data-en="What she teaches" data-ar="ما تُعلّمه">What she teaches</h2>
```

`applyLang()` in `script.js` sets `lang` and `dir` on `<html>`, then swaps `textContent`
from `data-en` / `data-ar`. Attributes use `data-en-aria` / `data-ar-aria` (and the same
for `alt`). `<title>` and the meta description live on the `<html>` element as
`data-title-en` / `data-title-ar` / `data-desc-en` / `data-desc-ar`.

- The choice is stored under the `magda-lang` key in `localStorage`.
- `index.html?lang=ar` or `?lang=en` forces a language, which is handy for sharing a link.
- A four-line inline script in `<head>` sets the direction before the first paint, so a
  returning Arabic reader never sees the page flip.
- The layout is built with CSS logical properties (`padding-inline`, `margin-inline-start`,
  `inset-inline`), so right-to-left needs no separate rules. Only the typography changes:
  Arabic uses Amiri for headings and Noto Sans Arabic for body text, with more line-height
  and no letter-spacing (letter-spacing breaks Arabic joining).

## Adding a recitation clip

`RECITATIONS` at the top of `script.js` is the whole section. One line per recording:

```js
var RECITATIONS = [
  { title: 'Surah Al-Fatihah', titleAr: 'سورة الفاتحة',
    subtitle: 'Tajweed: the madd rules', subtitleAr: 'التجويد: أحكام المد',
    src: 'assets/recitations/al-fatihah.mp3' },
];
```

- `title` is required; `src` is the path to the audio file.
- `titleAr` and `subtitleAr` are optional; the English text is used in Arabic if missing.
- While the array is empty, the section is hidden (`hidden` on `#recitation`), so the page
  never shows an empty block.
- Put the audio files in `assets/recitations/`. MP3 is the safe format for phones.

Each clip is rendered from the `<template id="recitation-player-template">` at the bottom of
`index.html`, so the player markup lives in HTML, not in a JavaScript string.

## The audio player

The hero player is a real `<audio>` element with the browser's own `controls` in the HTML.
When the script runs it removes those controls and shows the custom ones, so:

- with JavaScript, you get the designed player (play/pause, seek, time);
- without JavaScript, the browser's native controls still play the recording.

Both are real controls: a `<button>` for play/pause and a range input for seeking, so they
work with touch, mouse and keyboard.

## Changing the look

All colours, fonts and key sizes are custom properties at the top of `styles.css`:

- `--green` #0F4A34, `--gold` #D8B863, `--cream` #FBF8F3, `--ink` #171B19
- `--gold-ink` #7A5F1E is the darker gold used for small text, because the bright gold does
  not have enough contrast on cream for text at small sizes.
- Headings use "Source Serif 4", body text uses the system sans stack.

## Things worth knowing

- **Fonts** are self-hosted (SIL Open Font License): Source Serif 4 (Latin), Amiri and
  Noto Sans Arabic (Arabic). No request leaves the page for a font CDN.
- **The logo** is 369 × 384 px. It is sharp up to about 54 px tall on a retina screen; a
  larger export would let it grow further.
- **The CV** is linked from the hero and opens in a new tab. Replace
  `assets/Magda-Ahmad-Alsaify-CV.pdf` to update it, and keep the file name readable.
- **Accessibility**: one `<h1>`, real headings throughout, a skip link, alt text on the
  logo, `aria-pressed` on the language buttons, labels on the player controls, a visible
  focus ring, and text colours that clear WCAG AA on the cream and green backgrounds.
- The page has no analytics, no cookies and no external requests.
