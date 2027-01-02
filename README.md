# Hady Ashraf · portfolio

A single static page. No build step, no framework. Hosted on GitHub Pages at https://flyboiilii-ai.github.io/.

```
index.html                 the page (all content and markup)
assets/
  css/site.css             design tokens, layout, themes per case study
  js/site.js               smooth scroll, hero entrance, credits roll, stacked sheets, JobPilot demo, AI reel
  js/challenge-data.js     the $50,000 challenge: one line per website
  js/challenge.js          the shelf (Day 1, then the newest three), and the View more list
  js/crm.js                the booking calendar illustration in the CRMs section (made-up homes and dates)
  js/pigment.js            the Egyptian blue WebGL field behind the hero
  js/tooth.js              the live 3D dental arch in the El Hoshy case (three.js, loads only near that section)
  vendor/                  GSAP 3.14.2 (+ ScrollTrigger, SplitText), Lenis 1.3.27, three.js r187 (module build)
  3d/                      hoshy-arch.glb (Draco) and the Draco decoder
  fonts/                   Archivo (variable width + weight), Martian Mono, Alexandria (Arabic)
  img/                     original portfolio images (ORIA, Sandra, AI clips, portrait)
  img/challenge/           pictures of each challenge website: day-N-desktop, day-N-phone, day-N-thumb
  img/work/                images for the 2026 projects, AVIF + WebP in several widths
  og.jpg                   1200×630 preview image for links shared on LinkedIn, WhatsApp, X
  favicon.svg
legal.html                 only sends the old /legal.html address to the #legal section; keep it
_headers                   security headers for Netlify only; GitHub Pages ignores it
```

## Design notes

- **Palette.** Kohl `#0C0D11`, Tura limestone `#E6E4DE`, Egyptian blue `#1235A8`, Glow `#8AA2FF`. Egyptian blue is thought to be the first synthetic pigment, made in Egypt more than 4,500 years ago.
- **Case studies wear their own colours.** Each case is a `<section class="sheet t-…">`; the `t-escape`, `t-camel`, `t-hoshy`, `t-jobpilot`, `t-oria` and `t-sandra` themes in `site.css` set its ground, ink, muted text and accent.
- **Type.** Archivo (its width axis animates on the hero name), Martian Mono for labels, Alexandria for Arabic.
- **Motion.** Everything that moves is skipped under "reduce motion", and the page is complete without JavaScript.

## Re-upload to GitHub Pages

Using the website (no tools needed):

1. Open https://github.com/flyboiilii-ai/flyboiilii-ai.github.io and sign in.
2. **Add file → Upload files.** Drag in `index.html`, `README.md`, `_headers` and the whole **`assets`** folder (drop the folder itself so the files land under `assets/…`).
3. **Commit changes.** Wait one to two minutes, then open https://flyboiilii-ai.github.io/ and refresh with Ctrl+F5.

Or with git: commit and `git push` to `main`.

## Editing

- **Add a challenge website:** add one line to `assets/js/challenge-data.js` and its pictures to `assets/img/challenge/`. Day 1 stays first; the newest three and the View more list update themselves. A day shows from 6 PM Cairo time on its date.
- **Skipped a day of the challenge:** change one setting, `CHALLENGE_NEXT` at the top of `assets/js/challenge-data.js`. `day` is the next day that is not posted yet and `date` is when it goes out; every later day moves with it.
- **Order of the work:** newest first. Escape Away, Camel Solutions, El Hoshy, JobPilot, ORIA, Sandra, then the CRMs section, then More builds last. A new case goes on top, and in the `.work-index` list.
- **CRM screens:** the CRMs section (`#crm`) holds one article per system. Only add real screens with made-up or hidden customer data.
- **Legal:** the last section of `index.html`, with `#legal`, `#terms`, `#privacy` and `#refund` links.
- **Text:** everything is in `index.html`; search for the words you want to change.
- **Add an AI clip to the reel:** copy one `<li class="clip">` inside `[data-reel-track]`, change the Instagram link, the title and the account line, and add its cover to `assets/img/` as `clip-<post id>-180/270/360.avif` and `.webp`.
- **Replace a photo:** export AVIF and WebP at the same widths and names. Never upscale: the largest width must not exceed the original's.
- **Credits roll:** each `<li class="credit" data-credit="…">` pairs with a `<figure data-media="…">` in `.credits-stage` that shows behind it.

## After deploy

- LinkedIn and WhatsApp cache link previews. Paste the URL into https://www.linkedin.com/post-inspector/ once to refresh it (the preview image is now `assets/og.jpg`).
