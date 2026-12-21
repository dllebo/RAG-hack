#!/usr/bin/env python3
"""Read only public Rob a Garden HTML and embed-policy diagnostics."""
from __future__ import annotations
import hashlib, json, os
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError

URL=os.getenv("GAME_URL","https://www.crazygames.com/game/rob-a-garden")
OUT=Path("inspection-output"); OUT.mkdir(exist_ok=True)
report={"checked_utc":datetime.now(timezone.utc).isoformat(),"requested_url":URL,"browser_console_errors":[],"failed_requests":[]}
source=""; dom=""
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        page=browser.new_page(viewport={"width":1440,"height":900})
        page.on("console",lambda m: report["browser_console_errors"].append(m.text[:1000]) if m.type=="error" else None)
        page.on("requestfailed",lambda r: report["failed_requests"].append({"url":r.url,"failure":r.failure}))
        try:
            response=page.goto(URL,wait_until="domcontentloaded",timeout=60000)
            try: page.wait_for_load_state("networkidle",timeout=15000)
            except PlaywrightTimeoutError: pass
            dom=page.content()
            if response:
                try: source=response.text()
                except Exception as exc: report["source_read_error"]=str(exc)
                report["http_status"]=response.status
                report["final_url"]=response.url
                report["response_headers"]=response.all_headers()
        except Exception as exc:
            report["navigation_error"]=type(exc).__name__+": "+str(exc)
            try: dom=page.content()
            except Exception: pass
        try:
            report["title"]=page.title()
            report["document_info"]=page.evaluate("""() => ({
              title:document.title, url:location.href, hostname:location.hostname,
              scripts:Array.from(document.scripts).map(s=>s.src||'[inline script]').slice(0,150),
              frames:Array.from(document.querySelectorAll('iframe')).map(f=>({src:f.src,title:f.title})).slice(0,100),
              meta:Array.from(document.querySelectorAll('meta')).map(m=>({name:m.name,property:m.getAttribute('property'),content:m.content})).slice(0,100),
              js_resources:performance.getEntriesByType('resource').map(e=>e.name).filter(u=>/\\.js(?:[?#]|$)/i.test(u)).slice(0,150)
            })""")
        except Exception as exc: report["dom_extract_error"]=str(exc)
        browser.close()
except Exception as exc:
    report["playwright_error"]=type(exc).__name__+": "+str(exc)
if source: (OUT/"page-source.html").write_text(source,encoding="utf-8")
if dom: (OUT/"rendered-dom.html").write_text(dom,encoding="utf-8")
chosen=source or dom
report["html_bytes"]=len(chosen.encode("utf-8"))
report["html_sha256"]=hashlib.sha256(chosen.encode("utf-8")).hexdigest() if chosen else None
headers=report.get("response_headers",{})
csp=headers.get("content-security-policy","")
xfo=headers.get("x-frame-options","")
report["embedding_assessment"]={"x_frame_options":xfo or None,"content_security_policy":csp or None,"has_frame_ancestors":"frame-ancestors" in csp.lower(),"warning":"HTTP success does not prove third-party framing is allowed. Browser frame policy and any in-page Sitelock may still block embedding. No policy is bypassed."}
(OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
info=report.get("document_info",{})
lines=["# Rob a Garden public page inspection","", "Checked UTC: "+report["checked_utc"],"Requested URL: "+URL,"Final URL: "+report.get("final_url",report.get("current_url","")),"HTTP status: "+str(report.get("http_status","not available")),"HTML bytes: "+str(report["html_bytes"]),"HTML SHA-256: "+str(report["html_sha256"]),"Title: "+report.get("title",""),"","## Embed-related headers","X-Frame-Options: "+(xfo or "(not present)"),"Content-Security-Policy: "+(csp or "(not present)"),"CSP contains frame-ancestors: "+str(report["embedding_assessment"]["has_frame_ancestors"]),"","## Public script and frame references"]
for item in info.get("scripts",[]): lines.append("Script tag: "+item)
for item in info.get("frames",[]): lines.append("Iframe: "+item.get("src",""))
for item in info.get("js_resources",[]): lines.append("JavaScript resource URL: "+item)
if not info: lines.append("DOM metadata could not be extracted.")
lines += ["","## Browser diagnostics","Navigation error: "+report.get("navigation_error","none"),"Playwright error: "+report.get("playwright_error","none"),"Console errors: "+str(len(report["browser_console_errors"])),"Failed requests: "+str(len(report["failed_requests"])),"","Artifacts include the fetched HTML and rendered DOM. External JavaScript bundle files are listed but not downloaded. The workflow diagnoses page structure and framing policy; it does not reverse engineer or modify multiplayer gameplay."]
(OUT/"report.md").write_text("\n".join(lines)+"\n",encoding="utf-8")
print((OUT/"report.md").read_text(encoding="utf-8"))