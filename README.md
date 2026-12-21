# Garden Hub

A GitHub Pages setup page and userscript connector for the official Rob a Garden game page.

## How the integration works

The game stays hosted on CrazyGames. Garden Hub does **not** copy or re-host the game's HTML/JavaScript files. The browser userscript runs on the official CrazyGames game page and, where available, opens the official game-frame URL as a top-level CrazyGames page. This avoids trying to embed the CrazyGames website inside GitHub Pages.

The approach is based on the publicly documented CrazyGames Sitelock model and the site's own game-frame URL. It does not disable Sitelock, rewrite security headers, or proxy game assets.

## Current connector status (0.3.0)

The userscript currently provides:
- A launcher card on the Rob a Garden landing page.
- A launcher reminder that keeps the official CrazyGames launch flow intact and checks for the embedded game frame.
- A draggable, bottom-left Garden Hub panel in matching CrazyGames game documents.
- Safe, user-triggered diagnostics: document origin/path, whether the script is in the top page or a frame, canvas count and dimensions, iframe count, script-tag count, and whether common globals are exposed.
- A copy-diagnostics button. It does not collect passwords, account tokens, cookies, or full URLs containing query strings.

**Not implemented yet:** changing movement speed, inventory, seeds, currency, player state, multiplayer packets, or server data. The diagnostic connector is a first integration milestone, not a finished gameplay toolset.

## Android installation

1. Open this site in Firefox for Android.
2. Install Violentmonkey from Mozilla Add-ons: https://addons.mozilla.org/ru/android/addon/violentmonkey/
3. Return to this site and open `garden-hub.user.js`. Confirm the installation prompt in Violentmonkey.
4. Open Rob a Garden on CrazyGames and press Play Now.
5. Press **Play Now** and keep the game on the original CrazyGames page. Do not open the internal game-files URL separately: it may be missing the launch parameters supplied by the parent page. If Violentmonkey executes userscripts in frames, the HUB toggle should appear inside the embedded game document.

Chrome for Android does not support ordinary desktop Chrome extensions. Firefox for Android supports Violentmonkey and other userscript managers.

## Testing and next step

After launching the official client, open HUB → **Скопировать диагностику** and share the copied report. That report will tell us whether the userscript is running in the document that owns the game's canvas. Only after confirming the correct document can the next client-side inspection be scoped.

Game-state experiments must stay within the developer-authorized, IP-restricted test server and the two test accounts. Do not use this connector to interfere with public sessions or other players. Server-authoritative values cannot be made persistent by changing only the browser display.

## GitHub Pages deployment

The workflow `.github/workflows/deploy-pages.yml` deploys the repository root to GitHub Pages after pushes to `main`, and can also be started manually from Actions.

## Project structure

```text
index.html             Garden Hub installation page
style.css              Installation page styling
garden-hub.user.js     Browser userscript connector
script.js              Legacy local-only UI script (not loaded by the current page)
tools/                 Inspection utilities
.github/workflows/     Pages deployment and inspection workflows
```
