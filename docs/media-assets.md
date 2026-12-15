# Media assets to supply

Every slot on the site is currently a labeled placeholder (a dashed box that shows the expected filename). Placeholders do not request files, so nothing breaks while assets are missing.

## Checklist

| # | Asset | File path | Suggested size / format | Where it appears |
|---|-------|-----------|-------------------------|------------------|
| 1 | GenWiz featured screenshot | `assets/images/genwiz-featured.png` | 780 × 1688 px (iPhone screenshot at 2×), PNG or WebP, < 400 KB | Home hero |
| 2 | GenWiz screenshot: main activity / core loop | `assets/images/genwiz-core-loop.png` | 780 × 1688 px | Tutorial step 2 |
| 3 | GenWiz screenshot: visual style | `assets/images/genwiz-visual-identity.png` | 780 × 1688 px | Tutorial step 3 |
| 4 | GenWiz screenshot: navigation | `assets/images/genwiz-navigation.png` | 780 × 1688 px | Tutorial step 4 |
| 5 | GenWiz screenshot: motivation or reward feature (only if GenWiz has one) | `assets/images/genwiz-gamification.png` | 780 × 1688 px | Tutorial step 5 |
| 6 | Original illustration 1: purpose and audience | `assets/images/illustration-1-purpose.png` | 1600 × 1000 px (16:10), PNG, WebP, or SVG | Tutorial step 1 |
| 7 | Original illustration 2: visual identity | `assets/images/illustration-2-visual-identity.png` | 1600 × 1000 px (16:10) | Tutorial step 3 |
| 8 | Original illustration 3: gamification mechanics | `assets/images/illustration-3-gamification.png` | 1600 × 1000 px (16:10) | Tutorial step 5 |
| 9 | Annotated engagement-loop diagram | `assets/images/engagement-loop-diagram.png` | 1600 × 1200 px (4:3), PNG or SVG | Tutorial step 2 |
| 10 | Instructional video with narration | `assets/video/play-by-design-tutorial.mp4` | 1920 × 1080, MP4 (H.264 video + AAC audio), ideally < 50 MB | Tutorial intro |
| 11 | Video poster image | `assets/video/tutorial-poster.jpg` | 1280 × 720 px JPG | Tutorial intro |
| 12 | Video captions | `assets/video/play-by-design-tutorial.vtt` | WebVTT text file | Tutorial intro |
| 13 | Narrated audio overview (optional; the video narration already covers audio) | `assets/audio/overview-narration.mp3` | MP3, 128 kbps, 1–2 min | Home, case study card |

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

**Audio (optional):**

```html
<audio controls preload="none" class="w-100">
  <source src="assets/audio/overview-narration.mp3" type="audio/mpeg">
  Your browser cannot play audio. <a href="assets/audio/overview-narration.mp3">Download the narration</a>.
</audio>
```

Add a short text transcript near any audio or video for accessibility.

## After adding files

Add each new image, audio, or caption path to `MEDIA_ASSETS` in `sw.js` and increase `CACHE_VERSION` (see README, "Updating the offline cache").
