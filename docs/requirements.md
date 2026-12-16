# Requirements checklist

Status key:
- `[x]` **Verified**: implemented and tested (the test is noted)
- `[~]` **Implemented, not yet verified** in the required environment
- `[ ]` **Not done** (waiting on assets or a later phase)

Last updated: 2026-12-15. Tests so far ran in headless Google Chrome (desktop) on macOS against a local server at `/play-by-design/`.

## Technical

- [x] HTML5, CSS3, Bootstrap 5, vanilla JavaScript only (no frameworks, backend, or database)
- [x] Bootstrap stored locally (`assets/vendor/bootstrap/`, v5.3.3). Loads with the network offline.
- [x] Responsive layout. Checked at 1440 px, 820 px (tablet), and 390 px (phone) with no horizontal scrolling.
- [x] Responsive Bootstrap navigation. Collapses to a menu button on small screens, opens, and closes after a link is chosen.
- [~] GitHub Pages compatibility. All paths are relative and work under a local `/play-by-design/` path. Not yet deployed.

## Website sections

- [x] 1. Home: purpose, learning objectives, GenWiz case study introduction
- [x] 2. Getting Started: purpose, audience, tools, core UX, visual identity
- [x] 3. Tutorial: six steps with media slots
- [x] 4. Practice: interactive simulator
- [x] 5. Tips & Resources: six tip areas and eight external resources (all links returned HTTP 200 on 2026-12-15)
- [x] Tips & Resources: "common mistakes" section (six mistakes, one per tutorial step, each with a fix and a link back; checked at 1440 and 390 px)
- [x] GenWiz case study text written by the author: Home and all six tutorial steps

## Simulator

- [x] Complete a simulated activity (design questions)
- [x] Earn XP and coins
- [x] Level display and progress bar
- [x] Unlock achievements (3)
- [x] Reset
- [x] Extras: hint that costs coins, streak counter, level up animation, and an end of round results screen (tested by clicking through full rounds in headless Chrome at 320, 390, and 1440 px)
- [x] Explanation of how the mechanics work together and why designers use them
- [x] Clearly labeled as example rules, not GenWiz's production systems
- [x] Works offline (tested by reloading with the network disabled)

## Multimedia

- [x] Educational text
- [x] Application logo (`assets/icons/logo.svg`) and custom icon set (inline SVG sprite in `index.html`)
- [x] GenWiz screenshots: Home hero (3) and every tutorial case study slot (steps 2 to 5), checked in Chrome at 1440 px
- [~] Three original instructional illustrations: all three are in (1 idea to purpose statement, 2 visual identity board, 3 mechanics map), AI drafted from GenWiz's real tokens and art. 2 approved; 1 and 3 waiting on author approval
- [x] One annotated engagement loop diagram (`engagement-loop-diagram.svg`, AI drafted from the author's GenWiz notes, approved by the author; checked in Chrome at 1440 px)
- [ ] Original instructional video by the author (placeholder only)
- [ ] Audio or narration (covered by the narrated video)
- [ ] Captions or transcript for the video
- [~] Alternative text: placeholders have descriptive labels. Real alt text is needed when images are added.
- [~] Accessible media controls: native `controls` markup is prepared but not active until the media exists.

## PWA

- [x] `manifest.json` (name, start URL, scope, theme colors)
- [x] Standalone display mode (`"display": "standalone"`)
- [x] 192 × 192 and 512 × 512 PNG icons, plus a maskable 512 icon and an Apple touch icon
- [x] Service worker registers. Scope is `/play-by-design/` when served from that path.
- [x] Offline access to main content. Page, CSS, JS, and Bootstrap load from the cache with the network disabled.
- [x] Offline access to the simulator
- [x] CSS, JS, and icons cached locally (14 files in cache `pbd-v1`)
- [x] Missing media cannot break installation. Media uses a separate, fault-tolerant list.
- [x] Cache update process documented (README, "Updating the offline cache")
- [~] Installable. Chrome offered the install prompt (the "Install app" button appeared), but the app has not been installed and screenshotted on a device.
- [ ] Instructional media cached for offline use (after assets are added to `MEDIA_ASSETS`)
- [ ] Tested on iOS Safari (Add to Home Screen) and Android Chrome
- [ ] Lighthouse PWA and accessibility audit

## Deliverables (prepared by the student)

- [ ] Published website URL (GitHub Pages)
- [ ] ZIP archive of source and media
- [ ] AI prompts and responses
- [ ] Screenshots of the website and the installed PWA
- [ ] Written reflection
