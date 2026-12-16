# Play by Design

**Design. Develop. Engage.**

An educational website and Progressive Web App (PWA) that teaches beginners how to design engaging, gamified mobile applications, using the GenWiz iOS trivia app as a case study.

Final project for CISC 3630 Multimedia Computing, Brooklyn College.

**Live site:** <https://jaibklyn.github.io/PlayByDesign/> (the path is case sensitive)

## Technology

- HTML5, CSS3, vanilla JavaScript
- Bootstrap 5.3.3, stored locally in `assets/vendor/bootstrap/` so the site works offline
- PWA: `manifest.json` and a service worker (`sw.js`)
- No build step, frameworks, backend, or database

## Project structure

```
index.html                 Single page with all five sections
manifest.json              PWA manifest (name, icons, standalone display)
sw.js                      Service worker (offline caching)
css/styles.css             Custom theme and components
js/main.js                 Service worker registration, install button, nav, animations
js/simulator.js            Gamification simulator (rules at the top of the file)
assets/icons/              Logo (SVG) and app icons (PNG)
assets/images/             Screenshots, illustrations, diagram
assets/audio/              Narration audio
assets/video/              Instructional video, poster, captions
assets/vendor/bootstrap/   Local Bootstrap CSS and JS
docs/requirements.md       Assignment requirements checklist
docs/media-assets.md       List of media to supply, with filenames and sizes
```

## Run locally

A service worker only runs over `http://localhost` or HTTPS, so open the site through a local server, not by double-clicking `index.html`.

```sh
cd PlayByDesign
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

To test the GitHub Pages path (`/PlayByDesign/`) locally:

```sh
mkdir -p /tmp/pbd-site && ln -sfn "$PWD" /tmp/pbd-site/PlayByDesign
cd /tmp/pbd-site && python3 -m http.server 8000
```

Then open <http://localhost:8000/PlayByDesign/>.

### Test offline mode

1. Load the site once while online.
2. In Chrome DevTools, open **Application → Service workers** and confirm `sw.js` is activated.
3. Under **Application → Cache storage**, confirm the `pbd-v…` cache lists the site files.
4. In the **Network** tab, choose **Offline**, then reload. The page and simulator should still work, and the footer shows "Offline: using saved content".

## Updating the offline cache

The service worker saves files in a versioned cache. When you add or change files:

1. **Add the path** in `sw.js`:
   - `CORE_ASSETS` for files that must exist (pages, CSS, JS, icons). If any of these is missing, the service worker will not install.
   - `MEDIA_ASSETS` for screenshots, illustrations, the diagram, audio, and captions. Missing files here are skipped and do not break installation.
2. **Increase `CACHE_VERSION`**, for example from `'pbd-v1'` to `'pbd-v2'`. This tells browsers to download a fresh copy and delete the old cache.
3. **Reload the page twice** (or close and reopen the installed app) to activate the new version. In DevTools you can also click **Update** under Application → Service workers.

Notes:

- Use relative paths that start with `./` (for example `./assets/images/genwiz-quiz.jpg`) so the site works under `/PlayByDesign/` on GitHub Pages.
- The service worker always tries the network first, so edits to HTML, CSS, and JS show up on a normal reload. The cache is only used when offline.
- Still increase `CACHE_VERSION` when you add files to the lists, so the new files get saved for offline use and old caches are cleaned up.
- Video is streamed from the network and is not cached for offline use (see `docs/requirements.md`).

## Editing content

- All educational text is plain HTML in `index.html`, grouped by section with clear comments.
- Yellow "Author note" boxes mark places for GenWiz details written by the author.
- Simulator rules (XP, coins, levels) are in the `RULES` object at the top of `js/simulator.js`. Questions and achievements are defined just below it.
- Colors are CSS variables at the top of `css/styles.css`.

## Credits

- Bootstrap 5.3.3, MIT License, <https://getbootstrap.com/>
- GenWiz is the author's own iOS application, used as a case study.
