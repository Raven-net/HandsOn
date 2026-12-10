/* ============================================================================
 * Analysis-Gestenlabor — Hauptsteuerung, Curriculum-Navigation, Pinch-Drop-Down
 * Kerncurriculum Mathematik Oberstufe Niedersachsen (E-Phase Jg. 11 & Q-Phase eA)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});

  // --------------------------------------------------------------------------
  // Verbindliche Struktur nach KC Mathematik Oberstufe Niedersachsen (eA / LK)
  // --------------------------------------------------------------------------
  const CURRICULUM_TOPICS = [
    {
      id: "jg10",
      num: 1,
      short: "Jg. 10",
      title: "Einstieg Analysis (Jahrgang 10)",
      phase: "Sek I · Jahrgang 10",
      color: "#14b8a6",
      modules: [
        {
          id: "jg10-quad",
          short: "Quadratische Fkt.",
          title: "Quadratische Funktionen (Parabeln & pq-Formel)",
          tag: "Jg. 10 · Parabeln",
          desc: "Scheitelpunktform a(x−d)²+e (Verschieben, Strecken, Spiegeln), ziehbare Nullstellen (Faktorform) & pq-Formel mit Diskriminante D."
        },
        {
          id: "jg10-poly",
          short: "Potenz & NST",
          title: "Potenzfunktionen & Nullstellen (Grad 2–4)",
          tag: "Jg. 10 · Ganzrational",
          desc: "x², x³, x⁴ transformieren, Symmetrie & Globalverhalten erkunden sowie 3 Nullstellen aufeinander schieben (Berühr- & Sattelstelle!)."
        },
        {
          id: "jg10-trig",
          short: "Einheitskreis & Sinus",
          title: "Einheitskreis & Allgemeine Sinusfunktion",
          tag: "Jg. 10 · Trigonometrie",
          desc: "Punkt am Einheitskreis drehen → Sinuswelle abrollen (Grad-/Bogenmaß) sowie a·sin(b(x−c))+d mit Amplitude, Periode, Phase & Mittellinie."
        },
        {
          id: "jg10-exp",
          short: "Wachstum & log",
          title: "Exponentialfunktionen, Wachstum & Logarithmus",
          tag: "Jg. 10 · Wachstum",
          desc: "f(x) = c·aˣ (Bakterien, Zinseszins, Zerfall) mit Verdopplungs-/Halbwertszeit, Linear-Vergleich sowie Spiegelung aˣ ↔ logₐ(x)."
        }
      ]
    },
    {
      id: "diff",
      num: 2,
      short: "Differential",
      title: "Grundlagen Differentialrechnung",
      phase: "E-Phase (Jg. 11)",
      color: "#38bdf8",
      modules: [
        {
          id: "diff-basics",
          short: "Sekante & f′(x)",
          title: "Sekante, Tangente & Ableitungsbegriff",
          tag: "Jg. 11 · Grundlage",
          desc: "Q an P (h → 0) per Pinch heranschieben: Differenzenquotient → Tangente, Steigungsdreieck, f′(x) & |x|-Knick."
        },
        {
          id: "curve-sketch",
          short: "f, f′, f″ (NEW)",
          title: "Kurvendiskussion & NEW-Regel",
          tag: "Jg. 11 / Q1",
          desc: "3-fach synchronisierte Graphen f, f′, f″ mit Scanner x₀, Null-, Extrem-, Wende- & Sattelpunkten."
        }
      ]
    },
    {
      id: "exp",
      num: 3,
      short: "e-Fkt. & Schar",
      title: "e-/ln-Funktionen & Funktionsscharen",
      phase: "Q-Phase (eA)",
      color: "#a78bfa",
      modules: [
        {
          id: "exp-log",
          short: "eˣ, ln & Produkt",
          title: "e-, ln- & Verknüpfte Funktionen",
          tag: "Q-Phase · eA",
          desc: "Basis bˣ → e entdecken, Umkehrfunktion ln(x), Produkt-/Kettenregel bei (x+b)·e^(−kx) & Gauß-Kurve."
        },
        {
          id: "param-family",
          short: "Scharen & Ortskurve",
          title: "Funktionsscharen & Ortskurven",
          tag: "Q-Phase · eA / LK",
          desc: "Parameter a per Pinch variieren: Scharfächer, Fixpunkte & Ortskurven der Extrem- und Wendepunkte."
        }
      ]
    },
    {
      id: "int",
      num: 4,
      short: "Integral",
      title: "Integralrechnung & Hauptsatz",
      phase: "Q-Phase (eA)",
      color: "#34d399",
      modules: [
        {
          id: "integral-hdi",
          short: "Ober-/Untersumme",
          title: "Ober-, Untersumme & Hauptsatz (HDI)",
          tag: "Q-Phase · eA",
          desc: "Untersumme U_n, Obersumme O_n & Mittelwertsumme M_n steuern, Grenzen a, b verschieben & Integralfunktion I_a(x)."
        },
        {
          id: "integral-apps",
          short: "Flächen & Uneig.",
          title: "Flächen & Uneigentliche Integrale",
          tag: "Q-Phase · eA / LK",
          desc: "Fläche zwischen f & g (mit Schnittpunkten) sowie Konvergenz/Divergenz uneigentlicher Integrale rund um p = 1."
        }
      ]
    },
    {
      id: "rot",
      num: 5,
      short: "Rot. & Opt.",
      title: "Rotationskörper & Optimierung",
      phase: "Q-Phase (eA)",
      color: "#f97316",
      modules: [
        {
          id: "rotation3d",
          short: "3D-Rotation",
          title: "3D-Rotationskörper um die x-Achse",
          tag: "Q-Phase · eA / LK",
          desc: "V = π·∫(f(x))²dx per 1×/2× Pinch im Raum drehen & zoomen; Zylinderscheiben, Kegel, Kugel, Gabriels Horn."
        },
        {
          id: "optimization",
          short: "Extremwert (ZF)",
          title: "Extremwertprobleme mit Nebenbedingungen",
          tag: "Q-Phase · eA / LK",
          desc: "Split-Screen aus Figur (Pinch-ziehbar) & Zielfunktion Z(u): Rechteck unter Parabel, Dose (h=2r) & Schachtel."
        }
      ]
    },
    {
      id: "growth",
      num: 6,
      short: "Wachstum",
      title: "Wachstums-DGL & Funktionsanpassung",
      phase: "Q-Phase (eA)",
      color: "#fbbf24",
      modules: [
        {
          id: "growth-ode",
          short: "Wachstum & DGL",
          title: "Wachstumsmodelle & Differentialgleichungen",
          tag: "Q-Phase · eA / LK",
          desc: "Exponentielles, beschränktes & logistisches Wachstum mit Richtungsfeld, f₀, Grenze S & Wendepunkt S/2."
        },
        {
          id: "reconstruction",
          short: "Trassierung & LGS",
          title: "Trassierung (C⁰/C¹/C²) & Steckbrief",
          tag: "Q-Phase · eA / LK",
          desc: "Übergänge C⁰ (Knick), C¹ (knickfrei) & C² (ruckfrei) mit f′/f″-Monitor sowie 4×4-Steckbrief-LGS live lösen."
        }
      ]
    },
    {
      id: "uni",
      num: 7,
      short: "Uni-Math",
      title: "Über den Tellerrand (Uni-Math)",
      phase: "Ausblick · Hochschule",
      color: "#f472b6",
      modules: [
        {
          id: "uni-surface",
          short: "3D-Gebirge",
          title: "3D-Gebirge, Tangentialebene & Gradient",
          tag: "Uni-Math · Analysis II",
          desc: "3D-Flächen z = f(x,y) frei drehen, Punkt über Höhenlinien ziehen, Tangentialebene, Gradient ∇f & KI-Murmel (−∇f)."
        },
        {
          id: "uni-fourier",
          short: "Fourier-Kreise",
          title: "Fourier-Epizykel (Kreise zeichnen Formen)",
          tag: "Uni-Math · Fourier",
          desc: "Rotierende Kreise zeichnen Rechteck, Sägezahn, Dreieck, Herz — oder deine eigene mit Finger/Pinch gezeichnete Figur!"
        },
        {
          id: "uni-taylor",
          short: "Taylor-Reihe",
          title: "Taylor-Polynome & Konvergenzradius",
          tag: "Uni-Math · Potenzreihen",
          desc: "Wie rechnet der Taschenrechner sin(x) & eˣ? Grad n ab Tangente T₁ aufziehen & Konvergenzmauer bei 1/(1+x²) entdecken."
        },
        {
          id: "uni-chaos",
          short: "3D-Chaos",
          title: "3D-Chaos (Attraktoren) & Hopf-Bifurkation",
          tag: "Uni-Math · Dynamik",
          desc: "Lorenz-Schmetterling & Aizawa-Torus drehen, Schmetterlingseffekt (Δ₀ = 0,002) beobachten & 2D-Grenzzyklus auslösen."
        }
      ]
    },
    {
      id: "uni2",
      num: 8,
      short: "Uni-Math 2",
      title: "Über den Tellerrand II (Uni-Math 2)",
      phase: "Ausblick II · Hochschule",
      color: "#818cf8",
      modules: [
        {
          id: "uni2-complex",
          short: "Komplex & Julia",
          title: "Komplexe Zahlen, Euler & Mandelbrot/Julia",
          tag: "Uni-Math II · Komplex",
          desc: "Potenzspirale zⁿ (Satz von Moivre), Eulersche Identität e^(iπ)+1=0, 5. Wurzeln sowie Echtzeit-Mandelbrot ↔ Julia-Morphing!"
        },
        {
          id: "uni2-fractal",
          short: "Lupe & Kaustik",
          title: "Weierstraß-Lupe, Schmiegkreis & Licht-Kaustik",
          tag: "Uni-Math II · Geometrie",
          desc: "300× Zoom-Lupe (glatt vs. nirgends diff'bares Weierstraß-Monster), Schmiegkreis & Evolute am Wendepunkt sowie Kaffeetassen-Kaustik!"
        },
        {
          id: "uni2-integral3d",
          short: "3D-Fubini & MC",
          title: "3D-Doppelintegral (Fubini) & Monte-Carlo",
          tag: "Uni-Math II · 3D-Integral",
          desc: "3D-Riemann-Säulengebirge & Fubini-Schnittscheibe frei drehen (inkl. 2D-Gauß-Glocke) plus Monte-Carlo-Regen für π, e^(−x²) & Herz!"
        },
        {
          id: "uni2-newton",
          short: "Newton & Fixpunkt",
          title: "Newton-Verfahren, Newton-Fraktal & Banach-Fixpunkt",
          tag: "Uni-Math II · Numerik",
          desc: "Tangenten-Sprint (inkl. 2-Zyklus-Falle), 3-/4-farbiges komplexes Newton-Fraktal (Wada-Grenze!) & Banach-Spinnennetz bis ins Chaos."
        },
        {
          id: "uni2-metrics",
          short: "Lₚ-Metriken",
          title: "Nicht-Euklidische Lₚ-Metriken & Voronoi-Welten",
          tag: "Uni-Math II · Topologie",
          desc: "Einheitskreis morpht von Stern über Manhattan-Raute & Kreis zum Quadrat — plus Echtzeit-Voronoi-Landkarte mit 5 ziehbaren Zentren!"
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

  ML.CURRICULUM_TOPICS = CURRICULUM_TOPICS;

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

  // Erläuterungs-Drop-Down
  const btnExplain = document.getElementById("btn-explain");
  const btnHudExplain = document.getElementById("btn-hud-explain");
  const explainDropdownEl = document.getElementById("explain-dropdown");
  const btnExplainClose = document.getElementById("btn-explain-close");
  const explainPhaseEl = document.getElementById("explain-phase");
  const explainTitleEl = document.getElementById("explain-title");
  const explainLiveTextEl = document.getElementById("explain-live-text");
  const explainBodyEl = document.getElementById("explain-body");
  const explainScrollHintEl = document.getElementById("explain-scroll-hint");
  const explainFooterEl = document.getElementById("explain-footer");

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

  const tracker = new ML.HandTracker(videoEl);

  // Direktlink-Unterstützung (?modul=rotation3d oder #integral-hdi) für Schülerlinks
  function detectRequestedModule() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("modul") || params.get("m");
    const fromHash = window.location.hash ? window.location.hash.replace(/^#/, "") : "";
    const candidate = fromQuery || fromHash;
    if (candidate && ALL_MODULES_FLAT.includes(candidate)) return candidate;
    return "diff-basics";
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
    explainOpen: false,
    explainOpenSection: 0, // Auto-Akkordeon: welcher der 4 Drop-Down-Punkte offen ist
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
    return ML.THEMES[app.themeId];
  }

  function getActiveModule() {
    return ML.modules[app.activeModuleId];
  }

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
      const mod = ML.modules[id];
      if (mod && typeof mod.resize === "function") {
        mod.resize(app.canvasW, app.canvasH);
      }
    }
    if (app.explainOpen) updateExplainScrollHint();
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // --------------------------------------------------------------------------
  // Theme & Freeze
  // --------------------------------------------------------------------------
  function setTheme(themeId, silent = false) {
    app.themeId = themeId === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", app.themeId);
    const isDark = app.themeId === "dark";
    iconSun.classList.toggle("hidden", !isDark);
    iconMoon.classList.toggle("hidden", isDark);
    startThemeLabel.textContent = ML.THEMES[app.themeId].label;
    if (!silent) showToast(`Hintergrund: ${ML.THEMES[app.themeId].label}`);
  }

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
    showToast(app.frozen ? "Tafelbild eingefroren — Hände dienen als Zeiger" : "Interaktion läuft weiter");
  }

  // --------------------------------------------------------------------------
  // Finger-Pinch Drop-Down-Menü für Erläuterungen
  // --------------------------------------------------------------------------
  function renderExplainDropdown() {
    const data = ML.EXPLANATIONS && ML.EXPLANATIONS[app.activeModuleId];
    if (!data) return;

    explainPhaseEl.textContent = data.phase;
    explainTitleEl.textContent = data.title;

    // 4 aufklappbare Drop-Down-Abschnitte (per Air-Pinch oder Klick umschaltbar)
    explainBodyEl.innerHTML = "";
    data.sections.forEach((sec, idx) => {
      const isOpen = app.explainOpenSection === idx;
      const item = document.createElement("div");
      item.className = "explain-accordion-item" + (isOpen ? " open" : "");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "explain-acc-btn";
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.innerHTML = `
        <span class="explain-acc-left">
          <span class="explain-acc-num">${idx + 1}</span>
          <span>${sec.title}</span>
        </span>
        <span class="explain-acc-arrow">▸</span>
      `;
      btn.addEventListener("click", () => {
        const opening = app.explainOpenSection !== idx;
        app.explainOpenSection = opening ? idx : -1;
        renderExplainDropdown();
        if (opening) {
          requestAnimationFrame(() => {
            const openEl = explainBodyEl.querySelector(".explain-accordion-item.open");
            if (openEl) openEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        }
      });

      const content = document.createElement("div");
      content.className = "explain-acc-content";
      content.innerHTML = sec.html;

      item.appendChild(btn);
      item.appendChild(content);
      explainBodyEl.appendChild(item);
    });

    // Verknüpfte Module (Grundlagen / Vertiefung) & Scroll-Buttons für kleine Smartboards
    explainFooterEl.innerHTML = "";
    if (data.related && data.related.length > 0) {
      for (const rel of data.related) {
        const lb = document.createElement("button");
        lb.type = "button";
        lb.className = "explain-link-btn";
        lb.textContent = rel.label;
        lb.addEventListener("click", () => {
          switchModule(rel.id);
          app.explainOpenSection = 0;
          renderExplainDropdown();
        });
        explainFooterEl.appendChild(lb);
      }
    }

    const scrollGrp = document.createElement("div");
    scrollGrp.className = "explain-scroll-group";
    const btnUp = document.createElement("button");
    btnUp.type = "button";
    btnUp.className = "explain-mini-btn";
    btnUp.dataset.scrollDir = "up";
    btnUp.dataset.scrollTarget = "explain-body";
    btnUp.title = "Nach oben scrollen (Pinch halten)";
    btnUp.textContent = "▲";
    btnUp.addEventListener("click", () => { explainBodyEl.scrollBy({ top: -150, behavior: "smooth" }); });

    const btnDn = document.createElement("button");
    btnDn.type = "button";
    btnDn.className = "explain-mini-btn";
    btnDn.dataset.scrollDir = "down";
    btnDn.dataset.scrollTarget = "explain-body";
    btnDn.title = "Nach unten scrollen (Pinch halten)";
    btnDn.textContent = "▼";
    btnDn.addEventListener("click", () => { explainBodyEl.scrollBy({ top: 150, behavior: "smooth" }); });

    scrollGrp.appendChild(btnUp);
    scrollGrp.appendChild(btnDn);
    explainFooterEl.appendChild(scrollGrp);

    updateLiveExplanation();
    requestAnimationFrame(updateExplainScrollHint);
  }

  function updateExplainScrollHint() {
    if (!explainScrollHintEl) return;
    const scrollable = explainBodyEl.scrollHeight > explainBodyEl.clientHeight + 4;
    explainScrollHintEl.classList.toggle("hidden", !scrollable);
  }

  function updateLiveExplanation() {
    if (!app.explainOpen) return;
    const mod = getActiveModule();
    if (mod && typeof mod.getLiveExplanation === "function") {
      explainLiveTextEl.textContent = mod.getLiveExplanation();
    } else if (mod && typeof mod.getHudData === "function") {
      explainLiveTextEl.textContent = mod.getHudData().note || "";
    }
  }

  function toggleExplainDropdown(force) {
    const open = force !== undefined ? force : !app.explainOpen;
    app.explainOpen = open;
    if (open) {
      toggleTopicDrawer(false);
      toggleHelp(false);
      renderExplainDropdown();
    }
    explainDropdownEl.classList.toggle("open", open);
    btnExplain.classList.toggle("active", open);
    btnExplain.setAttribute("aria-expanded", String(open));
    hudCardEl.classList.toggle("under-dropdown", open);
  }

  // --------------------------------------------------------------------------
  // Startbildschirm: Themen-Filter & Katalog
  // --------------------------------------------------------------------------
  function renderStartCatalog() {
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
  // Topbar & Themen-Drawer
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
      toggleExplainDropdown(false);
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
      const curIdx = topic.modules.findIndex((m) => m.id === app.activeModuleId);
      const nextMod = topic.modules[(curIdx + 1) % topic.modules.length];
      switchModule(nextMod.id);
      return;
    }
    const targetId = app.lastModuleByTopic[topicId] || topic.modules[0].id;
    switchModule(targetId);
  }

  // --------------------------------------------------------------------------
  // Oberes Kontext-Dock
  // --------------------------------------------------------------------------
  function renderDock() {
    const mod = getActiveModule();
    const topic = TOPIC_BY_MODULE[app.activeModuleId];
    if (!mod || !mod.getDockItems) return;

    moduleDockEl.innerHTML = "";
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
        updateLiveExplanation();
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
    const now = performance.now();
    if (!force && now - app.lastHudMs < 95) return;
    app.lastHudMs = now;

    const mod = getActiveModule();
    if (!mod || !mod.getHudData) return;

    if (app.showHud && !app.explainOpen) {
      const d = mod.getHudData();
      hudTopicEl.textContent = d.topic;
      hudGradeEl.textContent = d.grade;
      hudFormulaEl.textContent = d.formula;
      hudMetricsEl.innerHTML = d.metrics
        .map((m) => `<div class="metric-item"><div class="metric-label">${m.label}</div><div class="metric-val">${m.value}</div></div>`)
        .join("");
      hudNoteEl.textContent = d.note || "";
    }

    if (app.explainOpen) {
      updateLiveExplanation();
    }
  }

  function switchModule(modId, silent = false) {
    if (!ML.modules[modId]) return;

    const prev = getActiveModule();
    if (prev && typeof prev.onDeactivate === "function") prev.onDeactivate();

    app.activeModuleId = modId;
    app.explainOpenSection = 0;
    const topic = TOPIC_BY_MODULE[modId];
    if (topic) app.lastModuleByTopic[topic.id] = modId;

    const next = getActiveModule();
    if (!app.initializedModules.has(modId)) {
      if (typeof next.init === "function") next.init(app.canvasW, app.canvasH);
      app.initializedModules.add(modId);
    }

    // URL-Hash sanft aktualisieren, damit Lehrer direkte Links teilen können
    if (app.started && window.history && window.history.replaceState) {
      try {
        window.history.replaceState(null, "", `#${modId}`);
      } catch (_) {}
    }

    renderTopTopicTabs();
    renderDock();
    renderGestureGuide();
    if (app.explainOpen) renderExplainDropdown();
    updateHud(true);

    if (!silent) {
      ML.audio.playTick(470, 0.05);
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
      showToast("Hand-Tracking aktiv · Pinch auf „Erläuterungen ▾“ öffnet das Erklärungsmenü");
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
    showToast("Touch- / Maus-Modus aktiv · Erläuterungen oben rechts oder mit Taste E");
  }

  // --------------------------------------------------------------------------
  // Haupt-Renderloop (60 fps) mit Air-Pinch-Priorität für Drop-Downs
  // --------------------------------------------------------------------------
  let statusTick = 0;

  function getInteractiveUIState() {
    const buttons = [];
    const blockingPanels = [];
    const scrollContainers = [];

    const drawerOpen = topicDrawerEl.classList.contains("open");
    const helpOpen = helpPanelEl.classList.contains("open");
    const explainOpen = app.explainOpen;

    // 1. Höchste Priorität: Geöffnete Overlays & Drop-Downs
    if (drawerOpen) {
      topicDrawerEl.querySelectorAll("button").forEach((b) => buttons.push(b));
      blockingPanels.push(topicDrawerEl);
      scrollContainers.push(topicDrawerEl);
    }
    if (helpOpen) {
      helpPanelEl.querySelectorAll("button").forEach((b) => buttons.push(b));
      blockingPanels.push(helpPanelEl);
      scrollContainers.push(helpPanelEl);
    }
    if (explainOpen) {
      const bodyRect = explainBodyEl.getBoundingClientRect();
      explainDropdownEl.querySelectorAll("button").forEach((b) => {
        if (explainBodyEl.contains(b)) {
          const r = b.getBoundingClientRect();
          if (r.bottom < bodyRect.top + 4 || r.top > bodyRect.bottom - 4) return;
        }
        buttons.push(b);
      });
      blockingPanels.push(explainDropdownEl);
      scrollContainers.push(explainBodyEl);
    }

    // 2. Topbar immer bedienbar
    if (!topbarEl.classList.contains("hidden")) {
      topbarEl.querySelectorAll("button").forEach((b) => buttons.push(b));
    }

    // 3. Dock-Buttons (nur diejenigen, die nicht vom offenen Drop-Down überdeckt werden)
    if (!drawerOpen && !moduleDockEl.classList.contains("hidden")) {
      const exRect = explainOpen ? explainDropdownEl.getBoundingClientRect() : null;
      moduleDockEl.querySelectorAll("button").forEach((b) => {
        if (exRect) {
          const r = b.getBoundingClientRect();
          const occluded = r.right > exRect.left && r.left < exRect.right && r.bottom > exRect.top && r.top < exRect.bottom;
          if (occluded) return;
        }
        buttons.push(b);
      });
    }

    // 4. HUD-Erläuterungs-Button (wenn HUD sichtbar und Drop-Down zu)
    if (!drawerOpen && !explainOpen && !helpOpen && app.showHud && !hudCardEl.classList.contains("hidden")) {
      buttons.push(btnHudExplain);
    }

    return { buttons, blockingPanels, scrollContainers, drawerOpen };
  }

  function mainLoop(nowMs) {
    requestAnimationFrame(mainLoop);

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - app.lastFrameMs) * 0.001));
    app.lastFrameMs = nowMs;

    const theme = getTheme();
    ML.drawNeutralBackdrop(ctx, app.canvasW, app.canvasH, theme, app.showGrid);

    if (!app.started) {
      handCtx.clearRect(0, 0, app.canvasW, app.canvasH);
      return;
    }

    tracker.clearRoleTags();
    tracker.update(nowMs, dt, app.canvasW, app.canvasH);

    const ui = getInteractiveUIState();
    tracker.processUIInteraction(ui.buttons, ui.blockingPanels, ui.scrollContainers, nowMs, dt, theme);

    const mod = getActiveModule();
    if (mod) {
      // Beim offenen Themen-Drawer keine Canvas-Interaktion; beim offenen Erläuterungs-Dropdown
      // bleibt der Graph links neben dem Dropdown live bedienbar!
      const handsForSim = ui.drawerOpen ? [] : tracker.hands;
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

  btnExplain.addEventListener("click", () => toggleExplainDropdown());
  btnHudExplain.addEventListener("click", () => toggleExplainDropdown(true));
  btnExplainClose.addEventListener("click", () => toggleExplainDropdown(false));

  // Pinch- & Touch-Klick auf "Aha!-Auflösung zeigen" in den Entdeckungs-Missionen
  explainBodyEl.addEventListener("click", (e) => {
    const revBtn = e.target && e.target.closest ? e.target.closest(".explain-reveal-btn") : null;
    if (!revBtn) return;
    const body = revBtn.nextElementSibling;
    if (!body || !body.classList.contains("explain-reveal-body")) return;
    const opening = !body.classList.contains("open");
    body.classList.toggle("open", opening);
    revBtn.classList.toggle("open", opening);
    revBtn.setAttribute("aria-expanded", String(opening));
    const lbl = revBtn.querySelector(".reveal-label");
    if (lbl) lbl.textContent = opening ? "Auflösung ausblenden" : "Aha!-Auflösung zeigen";
    ML.audio.playTick(opening ? 600 : 440, 0.045);
    requestAnimationFrame(() => {
      updateExplainScrollHint();
      if (opening) body.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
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
    showToast(app.showGrid ? "Hintergrundraster eingeblendet" : "Hintergrundraster ausgeblendet");
  });

  btnHud.addEventListener("click", () => {
    app.showHud = !app.showHud;
    btnHud.classList.toggle("active", app.showHud);
    btnHud.setAttribute("aria-pressed", String(app.showHud));
    hudCardEl.classList.toggle("hidden", !app.showHud);
    if (app.showHud) updateHud(true);
  });

  btnAudio.addEventListener("click", () => {
    const next = !ML.audio.enabled;
    ML.audio.setEnabled(next);
    btnAudio.classList.toggle("active", next);
    btnAudio.setAttribute("aria-pressed", String(next));
    iconAudioOff.classList.toggle("hidden", next);
    iconAudioOn.classList.toggle("hidden", !next);
    showToast(next ? "Klick-Feedback aktiv" : "Ton stummgeschaltet");
  });

  btnTheme.addEventListener("click", () => setTheme(app.themeId === "dark" ? "light" : "dark"));

  btnFullscreen.addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });

  function toggleHelp(force) {
    const open = force !== undefined ? force : !helpPanelEl.classList.contains("open");
    if (open) {
      toggleTopicDrawer(false);
      toggleExplainDropdown(false);
    }
    helpPanelEl.classList.toggle("open", open);
    btnHelp.classList.toggle("active", open);
    btnHelp.setAttribute("aria-expanded", String(open));
  }

  btnHelp.addEventListener("click", () => toggleHelp());
  btnHelpClose.addEventListener("click", () => toggleHelp(false));

  btnBackStart.addEventListener("click", () => {
    toggleHelp(false);
    toggleTopicDrawer(false);
    toggleExplainDropdown(false);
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

    if (k >= "1" && k <= String(CURRICULUM_TOPICS.length)) {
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
    if (low === "e") toggleExplainDropdown();
    else if (low === "m") toggleTopicDrawer();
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
      toggleExplainDropdown(false);
    }
  });

  // Initialisierung (Direktaufruf /analysis/ zeigt Startbildschirm; ?mode=touch|camera vom Portal startet direkt!)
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
