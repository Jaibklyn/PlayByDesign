# Media assets to supply

Every slot on the site is currently a labeled placeholder (a dashed box that shows the expected filename). Placeholders do not request files, so nothing breaks while assets are missing.

## Checklist

| # | Asset | File path | Suggested size / format | Where it appears |
|---|-------|-----------|-------------------------|------------------|
| 1 | GenWiz hero screenshots (done) | `assets/images/genwiz-customization.jpg`, `genwiz-home.jpg`, `genwiz-shop.jpg` | 780 px wide JPEG | Home hero |
| 2 | GenWiz screenshots: main activity / core loop (done) | `assets/images/genwiz-quiz.jpg`, `genwiz-results-score.jpg` | 780 px wide JPEG | Tutorial step 2 |
| 3 | GenWiz screenshots: visual style (done) | `assets/images/genwiz-splash.jpg`, `genwiz-quiz-hub.jpg` | 780 px wide JPEG | Tutorial step 3 |
| 4 | GenWiz screenshots: navigation (done) | `assets/images/genwiz-home.jpg`, `genwiz-quiz-hub.jpg` | 780 px wide JPEG | Tutorial step 4 |
| 5 | GenWiz screenshots: motivation and rewards (done) | `assets/images/genwiz-results-rewards.jpg`, `genwiz-badges.jpg` | 780 px wide JPEG | Tutorial step 5 |
| 6 | Original illustration 1: from idea to purpose statement (done) | `assets/images/illustration-1-purpose.svg` | 1600 × 1000 px (16:10), PNG, WebP, or SVG | Tutorial step 1 |
| 7 | Original illustration 2: visual identity board (done) | `assets/images/illustration-2-visual-identity.svg` | 1600 × 1000 px (16:10) | Tutorial step 3 |
| 8 | Original illustration 3: gamification mechanics map (done) | `assets/images/illustration-3-gamification.svg` | 1600 × 1000 px (16:10) | Tutorial step 5 |
| 9 | Annotated engagement loop diagram (done) | `assets/images/engagement-loop-diagram.svg` | 1600 × 1200 px (4:3), PNG or SVG | Tutorial step 2 |
| 10 | Video: the core loop in GenWiz (done, silent, synced step list + captions) | `assets/video/genwiz-core-loop.mp4`, `genwiz-core-loop-poster.jpg`, `genwiz-core-loop.vtt` | 720 × 1566 H.264, about 11 MB | Tutorial step 2 |
| 11 | Optional extra video: earning and spending (rewards, Shop, power up, Badges) | not recorded; only if there is time | phone screen recording, 15 to 40 s | Tutorial step 5 |
| 12 | Audio: GenWiz feedback sounds (done) | `assets/audio/genwiz-feedback-sounds.m4a` | 11 s AAC, about 100 KB, built from the GenWiz sound set | Tutorial step 2 |

Tutorial step 6 uses `genwiz-avatars.jpg`. Processed but not used yet: `genwiz-leaderboard.jpg` (spare for Tips & Resources or the video).

To convert a full size iPhone screenshot: `sips -s format jpeg -s formatOptions 82 --resampleWidth 780 input.PNG --out output.jpg`.

If your screenshot dimensions differ (for example 1179 × 2556 from a newer iPhone), that is fine. Resize to roughly 780 px wide to keep the files small. The layout keeps a 9 : 19.5 phone ratio.

## How to swap a placeholder for the real file

Replace the whole `<div class="placeholder-box ...">…</div>` with the matching markup below. Write real, descriptive alt text that says what the image shows.

**Image (screenshot, illustration, or diagram):**

```html
<img src="assets/images/illustration-1-purpose.png" width="1600" height="1000" loading="lazy"
     alt="Describe what the illustration shows and the idea it teaches.">
```

For the small case-study screenshots, add `class="w-100 rounded-3"`.

**Video:** the exact markup is in an HTML comment directly above the video placeholder in `index.html`. It includes `controls`, a poster, and a captions `<track>`.

Add a short text transcript near any audio or video for accessibility.

## After adding files

Add each new image, audio, or caption path to `MEDIA_ASSETS` in `sw.js` and increase `CACHE_VERSION` (see README, "Updating the offline cache").
