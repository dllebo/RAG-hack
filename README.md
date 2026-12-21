# Garden Hub

A GitHub Pages setup page and userscript connector for the official Rob a Garden game page.

## How the integration works

The game stays hosted on CrazyGames. Garden Hub does **not** copy or re-host the game's HTML/JavaScript files. The userscript is matched on CrazyGames hosts so it can clean up old overlays, but it creates its UI only on the exact Rob a Garden game-files host.

The Hub panel is created only in `rob-a-garden.game-files.crazygames.com`, the nested document that owns the visible WebGL canvas. The main CrazyGames page and intermediate `games.crazygames.com` loader receive no new Hub button. Older injected overlay roots are removed during upgrade, including a cleanup observer that removes overlays if an older installed copy injects later.

The connector does not disable Sitelock, rewrite security headers, proxy game assets, or bypass server checks.

## Current connector status (0.6.1)

The userscript currently provides:
- A single compact **G HUB** toggle inside the actual game document; no launcher or intermediate-frame buttons. Legacy overlays from earlier builds are actively removed.
- Explicit matching for `rob-a-garden.game-files.crazygames.com` and page-context injection for client inspection.
- A movable panel when the script is actually running inside a matching game document.
- Safe, user-triggered diagnostics for canvas size, script resource paths, CrazyGames SDK presence, and types of selected public globals.
- A copy-diagnostics button. It does not collect passwords, account tokens, cookies, or full URLs containing query strings.

A read-only inspection of the currently public client found the game canvas and CrazyGames SDK, but did not find exported `player`, `scene`, or `renderer` globals. The `window.game` name referred to a canvas element, not a game-control object.

**Not implemented:** movement-speed changes, ESP, item/seed duplication, currency edits, or server-state changes. These features cannot be truthfully presented as working based only on the public interfaces found so far. The connector does not attempt to bypass server-authoritative validation.

## Android installation

1. Open this site in Firefox for Android.
2. Install Violentmonkey from Mozilla Add-ons: https://addons.mozilla.org/ru/android/addon/violentmonkey/
3. Return to this site and open `garden-hub.user.js`. Confirm the installation prompt in Violentmonkey.
4. Open Rob a Garden on CrazyGames and press Play Now.
5. Press **Play Now** and keep the game on the original CrazyGames page. Do not open the internal game-files URL separately: it may be missing the launch parameters supplied by the parent page. Only the in-game G HUB toggle should appear. If multiple buttons remain after upgrading and fully reloading the page, check whether more than one Garden Hub entry is installed in Violentmonkey.

Chrome for Android does not support ordinary desktop Chrome extensions. Firefox for Android supports Violentmonkey and other userscript managers.

## Testing and next step

The client-inspection workflow is read-only and records public frame/script metadata. The current screenshot indicates the launcher page is running, but it does not prove that the userscript reached the nested game frame.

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
