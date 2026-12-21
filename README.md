# Garden Hub

A GitHub Pages companion interface for Rob a Garden.

## Included
- A best-effort iframe test for the public Rob a Garden page.
- A fallback link to launch the game directly on CrazyGames.
- A movable dark/purple panel with a fixed bottom-left open/close control.
- Local-only seed counter, timer, notes, and visual settings.
- A Playwright workflow that saves the public HTML source, rendered DOM, response headers, script URL references, and a report as a short-lived artifact.

## Important embedding limitation
CrazyGames documents Sitelock for its HTML5 games. A game may check that it is running on a CrazyGames hostname, and its response may apply Content-Security-Policy frame restrictions. The iframe is a compatibility test only. If blocked, use the direct CrazyGames link. The project does not bypass Sitelock/CSP, inspect game memory, fetch private multiplayer APIs, or change server-side gameplay.

## Publish with GitHub Pages
1. Merge this pull request into main.
2. Open Settings → Pages.
3. Under Build and deployment choose Deploy from a branch.
4. Select main and / (root), then Save.
5. Open the Pages URL shown on that settings page.

## Inspect the public game page
The workflow runs automatically for this pull request. After merge, you can also run it from Actions → Inspect Rob a Garden page → Run workflow. Download the artifact named rob-a-garden-html-inspection from the completed workflow.

The workflow records the public HTML and rendered DOM, HTTP status, embedding-related response headers, script references, iframe references, and browser diagnostics. JavaScript bundles are listed by URL but are not downloaded or reverse engineered.

## Project structure
```text
index.html
style.css
script.js
tools/inspect_crazygames.py
.github/workflows/inspect-game-page.yml
```
