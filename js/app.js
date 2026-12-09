/* ============================================================================
 * Physik-Gestenlabor — Hauptsteuerung, Render-Loop, HUD & Dual-Input
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  const MODULE_ORDER = ["efield", "waves", "optics", "gravity", "magnet3d"];

  // DOM-Elemente
  const videoEl = document.getElementById("webcam");
  const canvas = document.getElementById("sim-canvas");
  const ctx = canvas.getContext("2d");
  const handCanvas = document.getElementById("hand-canvas");
  const handCtx = handCanvas.getContext("2d");

  const startScreenEl = document.getElementById("start-screen");
  const startStatusEl = document.getElementById("start-status");
  const btnStartCamera = document.getElementById("btn-start-camera");
  const btnStartSandbox = document.getElementById("btn-start-sandbox");
  const btnStartTheme = document.getElementById("btn-start-theme");
  const startThemeLabel = document.getElementById("start-theme-label");
  const startCards = document.querySelectorAll(".module-card");

  const topbarEl = document.getElementById("topbar");
  const modTabs = document.querySelectorAll(".mod-tab");
  const btnTrackingStatus = document.getElementById("btn-tracking-status");
  const trackingDotEl = document.getElementById("tracking-dot");
  const trackingLabelEl = document.getElementById("tracking-label");

  const btnFreeze = document.getElementById("btn-freeze");
  const iconPause = document.getElementById("icon-pause");
  const iconPlay = document.getElementById("icon-play");
  const freezeBannerEl = document.getElementById("freeze-banner");

  const btnGrid = document.getElementById("btn-grid");
  const btnHud = document.getElementById("btn-hud");
  const btnAudio = document.getElementById("btn-audio");
  const iconAudioOff = document.getElementById("icon-audio-off");
  const iconAudioOn = document.getElementById("icon-audio-on");
  const btnTheme = document.getElementById("btn-theme");
  const iconSun = document.getElementById("icon-sun");
  const iconMoon = document.getElementById("icon-moon");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnHelp = document.getElementById("btn-help");

  const hudCardEl = document.getElementById("hud-card");
  const hudTopicEl = document.getElementById("hud-topic");
  const hudGradeEl = document.getElementById("hud-grade");
  const hudFormulaEl = document.getElementById("hud-formula");
  const hudMetricsEl = document.getElementById("hud-metrics");
  const hudNoteEl = document.getElementById("hud-note");

  const gestureGuideEl = document.getElementById("gesture-guide");
  const guideInputHintEl = document.getElementById("guide-input-hint");
  const gestureListEl = document.getElementById("gesture-list");
  const moduleDockEl = document.getElementById("module-dock");

  const toastPillEl = document.getElementById("toast-pill");
  const toastTextEl = document.getElementById("toast-text");

  const helpPanelEl = document.getElementById("help-panel");
  const btnHelpClose = document.getElementById("btn-help-close");
  const helpModuleContentEl = document.getElementById("help-module-content");
  const btnBackStart = document.getElementById("btn-back-start");

  const tracker = new PL.HandTracker(videoEl);

  const app = {
    started: false,
    activeModuleId: "efield",
    selectedStartModule: "efield",
    themeId: "dark",
    showGrid: true,
    showHud: true,
    showGuide: true,
    frozen: false,
    canvasW: window.innerWidth,
    canvasH: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    lastFrameMs: performance.now(),
    lastHudMs: 0,
    toastTimer: null,
    initializedModules: new Set()
  };

  function getTheme() {
    return PL.THEMES[app.themeId];
  }

  function getActiveModule() {
    return PL.modules[app.activeModuleId];
  }

  // --------------------------------------------------------------------------
  // Toast-Meldungen
  // --------------------------------------------------------------------------
  function showToast(msg, duration = 2200) {
    toastTextEl.textContent = msg;
    toastPillEl.classList.add("visible");
    if (app.toastTimer) clearTimeout(app.toastTimer);
    app.toastTimer = setTimeout(() => {
      toastPillEl.classList.remove("visible");
    }, duration);
  }

  // --------------------------------------------------------------------------
  // Canvas-Größe (HiDPI)
  // --------------------------------------------------------------------------
  function resizeCanvas() {
    app.canvasW = window.innerWidth;
    app.canvasH = window.innerHeight;
    app.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(app.canvasW * app.dpr);
    canvas.height = Math.round(app.canvasH * app.dpr);
    ctx.setTransform(app.dpr, 0, 0, app.dpr, 0, 0);

    handCanvas.width = Math.round(app.canvasW * app.dpr);
    handCanvas.height = Math.round(app.canvasH * app.dpr);
    handCtx.setTransform(app.dpr, 0, 0, app.dpr, 0, 0);

    for (const id of app.initializedModules) {
      const mod = PL.modules[id];
      if (mod && typeof mod.resize === "function") {
        mod.resize(app.canvasW, app.canvasH);
      }
    }
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // --------------------------------------------------------------------------
  // Theme (Neutral Dunkel / Neutral Hell)
  // --------------------------------------------------------------------------
  function setTheme(themeId, silent = false) {
    app.themeId = themeId === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", app.themeId);
    const isDark = app.themeId === "dark";
    iconSun.classList.toggle("hidden", !isDark);
    iconMoon.classList.toggle("hidden", isDark);
    startThemeLabel.textContent = PL.THEMES[app.themeId].label;
    if (!silent) {
      showToast(`Hintergrund: ${PL.THEMES[app.themeId].label}`);
    }
  }

  // --------------------------------------------------------------------------
  // Tafelbild Einfrieren (Freeze)
  // --------------------------------------------------------------------------
  function setFrozen(flag) {
    app.frozen = Boolean(flag);
    btnFreeze.classList.toggle("frozen", app.frozen);
    btnFreeze.setAttribute("aria-pressed", String(app.frozen));
    iconPause.classList.toggle("hidden", app.frozen);
    iconPlay.classList.toggle("hidden", !app.frozen);
    freezeBannerEl.classList.toggle("hidden", !app.frozen);
    toastPillEl.classList.toggle("above-freeze", app.frozen);
    const labelSpan = btnFreeze.querySelector(".btn-label");
    if (labelSpan) labelSpan.textContent = app.frozen ? "Weiter" : "Pause";
    if (app.frozen) {
      PL.audio.stopWaveTone();
      showToast("Tafelbild eingefroren — Hände dienen als Zeiger");
    } else {
      showToast("Simulation läuft weiter");
    }
  }

  // --------------------------------------------------------------------------
  // Modul-Wechsel, Kontext-Dock, Gesten-Legende & Hilfe
  // --------------------------------------------------------------------------
  function renderDock() {
    const mod = getActiveModule();
    if (!mod || !mod.getDockItems) return;
    const items = mod.getDockItems();
    moduleDockEl.innerHTML = "";
    for (const item of items) {
      if (item.sep) {
        const sep = document.createElement("span");
        sep.className = "dock-sep";
        moduleDockEl.appendChild(sep);
        continue;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dock-btn" + (item.active ? " active" : "");
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        item.action(app.canvasW, app.canvasH);
        renderDock();
        renderGestureGuide();
        updateHud(true);
      });
      moduleDockEl.appendChild(btn);
    }
  }

  function renderGestureGuide() {
    const mod = getActiveModule();
    if (!mod || !mod.getGestures) return;
    const gestures = mod.getGestures();

    guideInputHintEl.textContent = tracker.cameraActive
      ? "Kamera · Kein Videobild"
      : "Touch / Maus aktiv";

    gestureListEl.innerHTML = gestures
      .map(
        (g) =>
          `<div class="gesture-row"><span class="gesture-key">${g.key}</span><span class="gesture-val">${g.val}</span></div>`
      )
      .join("");

    helpModuleContentEl.innerHTML = `
      <div class="help-section">
        <h3>Aktives Modul: ${mod.name}</h3>
        ${gestures
          .map(
            (g) =>
              `<div class="help-row"><span class="help-key">${g.key}</span><span class="help-desc">${g.val}</span></div>`
          )
          .join("")}
      </div>`;
  }

  function updateHud(force = false) {
    if (!app.showHud) return;
    const now = performance.now();
    if (!force && now - app.lastHudMs < 95) return;
    app.lastHudMs = now;

    const mod = getActiveModule();
    if (!mod || !mod.getHudData) return;
    const d = mod.getHudData();

    hudTopicEl.textContent = d.topic;
    hudGradeEl.textContent = d.grade;
    hudFormulaEl.textContent = d.formula;
    hudMetricsEl.innerHTML = d.metrics
      .map(
        (m) =>
          `<div class="metric-item"><div class="metric-label">${m.label}</div><div class="metric-val">${m.value}</div></div>`
      )
      .join("");
    hudNoteEl.textContent = d.note || "";
  }

  function switchModule(modId, silent = false) {
    if (!PL.modules[modId]) return;

    const prev = getActiveModule();
    if (prev && typeof prev.onDeactivate === "function") {
      prev.onDeactivate();
    }

    app.activeModuleId = modId;
    const next = getActiveModule();
    if (!app.initializedModules.has(modId)) {
      if (typeof next.init === "function") {
        next.init(app.canvasW, app.canvasH);
      }
      app.initializedModules.add(modId);
    }

    modTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.module === modId);
    });

    renderDock();
    renderGestureGuide();
    updateHud(true);

    if (!silent) {
      PL.audio.playTick(460, 0.05);
      showToast(`Modul: ${next.name}`);
    }
  }

  function updateTrackingPill() {
    if (!tracker.cameraActive) {
      trackingDotEl.className = "status-dot";
      trackingLabelEl.textContent = "Touch / Maus · Kamera starten";
      return;
    }
    const count = tracker.getPresentHands().length;
    if (count > 0) {
      trackingDotEl.className = "status-dot active";
      trackingLabelEl.textContent =
        count === 1 ? "Privatsphäre · 1 Hand" : "Privatsphäre · 2 Hände";
    } else {
      trackingDotEl.className = "status-dot searching";
      trackingLabelEl.textContent = "Privatsphäre · Hände heben";
    }
  }

  // --------------------------------------------------------------------------
  // Start-Flow (Kamera ohne Videobild ODER Touch-/Maus-Modus)
  // --------------------------------------------------------------------------
  function enterWorkspace() {
    app.started = true;
    startScreenEl.classList.add("fade-out");
    setTimeout(() => startScreenEl.classList.add("hidden"), 350);

    topbarEl.classList.remove("hidden");
    moduleDockEl.classList.remove("hidden");
    hudCardEl.classList.toggle("hidden", !app.showHud);
    gestureGuideEl.classList.toggle("hidden", !app.showGuide);

    switchModule(app.selectedStartModule, true);
    updateTrackingPill();
  }

  async function launchWithCamera() {
    btnStartCamera.disabled = true;
    startStatusEl.textContent = "Kamera-Sensor wird gestartet (Videobild bleibt verborgen)…";
    try {
      await tracker.initCamera((msg) => {
        startStatusEl.textContent = msg;
      });
      startStatusEl.textContent = "";
      enterWorkspace();
      showToast("Hand-Tracking aktiv · Kein Kamerabild sichtbar");
    } catch (err) {
      console.error(err);
      startStatusEl.textContent = `${err.message} Alternativ direkt im Touch-/Maus-Modus starten.`;
    } finally {
      btnStartCamera.disabled = false;
    }
  }

  function launchSandbox() {
    startStatusEl.textContent = "";
    enterWorkspace();
    showToast("Touch- / Maus-Modus aktiv — Kamera jederzeit oben links zuschaltbar");
  }

  // --------------------------------------------------------------------------
  // Haupt-Renderloop (60 fps)
  // --------------------------------------------------------------------------
  let statusTick = 0;

  function getInteractiveUIButtons() {
    const list = [];
    if (!topbarEl.classList.contains("hidden")) {
      topbarEl.querySelectorAll("button").forEach((b) => list.push(b));
    }
    if (!moduleDockEl.classList.contains("hidden")) {
      moduleDockEl.querySelectorAll("button").forEach((b) => list.push(b));
    }
    if (helpPanelEl.classList.contains("open")) {
      helpPanelEl.querySelectorAll("button").forEach((b) => list.push(b));
    }
    return list;
  }

  function mainLoop(nowMs) {
    requestAnimationFrame(mainLoop);

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - app.lastFrameMs) * 0.001));
    app.lastFrameMs = nowMs;

    const theme = getTheme();

    // 1. Neutraler Hintergrund + optionales Koordinatenraster
    PL.drawNeutralBackdrop(ctx, app.canvasW, app.canvasH, theme, app.showGrid);

    if (!app.started) {
      handCtx.clearRect(0, 0, app.canvasW, app.canvasH);
      return;
    }

    // 2. Hand-Tracking aktualisieren (ohne Kamerabild!)
    tracker.clearRoleTags();
    tracker.update(nowMs, dt, app.canvasW, app.canvasH);

    // 3. Air-Pinch-Klick & Hover auf allen oberen UI-Schaltflächen prüfen (vor Modul-Update!)
    tracker.processUIInteraction(getInteractiveUIButtons(), nowMs, theme);

    // 4. Aktives Physik-Modul updaten & zeichnen
    const mod = getActiveModule();
    if (mod) {
      mod.update(dt, tracker.hands, app.canvasW, app.canvasH, app.frozen, theme);
      mod.render(ctx, app.canvasW, app.canvasH, theme);
    }

    // 5. Handähnliche 21-Punkt-Darstellung auf eigenem Overlay-Canvas ÜBER den Buttons zeichnen
    tracker.drawOverlay(handCtx, theme, {
      frozen: app.frozen,
      canvasW: app.canvasW,
      canvasH: app.canvasH
    });

    // 6. HUD & Tracking-Status gedrosselt aktualisieren
    updateHud(false);
    statusTick += dt;
    if (statusTick > 0.25) {
      statusTick = 0;
      updateTrackingPill();
    }
  }

  // --------------------------------------------------------------------------
  // Event-Listener (Startbildschirm, Topbar, Pointer/Touch, Tastatur)
  // --------------------------------------------------------------------------
  startCards.forEach((card) => {
    card.addEventListener("click", () => {
      startCards.forEach((c) => {
        c.classList.remove("selected");
        c.setAttribute("aria-checked", "false");
      });
      card.classList.add("selected");
      card.setAttribute("aria-checked", "true");
      app.selectedStartModule = card.dataset.module;
    });
  });

  btnStartCamera.addEventListener("click", launchWithCamera);
  btnStartSandbox.addEventListener("click", launchSandbox);
  btnStartTheme.addEventListener("click", () => setTheme(app.themeId === "dark" ? "light" : "dark", true));

  modTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchModule(tab.dataset.module));
  });

  btnTrackingStatus.addEventListener("click", async () => {
    if (tracker.cameraActive) {
      showToast("Privatsphäre-Tracking aktiv (kein Kamerabild sichtbar)");
      return;
    }
    showToast("Starte Kamera-Hand-Tracking…");
    try {
      await tracker.initCamera();
      updateTrackingPill();
      renderGestureGuide();
      showToast("Hand-Tracking aktiv · Kein Kamerabild sichtbar");
    } catch (err) {
      showToast(err.message || "Kamera konnte nicht gestartet werden", 3200);
    }
  });

  btnFreeze.addEventListener("click", () => setFrozen(!app.frozen));

  btnGrid.addEventListener("click", () => {
    app.showGrid = !app.showGrid;
    btnGrid.classList.toggle("active", app.showGrid);
    btnGrid.setAttribute("aria-pressed", String(app.showGrid));
    showToast(app.showGrid ? "Koordinatenraster eingeblendet" : "Koordinatenraster ausgeblendet");
  });

  btnHud.addEventListener("click", () => {
    app.showHud = !app.showHud;
    btnHud.classList.toggle("active", app.showHud);
    btnHud.setAttribute("aria-pressed", String(app.showHud));
    hudCardEl.classList.toggle("hidden", !app.showHud);
    if (app.showHud) updateHud(true);
  });

  btnAudio.addEventListener("click", () => {
    const next = !PL.audio.enabled;
    PL.audio.setEnabled(next);
    btnAudio.classList.toggle("active", next);
    btnAudio.setAttribute("aria-pressed", String(next));
    iconAudioOff.classList.toggle("hidden", next);
    iconAudioOn.classList.toggle("hidden", !next);
    showToast(next ? "Didaktische Akustik aktiv" : "Ton stummgeschaltet");
  });

  btnTheme.addEventListener("click", () => {
    setTheme(app.themeId === "dark" ? "light" : "dark");
  });

  btnFullscreen.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  function toggleHelp(force) {
    const open = force !== undefined ? force : !helpPanelEl.classList.contains("open");
    helpPanelEl.classList.toggle("open", open);
    btnHelp.classList.toggle("active", open);
    btnHelp.setAttribute("aria-expanded", String(open));
  }

  btnHelp.addEventListener("click", () => toggleHelp());
  btnHelpClose.addEventListener("click", () => toggleHelp(false));

  btnBackStart.addEventListener("click", () => {
    toggleHelp(false);
    PL.audio.stopWaveTone();
    app.started = false;
    topbarEl.classList.add("hidden");
    hudCardEl.classList.add("hidden");
    gestureGuideEl.classList.add("hidden");
    moduleDockEl.classList.add("hidden");
    freezeBannerEl.classList.add("hidden");
    startScreenEl.classList.remove("hidden", "fade-out");
  });

  // Pointer Events (Maus + Smartboard-Touch + Stift)
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("pointerdown", (e) => {
    if (!app.started) return;
    canvas.setPointerCapture(e.pointerId);
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerDown === "function") {
      mod.onPointerDown(e.clientX, e.clientY, e.button);
      renderDock();
      updateHud(true);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!app.started) return;
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerMove === "function") {
      mod.onPointerMove(e.clientX, e.clientY);
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    if (!app.started) return;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerUp === "function") {
      mod.onPointerUp();
    }
  });

  canvas.addEventListener("pointercancel", () => {
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerUp === "function") {
      mod.onPointerUp();
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!app.started) return;
      e.preventDefault();
      const mod = getActiveModule();
      if (mod && typeof mod.onWheel === "function") {
        mod.onWheel(e.deltaY);
        updateHud(true);
      }
    },
    { passive: false }
  );

  // Tastaturkürzel für die Lehrkraft
  window.addEventListener("keydown", (e) => {
    if (!app.started) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

    const k = e.key;
    if (k === "Tab") {
      e.preventDefault();
      const idx = MODULE_ORDER.indexOf(app.activeModuleId);
      const nextIdx = (idx + (e.shiftKey ? -1 : 1) + MODULE_ORDER.length) % MODULE_ORDER.length;
      switchModule(MODULE_ORDER[nextIdx]);
      return;
    }

    if (k >= "1" && k <= "5") {
      const idx = parseInt(k, 10) - 1;
      if (MODULE_ORDER[idx]) switchModule(MODULE_ORDER[idx]);
      return;
    }

    if (k === " ") {
      e.preventDefault();
      setFrozen(!app.frozen);
      return;
    }

    const low = k.toLowerCase();
    if (low === "t") {
      setTheme(app.themeId === "dark" ? "light" : "dark");
    } else if (low === "g") {
      btnGrid.click();
    } else if (low === "f") {
      btnHud.click();
    } else if (low === "a") {
      btnAudio.click();
    } else if (low === "v") {
      btnFullscreen.click();
    } else if (low === "h") {
      tracker.showSkeleton = !tracker.showSkeleton;
      showToast(tracker.showSkeleton ? "21-Punkt-Handskelett sichtbar" : "Handskelett ausgeblendet");
    } else if (low === "i") {
      app.showGuide = !app.showGuide;
      tracker.showLabels = app.showGuide;
      gestureGuideEl.classList.toggle("hidden", !app.showGuide);
      showToast(app.showGuide ? "Gesten-Hinweise eingeblendet" : "Gesten-Hinweise ausgeblendet");
    } else if (low === "r") {
      const mod = getActiveModule();
      if (mod && typeof mod.reset === "function") {
        mod.reset(app.canvasW, app.canvasH);
        renderDock();
        updateHud(true);
        showToast("Modul zurückgesetzt");
      }
    } else if (k === "?" || (e.shiftKey && k === "ß")) {
      toggleHelp();
    } else if (k === "Escape") {
      toggleHelp(false);
    }
  });

  // Initialzustand & Loop starten
  setTheme("dark", true);
  requestAnimationFrame(mainLoop);
})(window);
