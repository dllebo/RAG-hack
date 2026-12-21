#!/usr/bin/env python3
"""Read-only inspection of the public Rob a Garden browser client.

The report records frame URLs, loaded script/module paths, canvas dimensions,
and selected window property names. It does not read cookies, local storage
values, auth tokens, or game network payloads.
"""
from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import sync_playwright

URL = "https://www.crazygames.com/game/rob-a-garden?instantJoin=true"
OUT = Path("inspection-output")
OUT.mkdir(exist_ok=True)

PATTERN = re.compile(r"(game|client|scene|player|world|render|engine|three|net|socket|network|state|store|app|crazy|sdk)", re.I)


def public_url(value: str) -> str:
    """Drop query strings and fragments so launch/session parameters are never reported."""
    try:
        p = urlsplit(value)
        if p.scheme and p.netloc:
            return urlunsplit((p.scheme, p.netloc, p.path, "", ""))
    except Exception:
        pass
    return value.split("?", 1)[0].split("#", 1)[0]


report: dict = {
    "checked_utc": datetime.now(timezone.utc).isoformat(),
    "requested_url": public_url(URL),
    "inspection_mode": "read-only public page/client metadata",
    "frames": [],
    "script_responses": [],
    "errors": [],
}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1365, "height": 900})
    page.set_default_timeout(10000)

    def on_response(response):
        try:
            if response.request.resource_type == "script":
                report["script_responses"].append({
                    "url": public_url(response.url),
                    "status": response.status,
                    "frame_url": public_url(response.frame.url) if response.frame else None,
                })
        except Exception:
            pass

    page.on("response", on_response)

    try:
        response = page.goto(URL, wait_until="domcontentloaded", timeout=60000)
        report["http_status"] = response.status if response else None
        report["final_url"] = public_url(page.url)
        try:
            page.wait_for_load_state("networkidle", timeout=12000)
        except PlaywrightTimeoutError:
            pass
        page.wait_for_timeout(12000)

        for index, frame in enumerate(page.frames):
            entry = {
                "index": index,
                "url": public_url(frame.url),
                "name": frame.name,
            }
            try:
                entry["document"] = frame.evaluate("""() => {
                  const safeUrl = (value) => {
                    try { const u = new URL(value, location.href); return u.origin + u.pathname; }
                    catch { return String(value).split('?')[0].split('#')[0]; }
                  };
                  const scripts = Array.from(document.scripts).map(s => ({
                    url: s.src ? safeUrl(s.src) : '[inline]',
                    type: s.type || 'classic'
                  }));
                  const resources = performance.getEntriesByType('resource')
                    .filter(e => e.initiatorType === 'script' || /\\.(m?js|wasm)(?:[?#]|$)/i.test(e.name))
                    .map(e => ({
                      url: safeUrl(e.name),
                      initiator: e.initiatorType,
                      size: e.decodedBodySize || 0
                    })).slice(0, 120);
                  const names = Object.getOwnPropertyNames(window)
                    .filter(name => /game|client|scene|player|world|render|engine|three|net|socket|network|state|store|app|crazy|sdk/i.test(name))
                    .slice(0, 120);
                  // Inspect names and value types only. Do not invoke methods or getters,
                  // and do not read game-state values.
                  const summarizeObject = (value) => {
                    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
                      return { type: typeof value };
                    }
                    const keys = Object.getOwnPropertyNames(value).slice(0, 100);
                    const properties = keys.map(key => {
                      const descriptor = Object.getOwnPropertyDescriptor(value, key);
                      if (!descriptor) return { name: key, kind: 'unknown' };
                      if (!Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
                        return { name: key, kind: 'accessor (not called)' };
                      }
                      const item = descriptor.value;
                      return {
                        name: key,
                        kind: item === null ? 'null' : typeof item,
                        functionName: typeof item === 'function' ? (item.name || '(anonymous)') : undefined
                      };
                    });
                    const prototype = Object.getPrototypeOf(value);
                    const prototypeKeys = prototype
                      ? Object.getOwnPropertyNames(prototype).filter(key => key !== 'constructor').slice(0, 80)
                      : [];
                    return {
                      type: typeof value,
                      ownPropertyNames: keys,
                      propertyTypes: properties,
                      prototypePropertyNames: prototypeKeys
                    };
                  };
                  return {
                    title: document.title || '',
                    readyState: document.readyState,
                    scripts,
                    resources,
                    canvases: Array.from(document.querySelectorAll('canvas')).map((c, i) => ({
                      index: i,
                      width: c.width,
                      height: c.height,
                      cssWidth: Math.round(c.getBoundingClientRect().width),
                      cssHeight: Math.round(c.getBoundingClientRect().height)
                    })),
                    matchingWindowPropertyNames: names,
                    knownGlobals: {
                      THREE: typeof window.THREE,
                      __THREE__: typeof window.__THREE__,
                      CrazyGames: typeof window.CrazyGames,
                      game: typeof window.game,
                      app: typeof window.app,
                      scene: typeof window.scene,
                      player: typeof window.player,
                      renderer: typeof window.renderer
                    },
                    globalObjectSummaries: {
                      game: summarizeObject(window.game),
                      CrazyGames: summarizeObject(window.CrazyGames),
                      __THREE__: summarizeObject(window.__THREE__)
                    }
                  };
                }""")
            except Exception as exc:
                entry["inspect_error"] = type(exc).__name__ + ": " + str(exc)[:300]
            report["frames"].append(entry)

        # Remove duplicates while preserving order.
        seen = set()
        unique = []
        for item in report["script_responses"]:
            key = (item["url"], item["frame_url"], item["status"])
            if key not in seen:
                seen.add(key)
                unique.append(item)
        report["script_responses"] = unique[:200]

    except Exception as exc:
        report["errors"].append(type(exc).__name__ + ": " + str(exc)[:500])
    finally:
        browser.close()

(OUT / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

lines = [
    "# Rob a Garden public client inspection",
    "",
    f"Checked UTC: {report['checked_utc']}",
    f"HTTP status: {report.get('http_status', 'unavailable')}",
    f"Frames inspected: {len(report['frames'])}",
    f"Script responses: {len(report['script_responses'])}",
    "",
    "## Frames",
]
for frame in report["frames"]:
    doc = frame.get("document", {})
    lines += [
        f"### Frame {frame['index']}",
        f"- URL: {frame['url']}",
        f"- Title: {doc.get('title', '(unavailable)')}",
        f"- Canvas count: {len(doc.get('canvases', []))}",
        f"- Script tags: {len(doc.get('scripts', []))}",
        f"- Matching window property names: {', '.join(doc.get('matchingWindowPropertyNames', [])) or '(none)'}",
        f"- Known globals: {json.dumps(doc.get('knownGlobals', {}), ensure_ascii=False)}",
    ]
    for item in doc.get("scripts", []):
        lines.append(f"- Script: {item['url']} [{item['type']}]")
    for item in doc.get("resources", []):
        lines.append(f"- Resource: {item['url']} [{item['initiator']}, {item['size']} bytes]")
    if frame.get("inspect_error"):
        lines.append(f"- Inspection error: {frame['inspect_error']}")

lines += ["", "## Script responses"]
for item in report["script_responses"]:
    lines.append(f"- {item['status']} {item['url']} (frame: {item['frame_url']})")
if report["errors"]:
    lines += ["", "## Errors", *[f"- {error}" for error in report["errors"]]]
lines += [
    "",
    "This report only inspects public document metadata and names of selected window properties.",
    "It does not read cookies, storage values, authentication data, game state values, or network payloads.",
    "It does not modify the game or bypass frame/security restrictions.",
]
(OUT / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print((OUT / "report.md").read_text(encoding="utf-8"))
