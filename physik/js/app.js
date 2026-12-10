/* ============================================================================
 * Physik-Gestenlabor — Hauptsteuerung, Oberstufen-Curriculum-Navigation & Loop
 * Kerncurriculum Physik gymnasiale Oberstufe Niedersachsen (5 Themengebiete)
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});

  // --------------------------------------------------------------------------
  // Verbindliche Struktur nach Themengebieten der Oberstufe (KC Niedersachsen)
  // --------------------------------------------------------------------------
  const CURRICULUM_TOPICS = [
    {
      id: "mechanik",
      num: 1,
      short: "Mechanik",
      title: "Mechanik & Schwingungen",
      phase: "E-Phase",
      color: "#a78bfa",
      modules: [
        {
          id: "oscillation",
          short: "Schwingungen",
          title: "Harmonische Schwingungen",
          tag: "E-Phase / Q1",
          desc: "Feder- & Fadenpendel per Pinch auslenken; Live y(t)/v(t)/a(t), Zeigerdiagramm & Energiebalken."
        },
        {
          id: "gravity",
          short: "Gravitation",
          title: "Gravitation & Kepler-Bahnen",
          tag: "E-Phase / Q1",
          desc: "Planeten per Pinch-Slingshot abwerfen, Keplerscher Flächensatz, v₁/v₂ & Zentralmasse M."
        }
      ]
    },
    {
      id: "felder",
      num: 2,
      short: "Felder & Induktion",
      title: "Elektrische & Magnetische Felder, Induktion",
      phase: "Q-Phase",
      color: "#f97316",
      modules: [
        {
          id: "efield",
          short: "E-Feld",
          title: "Elektrische Felder & Kondensator",
          tag: "Q-Phase",
          desc: "Ladungen (+q/−q) & Probeladung q₀ per Pinch greifen; RK4-Feldlinien, Äquipotentiale & Kondensator."
        },
        {
          id: "magnet3d",
          short: "3D-B-Feld",
          title: "3D-Lorentzkraft, Spule & Atom",
          tag: "Q-Phase",
          desc: "3D-Helix (v, B, F_L Drei-Finger-Regel), Solenoid, Bohr-Atom & Kristallgitter per Pinch frei drehen."
        },
        {
          id: "induction",
          short: "Induktion",
          title: "Induktion & Lenzsche Regel",
          tag: "Q-Phase · Experiment",
          desc: "Stabmagnet per Pinch durch Induktionsspule führen oder Generator drehen; Zeiger-Voltmeter & Φ/U_ind."
        },
        {
          id: "millikan",
          short: "Millikan / e⁻",
          title: "Millikan & Elektronenstrahl",
          tag: "Q-Phase · Experiment",
          desc: "Öltröpfchen per Pinch in Schwebe bringen (Quantelung n·e) & Parabelbahn im Querfeld untersuchen."
        }
      ]
    },
    {
      id: "wellen",
      num: 3,
      short: "Wellen & Optik",
      title: "Schwingungen, Wellen & Wellenoptik",
      phase: "Q-Phase",
      color: "#38bdf8",
      modules: [
        {
          id: "waves",
          short: "Wellenwanne",
          title: "2D-Wellenwanne & Stehende Welle",
          tag: "Q-Phase",
          desc: "Erreger E₁/E₂ & Messsonde Δs per Pinch bewegen, 2× Pinch für λ & 1D-Eigenmoden (n=1–6)."
        },
        {
          id: "slit",
          short: "Doppelspalt",
          title: "Doppelspalt, Einzelspalt & Gitter",
          tag: "Q-Phase · Experiment",
          desc: "Laser-Spektrum (380–740 nm), Echtfarben-Schirm, Fraunhofer-I(x), Spaltabstand g & Mess-Cursor."
        },
        {
          id: "optics",
          short: "Strahlenoptik",
          title: "Geometrische Optik & Brechung",
          tag: "E-Phase / Q1",
          desc: "Sammel-/Zerstreuungslinse, Lupe, Hohlspiegel & Snellius-Totalreflexion per Pinch steuern."
        }
      ]
    },
    {
      id: "quanten",
      num: 4,
      short: "Quanten",
      title: "Quantenobjekte & Atomhülle",
      phase: "Q-Phase",
      color: "#34d399",
      modules: [
        {
          id: "photoeffect",
          short: "Photoeffekt",
          title: "Photoeffekt (Gegenfeldmethode)",
          tag: "Q-Phase · Experiment",
          desc: "Photozelle (Cs/Na/K/Zn) mit UV-Spektrum, Gegenspannung U_G, Einstein-Gerade E_kin(f) & h."
        }
      ]
    },
    {
      id: "kern",
      num: 5,
      short: "Atomkern",
      title: "Atomkern & Radioaktivität",
      phase: "Q-Phase",
      color: "#fbbf24",
      modules: [
        {
          id: "nuclear",
          short: "Zerfall & αβγ",
          title: "Kernzerfall & Strahlungsablenkung",
          tag: "Q-Phase · Experiment",
          desc: "400 stochastisch zerfallende Kerne (N(t) / ln N) sowie α/β⁻/γ im B-Feld mit Pinch-Absorberplatten."
        }
      ]
    }
  ];

  const ALL_MODULES_FLAT = [];
  const TOPIC_BY_MODULE = {};
  const META_BY_MODULE = {};
  for (const topic of CURRICULUM_TOPICS) {
    for (const m of topic.modules) {
      ALL_MODULES_FLAT.push(m.id);
      TOPIC_BY_MODULE[m.id] = topic;
      META_BY_MODULE[m.id] = m;
    }
  }

  PL.CURRICULUM_TOPICS = CURRICULUM_TOPICS;

  // DOM-Elemente
  const videoEl = document.getElementById("webcam");
  const canvas = document.getElementById("sim-canvas");
  const ctx = canvas.getContext("2d");
  const handCanvas = document.getElementById("hand-canvas");
  const handCtx = handCanvas.getContext("2d");

  const startScreenEl = document.getElementById("start-screen");
  const startStatusEl = document.getElementById("start-status");
  const startTopicFilterEl = document.getElementById("start-topic-filter");
  const startCatalogEl = document.getElementById("start-module-catalog");
  const btnStartCamera = document.getElementById("btn-start-camera");
  const btnStartSandbox = document.getElementById("btn-start-sandbox");
  const btnStartTheme = document.getElementById("btn-start-theme");
  const startThemeLabel = document.getElementById("start-theme-label");

  const topbarEl = document.getElementById("topbar");
  const moduleNavEl = document.getElementById("module-nav");
  const btnTopicsMenu = document.getElementById("btn-topics-menu");
  const topicDrawerEl = document.getElementById("topic-drawer");
  const drawerContentEl = document.getElementById("drawer-content");
  const btnDrawerClose = document.getElementById("btn-drawer-close");

  const btnTrackingStatus = document.getElementById("btn-tracking-status");
  const trackingDot1El = document.getElementById("tracking-dot-1");
  const trackingDot2El = document.getElementById("tracking-dot-2");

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

  function detectRequestedModule() {
    const params = new URLSearchParams(window.location.search);
    const candidate = params.get("modul") || params.get("m") || (window.location.hash ? window.location.hash.replace(/^#/, "") : "");
    if (candidate && ALL_MODULES_FLAT.includes(candidate)) return candidate;
    return "efield";
  }

  function detectAutoLaunchMode() {
    const mode = (new URLSearchParams(window.location.search).get("mode") || "").toLowerCase();
    if (mode === "camera" || mode === "hand" || mode === "gestures") return "camera";
    if (mode === "touch" || mode === "mouse" || mode === "sandbox") return "touch";
    return null;
  }

  const initialModule = detectRequestedModule();

  const app = {
    started: false,
    activeModuleId: initialModule,
    selectedStartModule: initialModule,
    startFilterTopic: "all",
    lastModuleByTopic: {},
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
  // Toast
  // --------------------------------------------------------------------------
  function showToast(msg, duration = 2200) {
    toastTextEl.textContent = msg;
    toastPillEl.classList.add("visible");
    if (app.toastTimer) clearTimeout(app.toastTimer);
    app.toastTimer = setTimeout(() => toastPillEl.classList.remove("visible"), duration);
  }

  // --------------------------------------------------------------------------
  // Canvas-Größe (HiDPI für beide Ebenen)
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
    if (!silent) showToast(`Hintergrund: ${PL.THEMES[app.themeId].label}`);
  }

  // --------------------------------------------------------------------------
  // Tafelbild Einfrieren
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
  // Startbildschirm: Themen-Filter & Katalog aufbauen
  // --------------------------------------------------------------------------
  function renderStartCatalog() {
    // Filter-Pills
    startTopicFilterEl.innerHTML = "";
    const filters = [
      { id: "all", label: `Alle Themen (${ALL_MODULES_FLAT.length})` },
      ...CURRICULUM_TOPICS.map((t) => ({ id: t.id, label: `${t.num}. ${t.short}` }))
    ];
    for (const f of filters) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (app.startFilterTopic === f.id ? " active" : "");
      btn.textContent = f.label;
      btn.addEventListener("click", () => {
        app.startFilterTopic = f.id;
        renderStartCatalog();
      });
      startTopicFilterEl.appendChild(btn);
    }

    // Gruppierte Module
    startCatalogEl.innerHTML = "";
    const topicsToShow =
      app.startFilterTopic === "all"
        ? CURRICULUM_TOPICS
        : CURRICULUM_TOPICS.filter((t) => t.id === app.startFilterTopic);

    for (const topic of topicsToShow) {
      const group = document.createElement("div");
      const head = document.createElement("div");
      head.className = "catalog-group-head";
      head.innerHTML = `<span class="topic-dot" style="background:${topic.color}"></span><span>${topic.num}. ${topic.title}</span><span class="mc-tag">${topic.phase}</span>`;
      group.appendChild(head);

      const grid = document.createElement("div");
      grid.className = "module-grid";
      for (const m of topic.modules) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "module-card" + (app.selectedStartModule === m.id ? " selected" : "");
        card.dataset.module = m.id;
        card.setAttribute("aria-checked", String(app.selectedStartModule === m.id));
        card.innerHTML = `
          <div class="mc-head">
            <span class="mc-title">${m.title}</span>
            <span class="mc-tag">${m.tag}</span>
          </div>
          <div class="mc-desc">${m.desc}</div>
        `;
        card.addEventListener("click", () => {
          app.selectedStartModule = m.id;
          renderStartCatalog();
        });
        grid.appendChild(card);
      }
      group.appendChild(grid);
      startCatalogEl.appendChild(group);
    }
  }

  // --------------------------------------------------------------------------
  // Topbar: 5 Themengebiete & Oberstufen-Drawer aufbauen
  // --------------------------------------------------------------------------
  function renderTopTopicTabs() {
    const activeTopic = TOPIC_BY_MODULE[app.activeModuleId];
    moduleNavEl.innerHTML = "";
    for (const topic of CURRICULUM_TOPICS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mod-tab" + (activeTopic && activeTopic.id === topic.id ? " active" : "");
      btn.dataset.topic = topic.id;
      btn.innerHTML = `<span class="mod-num">${topic.num}</span><span>${topic.short}</span>`;
      btn.addEventListener("click", () => selectTopic(topic.id));
      moduleNavEl.appendChild(btn);
    }
  }

  function renderTopicDrawer() {
    drawerContentEl.innerHTML = "";
    for (const topic of CURRICULUM_TOPICS) {
      const box = document.createElement("div");
      box.className = "drawer-topic-box";
      box.innerHTML = `
        <div class="drawer-topic-head">
          <span class="drawer-topic-title">
            <span class="topic-dot" style="background:${topic.color}"></span>
            <span>${topic.num}. ${topic.title}</span>
          </span>
          <span class="mc-tag">${topic.phase}</span>
        </div>
      `;
      const list = document.createElement("div");
      list.className = "drawer-mod-list";
      for (const m of topic.modules) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "drawer-mod-btn" + (app.activeModuleId === m.id ? " active" : "");
        b.innerHTML = `
          <div class="drawer-mod-row">
            <span>${m.title}</span>
            <span class="mc-tag">${m.tag}</span>
          </div>
          <div class="drawer-mod-desc">${m.desc}</div>
        `;
        b.addEventListener("click", () => {
          toggleTopicDrawer(false);
          switchModule(m.id);
        });
        list.appendChild(b);
      }
      box.appendChild(list);
      drawerContentEl.appendChild(box);
    }
  }

  function toggleTopicDrawer(force) {
    const open = force !== undefined ? force : !topicDrawerEl.classList.contains("open");
    if (open) {
      toggleHelp(false);
      renderTopicDrawer();
    }
    topicDrawerEl.classList.toggle("open", open);
    btnTopicsMenu.classList.toggle("active", open);
    btnTopicsMenu.setAttribute("aria-expanded", String(open));
  }

  function selectTopic(topicId) {
    const topic = CURRICULUM_TOPICS.find((t) => t.id === topicId);
    if (!topic) return;
    toggleTopicDrawer(false);
    const currentTopic = TOPIC_BY_MODULE[app.activeModuleId];
    if (currentTopic && currentTopic.id === topicId && topic.modules.length > 1) {
      // Erneuter Klick auf aktives Themengebiet blättert zum nächsten Modul im Gebiet
      const curIdx = topic.modules.findIndex((m) => m.id === app.activeModuleId);
      const nextMod = topic.modules[(curIdx + 1) % topic.modules.length];
      switchModule(nextMod.id);
      return;
    }
    const targetId = app.lastModuleByTopic[topicId] || topic.modules[0].id;
    switchModule(targetId);
  }

  // --------------------------------------------------------------------------
  // Oberes Kontext-Dock (Module des Themengebiets + Modul-Steuerung)
  // --------------------------------------------------------------------------
  function renderDock() {
    const mod = getActiveModule();
    const topic = TOPIC_BY_MODULE[app.activeModuleId];
    if (!mod || !mod.getDockItems) return;

    moduleDockEl.innerHTML = "";

    // Wenn Themengebiet mehrere Module enthält: direkte Modul-Umschalt-Pills links im Dock!
    if (topic && topic.modules.length > 1) {
      for (const m of topic.modules) {
        const mb = document.createElement("button");
        mb.type = "button";
        mb.className = "dock-btn dock-mod-btn" + (m.id === app.activeModuleId ? " active" : "");
        mb.textContent = m.short;
        mb.addEventListener("click", () => switchModule(m.id));
        moduleDockEl.appendChild(mb);
      }
      const sep = document.createElement("span");
      sep.className = "dock-sep";
      moduleDockEl.appendChild(sep);
    }

    const items = mod.getDockItems();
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
      .map((g) => `<div class="gesture-row"><span class="gesture-key">${g.key}</span><span class="gesture-val">${g.val}</span></div>`)
      .join("");

    const topic = TOPIC_BY_MODULE[app.activeModuleId];
    helpModuleContentEl.innerHTML = `
      <div class="help-section">
        <h3>${topic ? topic.short + " · " : ""}${mod.name}</h3>
        ${gestures.map((g) => `<div class="help-row"><span class="help-key">${g.key}</span><span class="help-desc">${g.val}</span></div>`).join("")}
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
      .map((m) => `<div class="metric-item"><div class="metric-label">${m.label}</div><div class="metric-val">${m.value}</div></div>`)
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
    const topic = TOPIC_BY_MODULE[modId];
    if (topic) app.lastModuleByTopic[topic.id] = modId;

    const next = getActiveModule();
    if (!app.initializedModules.has(modId)) {
      if (typeof next.init === "function") next.init(app.canvasW, app.canvasH);
      app.initializedModules.add(modId);
    }

    renderTopTopicTabs();
    renderDock();
    renderGestureGuide();
    updateHud(true);

    if (!silent) {
      PL.audio.playTick(460, 0.05);
      showToast(`${topic ? topic.short + " · " : ""}${next.name}`);
    }
  }

  function updateTrackingPill() {
    if (!tracker.cameraActive) {
      btnTrackingStatus.classList.remove("cam-active", "cam-searching");
      btnTrackingStatus.title = "Touch / Maus aktiv · Tippen zum Starten des Hand-Trackings (kein Kamerabild)";
      trackingDot1El.className = "status-dot";
      trackingDot2El.className = "status-dot hidden";
      return;
    }
    const count = tracker.getPresentHands().length;
    if (count >= 2) {
      btnTrackingStatus.classList.add("cam-active");
      btnTrackingStatus.classList.remove("cam-searching");
      btnTrackingStatus.title = "Privatsphäre-Tracking aktiv (kein Kamerabild) · 2 Hände erkannt";
      trackingDot1El.className = "status-dot active";
      trackingDot2El.className = "status-dot active";
    } else if (count === 1) {
      btnTrackingStatus.classList.add("cam-active");
      btnTrackingStatus.classList.remove("cam-searching");
      btnTrackingStatus.title = "Privatsphäre-Tracking aktiv (kein Kamerabild) · 1 Hand erkannt";
      trackingDot1El.className = "status-dot active";
      trackingDot2El.className = "status-dot hidden";
    } else {
      btnTrackingStatus.classList.remove("cam-active");
      btnTrackingStatus.classList.add("cam-searching");
      btnTrackingStatus.title = "Privatsphäre-Tracking aktiv (kein Kamerabild) · Hände heben";
      trackingDot1El.className = "status-dot searching";
      trackingDot2El.className = "status-dot hidden";
    }
  }

  // --------------------------------------------------------------------------
  // Start-Flow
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
      await tracker.initCamera((msg) => { startStatusEl.textContent = msg; });
      startStatusEl.textContent = "";
      enterWorkspace();
      showToast("Hand-Tracking aktiv · Nur Pinch steuert Objekte & Buttons");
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
    if (topicDrawerEl.classList.contains("open")) {
      // Wenn Themen-Drawer offen ist, haben dessen Buttons Priorität über dem Dock
      topicDrawerEl.querySelectorAll("button").forEach((b) => list.push(b));
    } else if (!moduleDockEl.classList.contains("hidden")) {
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
    PL.drawNeutralBackdrop(ctx, app.canvasW, app.canvasH, theme, app.showGrid);

    if (!app.started) {
      handCtx.clearRect(0, 0, app.canvasW, app.canvasH);
      return;
    }

    tracker.clearRoleTags();
    tracker.update(nowMs, dt, app.canvasW, app.canvasH);

    // Air-Pinch-UI-Buttons (Topbar, Dock, Themen-Drawer, Hilfe) vor Modul-Update prüfen
    tracker.processUIInteraction(getInteractiveUIButtons(), nowMs, theme);

    const drawerOpen = topicDrawerEl.classList.contains("open");
    const mod = getActiveModule();
    if (mod) {
      // Wenn der Themen-Drawer offen ist, blockiere Canvas-Pinch darunter (Simulation läuft oder pausiert sauber)
      const handsForSim = drawerOpen ? [] : tracker.hands;
      mod.update(dt, handsForSim, app.canvasW, app.canvasH, app.frozen, theme);
      mod.render(ctx, app.canvasW, app.canvasH, theme);
    }

    tracker.drawOverlay(handCtx, theme, {
      frozen: app.frozen,
      canvasW: app.canvasW,
      canvasH: app.canvasH
    });

    updateHud(false);
    statusTick += dt;
    if (statusTick > 0.25) {
      statusTick = 0;
      updateTrackingPill();
    }
  }

  // --------------------------------------------------------------------------
  // Event-Listener
  // --------------------------------------------------------------------------
  btnStartCamera.addEventListener("click", launchWithCamera);
  btnStartSandbox.addEventListener("click", launchSandbox);
  btnStartTheme.addEventListener("click", () => setTheme(app.themeId === "dark" ? "light" : "dark", true));

  btnTopicsMenu.addEventListener("click", () => toggleTopicDrawer());
  btnDrawerClose.addEventListener("click", () => toggleTopicDrawer(false));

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

  btnTheme.addEventListener("click", () => setTheme(app.themeId === "dark" ? "light" : "dark"));

  btnFullscreen.addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });

  function toggleHelp(force) {
    const open = force !== undefined ? force : !helpPanelEl.classList.contains("open");
    if (open) toggleTopicDrawer(false);
    helpPanelEl.classList.toggle("open", open);
    btnHelp.classList.toggle("active", open);
    btnHelp.setAttribute("aria-expanded", String(open));
  }

  btnHelp.addEventListener("click", () => toggleHelp());
  btnHelpClose.addEventListener("click", () => toggleHelp(false));

  btnBackStart.addEventListener("click", () => {
    toggleHelp(false);
    toggleTopicDrawer(false);
    PL.audio.stopWaveTone();
    app.started = false;
    topbarEl.classList.add("hidden");
    hudCardEl.classList.add("hidden");
    gestureGuideEl.classList.add("hidden");
    moduleDockEl.classList.add("hidden");
    freezeBannerEl.classList.add("hidden");
    app.selectedStartModule = app.activeModuleId;
    renderStartCatalog();
    startScreenEl.classList.remove("hidden", "fade-out");
  });

  // Pointer Events (Maus + Smartboard-Touch + Stift)
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("pointerdown", (e) => {
    if (!app.started) return;
    if (topicDrawerEl.classList.contains("open")) {
      toggleTopicDrawer(false);
      return;
    }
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
    if (mod && typeof mod.onPointerMove === "function") mod.onPointerMove(e.clientX, e.clientY);
  });

  canvas.addEventListener("pointerup", (e) => {
    if (!app.started) return;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerUp === "function") mod.onPointerUp();
  });

  canvas.addEventListener("pointercancel", () => {
    const mod = getActiveModule();
    if (mod && typeof mod.onPointerUp === "function") mod.onPointerUp();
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

  // Tastaturkürzel
  window.addEventListener("keydown", (e) => {
    if (!app.started) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

    const k = e.key;
    if (k === "Tab") {
      e.preventDefault();
      const idx = ALL_MODULES_FLAT.indexOf(app.activeModuleId);
      const nextIdx = (idx + (e.shiftKey ? -1 : 1) + ALL_MODULES_FLAT.length) % ALL_MODULES_FLAT.length;
      switchModule(ALL_MODULES_FLAT[nextIdx]);
      return;
    }

    if (k >= "1" && k <= "5") {
      const topic = CURRICULUM_TOPICS[parseInt(k, 10) - 1];
      if (topic) selectTopic(topic.id);
      return;
    }

    if (k === " ") {
      e.preventDefault();
      setFrozen(!app.frozen);
      return;
    }

    const low = k.toLowerCase();
    if (low === "m") toggleTopicDrawer();
    else if (low === "t") setTheme(app.themeId === "dark" ? "light" : "dark");
    else if (low === "g") btnGrid.click();
    else if (low === "f") btnHud.click();
    else if (low === "a") btnAudio.click();
    else if (low === "v") btnFullscreen.click();
    else if (low === "h") {
      tracker.showSkeleton = !tracker.showSkeleton;
      showToast(tracker.showSkeleton ? "Hand-Darstellung sichtbar" : "Hand-Darstellung ausgeblendet");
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
      toggleTopicDrawer(false);
    }
  });

  // Initialisierung (inkl. Direktstart bei ?mode=touch oder ?mode=camera vom Hauptportal)
  const reqTheme = new URLSearchParams(window.location.search).get("theme");
  setTheme(reqTheme === "light" ? "light" : "dark", true);
  renderStartCatalog();
  requestAnimationFrame(mainLoop);

  const autoMode = detectAutoLaunchMode();
  if (autoMode === "touch") {
    launchSandbox();
  } else if (autoMode === "camera") {
    launchWithCamera();
  }
})(window);
