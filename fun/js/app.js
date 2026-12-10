/* ============================================================================
 * Fun — Spatial Hand Lab: Modularer Haupt-Controller
 * Baut Start-Übersicht, Topbar-Tabs, Dock und Gesten-Legende dynamisch aus
 * allen über FunLab.registerModule(...) registrierten Modulen auf.
 * Unterstützt Portal-Direktstart per ?mode=camera|touch sowie ?modul=<id>.
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});

  const els = {
    video: document.getElementById("webcam"),
    simCanvas: document.getElementById("sim-canvas"),
    handCanvas: document.getElementById("hand-canvas"),
    topbar: document.getElementById("topbar"),
    moduleNav: document.getElementById("module-nav"),
    moduleDock: document.getElementById("module-dock"),
    gestureGuide: document.getElementById("gesture-guide"),
    guideModName: document.getElementById("guide-mod-name"),
    gestureList: document.getElementById("gesture-list"),
    toastPill: document.getElementById("toast-pill"),
    toastText: document.getElementById("toast-text"),
    btnTrackingStatus: document.getElementById("btn-tracking-status"),
    trackingDot1: document.getElementById("tracking-dot-1"),
    trackingDot2: document.getElementById("tracking-dot-2"),
    btnCamBg: document.getElementById("btn-cam-bg"),
    btnAudio: document.getElementById("btn-audio"),
    iconAudioOn: document.getElementById("icon-audio-on"),
    iconAudioOff: document.getElementById("icon-audio-off"),
    btnFullscreen: document.getElementById("btn-fullscreen"),
    btnHelp: document.getElementById("btn-help"),
    helpPanel: document.getElementById("help-panel"),
    btnHelpClose: document.getElementById("btn-help-close"),
    btnReopenStart: document.getElementById("btn-reopen-start"),
    startScreen: document.getElementById("start-screen"),
    startCatalog: document.getElementById("start-module-catalog"),
    btnStartCamera: document.getElementById("btn-start-camera"),
    btnStartSandbox: document.getElementById("btn-start-sandbox"),
    startStatus: document.getElementById("start-status")
  };

  const simCtx = els.simCanvas.getContext("2d", { alpha: true });
  const handCtx = els.handCanvas.getContext("2d", { alpha: true });
  const tracker = new FL.HandTracker(els.video);

  const state = {
    activeId: FL.moduleOrder[0] || "strings",
    selectedStartId: FL.moduleOrder[0] || "strings",
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    started: false,
    showCameraBg: false,
    showGuide: true,
    helpOpen: false,
    dockSignature: "",
    toastTimer: null,
    lastFrameMs: performance.now(),
    lastSnapMs: -9999
  };

  function getActiveModule() {
    return FL.modules[state.activeId] || FL.modules[FL.moduleOrder[0]];
  }

  function showToast(msg, duration = 2200) {
    if (!els.toastPill || !els.toastText) return;
    els.toastText.textContent = msg;
    els.toastPill.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => els.toastPill.classList.remove("visible"), duration);
  }

  // --------------------------------------------------------------------------
  // Canvas-Größe (HiDPI-scharf auf Smartboard & iPad)
  // --------------------------------------------------------------------------
  function resizeCanvases() {
    const prevW = state.width;
    const prevH = state.height;
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const c of [els.simCanvas, els.handCanvas]) {
      c.width = Math.round(state.width * state.dpr);
      c.height = Math.round(state.height * state.dpr);
    }
    simCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    handCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    for (const id of FL.moduleOrder) {
      const m = FL.modules[id];
      if (m && typeof m.resize === "function") {
        m.resize(state.width, state.height, prevW, prevH);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Dynamischer Aufbau von Start-Übersicht, Topbar-Tabs, Dock & Gesten-Legende
  // --------------------------------------------------------------------------
  function buildStartCatalog() {
    if (!els.startCatalog) return;
    els.startCatalog.innerHTML = "";
    for (const id of FL.moduleOrder) {
      const mod = FL.modules[id];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "module-card" + (id === state.selectedStartId ? " selected" : "");
      card.style.setProperty("--card-accent", mod.accent || "#38bdf8");
      card.dataset.moduleId = id;

      const head = document.createElement("div");
      head.className = "mc-head";

      const title = document.createElement("span");
      title.className = "mc-title";
      const dot = document.createElement("span");
      dot.className = "mod-dot";
      dot.style.background = mod.accent || "#38bdf8";
      title.appendChild(dot);
      title.appendChild(document.createTextNode(mod.name));

      const tag = document.createElement("span");
      tag.className = "mc-tag";
      tag.textContent = mod.tag || "Modul";

      head.appendChild(title);
      head.appendChild(tag);

      const desc = document.createElement("p");
      desc.className = "mc-desc";
      desc.textContent = mod.desc || "";

      card.appendChild(head);
      card.appendChild(desc);

      card.addEventListener("click", () => {
        state.selectedStartId = id;
        for (const el of els.startCatalog.querySelectorAll(".module-card")) {
          el.classList.toggle("selected", el.dataset.moduleId === id);
        }
      });
      els.startCatalog.appendChild(card);
    }
  }

  function buildModuleTabs() {
    if (!els.moduleNav) return;
    els.moduleNav.innerHTML = "";
    for (const id of FL.moduleOrder) {
      const mod = FL.modules[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mod-tab" + (id === state.activeId ? " active" : "");
      btn.dataset.moduleId = id;
      btn.style.setProperty("--tab-bg", FL.hexToRgba(mod.accent || "#38bdf8", 0.22));
      btn.style.setProperty("--tab-border", FL.hexToRgba(mod.accent || "#38bdf8", 0.62));

      const dot = document.createElement("span");
      dot.className = "mod-dot";
      dot.style.background = mod.accent || "#38bdf8";
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(mod.short || mod.name));

      btn.addEventListener("click", () => switchModule(id));
      els.moduleNav.appendChild(btn);
    }
  }

  function syncCameraBgVisibility() {
    const mod = getActiveModule();
    const allowBg = state.showCameraBg && tracker.cameraActive && !(mod && mod.prefersPaperBackdrop);
    els.video.classList.toggle("visible-bg", allowBg);
    if (els.btnCamBg) {
      els.btnCamBg.classList.toggle("active", allowBg);
      els.btnCamBg.title = !tracker.cameraActive
        ? "Kamerabild (erst Hand-Tracking aktivieren)"
        : mod && mod.prefersPaperBackdrop
          ? "Im Zeichenblatt-Modus deaktiviert"
          : allowBg
            ? "AR-Kamerahintergrund ausblenden"
            : "Optionales AR-Kamerabild im Hintergrund einblenden";
    }
  }

  function refreshGuide() {
    const mod = getActiveModule();
    if (!mod || !els.gestureList || !els.guideModName) return;
    els.guideModName.textContent = mod.name;
    els.gestureList.innerHTML = "";
    const items = typeof mod.getGestures === "function" ? mod.getGestures() : [];
    for (const g of items) {
      const row = document.createElement("div");
      row.className = "gesture-row";
      const k = document.createElement("span");
      k.className = "gesture-key";
      k.textContent = g.key;
      const v = document.createElement("span");
      v.className = "gesture-val";
      v.textContent = g.val;
      row.appendChild(k);
      row.appendChild(v);
      els.gestureList.appendChild(row);
    }
  }

  function refreshDock(force = false) {
    const mod = getActiveModule();
    if (!mod || !els.moduleDock) return;
    const items = typeof mod.getDockItems === "function" ? mod.getDockItems() : [];
    const sig = state.activeId + "|" + items.map((it) => (it.sep ? "|" : `${it.id}:${it.label}:${it.active ? 1 : 0}:${it.warn ? 1 : 0}`)).join(",");
    if (!force && sig === state.dockSignature) return;
    state.dockSignature = sig;

    els.moduleDock.innerHTML = "";
    for (const it of items) {
      if (it.sep) {
        const sep = document.createElement("span");
        sep.className = "dock-sep";
        els.moduleDock.appendChild(sep);
        continue;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dock-btn" + (it.active ? " active" : "") + (it.warn ? " warn-on" : "");
      btn.textContent = it.label;
      btn.addEventListener("click", () => {
        FL.sound.init();
        if (typeof it.action === "function") {
          it.action(state.width, state.height);
        }
        refreshDock(true);
      });
      els.moduleDock.appendChild(btn);
    }
  }

  function switchModule(id, silent = false) {
    if (!FL.modules[id]) return;
    const prev = getActiveModule();
    if (prev && prev.id !== id && typeof prev.onDeactivate === "function") {
      prev.onDeactivate();
    }
    state.activeId = id;
    state.selectedStartId = id;
    const next = getActiveModule();
    if (typeof next.init === "function" && !next._initialized) {
      next.init(state.width, state.height);
      next._initialized = true;
    }
    if (typeof next.resize === "function") {
      next.resize(state.width, state.height, state.width, state.height);
    }

    document.documentElement.style.setProperty("--accent", next.accent || "#38bdf8");
    document.documentElement.style.setProperty("--accent-bg", FL.hexToRgba(next.accent || "#38bdf8", 0.2));
    document.documentElement.style.setProperty("--accent-border", FL.hexToRgba(next.accent || "#38bdf8", 0.56));

    if (els.moduleNav) {
      for (const tab of els.moduleNav.querySelectorAll(".mod-tab")) {
        tab.classList.toggle("active", tab.dataset.moduleId === id);
      }
    }
    FL.fx.clear();
    syncCameraBgVisibility();
    refreshGuide();
    refreshDock(true);
    if (!silent) {
      FL.sound.playTick(540, 0.045);
      showToast(`${next.name} · ${next.tag}`);
    }
  }

  // --------------------------------------------------------------------------
  // Kompakter 1-/2-Punkte-Handindikator
  // --------------------------------------------------------------------------
  function updateTrackingStatusBadge() {
    if (!els.btnTrackingStatus || !els.trackingDot1 || !els.trackingDot2) return;
    const count = tracker.getPresentHands().length;
    els.btnTrackingStatus.classList.remove("cam-active", "cam-searching");
    els.trackingDot1.classList.remove("active", "searching");
    els.trackingDot2.classList.remove("active", "searching");

    if (tracker.cameraActive) {
      if (count >= 2) {
        els.btnTrackingStatus.classList.add("cam-active");
        els.trackingDot1.classList.add("active");
        els.trackingDot2.classList.remove("hidden");
        els.trackingDot2.classList.add("active");
        els.btnTrackingStatus.title = "Hand-Tracking aktiv · 2 Hände erkannt (lokal)";
      } else if (count === 1) {
        els.btnTrackingStatus.classList.add("cam-active");
        els.trackingDot1.classList.add("active");
        els.trackingDot2.classList.add("hidden");
        els.btnTrackingStatus.title = "Hand-Tracking aktiv · 1 Hand erkannt (lokal)";
      } else {
        els.btnTrackingStatus.classList.add("cam-searching");
        els.trackingDot1.classList.add("searching");
        els.trackingDot2.classList.add("hidden");
        els.btnTrackingStatus.title = "Hand-Tracking bereit — Hände ins Sichtfeld halten";
      }
    } else {
      els.trackingDot2.classList.add("hidden");
      els.btnTrackingStatus.title = "Touch/Maus-Modus — Klicken zum Aktivieren des Hand-Trackings";
    }
  }

  function collectPinchButtons() {
    const list = [];
    if (els.topbar) list.push(...els.topbar.querySelectorAll("button"));
    if (els.moduleDock) list.push(...els.moduleDock.querySelectorAll("button"));
    if (state.helpOpen && els.helpPanel) list.push(...els.helpPanel.querySelectorAll("button"));
    return list;
  }

  // --------------------------------------------------------------------------
  // Start-Flow (Kamera vs. Touch/Maus — direkt oder via ?mode= vom Portal)
  // --------------------------------------------------------------------------
  function hideStartScreen() {
    state.started = true;
    els.startScreen.classList.add("fade-out");
    setTimeout(() => {
      if (state.started) els.startScreen.classList.add("hidden");
    }, 360);
  }

  function showStartScreen() {
    state.started = false;
    state.helpOpen = false;
    els.helpPanel.classList.remove("open");
    els.startScreen.classList.remove("hidden");
    requestAnimationFrame(() => els.startScreen.classList.remove("fade-out"));
  }

  async function startWithCamera() {
    FL.sound.init();
    els.btnStartCamera.disabled = true;
    els.startStatus.textContent = "Kamera & Handmodell werden geladen…";
    try {
      await tracker.initCamera((msg) => {
        els.startStatus.textContent = msg;
      });
      switchModule(state.selectedStartId, true);
      els.startStatus.textContent = "";
      hideStartScreen();
      syncCameraBgVisibility();
      updateTrackingStatusBadge();
      showToast("Hand-Tracking aktiv · Kein Kamerabild sichtbar");
    } catch (err) {
      els.startStatus.textContent = (err && err.message) || "Kamera konnte nicht gestartet werden.";
      showToast("Kamera nicht verfügbar — Touch/Maus jederzeit nutzbar", 3200);
    } finally {
      els.btnStartCamera.disabled = false;
    }
  }

  function startWithSandbox() {
    FL.sound.init();
    switchModule(state.selectedStartId, true);
    hideStartScreen();
    syncCameraBgVisibility();
    updateTrackingStatusBadge();
    showToast("Touch/Maus-Modus aktiv");
  }

  // --------------------------------------------------------------------------
  // Events: Buttons, Pointer/Touch, Wheel, Tastatur
  // --------------------------------------------------------------------------
  els.btnStartCamera.addEventListener("click", startWithCamera);
  els.btnStartSandbox.addEventListener("click", startWithSandbox);

  els.btnTrackingStatus.addEventListener("click", () => {
    if (!tracker.cameraActive) {
      showStartScreen();
      startWithCamera();
    } else {
      tracker.showSkeleton = !tracker.showSkeleton;
      showToast(tracker.showSkeleton ? "Handskelett eingeblendet" : "Handskelett ausgeblendet");
    }
  });

  els.btnCamBg.addEventListener("click", () => {
    if (!tracker.cameraActive) {
      showToast("Aktiviere zuerst das Hand-Tracking (Kamera)");
      return;
    }
    const mod = getActiveModule();
    if (mod && mod.prefersPaperBackdrop) {
      showToast("Im Zeichenblatt-Modus bleibt der Hintergrund hell");
      return;
    }
    state.showCameraBg = !state.showCameraBg;
    syncCameraBgVisibility();
    showToast(state.showCameraBg ? "AR-Kamerahintergrund an" : "Studio-Hintergrund (Privatsphäre)");
  });

  function syncAudioButton() {
    const muted = FL.sound.muted;
    els.btnAudio.classList.toggle("active", !muted);
    els.iconAudioOn.classList.toggle("hidden", muted);
    els.iconAudioOff.classList.toggle("hidden", !muted);
  }

  els.btnAudio.addEventListener("click", () => {
    FL.sound.init();
    FL.sound.setMuted(!FL.sound.muted);
    syncAudioButton();
    showToast(FL.sound.muted ? "Ton aus" : "Ton an");
  });

  els.btnFullscreen.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  function toggleHelp(force) {
    state.helpOpen = typeof force === "boolean" ? force : !state.helpOpen;
    els.helpPanel.classList.toggle("open", state.helpOpen);
    els.btnHelp.classList.toggle("active", state.helpOpen);
  }

  els.btnHelp.addEventListener("click", () => toggleHelp());
  els.btnHelpClose.addEventListener("click", () => toggleHelp(false));
  els.btnReopenStart.addEventListener("click", showStartScreen);

  // Pointer / Touch auf dem Simulations-Canvas
  let activePointerId = null;
  function getCanvasCoords(e) {
    const r = els.simCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  els.simCanvas.addEventListener("pointerdown", (e) => {
    if (!state.started) return;
    if (state.helpOpen) toggleHelp(false);
    activePointerId = e.pointerId;
    els.simCanvas.setPointerCapture?.(e.pointerId);
    const pt = getCanvasCoords(e);
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerDown === "function") {
      mod.onPointerDown(pt.x, pt.y, e);
    }
  });

  els.simCanvas.addEventListener("pointermove", (e) => {
    if (!state.started) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    const pt = getCanvasCoords(e);
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerMove === "function") {
      mod.onPointerMove(pt.x, pt.y, e);
    }
  });

  function endPointer(e) {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    activePointerId = null;
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerUp === "function") {
      mod.onPointerUp();
    }
  }
  els.simCanvas.addEventListener("pointerup", endPointer);
  els.simCanvas.addEventListener("pointercancel", endPointer);

  els.simCanvas.addEventListener("wheel", (e) => {
    if (!state.started) return;
    const mod = getActiveModule();
    if (mod && typeof mod.onWheel === "function") {
      e.preventDefault();
      mod.onWheel(e.deltaY);
    }
  }, { passive: false });

  window.addEventListener("keydown", (e) => {
    if (!state.started) return;
    if (e.key === "Tab") {
      e.preventDefault();
      const idx = FL.moduleOrder.indexOf(state.activeId);
      const nextIdx = (idx + (e.shiftKey ? -1 : 1) + FL.moduleOrder.length) % FL.moduleOrder.length;
      switchModule(FL.moduleOrder[nextIdx]);
      return;
    }
    if (e.key === "Escape") {
      if (state.helpOpen) toggleHelp(false);
      return;
    }
    if (e.key === "?") {
      toggleHelp();
      return;
    }
    const low = e.key.toLowerCase();
    if (low === "r") {
      const mod = getActiveModule();
      if (mod && typeof mod.reset === "function") mod.reset(state.width, state.height);
      refreshDock(true);
      showToast("Zurückgesetzt");
      return;
    }
    if (low === "h") {
      tracker.showSkeleton = !tracker.showSkeleton;
      showToast(tracker.showSkeleton ? "Handskelett an" : "Handskelett aus");
      return;
    }
    if (low === "i") {
      state.showGuide = !state.showGuide;
      els.gestureGuide.classList.toggle("hidden", !state.showGuide);
      return;
    }
    if (low === "m") {
      FL.sound.init();
      FL.sound.setMuted(!FL.sound.muted);
      syncAudioButton();
      showToast(FL.sound.muted ? "Ton aus" : "Ton an");
      return;
    }
    const mod = getActiveModule();
    if (mod && typeof mod.onKeyDown === "function") {
      mod.onKeyDown(e.key);
      refreshDock();
    }
  });

  window.addEventListener("resize", resizeCanvases);

  // --------------------------------------------------------------------------
  // Haupt-Animationsschleife
  // --------------------------------------------------------------------------
  function frame(nowMs) {
    const dt = FL.clamp((nowMs - state.lastFrameMs) * 0.001, 0.001, 0.05);
    state.lastFrameMs = nowMs;

    const mod = getActiveModule();
    const matchVideoCover = state.showCameraBg && tracker.cameraActive && !(mod && mod.prefersPaperBackdrop);

    tracker.clearPerFrameFlags();
    tracker.update(nowMs, dt, state.width, state.height, matchVideoCover);

    if (state.started) {
      tracker.processUIInteraction(collectPinchButtons(), nowMs);
      updateTrackingStatusBadge();

      // Fingerschnipsen -> Modul-Schnellaktion
      for (const h of tracker.hands) {
        if (h.present && h.snapEvent && nowMs - state.lastSnapMs > 550) {
          state.lastSnapMs = nowMs;
          if (mod && typeof mod.onSnap === "function") {
            mod.onSnap(h.snapEvent);
            refreshDock();
          }
        }
      }

      if (mod && typeof mod.update === "function") {
        mod.update(dt, nowMs, tracker.hands, state.width, state.height);
      }
      FL.fx.update(dt);
      refreshDock();

      // Bühne rendern
      simCtx.clearRect(0, 0, state.width, state.height);
      if (mod && mod.prefersPaperBackdrop) {
        simCtx.fillStyle = "#d8d5cc";
        simCtx.fillRect(0, 0, state.width, state.height);
      } else if (!matchVideoCover) {
        FL.drawStudioBackdrop(simCtx, state.width, state.height, true);
      }

      if (mod && typeof mod.render === "function") {
        mod.render(simCtx, nowMs, tracker.hands);
      }
      FL.fx.render(simCtx);

      // Hand-Overlay über UI & Canvas
      tracker.drawOverlay(handCtx, state.width, state.height, {
        isPaper: Boolean(mod && mod.prefersPaperBackdrop),
        hideCursor: Boolean(mod && mod.hideHandCursor),
        showPalmNormal: Boolean(mod && mod.showPalmNormal)
      });
    } else {
      handCtx.clearRect(0, 0, state.width, state.height);
    }

    requestAnimationFrame(frame);
  }

  // --------------------------------------------------------------------------
  // Initialisierung + URL-Deep-Link & Portal-Auto-Start (?mode=camera|touch)
  // --------------------------------------------------------------------------
  function initApp() {
    resizeCanvases();

    const params = new URLSearchParams(window.location.search);
    const reqMod = params.get("modul") || params.get("m") || window.location.hash.replace(/^#/, "");
    if (reqMod && FL.modules[reqMod]) {
      state.selectedStartId = reqMod;
      state.activeId = reqMod;
    }

    buildStartCatalog();
    buildModuleTabs();
    switchModule(state.selectedStartId, true);
    syncAudioButton();
    updateTrackingStatusBadge();

    const reqMode = (params.get("mode") || "").toLowerCase();
    if (reqMode === "touch" || reqMode === "sandbox") {
      startWithSandbox();
    } else if (reqMode === "camera" || reqMode === "gesten") {
      startWithCamera();
    }

    requestAnimationFrame(frame);
  }

  initApp();
})(window);
