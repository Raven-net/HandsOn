/* ============================================================================
 * Modul: Radioaktiver Zerfall & Strahlungsablenkung (Atomkern — Q-Phase)
 * - Modus A: 400 stochastisch zerfallende Atomkerne + Echtzeit-Zerfallskurve N(t)
 *            (linear & halblogarithmisch ln N) + Halbwertszeit-Stufen + Geiger-Klick
 * - Modus B: α-, β⁻- & γ-Strahlung im variablen Magnetfeld B + per Pinch in den
 *            Strahlengang schiebbare Absorberplatten (Papier, Aluminium, Blei)
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const N0 = 400; // 20 x 20 Atomkerne

  const state = {
    mode: "decay", // "decay" | "radiation"
    width: 1280,
    height: 720,
    // Zerfall
    halfLifeSec: 7.0,
    logScale: false,
    simTime: 0,
    nuclei: [],      // [{ decayed: bool, flash: 0..1 }]
    remaining: N0,
    history: [],     // [{ t, n }]
    lastSampleT: 0,
    lastClickMs: 0,
    // Strahlung & Abschirmung
    bField: 1.0,     // -1.5 .. +1.5 T
    absorbers: [
      { id: "paper", label: "Papier", stops: ["alpha"], x: 0, y: 0, w: 18, h: 120, color: "#e2e8f0" },
      { id: "alu",   label: "Aluminium", stops: ["alpha", "beta"], x: 0, y: 0, w: 24, h: 120, color: "#94a3b8" },
      { id: "lead",  label: "Blei (Pb)", stops: ["alpha", "beta", "gammaWeak"], x: 0, y: 0, w: 34, h: 120, color: "#475569" }
    ],
    radAnim: 0,
    // Pinch / Pointer
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function resetDecay() {
    state.simTime = 0;
    state.remaining = N0;
    state.nuclei = Array.from({ length: N0 }, () => ({ decayed: false, flash: 0 }));
    state.history = [{ t: 0, n: N0 }];
    state.lastSampleT = 0;
  }

  function resetAbsorbers(w, h) {
    const baseY = Math.min(h - 140, h * 0.72);
    const startX = Math.max(150, w * 0.22);
    state.absorbers[0].x = startX;
    state.absorbers[0].y = baseY;
    state.absorbers[1].x = startX + 115;
    state.absorbers[1].y = baseY;
    state.absorbers[2].x = startX + 235;
    state.absorbers[2].y = baseY;
  }

  function resetModule(w, h) {
    state.width = w;
    state.height = h;
    resetDecay();
    state.bField = 1.0;
    resetAbsorbers(w, h);
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 315, w * 0.74);
    const leftX = Math.max(72, w * 0.06);
    const totalW = Math.max(460, rightLimit - leftX);

    if (state.mode === "decay") {
      const gridSize = Math.min(270, h * 0.39, totalW * 0.44);
      const gridX = leftX;
      const gridY = 160;

      const chartX = gridX + gridSize + 34;
      const chartY = gridY;
      const chartW = Math.max(210, rightLimit - chartX);
      const chartH = gridSize;

      const sliderT = {
        id: "sliderT",
        x: leftX + 16,
        y: Math.min(h - 56, gridY + gridSize + 82),
        w: Math.min(340, totalW - 36),
        min: 2.0,
        max: 20.0,
        value: state.halfLifeSec,
        label: "Halbwertszeit T₁/₂ (Modellzeit)",
        valueText: `${PL.fmt(state.halfLifeSec, 1)} s`,
        color: "#fbbf24"
      };
      return { gridX, gridY, gridSize, chartX, chartY, chartW, chartH, sliderT };
    }

    // Strahlungs-Modus
    const srcX = leftX + 36;
    const beamY = Math.min(h * 0.40, 295);
    const fieldX = srcX + 125;
    const fieldW = Math.min(280, totalW * 0.42);
    const fieldH = Math.min(220, h * 0.34);
    const detX = Math.min(rightLimit - 24, fieldX + fieldW + 135);

    const sliderB = {
      id: "sliderB",
      x: leftX + 16,
      y: Math.min(h - 54, h * 0.89),
      w: Math.min(320, totalW * 0.52),
      min: -1.5,
      max: 1.5,
      value: state.bField,
      label: "Magnetfeld B (senkrecht zur Ebene)",
      valueText: `${state.bField >= 0 ? "+" : ""}${PL.fmt(state.bField, 2)} T`,
      color: "#38bdf8"
    };

    return { srcX, beamY, fieldX, fieldW, fieldH, detX, sliderB };
  }

  function stepDecay(dt, nowMs) {
    if (state.remaining <= 0) return;
    state.simTime += dt;
    const lambda = Math.LN2 / state.halfLifeSec;
    const pDecay = 1 - Math.exp(-lambda * dt);
    let decayedNow = 0;

    for (let i = 0; i < N0; i++) {
      const nuc = state.nuclei[i];
      if (!nuc.decayed) {
        if (Math.random() < pDecay) {
          nuc.decayed = true;
          nuc.flash = 1.0;
          state.remaining--;
          decayedNow++;
        }
      } else if (nuc.flash > 0) {
        nuc.flash = Math.max(0, nuc.flash - dt * 2.8);
      }
    }

    if (decayedNow > 0 && nowMs - state.lastClickMs > 45) {
      state.lastClickMs = nowMs;
      PL.audio.playTick(1450 + Math.random() * 400, 0.018);
    }

    if (state.simTime - state.lastSampleT >= 0.14) {
      state.lastSampleT = state.simTime;
      state.history.push({ t: state.simTime, n: state.remaining });
      if (state.history.length > 260) state.history.shift();
    }
  }

  function renderDecay(ctx, w, h, theme) {
    const lay = getLayout(w, h);
    const { gridX, gridY, gridSize, chartX, chartY, chartW, chartH, sliderT } = lay;

    ctx.save();
    // 1. 20x20 Atomkern-Gitter
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(gridX, gridY, gridSize, gridSize, 14);
    ctx.fill();
    ctx.stroke();

    const cell = (gridSize - 20) / 20;
    const rDot = Math.max(2.6, cell * 0.34);
    for (let i = 0; i < N0; i++) {
      const col = i % 20;
      const row = Math.floor(i / 20);
      const cx = gridX + 10 + (col + 0.5) * cell;
      const cy = gridY + 10 + (row + 0.5) * cell;
      const nuc = state.nuclei[i];

      if (nuc.flash > 0.05) {
        ctx.strokeStyle = PL.hexToRgba(theme.amber, nuc.flash * 0.9);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rDot + (1 - nuc.flash) * 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = nuc.decayed ? PL.hexToRgba(theme.neg, 0.32) : theme.force;
      ctx.beginPath();
      ctx.arc(cx, cy, rDot, 0, Math.PI * 2);
      ctx.fill();
    }

    PL.drawPillLabel(ctx, gridX + gridSize * 0.5, gridY - 14, `Mutterkerne N = ${state.remaining} / ${N0}`, theme, theme.force);

    // 2. N(t)-Zerfallskurve (linear oder halblogarithmisch ln N)
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(chartX, chartY, chartW, chartH, 14);
    ctx.fill();
    ctx.stroke();

    const padL = 44, padR = 16, padT = 30, padB = 28;
    const px0 = chartX + padL;
    const py0 = chartY + chartH - padB;
    const pw = chartW - padL - padR;
    const ph = chartH - padT - padB;
    const tMax = Math.max(state.halfLifeSec * 3.5, state.simTime + 1);

    const toX = (t) => px0 + PL.clamp(t / tMax, 0, 1) * pw;
    const toY = (n) => {
      if (state.logScale) {
        const ratio = Math.max(1, n) / N0;
        const frac = 1 + Math.log(ratio) / Math.log(N0); // 1 bei N0, 0 bei N=1
        return py0 - PL.clamp(frac, 0, 1) * ph;
      }
      return py0 - PL.clamp(n / N0, 0, 1) * ph;
    };

    ctx.font = "650 12px -apple-system, sans-serif";
    ctx.fillStyle = theme.text;
    ctx.textAlign = "left";
    ctx.fillText(state.logScale ? "Halblogarithmisch: ln(N)" : "Zerfallskurve N(t)", chartX + 14, chartY + 18);

    // Achsen
    ctx.strokeStyle = theme.gridAxis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px0, chartY + padT);
    ctx.lineTo(px0, py0);
    ctx.lineTo(chartX + chartW - padR, py0);
    ctx.stroke();

    // Halbwertszeit-Stufen (1*T1/2, 2*T1/2, 3*T1/2)
    ctx.font = "600 10px ui-monospace, Consolas, monospace";
    for (let k = 1; k <= 3; k++) {
      const tk = k * state.halfLifeSec;
      if (tk > tMax) continue;
      const nk = N0 / Math.pow(2, k);
      const tx = toX(tk);
      const ty = toY(nk);
      ctx.strokeStyle = PL.hexToRgba(theme.amber, 0.35);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(tx, py0);
      ctx.lineTo(tx, ty);
      ctx.lineTo(px0, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = theme.amber;
      ctx.textAlign = "center";
      ctx.fillText(`${k}·T½`, tx, py0 + 14);
      ctx.textAlign = "right";
      ctx.fillText(`${Math.round(nk)}`, px0 - 6, ty + 3);
    }

    // Theoretische Kurve N0 * 2^(-t/T1/2)
    ctx.strokeStyle = PL.hexToRgba(theme.accent, 0.55);
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const tt = (i / 80) * tMax;
      const nn = N0 * Math.pow(0.5, tt / state.halfLifeSec);
      const px = toX(tt);
      const py = toY(nn);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Stochastische Messkurve
    if (state.history.length > 1) {
      ctx.strokeStyle = theme.force;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      state.history.forEach((pt, idx) => {
        const px = toX(pt.t);
        const py = toY(pt.n);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    PL.drawCanvasSlider(ctx, sliderT, theme, {
      hovered: state.hoverKeys.has("sliderT"),
      grabbed: state.handGrab[0] === "sliderT" || state.handGrab[1] === "sliderT" || state.pointerGrab === "sliderT"
    });
    ctx.restore();
  }

  function traceRay(type, lay) {
    const { srcX, beamY, fieldX, fieldW, fieldH, detX } = lay;
    const pts = [];
    let x = srcX + 24;
    let y = beamY;
    let vx = 6.5;
    let vy = 0;
    let attenuated = 1.0;
    let blockedBy = null;

    // Physikalische Krümmung (q/m): β⁻ viel stärker und entgegengesetzt zu α; γ = 0
    const qOverM = type === "alpha" ? -0.0028 : type === "beta" ? +0.0115 : 0;

    for (let step = 0; step < 120; step++) {
      pts.push({ x, y });
      if (x >= detX || y < 125 || y > state.height - 80) break;

      // Magnetfeldzone
      if (x >= fieldX && x <= fieldX + fieldW && Math.abs(y - beamY) <= fieldH * 0.55) {
        vy += qOverM * state.bField * vx;
      }

      const nx = x + vx;
      const ny = y + vy;

      // Prüfen, ob eine Absorberplatte im Strahlengang liegt!
      let stopped = false;
      for (const ab of state.absorbers) {
        if (nx >= ab.x - ab.w * 0.5 && nx <= ab.x + ab.w * 0.5 && ny >= ab.y - ab.h * 0.5 && ny <= ab.y + ab.h * 0.5) {
          if (ab.stops.includes(type)) {
            pts.push({ x: ab.x - ab.w * 0.5, y: ny });
            stopped = true;
            blockedBy = ab.label;
            attenuated = 0;
            break;
          } else if (type === "gamma" && ab.stops.includes("gammaWeak")) {
            attenuated = 0.25;
            blockedBy = "Blei (geschwächt)";
          }
        }
      }
      if (stopped) break;
      x = nx;
      y = ny;
    }

    return { pts, attenuated, blockedBy, reached: attenuated > 0 && x >= detX - 10 };
  }

  function renderRadiation(ctx, w, h, theme) {
    const lay = getLayout(w, h);
    const { srcX, beamY, fieldX, fieldW, fieldH, detX, sliderB } = lay;

    ctx.save();
    // Magnetfeld-Zone
    ctx.fillStyle = PL.hexToRgba(theme.neg, 0.09);
    ctx.strokeStyle = PL.hexToRgba(theme.neg, 0.48);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(fieldX, beamY - fieldH * 0.5, fieldW, fieldH, 12);
    ctx.fill();
    ctx.stroke();

    // × oder • Symbole für B-Feld-Richtung
    const sym = state.bField >= 0 ? "×" : "•";
    ctx.fillStyle = PL.hexToRgba(theme.neg, PL.clamp(Math.abs(state.bField) * 0.55, 0.12, 0.72));
    ctx.font = "700 15px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let ix = 0; ix < 5; ix++) {
      for (let iy = 0; iy < 4; iy++) {
        ctx.fillText(sym, fieldX + 26 + ix * ((fieldW - 52) / 4), beamY - fieldH * 0.34 + iy * ((fieldH * 0.68) / 3));
      }
    }
    PL.drawPillLabel(ctx, fieldX + fieldW * 0.5, beamY - fieldH * 0.5 - 16, `B-Feld (${state.bField >= 0 ? "in Ebene ×" : "aus Ebene •"})`, theme, theme.neg);

    // Bleibehälter mit Strahlenquelle
    ctx.fillStyle = theme.textMuted;
    ctx.beginPath();
    ctx.roundRect(srcX - 24, beamY - 26, 48, 52, 8);
    ctx.fill();
    ctx.fillStyle = theme.amber;
    ctx.beginPath();
    ctx.arc(srcX, beamY, 9, 0, Math.PI * 2);
    ctx.fill();
    PL.drawPillLabel(ctx, srcX, beamY + 42, "Präparat (α, β⁻, γ)", theme, theme.amber);

    // Detektor-Leiste rechts
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(detX, beamY - fieldH * 0.75);
    ctx.lineTo(detX, beamY + fieldH * 0.75);
    ctx.stroke();

    // Alle 3 Strahlen berechnen & zeichnen
    const rays = [
      { type: "alpha", label: "α (⁴He²⁺)", col: theme.pos, width: 3.4, dashed: false },
      { type: "beta",  label: "β⁻ (e⁻)",   col: theme.neg, width: 2.5, dashed: false },
      { type: "gamma", label: "γ (Photon)", col: theme.amber, width: 2.2, dashed: true }
    ];

    for (const r of rays) {
      const tr = traceRay(r.type, lay);
      if (tr.pts.length < 2) continue;

      ctx.strokeStyle = PL.hexToRgba(r.col, tr.attenuated > 0 ? 0.4 + tr.attenuated * 0.6 : 0.85);
      ctx.lineWidth = r.width;
      ctx.setLineDash(r.dashed ? [6, 5] : []);
      ctx.beginPath();
      tr.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.setLineDash([]);

      // Animierter Teilchenpuls entlang des Strahls
      const idxAnim = Math.floor(((state.radAnim * 0.85) % 1) * (tr.pts.length - 1));
      const ap = tr.pts[idxAnim];
      ctx.fillStyle = r.col;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y, r.type === "alpha" ? 5.2 : 3.8, 0, Math.PI * 2);
      ctx.fill();

      const endPt = tr.pts[tr.pts.length - 1];
      const lbl = tr.reached ? r.label : `${r.label} gestoppt`;
      PL.drawPillLabel(ctx, Math.min(detX + 18, endPt.x + 28), endPt.y, lbl, theme, r.col);
    }

    // Pinch-verschiebbare Absorberplatten (Papier, Aluminium, Blei)
    for (const ab of state.absorbers) {
      const hovered = state.hoverKeys.has(ab.id);
      const grabbed = state.handGrab[0] === ab.id || state.handGrab[1] === ab.id || state.pointerGrab === ab.id;

      if (hovered || grabbed) {
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.2;
        ctx.setLineDash(grabbed ? [] : [5, 4]);
        ctx.beginPath();
        ctx.roundRect(ab.x - ab.w * 0.5 - 7, ab.y - ab.h * 0.5 - 7, ab.w + 14, ab.h + 14, 9);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = ab.color;
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(ab.x - ab.w * 0.5, ab.y - ab.h * 0.5, ab.w, ab.h, 5);
      ctx.fill();
      ctx.stroke();

      PL.drawPillLabel(ctx, ab.x, ab.y + ab.h * 0.5 + 18, ab.label, theme);
    }

    PL.drawCanvasSlider(ctx, sliderB, theme, {
      hovered: state.hoverKeys.has("sliderB"),
      grabbed: state.handGrab[0] === "sliderB" || state.handGrab[1] === "sliderB" || state.pointerGrab === "sliderB"
    });
    ctx.restore();
  }

  const nuclearModule = {
    id: "nuclear",
    name: "Kernphysik & Strahlung",
    grade: "Q-Phase (gA/eA)",

    init(w, h) {
      resetModule(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
      resetAbsorbers(w, h);
    },

    reset(w, h) {
      resetModule(w, h);
    },

    getGestures() {
      if (state.mode === "radiation") {
        return [
          { key: "Pinch auf Platte", val: "Papier, Alu oder Blei in Strahl schieben" },
          { key: "Pinch auf B-Regler", val: "Magnetfeldstärke & Polung ändern" }
        ];
      }
      return [
        { key: "Pinch auf T₁/₂", val: "Halbwertszeit live verändern" },
        { key: "Pinch oben", val: "Linear / ln(N), Neustart & Strahlung" }
      ];
    },

    getDockItems() {
      const items = [
        { id: "nuc-dec", label: "Zerfallsgesetz N(t)", active: state.mode === "decay", action: () => { state.mode = "decay"; } },
        { id: "nuc-rad", label: "α / β⁻ / γ & Abschirmung", active: state.mode === "radiation", action: (w, h) => { state.mode = "radiation"; resetAbsorbers(w, h); } },
        { sep: true }
      ];
      if (state.mode === "decay") {
        items.push(
          { id: "nuc-log", label: state.logScale ? "Skala: ln(N)" : "Skala: Linear", active: state.logScale, action: () => { state.logScale = !state.logScale; } },
          { id: "nuc-fast", label: "T½ = 3 s", active: Math.abs(state.halfLifeSec - 3) < 0.3, action: () => { state.halfLifeSec = 3; resetDecay(); } },
          { id: "nuc-mid", label: "T½ = 7 s", active: Math.abs(state.halfLifeSec - 7) < 0.3, action: () => { state.halfLifeSec = 7; resetDecay(); } },
          { id: "nuc-restart", label: "Neu (N₀ = 400)", active: false, action: () => resetDecay() }
        );
      } else {
        items.push(
          { id: "rad-flip", label: "B umpolen", active: state.bField < 0, action: () => { state.bField = -state.bField; } },
          { id: "rad-reset", label: "Platten zurück", active: false, action: (w, h) => resetAbsorbers(w, h) }
        );
      }
      return items;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);

      if (state.mode === "decay") {
        for (const hand of hands) {
          const s = hand.slotIndex;
          if (!hand.present || !hand.activePinch) {
            state.handGrab[s] = null;
            if (hand.present && !hand.hoveringUI && PL.hitTestSlider(hand.pinchPos, lay.sliderT)) {
              state.hoverKeys.add("sliderT");
              hand.roleTag = lay.sliderT.label;
              hand.roleColor = lay.sliderT.color;
            }
            continue;
          }
          if (!state.handGrab[s] && PL.hitTestSlider(hand.pinchPos, lay.sliderT, 32)) {
            state.handGrab[s] = "sliderT";
          }
          if (state.handGrab[s] === "sliderT") {
            state.halfLifeSec = PL.sliderValueFromX(hand.pinchPos.x, lay.sliderT);
            hand.roleTag = `T₁/₂ = ${PL.fmt(state.halfLifeSec, 1)} s`;
            hand.roleColor = theme.amber;
          }
        }
        stepDecay(dt, performance.now());
      } else {
        state.radAnim += dt;
        for (const hand of hands) {
          const s = hand.slotIndex;
          if (!hand.present || !hand.activePinch) {
            state.handGrab[s] = null;
            if (hand.present && !hand.hoveringUI) {
              if (PL.hitTestSlider(hand.pinchPos, lay.sliderB)) {
                state.hoverKeys.add("sliderB");
                hand.roleTag = lay.sliderB.label;
                hand.roleColor = lay.sliderB.color;
              } else {
                for (const ab of state.absorbers) {
                  if (Math.abs(hand.pinchPos.x - ab.x) < ab.w * 0.5 + 24 && Math.abs(hand.pinchPos.y - ab.y) < ab.h * 0.5 + 16) {
                    state.hoverKeys.add(ab.id);
                    hand.roleTag = `Pinch · ${ab.label}`;
                    hand.roleColor = theme.accent;
                    break;
                  }
                }
              }
            }
            continue;
          }

          if (!state.handGrab[s]) {
            if (PL.hitTestSlider(hand.pinchPos, lay.sliderB, 32)) {
              state.handGrab[s] = "sliderB";
            } else {
              for (const ab of state.absorbers) {
                if (Math.abs(hand.pinchPos.x - ab.x) < ab.w * 0.5 + 34 && Math.abs(hand.pinchPos.y - ab.y) < ab.h * 0.5 + 24) {
                  state.handGrab[s] = ab.id;
                  break;
                }
              }
            }
          }

          const g = state.handGrab[s];
          if (g === "sliderB") {
            state.bField = PL.sliderValueFromX(hand.pinchPos.x, lay.sliderB);
            hand.roleTag = `B = ${PL.fmt(state.bField, 2)} T`;
            hand.roleColor = theme.accent;
          } else {
            const ab = state.absorbers.find((a) => a.id === g);
            if (ab) {
              ab.x = PL.lerp(ab.x, PL.clamp(hand.pinchPos.x, 120, w - 330), 0.48);
              ab.y = PL.lerp(ab.y, PL.clamp(hand.pinchPos.y, 170, h - 100), 0.48);
              hand.roleTag = ab.label;
              hand.roleColor = theme.accent;
            }
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      if (state.mode === "decay") renderDecay(ctx, w, h, theme);
      else renderRadiation(ctx, w, h, theme);
    },

    getHudData() {
      if (state.mode === "radiation") {
        const lay = getLayout(state.width, state.height);
        const rA = traceRay("alpha", lay);
        const rB = traceRay("beta", lay);
        const rG = traceRay("gamma", lay);
        return {
          topic: "Ionisierende Strahlung",
          grade: "Q-Phase (gA/eA)",
          formula: "F_L = q · (v × B)   ·   I(x) = I₀ · e^(−μx)",
          metrics: [
            { label: "Magnetfeld B", value: `${state.bField >= 0 ? "+" : ""}${PL.fmt(state.bField, 2)} T` },
            { label: "α-Strahlung", value: rA.reached ? "Durchdringt" : `Stopp (${rA.blockedBy})` },
            { label: "β⁻-Strahlung", value: rB.reached ? "Durchdringt" : `Stopp (${rB.blockedBy})` },
            { label: "γ-Strahlung", value: `${Math.round(rG.attenuated * 100)} % Intensität` }
          ],
          note: "Schiebe Papier, Aluminium oder Blei per Pinch in den Strahlengang und beobachte die unterschiedliche Reichweite und Ablenkung!"
        };
      }

      const lambda = Math.LN2 / state.halfLifeSec;
      const activity = lambda * state.remaining;
      return {
        topic: "Radioaktiver Zerfall",
        grade: "Q-Phase (gA/eA)",
        formula: "N(t) = N₀ · 2^(−t / T₁/₂) = N₀ · e^(−λt)",
        metrics: [
          { label: "Kerne N(t)", value: `${state.remaining} / ${N0}` },
          { label: "Halbwertszeit T₁/₂", value: `${PL.fmt(state.halfLifeSec, 1)} s` },
          { label: "Zerfallskonst. λ", value: `${PL.fmt(lambda, 3)} s⁻¹` },
          { label: "Aktivität A(t)", value: `${PL.fmt(activity, 1)} Bq` }
        ],
        note: "Einzelne Zerfälle sind rein zufällig — erst für viele Kerne folgt N(t) dem Exponentialgesetz (in ln(N)-Darstellung eine Gerade!)."
      };
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (state.mode === "decay") {
        if (PL.hitTestSlider(pt, lay.sliderT, 24)) { state.pointerGrab = "sliderT"; this.onPointerMove(x, y); return true; }
        return false;
      }
      if (PL.hitTestSlider(pt, lay.sliderB, 24)) { state.pointerGrab = "sliderB"; this.onPointerMove(x, y); return true; }
      for (const ab of state.absorbers) {
        if (Math.abs(x - ab.x) < ab.w * 0.5 + 20 && Math.abs(y - ab.y) < ab.h * 0.5 + 14) {
          state.pointerGrab = ab.id;
          return true;
        }
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "sliderT") state.halfLifeSec = PL.sliderValueFromX(x, lay.sliderT);
      else if (state.pointerGrab === "sliderB") state.bField = PL.sliderValueFromX(x, lay.sliderB);
      else {
        const ab = state.absorbers.find((a) => a.id === state.pointerGrab);
        if (ab) {
          ab.x = PL.clamp(x, 120, state.width - 330);
          ab.y = PL.clamp(y, 170, state.height - 100);
        }
      }
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  PL.modules.nuclear = nuclearModule;
})(window);
