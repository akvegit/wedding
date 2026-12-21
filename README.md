# Akash & Priya

Wedding invitations for 18 January 2027 at C.L. Farms, Narnaul.

| Invitation | English | हिन्दी |
| --- | --- | --- |
| Akash first | [Open](https://akvegit.github.io/wedding/) | [खोलें](https://akvegit.github.io/wedding/?lang=hi) |
| Priya first | [Open](https://akvegit.github.io/wedding/bride/) | [खोलें](https://akvegit.github.io/wedding/bride/?lang=hi) |

## Publishing

GitHub Pages serves the `docs` folder on the `main` branch. Changes committed to that folder are published automatically. The site includes its own images, fonts, font licences and soundtrack. No build step or external database is required.

## Editing

- Edit the invitation text, timings and map link in `docs/index.html`. Hindi translations are in the `data-hi` attributes.
- Run `node prepare.mjs` from the project root after editing the HTML. It checks links and regenerates `docs/bride/index.html` with the bride's name first.
- If the base address changes, use `node prepare.mjs https://akvegit.github.io/wedding/` with the new address to update social previews.
- The shared JavaScript in `docs/invite.js` handles the countdown, calendar, language, gallery, music and RSVP. The family contacts are in `recipientNumbers` and visible to visitors. Each guest reviews and sends their own WhatsApp message.
- Styling and animation are in `docs/style.css`. Artwork and music are in `docs/assets`. The optional `tools/compose.py` script renders the original music as a WAV file using NumPy and SciPy.

## Local preview

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [the groom's version](http://127.0.0.1:8000/) or [the bride's version](http://127.0.0.1:8000/bride/).
