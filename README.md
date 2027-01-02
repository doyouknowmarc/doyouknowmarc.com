# Marc Kroll — personal portfolio

Live: https://doyouknowmarc.com/
Source: https://github.com/doyouknowmarc/doyouknowmarc.com

A minimal black-and-white portfolio with real project imagery, talk and video previews, a filterable content library, and teaching/community experience. Plain HTML, CSS and JavaScript; no build step, packages, remote font dependencies or analytics.

## Content

- `index.html`: a local-AI hero (“Private AI on your own machine”) with a swipeable deck of seventeen featured projects, a strip of the local models used, one list of 52 cards (tools, games, workshops, events, articles and videos), a “What clients tell me” section, workshops and talks, and contact. To add a card, copy an `<article class="card">`, set `data-cat` and `data-tags`, and raise the counts in the filter bar and on the “Show all” button. `data-top` marks the six cards shown first. Magic Notes, the three Mac apps (Transkripta, PortWatch, SpaceScreens), the Voice Sales Interview, MixSplit, the in-browser Text to Speech tool and the Junge Wirtschaft Horn workshop link to their notes in `blog/`. Voice Sales Interview uses cloud models (ElevenLabs, TypeSafe), and its card says so.
- `deck.js`: the hero card deck. Swipe or drag the front card, use the arrow buttons or ←/→; a click without a drag opens the card. Hidden cards stay inside the page width; reduced motion turns the animation off.
- `styles.css`: monochrome palette, serif headings, responsive layouts and grayscale image presentation. Original bundled image files retain their colour, which is revealed on card hover and keyboard focus.
- `home.css`: the card list on the homepage (badges, tags, filter bar).
- `script.js`: category and tag filtering. Each category has its own address (`#tools`, `#games`, `#workshops`, `#events`, `#articles`); older ones such as `#work` and `#watch` still work. Without JavaScript all cards show. Also and an optional hero introduction link.
- `site-config.js`: introduction-video URL, empty for now (the hero button was removed with the Codex Ambassador video). To bring it back, add the button with `id="intro-video-link"` to the hero and set the URL.
- `assets/media/`: real supplied-video thumbnails, LinkedIn previews, the public Sensei screenshot and an existing screenshot of Marc’s Teleprompter app.
- `media-sources.json`: media provenance. A generic LinkedIn logo preview was deliberately excluded.

The Teleprompter repository is private, so the page includes its screenshot and description without linking to its repository. No confidential company materials or private event access details are included. The one referral link, to Hostinger in the Junge Wirtschaft Horn notes, is marked `rel="sponsored"` and disclosed as advertising next to it. Some OpenAI posts are explicitly identified as shared updates. The Junge Wirtschaft Horn workshop (26 November 2026) has a teaser on the home page and notes in `blog/junge-wirtschaft-horn/`. The group photo is from the MeinBezirk article (photo: Sabina Müller) and is credited in the caption. Sections still waiting for content are kept in the page as HTML comments marked `PLACEHOLDER`. Cutmap is first place; Sensei is second place.

## Local preview

From this folder, run `python3 -m http.server 8322 --bind 127.0.0.1` and open http://127.0.0.1:8322/.

## Deployment

Push to `main`. The included `.github/workflows/pages.yml` deploys through GitHub Pages. Source must remain at the repository root, with index.html alongside styles.css and assets/.

The custom domain is configured in GitHub Pages settings. Cloudflare has four DNS-only apex A records pointing to GitHub Pages and a DNS-only www CNAME to doyouknowmarc.github.io. HTTPS certificate issuance was verified and HTTPS enforcement enabled. This Actions-based deployment does not require a CNAME file.

## Media and privacy

Images are bundled locally; visitors do not contact YouTube or LinkedIn to load previews. Videos and posts open only when a visitor follows a link. There are no autoplay players. Image alt text, reduced-motion preferences, keyboard focus and filter status announcements are included. No external account, cookie or third-party script is required to view the portfolio.

## Privacy and consent

One privacy choice covers doyouknowmarc.com and every subdomain. `assets/consent/dykm-consent.js` (built on [ConsentKit](https://consentkit.doyouknowmarc.com/)) is loaded by this site and by the apps:

```html
<script type="module" src="https://doyouknowmarc.com/assets/consent/dykm-consent.js"></script>
```

- **Visit statistics:** Cloudflare Web Analytics, loaded only after consent. Cloudflare's automatic injection must stay off for the zone, or the beacon loads regardless.
- **YouTube:** thumbnail links to YouTube open an in-page player; youtube-nocookie.com loads only after the visitor allows YouTube or picks "Play once". Thumbnails stay self-hosted.
- The choice lives in one first-party cookie, `dykm-consent`, on `.doyouknowmarc.com` (one year). "Privacy settings" in the footer (or a small floating button on the apps) reopens it.
- GitHub Pages serves the files with `Access-Control-Allow-Origin: *`, so subdomains can import them.

To update ConsentKit: `npm run build` in the CookieBanner repo, then copy `dist/consent-kit.js` and `dist/consent-kit.css` to `assets/consent/`.

## Fix-It King

`/fix-it-king/` is the landing page of a pixel point-and-click game, `/fix-it-king/play/` the game (English and German) and `blog/fix-it-king/` the article. Plain canvas and DOM, no engine: `px.js` holds the drawing tools and bitmap font, `art.js` the scenes, `game.js` the rules and text. Progress is saved in localStorage. `pixel.ttf` was generated from the game’s own glyphs; Manrope is bundled under the OFL. The machine and its brand are invented. `blog/washing-machine-error-f08/` (English) and `blog/waschmaschine-fehler-f08/` (German) are help pages for the real error, linked with `hreflang`; change both together.

## Nocturne piano

The piano runs at https://piano.doyouknowmarc.com/ (Vercel project `nocturne`, source outside this repository), with one address per song such as `/goodbye-my-lover`. `piano/` holds only redirects for old links. They keep `#song` links working and hand over saved favorites and settings. `piano/nocturne-share.jpg` stays: the homepage, the article and older link previews use it.

## Rally Riot

The game runs at https://tennis.doyouknowmarc.com/ (Vercel project `rally-riot`, source outside this repository). This site holds only its card and `blog/rally-riot/`.

## Hello Radish

The farming game and its landing page run at https://farm.doyouknowmarc.com/ (source outside this repository). The game itself is at `/play/`. This site holds only its card.

## Gesture reader

`/sao/` is an optional German-language reading desk linked from Learn. The three topic lists in `sao/menu.js` map labels to blog slugs. Add new posts there. Text and illustrations are read from the published HTML on demand. The original link opens the full page with its links and interactive media. The room menu offers session-only placement. WebXR needs immersive AR, hit testing and DOM overlay. It uses native anchors where available and local reference-space coordinates otherwise. Only the center is world-locked. The article remains an upright readable panel. Touch controls replace webcam tracking during immersive sessions.

For webcam use, print `sao/marker.svg` and keep it fixed in view. Place windows near the marker and pin their centers to the marker plane. Tracking loss hides the pinned cards until reacquisition or exit. `sao/aruco.js` combines cv.js and aruco.js from js-aruco 0.1.0 with ES module exports (MIT license included). The camera and marker computations are local.

With any article open, use Beiträge to return to the menu. Hold one index finger over the text to focus. Move index and middle fingers together to scroll the focused article and fold the middle finger to stop. See `blog/gesture-reader/` for the walkthrough. Dwell on or click a title bar, then pinch within 5.5 seconds to drag. Native blog videos play in the reader.

The camera is opt-in. MediaPipe Tasks Vision (jsDelivr) and the Google-hosted hand model load only on camera start. Video stays on device. No account or camera is required for mouse or touch use.
