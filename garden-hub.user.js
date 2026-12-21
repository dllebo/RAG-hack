// ==UserScript==
// @name         Garden Hub — Rob a Garden
// @namespace    https://dllebo.github.io/RAG-hack/
// @version      1.0.0
// @downloadURL  https://dllebo.github.io/RAG-hack/garden-hub.user.js
// @updateURL    https://dllebo.github.io/RAG-hack/garden-hub.user.js
// @description  Shows a single movable Garden Hub panel only inside the actual Rob a Garden game document.
// @author       Garden Hub
// @match        https://crazygames.com/game/rob-a-garden*
// @match        https://www.crazygames.com/game/rob-a-garden*
// @match        https://games.crazygames.com/*
// @match        https://rob-a-garden.game-files.crazygames.com/*
// @inject-into   page
// @match        https://*.game-files.crazygames.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const hostName = location.hostname;
  const isActualGameDocument = hostName === "rob-a-garden.game-files.crazygames.com";

  // Remove legacy overlays from earlier builds, including if an old installed
  // copy injects after this one. On the real game document keep only this build.
  const cleanupLegacyOverlays = () => {
    const ids = isActualGameDocument
      ? ["garden-hub-root-030", "garden-hub-root-050", "garden-hub-root-060", "garden-hub-root-070", "garden-hub-root-080", "garden-hub-root-090"]
      : ["garden-hub-root-030", "garden-hub-root-050", "garden-hub-root-100"];
    for (const id of ids) document.getElementById(id)?.remove();
  };
  cleanupLegacyOverlays();

  if (window.__GARDEN_HUB_100__) return;
  window.__GARDEN_HUB_100__ = true;

  const cleanupObserver = new MutationObserver(cleanupLegacyOverlays);
  cleanupObserver.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("pagehide", () => cleanupObserver.disconnect(), { once: true });

  const isCrazyGamesHost =
    hostName === "crazygames.com" || hostName.endsWith(".crazygames.com");
  if (!isCrazyGamesHost) return;

  const isLandingPage =
    (hostName === "crazygames.com" || hostName === "www.crazygames.com") &&
    /^\/game\/rob-a-garden\/?$/.test(location.pathname);

  if (!isActualGameDocument) return;

  const waitForBody = callback => {
    if (document.body) return callback();
    new MutationObserver((_, observer) => {
      if (document.body) {
        observer.disconnect();
        callback();
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  };

  const makeHost = () => {
    const host = document.createElement("div");
    host.id = "garden-hub-root-100";
    host.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
    document.documentElement.appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = `
      :host { all: initial; }
      * { box-sizing: border-box; }
      .launcher, .panel, .toggle {
        color: #f7f1fc; font: 13px/1.45 system-ui, sans-serif;
        -webkit-tap-highlight-color: transparent;
      }
      .toggle {
        pointer-events: auto; position: fixed; left: 14px; bottom: 14px;
        min-width: 62px; height: 48px; display: flex; align-items: center;
        justify-content: center; gap: 7px; padding: 0 12px;
        border: 1px solid #9255bd; border-radius: 12px;
        background: linear-gradient(145deg,#2b163c,#110b1a);
        box-shadow: 0 8px 26px #0009,0 0 18px #a855f733;
        color: #fff; cursor: pointer; font-weight: 800; letter-spacing: 1px;
      }
      .toggle b { font-size: 21px; color: #e2c5ff; }
      .panel {
        pointer-events: auto; position: fixed; left: 14px; bottom: 70px;
        width: min(340px, calc(100vw - 28px)); max-height: min(72vh, 560px);
        overflow: auto; border: 1px solid #70428c; border-radius: 14px;
        background: rgba(15,11,22,.97); backdrop-filter: blur(18px);
        box-shadow: 0 18px 65px #000c,0 0 30px #893fb726;
      }
      .panel[hidden] { display: none; }
      .head {
        display:flex; align-items:center; justify-content:space-between;
        gap:10px; padding:12px 13px; cursor:grab; touch-action:none;
        background:linear-gradient(100deg,#281638,#160f20);
        border-bottom:1px solid #432b55; user-select:none;
      }
      .head:active { cursor:grabbing; }
      .brand { display:flex; align-items:center; gap:9px; font-weight:800; }
      .logo {
        width:31px;height:31px;display:grid;place-items:center;
        border:1px solid #9356ba;border-radius:9px;color:#e4c9ff;
        font-size:18px;font-weight:800;
      }
      .brand small { display:block;color:#a38bb4;font-size:8px;letter-spacing:1px; }
      button {
        border:1px solid #754696;border-radius:8px;padding:8px 10px;
        background:#281633;color:#f5eaff;font:700 11px system-ui,sans-serif;
        cursor:pointer;
      }
      .body { padding:13px; }
      .eyebrow { color:#bf83e7;font-size:9px;font-weight:800;letter-spacing:1.6px; }
      h3 { margin:5px 0 8px;font-size:17px; }
      p { margin:7px 0;color:#bdafc8;font-size:11px; }
      .status {
        margin:10px 0;padding:10px;border:1px solid #493257;
        border-radius:9px;background:#1a1123;
      }
      .status strong { display:block;color:#e3c9f8;font-size:11px; }
      .status span { display:block;margin-top:3px;color:#ac9db8;font-size:10px; }
      .actions { display:flex;gap:7px;flex-wrap:wrap;margin-top:11px; }
      .muted { border-color:#493958;background:#17111f;color:#c6b6d2; }
      .speed-card {
        margin-top:12px;padding:11px;border:1px solid #493257;
        border-radius:10px;background:#1a1123;
      }
      .speed-title { color:#e3c9f8;font-size:11px;font-weight:800; }
      .speed-row { display:flex;gap:7px;align-items:center;margin-top:8px; }
      .speed-input {
        width:100%;min-width:0;padding:9px;border:1px solid #654477;
        border-radius:8px;background:#100b17;color:#fff;font:700 14px system-ui;
      }
      .speed-row button { white-space:nowrap; }
      .speed-note { margin-top:7px;color:#ac9db8;font-size:10px; }
      button:disabled { opacity:.45;cursor:not-allowed; }
      .foot { padding:9px 13px;border-top:1px solid #30213b;color:#8f809b;font-size:9px; }
      .launch-toggle {
        pointer-events:auto; position:fixed; left:14px; bottom:14px;
        min-width:62px; height:46px; padding:0 12px; border-radius:12px;
        border:1px solid #9255bd; background:linear-gradient(145deg,#2b163c,#110b1a);
        box-shadow:0 8px 26px #0009; color:#fff; font-weight:800; letter-spacing:1px;
      }
      .launcher {
        pointer-events:auto; position:fixed; left:14px; bottom:14px;
        width:min(340px,calc(100vw - 28px)); padding:14px;
        border:1px solid #70428c;border-radius:14px;
        background:rgba(15,11,22,.97);box-shadow:0 18px 65px #000c;
      }
      .launcher h3 { margin:5px 0 7px;font-size:16px; }
      .launcher button { width:100%;margin-top:8px;padding:11px; }
      .launcher .sub { font-size:10px; }
      @media (max-width:480px) {
        .toggle { left:10px;bottom:10px; }
        .panel { left:10px;bottom:66px;width:calc(100vw - 20px); }
        .launch-toggle { left:10px;bottom:10px; }
        .launcher { left:10px;bottom:66px;width:calc(100vw - 20px); }
      }
    `;
    shadow.appendChild(style);
    return { host, shadow };
  };

  const collectDiagnostics = () => {
    const canvases = Array.from(document.querySelectorAll("canvas")).map((canvas, index) => {
      let webgl = false;
      try {
        webgl = !!(canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
      } catch {}
      return {
        index: index + 1,
        width: canvas.width,
        height: canvas.height,
        clientWidth: Math.round(canvas.getBoundingClientRect().width),
        clientHeight: Math.round(canvas.getBoundingClientRect().height),
        webgl
      };
    });
    const interestingGlobalNames = Object.keys(window)
      .filter(name => /game|player|world|scene|plant|seed|garden|inventory|network|socket|three|state|config|save|character/i.test(name))
      .slice(0, 100)
      .map(name => ({ name, type: typeof window[name] }));
    const scriptResources = Array.from(document.scripts)
      .map(script => script.src)
      .filter(Boolean)
      .map(src => {
        try {
          const url = new URL(src, location.href);
          return url.origin + url.pathname;
        } catch { return "(unreadable script URL)"; }
      });
    return {
      toolVersion: "1.0.0",
      pageTitle: document.title || "(empty)",
      origin: location.origin,
      path: location.pathname,
      frameContext: window === window.top ? "top-level" : "embedded-frame",
      canvasCount: canvases.length,
      canvases,
      iframeCount: document.querySelectorAll("iframe").length,
      scriptTagCount: document.scripts.length,
      scriptResources,
      interestingGlobalNames,
      threeGlobalExposed: typeof window.THREE !== "undefined",
      crazyGamesSdkExposed: typeof window.CrazyGames !== "undefined",
      crazyGamesSdkType: typeof window.CrazyGames?.SDK,
      gameGlobalType: typeof window.game,
      gameGlobalIsCanvas: typeof HTMLCanvasElement !== "undefined" && window.game instanceof HTMLCanvasElement,
      playerGlobalType: typeof window.player,
      sceneGlobalType: typeof window.scene,
      rendererGlobalType: typeof window.renderer
    };
  };

  const copyText = async text => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    if (!ok) throw new Error("Clipboard is not available in this browser.");
  };


  const analyzeGameClientCode = async () => {
    const maxBundleChars = 18 * 1024 * 1024;
    const maxMapChars = 18 * 1024 * 1024;
    const sameOriginScriptUrls = [
      ...Array.from(document.scripts).map(script => script.src).filter(Boolean),
      ...performance.getEntriesByType("resource").map(entry => entry.name).filter(Boolean)
    ];
    const uniqueUrls = Array.from(new Set(sameOriginScriptUrls));
    const candidates = uniqueUrls.map(value => {
      try { return new URL(value, location.href); } catch { return null; }
    }).filter(url =>
      url &&
      url.protocol === "https:" &&
      url.origin === location.origin &&
      /\.m?js$/i.test(url.pathname) &&
      /\/rob-a-garden\/\d+\//i.test(url.pathname) &&
      !/crazygames-sdk/i.test(url.pathname)
    ).sort((a, b) => {
      const aScore = /index-[^/]+\.js$/i.test(a.pathname) ? 0 : 1;
      const bScore = /index-[^/]+\.js$/i.test(b.pathname) ? 0 : 1;
      return aScore - bScore;
    });

    const report = {
      analyzerVersion: "1.0.0",
      mode: "read-only static analysis of same-origin public game scripts",
      document: {
        origin: location.origin,
        path: location.pathname,
        frameContext: window === window.top ? "top-level" : "embedded-frame",
        scriptTags: Array.from(document.scripts).map(script => {
          let path = "";
          try {
            const url = new URL(script.src, location.href);
            path = url.origin + url.pathname;
          } catch {}
          return {
            path: path || "(inline)",
            type: script.type || "classic",
            async: !!script.async,
            defer: !!script.defer,
            noModule: !!script.noModule,
            integrityPresent: !!script.integrity,
            crossOrigin: script.crossOrigin || "unspecified"
          };
        })
      },
      limits: {
        maxBundleBytes: maxBundleChars,
        maxSourceMapBytes: maxMapChars,
        noCookies: true,
        noStorageReads: true,
        noNetworkPayloadInspection: true,
        noCodeExecution: true,
        noGameStateChanges: true
      },
      candidateScripts: candidates.map(url => url.origin + url.pathname),
      results: [],
      errors: []
    };

    const groups = [
      { name: "player_character", pattern: /player|character|avatar|controller|humanoid/i },
      { name: "movement", pattern: /movement|moveSpeed|walkSpeed|runSpeed|velocity|acceleration|jump|sprint|dash/i },
      { name: "position_transform", pattern: /position|transform|rotation|quaternion|vector3|rigidbody/i },
      { name: "world_entities", pattern: /world|scene|entity|object3d|mesh|camera|renderer|terrain|zone/i },
      { name: "plants_seeds", pattern: /plant|seed|garden|crop|grow|harvest|water|fertiliz/i },
      { name: "inventory_items", pattern: /inventory|backpack|bag|slot|item|hotbar|collect/i },
      { name: "pets", pattern: /pet|animal|companion|follower/i },
      { name: "economy_shop", pattern: /coin|cash|money|currency|wallet|shop|price|purchase|sell|steal|rob/i },
      { name: "multiplayer_api_names", pattern: /socket|websocket|rpc|remote|network|message|emit|send|request|response/i }
    ];

    const countGroupMatches = source => groups.map(group => {
      const flags = group.pattern.flags.includes("g") ? group.pattern.flags : group.pattern.flags + "g";
      const regex = new RegExp(group.pattern.source, flags);
      let count = 0;
      while (regex.exec(source)) count++;
      return { category: group.name, matches: count };
    });

    const relevantName = name => groups.some(group => group.pattern.test(name));
    const collectNames = sources => {
      const names = new Set();
      const declaration = /(?:class|function)\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>)/g;
      const identifier = /\b[A-Za-z_$][\w$]{2,}\b/g;
      for (const source of sources) {
        let match;
        while ((match = declaration.exec(source)) !== null) {
          const name = match[1] || match[2];
          if (name && relevantName(name)) names.add(name);
          if (names.size >= 300) break;
        }
        while ((match = identifier.exec(source)) !== null) {
          if (relevantName(match[0])) names.add(match[0]);
          if (names.size >= 300) break;
        }
        if (names.size >= 300) break;
      }
      return Array.from(names).sort().slice(0, 300);
    };

    for (const candidate of candidates.slice(0, 3)) {
      const url = candidate.origin + candidate.pathname;
      const result = {
        url,
        fetched: false,
        bytes: 0,
        lineCount: 0,
        likelyMinified: false,
        sourceMap: { referenceFound: false, loaded: false, sourceCount: 0, relevantSourceFiles: [] },
        keywordCounts: [],
        relevantIdentifiers: []
      };
      try {
        const response = await fetch(url, {
          method: "GET",
          mode: "same-origin",
          credentials: "omit",
          cache: "force-cache",
          redirect: "error"
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const declaredLength = Number(response.headers.get("content-length") || 0);
        if (declaredLength > maxBundleChars) throw new Error("Bundle exceeds the analysis size limit.");
        const source = await response.text();
        if (source.length > maxBundleChars) throw new Error("Bundle exceeds the analysis size limit.");
        result.fetched = true;
        result.bytes = source.length;
        const staticImports = [];
        const importRegex = /\\bimport\\s+(?:[^;]*?\\s+from\\s*)?["']([^"']+)["']|\\bimport\\s*["']([^"']+)["']/g;
        let importMatch;
        while ((importMatch = importRegex.exec(source)) !== null) {
          staticImports.push(importMatch[1] || importMatch[2]);
          if (staticImports.length >= 80) break;
        }
        const dynamicImports = [];
        const dynamicImportRegex = /\\bimport\\s*\\(\\s*["']([^"']+)["']\\s*\\)/g;
        while ((importMatch = dynamicImportRegex.exec(source)) !== null) {
          dynamicImports.push(importMatch[1]);
          if (dynamicImports.length >= 80) break;
        }
        const configIndex = source.search(/\\bvar\\s+H\\s*=\\s*\\{/);
        result.moduleStructure = {
          scriptTag: report.document.scriptTags.find(item => item.path === url) || null,
          hasStaticImports: staticImports.length > 0,
          staticImportSpecifiers: staticImports,
          dynamicImportSpecifiers: dynamicImports,
          hasImportMeta: source.includes("import.meta"),
          hasExportSyntax: /\\bexport\\s+(?:\\{|\\*|default|const|let|var|function|class)/.test(source),
          configDeclarationFound: configIndex >= 0,
          configExcerpt: configIndex >= 0
            ? source.slice(configIndex, Math.min(source.length, configIndex + 460)).replace(/\\s+/g, " ")
            : null
        };
        result.lineCount = source.split(/\r\n|\r|\n/).length;
        result.likelyMinified = result.lineCount < 30 && source.length > 50000;

        let analysisSources = [source];
        const mapMatch =
          source.match(/\/\/[#@]\s*sourceMappingURL=([^\s]+)/) ||
          source.match(/\/\*[#@]\s*sourceMappingURL=([^*]+)\*\//);
        if (mapMatch && mapMatch[1]) {
          result.sourceMap.referenceFound = true;
          const mapReference = mapMatch[1].trim().replace(/^['"]|['"]$/g, "");
          try {
            const mapUrl = new URL(mapReference, url);
            if (mapUrl.protocol === "https:" && mapUrl.origin === location.origin && /\.map$/i.test(mapUrl.pathname)) {
              result.sourceMap.url = mapUrl.origin + mapUrl.pathname;
              const mapResponse = await fetch(result.sourceMap.url, {
                method: "GET",
                mode: "same-origin",
                credentials: "omit",
                cache: "force-cache",
                redirect: "error"
              });
              if (mapResponse.ok) {
                const mapLength = Number(mapResponse.headers.get("content-length") || 0);
                if (mapLength > maxMapChars) throw new Error("Source map exceeds the analysis size limit.");
                const mapText = await mapResponse.text();
                if (mapText.length > maxMapChars) throw new Error("Source map exceeds the analysis size limit.");
                const map = JSON.parse(mapText);
                if (Array.isArray(map.sources)) {
                  result.sourceMap.loaded = true;
                  result.sourceMap.sourceCount = map.sources.length;
                  const contents = Array.isArray(map.sourcesContent) ? map.sourcesContent : [];
                  const ranked = map.sources.map((name, index) => {
                    const content = typeof contents[index] === "string" ? contents[index] : "";
                    const counts = countGroupMatches(content);
                    const score = counts.reduce((sum, item) => sum + item.matches, 0);
                    return {
                      file: String(name).slice(0, 220),
                      bytes: content.length,
                      score,
                      categories: counts.filter(item => item.matches > 0)
                    };
                  }).filter(item => item.score > 0)
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 35);
                  result.sourceMap.relevantSourceFiles = ranked;
                  const mappedSources = contents.filter(item => typeof item === "string" && item.length > 0);
                  if (mappedSources.length) analysisSources = mappedSources;
                  if (Array.isArray(map.names)) {
                    const mappedNames = map.names.filter(name => typeof name === "string" && relevantName(name));
                    result.sourceMap.relevantMappedNames = Array.from(new Set(mappedNames)).slice(0, 300);
                  }
                }
              } else {
                result.sourceMap.error = "Source map request returned HTTP " + mapResponse.status;
              }
            } else {
              result.sourceMap.error = "Source map reference is not a same-origin .map file; not fetched.";
            }
          } catch (error) {
            result.sourceMap.error = String(error && error.message ? error.message : error).slice(0, 240);
          }
        }

        const combined = analysisSources.join("\n");
        result.analysisBasis = result.sourceMap.loaded && analysisSources.length > 1
          ? "source map original sources"
          : "minified/public bundle text";
        result.keywordCounts = countGroupMatches(combined);
        result.relevantIdentifiers = collectNames(analysisSources);

        // Bounded lexical context around high-signal identifiers.
        // This reads the public source as text and never evaluates/invokes it.
        const focusSymbols = [
          "playerSpeed", "maxMoveSpeed", "jumpSpeed", "stealRange", "autoStealTime",
          "keepSeedGap", "keepSeedRarity", "growAllPrice", "getController",
          "setItem", "removeItem", "cash", "inventory", "backpack", "seeds",
          "plant", "steal", "sell", "garden", "collect", "pets"
        ];
        const sourceForContext = analysisSources.join("\n");
        result.symbolContexts = [];
        for (const symbol of focusSymbols) {
          const regex = new RegExp("(?<![\\w$])" + symbol + "(?![\\w$])", "g");
          const candidatesForSymbol = [];
          let hit;
          while ((hit = regex.exec(sourceForContext)) !== null) {
            const position = hit.index;
            const before = sourceForContext.slice(Math.max(0, position - 260), position);
            const after = sourceForContext.slice(position, Math.min(sourceForContext.length, position + 360));
            const neighborhood = before + after;
            if (/\b(token|authorization|cookie|session|password|credential|websocket|socket|headers?)\b/i.test(neighborhood) ||
                /\bfetch\s*\(/i.test(neighborhood)) continue;
            let score = 0;
            if (/\b(class|function)\b/.test(neighborhood)) score += 2;
            if (/\b(this|prototype)\s*\./.test(neighborhood)) score += 2;
            if (/\s*(=|:|\()/.test(after.slice(symbol.length, symbol.length + 12))) score += 1;
            if (/\b(if|return|new)\b/.test(before.slice(-100))) score += 1;
            if (/\b(mesh|material|shader|texture|renderer|camera)\b/i.test(neighborhood)) score -= 2;
            const line = sourceForContext.slice(0, position).split(/\r\n|\r|\n/).length;
            const snippet = neighborhood.replace(/\s+/g, " ").trim().slice(0, 620);
            if (!candidatesForSymbol.some(item => Math.abs(item.offset - position) < 280)) {
              candidatesForSymbol.push({ line, offset: position, score, snippet });
            }
            if (candidatesForSymbol.length >= 24) break;
          }
          candidatesForSymbol.sort((a, b) => b.score - a.score);
          if (candidatesForSymbol.length) {
            result.symbolContexts.push({
              symbol,
              totalContextsFound: candidatesForSymbol.length,
              contexts: candidatesForSymbol.slice(0, 2).map(({ line, score, snippet }) => ({
                line, score, snippet
              }))
            });
          }
        }
        result.analysisCharacters = combined.length;
        report.results.push(result);
      } catch (error) {
        result.error = String(error && error.message ? error.message : error).slice(0, 300);
        report.results.push(result);
      }
    }

    if (!candidates.length) {
      report.errors.push("No same-origin Rob a Garden JavaScript bundle was found in the current document.");
    }
    if (!report.results.some(item => item.fetched)) {
      report.errors.push("The browser did not allow the analyzer to read the public game bundle. No game state was inspected.");
    }
    report.note = "The analyzer reads public JavaScript asset text only. It does not evaluate code, inspect cookies/storage, read runtime account values, capture network messages, or send commands to the game.";
    return report;
  };


  waitForBody(() => {
    if (document.getElementById("garden-hub-root-100")) return;
    const { shadow } = makeHost();


    const toggle = document.createElement("button");
    toggle.className = "toggle";
    toggle.innerHTML = "<b>G</b><span>HUB</span>";
    toggle.setAttribute("aria-label", "Открыть Garden Hub");

    const panel = document.createElement("section");
    panel.className = "panel";
    panel.hidden = true;
    panel.innerHTML = `
      <header class="head" id="gh-drag">
        <div class="brand"><span class="logo">G</span><span>GARDEN HUB<small>MODULE STRUCTURE ANALYZER · 1.0.0</small></span></div>
        <button id="gh-close" aria-label="Закрыть панель">×</button>
      </header>
      <div class="body">
        <div class="eyebrow">CLIENT DIAGNOSTICS</div>
        <h3>Garden Hub в игровом кадре</h3>
        <div class="status"><strong id="gh-status-title">Проверка игрового контекста…</strong><span id="gh-status-text">Проверяется доступность локальной конфигурации скорости.</span></div>
        <section class="speed-card">
          <div class="speed-title">LOCAL SPEED TEST</div>
          <div class="speed-row">
            <input id="gh-speed-value" class="speed-input" type="number" inputmode="decimal" min="1" max="200" step="1" value="15" aria-label="Базовая скорость">
            <button id="gh-speed-apply" disabled>Применить</button>
          </div>
          <div class="speed-row">
            <button id="gh-speed-restore" class="muted" disabled>Вернуть исходное</button>
          </div>
          <div id="gh-speed-status" class="speed-note">Проверяю, доступна ли конфигурация H.playerSpeed…</div>
        </section>
        <p>Это локальный тест клиента. Он не меняет сохранение или серверные данные. Если конфигурация игры скрыта внутри модуля, кнопки останутся отключёнными — тогда потребуется другой способ интеграции.</p>
        <div class="actions">
          <button id="gh-analyze">Анализировать JS игры</button>
          <button class="muted" id="gh-copy-analysis" disabled>Скопировать анализ</button>
          <button class="muted" id="gh-copy">Скопировать диагностику</button>
          <button class="muted" id="gh-refresh">Обновить</button>
          <button class="muted" id="gh-home">Сайт Hub</button>
        </div>
      </div>
      <div class="foot">Работает на официальном домене CrazyGames · test connector</div>
    `;
    shadow.append(toggle, panel);

    const close = () => { panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute("aria-expanded", String(!panel.hidden));
      refresh();
    });
    panel.querySelector("#gh-close").addEventListener("click", close);

    function refresh() {
      const data = collectDiagnostics();
      const found = data.canvasCount > 0;
      updateSpeedAvailability();
      panel.querySelector("#gh-status-title").textContent =
        found ? "Игровой canvas найден" : "Игровой canvas пока не найден";
      panel.querySelector("#gh-status-text").textContent = found
        ? data.canvasCount + " canvas · " + data.frameContext + " · " + location.host
        : "Открой игру и нажми «Скопировать диагностику» после загрузки.";
    }
    let lastCodeAnalysis = "";
    panel.querySelector("#gh-analyze").addEventListener("click", async event => {
      const button = event.currentTarget;
      const copyButton = panel.querySelector("#gh-copy-analysis");
      const title = panel.querySelector("#gh-status-title");
      const detail = panel.querySelector("#gh-status-text");
      const original = button.textContent;
      button.disabled = true;
      button.textContent = "Анализирую…";
      title.textContent = "Читаю публичный JS игры";
      detail.textContent = "Только статический анализ того же домена; игровые данные не читаются.";
      try {
        const report = await analyzeGameClientCode();
        lastCodeAnalysis = JSON.stringify(report, null, 2);
        copyButton.disabled = false;
        const first = report.results.find(item => item.fetched);
        if (first) {
          const mapped = first.sourceMap && first.sourceMap.loaded
            ? " · source map: " + first.sourceMap.sourceCount + " файлов"
            : " · source map не найден";
          title.textContent = "Анализ кода завершён";
          detail.textContent = first.bytes + " символов JS" + mapped +
            " · найдено имён: " + first.relevantIdentifiers.length;
        } else {
          title.textContent = "Не удалось прочитать JS";
          detail.textContent = report.errors.join(" ");
        }
      } catch (error) {
        lastCodeAnalysis = JSON.stringify({
          analyzerVersion: "1.0.0",
          error: String(error && error.message ? error.message : error)
        }, null, 2);
        title.textContent = "Ошибка анализатора";
        detail.textContent = String(error && error.message ? error.message : error).slice(0, 180);
      } finally {
        button.disabled = false;
        button.textContent = original;
      }
    });
    panel.querySelector("#gh-copy-analysis").addEventListener("click", async event => {
      const button = event.currentTarget;
      if (!lastCodeAnalysis) return;
      const original = button.textContent;
      try {
        await copyText(lastCodeAnalysis);
        button.textContent = "Анализ скопирован";
      } catch {
        button.textContent = "Не удалось скопировать";
      }
      setTimeout(() => { button.textContent = original; }, 1600);
    });
    const speedInput = panel.querySelector("#gh-speed-value");
    const speedApply = panel.querySelector("#gh-speed-apply");
    const speedRestore = panel.querySelector("#gh-speed-restore");
    const speedStatus = panel.querySelector("#gh-speed-status");
    let originalSpeedConfig = null;

    function findSpeedConfig() {
      // Only use a directly exposed plain object. Never crawl arbitrary globals,
      // invoke accessors, or evaluate/instrument downloaded game code.
      const descriptor = Object.getOwnPropertyDescriptor(window, "H");
      if (!descriptor || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
        return { config: null, reason: "H не опубликован как window.H; настройки скрыты внутри модуля. Сначала проверим способ загрузки модуля." };
      }
      const config = descriptor.value;
      if (!config || typeof config !== "object") {
        return { config: null, reason: "window.H найден, но это не объект конфигурации." };
      }
      const keys = ["playerSpeed", "maxMoveSpeed", "homeMaxSpeed"];
      const values = {};
      for (const key of keys) {
        const prop = Object.getOwnPropertyDescriptor(config, key);
        if (!prop || !Object.prototype.hasOwnProperty.call(prop, "value") || typeof prop.value !== "number") {
          return { config: null, reason: "В window.H нет доступного числового поля " + key + "." };
        }
        values[key] = prop.value;
      }
      return { config, values, reason: "Конфигурация скорости доступна локально." };
    }

    function updateSpeedAvailability() {
      const result = findSpeedConfig();
      const available = !!result.config;
      speedApply.disabled = !available;
      speedRestore.disabled = !available || !originalSpeedConfig;
      speedStatus.textContent = result.reason;
      if (available) {
        const v = result.values;
        speedStatus.textContent = "Найдено: playerSpeed=" + v.playerSpeed +
          ", maxMoveSpeed=" + v.maxMoveSpeed + ", homeMaxSpeed=" + v.homeMaxSpeed +
          ". Значения применяются только в памяти этой вкладки.";
        if (!originalSpeedConfig) originalSpeedConfig = { ...v };
      }
      return result;
    }

    speedApply.addEventListener("click", () => {
      const result = updateSpeedAvailability();
      if (!result.config) return;
      const target = Number(speedInput.value);
      if (!Number.isFinite(target) || target < 1 || target > 200) {
        speedStatus.textContent = "Введи число от 1 до 200.";
        return;
      }
      try {
        result.config.playerSpeed = target;
        result.config.maxMoveSpeed = Math.max(result.values.maxMoveSpeed, target);
        result.config.homeMaxSpeed = Math.max(result.values.homeMaxSpeed, target);
        const ok = result.config.playerSpeed === target &&
          result.config.maxMoveSpeed >= target &&
          result.config.homeMaxSpeed >= target;
        if (!ok) throw new Error("Поля конфигурации не приняли новые значения.");
        speedStatus.textContent = "Локальная конфигурация изменена: базовая скорость " + target +
          ". Проверяй движение в игре. После перезагрузки исходные значения восстановятся.";
      } catch (error) {
        speedStatus.textContent = "Не удалось изменить конфигурацию: " +
          String(error && error.message ? error.message : error).slice(0, 150);
      }
    });

    speedRestore.addEventListener("click", () => {
      const result = findSpeedConfig();
      if (!result.config || !originalSpeedConfig) return;
      try {
        Object.assign(result.config, originalSpeedConfig);
        speedStatus.textContent = "Исходная локальная скорость восстановлена.";
        speedInput.value = String(originalSpeedConfig.playerSpeed);
      } catch (error) {
        speedStatus.textContent = "Не удалось восстановить исходные значения.";
      }
      updateSpeedAvailability();
    });

    panel.querySelector("#gh-refresh").addEventListener("click", refresh);
    panel.querySelector("#gh-copy").addEventListener("click", async event => {
      const button = event.currentTarget;
      const original = button.textContent;
      try {
        await copyText(JSON.stringify(collectDiagnostics(), null, 2));
        button.textContent = "Скопировано";
      } catch {
        button.textContent = "Не удалось скопировать";
      }
      setTimeout(() => { button.textContent = original; }, 1600);
    });
    panel.querySelector("#gh-home").addEventListener("click", () => {
      window.open("https://dllebo.github.io/RAG-hack/", "_blank", "noopener");
    });

    const drag = panel.querySelector("#gh-drag");
    let pointer = null;
    drag.addEventListener("pointerdown", event => {
      if (event.target.closest("button")) return;
      const rect = panel.getBoundingClientRect();
      pointer = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
      drag.setPointerCapture(event.pointerId);
    });
    drag.addEventListener("pointermove", event => {
      if (!pointer) return;
      const rect = panel.getBoundingClientRect();
      const left = Math.max(6, Math.min(innerWidth - rect.width - 6, pointer.left + event.clientX - pointer.x));
      const top = Math.max(6, Math.min(innerHeight - rect.height - 6, pointer.top + event.clientY - pointer.y));
      panel.style.left = left + "px";
      panel.style.top = top + "px";
      panel.style.right = "auto";
      panel.style.bottom = "auto";
    });
    const stopDrag = () => { pointer = null; };
    drag.addEventListener("pointerup", stopDrag);
    drag.addEventListener("pointercancel", stopDrag);

    const observer = new MutationObserver(() => {
      if (!panel.hidden) refresh();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    refresh();
    const scanTimer = setInterval(() => { if (!panel.hidden) refresh(); }, 1200);
    window.addEventListener("pagehide", () => clearInterval(scanTimer), { once: true });
  });
})();
