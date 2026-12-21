// ==UserScript==
// @name         Garden Hub — Rob a Garden
// @namespace    https://dllebo.github.io/RAG-hack/
// @version      0.5.0
// @downloadURL  https://dllebo.github.io/RAG-hack/garden-hub.user.js
// @updateURL    https://dllebo.github.io/RAG-hack/garden-hub.user.js
// @description  Adds a compact launcher and in-frame client capability panel for Rob a Garden.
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

  if (window.__GARDEN_HUB_030__) return;
  window.__GARDEN_HUB_030__ = true;

  const hostName = location.hostname;
  const isCrazyGamesHost =
    hostName === "crazygames.com" || hostName.endsWith(".crazygames.com");
  if (!isCrazyGamesHost) return;

  const isLandingPage =
    (hostName === "crazygames.com" || hostName === "www.crazygames.com") &&
    /^\/game\/rob-a-garden\/?$/.test(location.pathname);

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
    host.id = "garden-hub-root-030";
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
      toolVersion: "0.5.0",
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

  waitForBody(() => {
    if (document.getElementById("garden-hub-root-030")) return;
    const { shadow } = makeHost();

    if (isLandingPage) {
      const openButton = document.createElement("button");
      openButton.className = "launch-toggle";
      openButton.textContent = "G HUB";
      openButton.setAttribute("aria-expanded", "false");

      const launcher = document.createElement("section");
      launcher.className = "launcher";
      launcher.hidden = true;
      launcher.innerHTML = `
        <div class="eyebrow">GARDEN HUB · CONNECTOR</div>
        <h3>Игра запущена на CrazyGames</h3>
        <p class="sub">Сайт Hub не может напрямую управлять чужим игровым iframe. Скрипт должен отдельно запуститься внутри игрового документа. Для него добавлено точное правило адреса игрового кадра.</p>
        <div class="status"><strong id="gh-launch-status">Проверка игрового кадра…</strong><span id="gh-launch-detail">Ожидание.</span></div>
        <div class="actions">
          <button id="gh-check-frame">Проверить кадр</button>
          <button class="muted" id="gh-hide-launcher">Скрыть</button>
        </div>
      `;
      shadow.append(openButton, launcher);
      const status = launcher.querySelector("#gh-launch-status");
      const detail = launcher.querySelector("#gh-launch-detail");
      const update = () => {
        const frames = Array.from(document.querySelectorAll("iframe"));
        const frame = frames.find(item => {
          try {
            const url = new URL(item.src || item.getAttribute("src") || "", location.href);
            return url.hostname === "games.crazygames.com" || url.hostname.endsWith(".game-files.crazygames.com");
          } catch { return false; }
        });
        if (frame) {
          let host = "игровой кадр найден";
          try { host = new URL(frame.src, location.href).hostname; } catch {}
          status.textContent = "Загрузочный кадр найден: " + host;
          detail.textContent = "Проверь, что Violentmonkey имеет разрешение запускаться во вложенных фреймах и доступ к rob-a-garden.game-files.crazygames.com.";
        } else {
          status.textContent = "Игровой кадр пока не найден";
          detail.textContent = "Нажми Play Now и дождись полной загрузки игры.";
        }
      };
      openButton.addEventListener("click", () => {
        launcher.hidden = !launcher.hidden;
        openButton.setAttribute("aria-expanded", String(!launcher.hidden));
        update();
      });
      launcher.querySelector("#gh-hide-launcher").addEventListener("click", () => {
        launcher.hidden = true;
        openButton.setAttribute("aria-expanded", "false");
      });
      launcher.querySelector("#gh-check-frame").addEventListener("click", update);
      update();
      new MutationObserver(update).observe(document.documentElement, {
        childList: true, subtree: true, attributes: true
      });
      return;
    }

    const toggle = document.createElement("button");
    toggle.className = "toggle";
    toggle.innerHTML = "<b>G</b><span>HUB</span>";
    toggle.setAttribute("aria-label", "Открыть Garden Hub");

    const panel = document.createElement("section");
    panel.className = "panel";
    panel.hidden = true;
    panel.innerHTML = `
      <header class="head" id="gh-drag">
        <div class="brand"><span class="logo">G</span><span>GARDEN HUB<small>CLIENT PROBE · 0.5.0</small></span></div>
        <button id="gh-close" aria-label="Закрыть панель">×</button>
      </header>
      <div class="body">
        <div class="eyebrow">CLIENT DIAGNOSTICS</div>
        <h3>Garden Hub в игровом кадре</h3>
        <div class="status"><strong id="gh-status-title">Проверка игрового контекста…</strong><span id="gh-status-text">Проверяются canvas, загруженные скрипты и имена открытых игровых интерфейсов.</span></div>
        <p>Если canvas пока не найден, это может быть служебный документ загрузчика, а не сам игровой рендер. Не открывай iframe вручную: оставь игру на исходной странице CrazyGames. Панель отображается поверх игрового кадра. Она не подменяет серверные команды и не меняет значения аккаунта.</p>
        <div class="actions">
          <button id="gh-copy">Скопировать диагностику</button>
          <button class="muted" id="gh-refresh">Обновить</button>
          <button class="muted" id="gh-home">Открыть сайт Hub</button>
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
      panel.querySelector("#gh-status-title").textContent =
        found ? "Игровой canvas найден" : "Игровой canvas пока не найден";
      panel.querySelector("#gh-status-text").textContent = found
        ? data.canvasCount + " canvas · " + data.frameContext + " · " + location.host
        : "Открой игру и нажми «Скопировать диагностику» после загрузки.";
    }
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
