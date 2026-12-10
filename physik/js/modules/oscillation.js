/* ============================================================================
 * Modul: Harmonische Schwingungen (E-Phase / Q-Phase — KC Niedersachsen)
 * - Federpendel & Fadenpendel (exakte ODE-Integration)
 * - Pinch-Auslenkung direkt an der Masse + Pinch-Regler für D / l und m
 * - Live y(t)-, v(t)-, a(t)-Oszilloskop, Zeigerdiagramm & Energiebalken
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const G_ACC = 9.81;

  const state = {
    mode: "spring", // "spring" | "pendulum"
    width: 1280,
    height: 720,
    // Parameter
    springD: 16.0,   // N/m
    mass: 0.60,      // kg
    lengthM: 1.00,   // m (Fadenpendel)
    dampingLevel: 0, // 0 = aus, 1 = schwach, 2 = stark
    // Zustand
    y: 0.14,         // Auslenkung in m (Feder) oder Winkel in rad (Faden)
    v: 0.0,          // m/s bzw. rad/s
    a: 0.0,
    ampRef: 0.14,
    time: 0,
    showPhasor: true,
    showDerivatives: true,
    history: [],     // [{ y, v, a }]
    // Pinch / Pointer
    handGrab: { 0: null, 1: null }, // 'mass' | 'slider1' | 'slider2'
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function resetOsc(w, h) {
    state.width = w;
    state.height = h;
    state.time = 0;
    state.y = state.mode === "spring" ? 0.14 : 0.65;
    state.v = 0;
    state.a = 0;
    state.ampRef = Math.abs(state.y);
    state.history = [];
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 315, w * 0.74);
    const leftX = Math.max(115, w * 0.14);
    const pivotY = 148;
    const eqY = Math.min(h * 0.48, 355);
    const pxPerM = Math.min(h * 0.85, 620);
    const stringPx = PL.clamp(state.lengthM * 165, 110, Math.min(h * 0.36, 250));

    // Masse-Position
    let massPos;
    if (state.mode === "spring") {
      massPos = { x: leftX, y: eqY + state.y * pxPerM };
    } else {
      massPos = {
        x: leftX + Math.sin(state.y) * stringPx,
        y: pivotY + Math.cos(state.y) * stringPx
      };
    }

    // Zeigerdiagramm
    const phasorX = Math.max(leftX + 145, w * 0.295);
    const phasorR = Math.min(72, h * 0.11);

    // Oszilloskop rechts neben Zeiger
    const graphX = state.showPhasor ? phasorX + phasorR + 34 : leftX + 130;
    const graphW = Math.max(210, rightLimit - graphX);
    const graphY = 154;
    const graphH = Math.min(255, h * 0.36);

    // Energiebalken + Pinch-Schieberegler darunter
    const sliderY = Math.min(h - 56, graphY + graphH + 106);
    const sliderW = Math.min(210, Math.max(130, (rightLimit - leftX - 90) * 0.44));
    const slider1 = {
      id: "slider1",
      x: graphX,
      y: sliderY,
      w: sliderW,
      min: state.mode === "spring" ? 4 : 0.4,
      max: state.mode === "spring" ? 36 : 2.2,
      value: state.mode === "spring" ? state.springD : state.lengthM,
      label: state.mode === "spring" ? "Federhärte D" : "Fadenlänge l",
      valueText: state.mode === "spring" ? `${PL.fmt(state.springD, 1)} N/m` : `${PL.fmt(state.lengthM, 2)} m`,
      color: "#38bdf8"
    };
    const slider2 = {
      id: "slider2",
      x: graphX + sliderW + 52,
      y: sliderY,
      w: sliderW,
      min: 0.2,
      max: 2.0,
      value: state.mass,
      label: "Masse m",
      valueText: `${PL.fmt(state.mass, 2)} kg`,
      color: "#fbbf24"
    };

    return { leftX, pivotY, eqY, pxPerM, stringPx, massPos, phasorX, phasorR, graphX, graphY, graphW, graphH, slider1, slider2 };
  }

  function getDampingCoeff() {
    return state.dampingLevel === 0 ? 0 : state.dampingLevel === 1 ? 0.18 : 0.65;
  }

  function stepPhysics(dt) {
    const gamma = getDampingCoeff();
    const sub = 4;
    const h = dt / sub;
    for (let i = 0; i < sub; i++) {
      if (state.mode === "spring") {
        const omega2 = state.springD / state.mass;
        state.a = -omega2 * state.y - 2 * gamma * state.v;
      } else {
        state.a = -(G_ACC / state.lengthM) * Math.sin(state.y) - 2 * gamma * state.v;
      }
      state.v += state.a * h;
      state.y += state.v * h;
    }
    state.time += dt;
    state.history.push({ y: state.y, v: state.v, a: state.a });
    if (state.history.length > 260) state.history.shift();
  }

  function applyMassDrag(pt, lay) {
    if (state.mode === "spring") {
      state.y = PL.clamp((pt.y - lay.eqY) / lay.pxPerM, -0.22, 0.22);
    } else {
      const ang = Math.atan2(pt.x - lay.leftX, Math.max(20, pt.y - lay.pivotY));
      state.y = PL.clamp(ang, -1.25, 1.25);
    }
    state.v = 0;
    state.a = 0;
    state.ampRef = Math.max(0.05, Math.abs(state.y));
  }

  function drawSpring(ctx, x, yTop, yBot, theme) {
    const coils = 13;
    const lead = 16;
    const span = Math.max(30, yBot - yTop - lead * 2);
    ctx.save();
    ctx.strokeStyle = theme.textMuted;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, yTop);
    ctx.lineTo(x, yTop + lead);
    for (let i = 0; i < coils; i++) {
      const t0 = i / coils;
      const t1 = (i + 0.5) / coils;
      const side = i % 2 === 0 ? 15 : -15;
      ctx.lineTo(x + side, yTop + lead + t1 * span);
      if (i === coils - 1) ctx.lineTo(x, yTop + lead + span);
    }
    ctx.lineTo(x, yBot);
    ctx.stroke();
    ctx.restore();
  }

  function computeEnergies() {
    if (state.mode === "spring") {
      const ep = 0.5 * state.springD * state.y * state.y;
      const ek = 0.5 * state.mass * state.v * state.v;
      return { ep, ek, etot: ep + ek };
    } else {
      const ep = state.mass * G_ACC * state.lengthM * (1 - Math.cos(state.y));
      const vLin = state.v * state.lengthM;
      const ek = 0.5 * state.mass * vLin * vLin;
      return { ep, ek, etot: ep + ek };
    }
  }

  const oscillationModule = {
    id: "oscillation",
    name: "Harmonische Schwingungen",
    grade: "E-Phase / Q1",

    init(w, h) {
      resetOsc(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
    },

    reset(w, h) {
      resetOsc(w, h);
    },

    getGestures() {
      return [
        { key: "Pinch auf Masse", val: "Pendel auslenken & loslassen" },
        { key: "Pinch auf Regler", val: "Federhärte D / Länge l & Masse m" },
        { key: "Pinch oben", val: "Feder/Faden, Dämpfung & Zeiger" }
      ];
    },

    getDockItems() {
      const dampLabels = ["Dämpfung: Aus", "Dämpfung: Schwach", "Dämpfung: Stark"];
      return [
        { id: "osc-spring", label: "Federpendel", active: state.mode === "spring", action: (w, h) => { state.mode = "spring"; resetOsc(w, h); } },
        { id: "osc-pend", label: "Fadenpendel", active: state.mode === "pendulum", action: (w, h) => { state.mode = "pendulum"; resetOsc(w, h); } },
        { sep: true },
        { id: "osc-damp", label: dampLabels[state.dampingLevel], active: state.dampingLevel > 0, action: () => { state.dampingLevel = (state.dampingLevel + 1) % 3; } },
        { id: "osc-phasor", label: "Zeigerdiagramm", active: state.showPhasor, action: () => { state.showPhasor = !state.showPhasor; } },
        { id: "osc-deriv", label: "v(t) & a(t)", active: state.showDerivatives, action: () => { state.showDerivatives = !state.showDerivatives; } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetOsc(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      const lay = getLayout(w, h);
      let massHeld = state.pointerGrab === "mass";

      if (!frozen) {
        for (const hand of hands) {
          const s = hand.slotIndex;
          if (!hand.present || !hand.activePinch) {
            state.handGrab[s] = null;
            if (hand.present && !hand.hoveringUI) {
              if (PL.dist2D(hand.pinchPos, lay.massPos) < 52) {
                state.hoverKeys.add("mass");
                hand.roleTag = "Pinch · Auslenken";
                hand.roleColor = theme.accent;
              } else if (PL.hitTestSlider(hand.pinchPos, lay.slider1)) {
                state.hoverKeys.add("slider1");
                hand.roleTag = lay.slider1.label;
                hand.roleColor = lay.slider1.color;
              } else if (PL.hitTestSlider(hand.pinchPos, lay.slider2)) {
                state.hoverKeys.add("slider2");
                hand.roleTag = lay.slider2.label;
                hand.roleColor = lay.slider2.color;
              }
            }
            continue;
          }

          if (!state.handGrab[s]) {
            if (PL.dist2D(hand.pinchPos, lay.massPos) < 68) state.handGrab[s] = "mass";
            else if (PL.hitTestSlider(hand.pinchPos, lay.slider1, 30)) state.handGrab[s] = "slider1";
            else if (PL.hitTestSlider(hand.pinchPos, lay.slider2, 30)) state.handGrab[s] = "slider2";
          }

          const g = state.handGrab[s];
          if (g === "mass") {
            massHeld = true;
            applyMassDrag(hand.pinchPos, lay);
            hand.roleTag = state.mode === "spring" ? `y₀ = ${PL.fmt(state.y * 100, 1)} cm` : `φ₀ = ${PL.fmt((state.y * 180) / Math.PI, 0)}°`;
            hand.roleColor = theme.accent;
          } else if (g === "slider1") {
            const val = PL.sliderValueFromX(hand.pinchPos.x, lay.slider1);
            if (state.mode === "spring") state.springD = val;
            else state.lengthM = val;
            hand.roleTag = lay.slider1.valueText;
            hand.roleColor = lay.slider1.color;
          } else if (g === "slider2") {
            state.mass = PL.sliderValueFromX(hand.pinchPos.x, lay.slider2);
            hand.roleTag = lay.slider2.valueText;
            hand.roleColor = lay.slider2.color;
          }
        }

        if (!massHeld) {
          stepPhysics(dt);
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { leftX, pivotY, eqY, massPos, phasorX, phasorR, graphX, graphY, graphW, graphH } = lay;

      ctx.save();
      // Deckenhalterung
      ctx.fillStyle = theme.textMuted;
      ctx.fillRect(leftX - 38, pivotY - 8, 76, 8);

      // Ruhelage
      ctx.strokeStyle = theme.gridAxis;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (state.mode === "spring") {
        ctx.moveTo(leftX - 58, eqY);
        ctx.lineTo(leftX + 58, eqY);
      } else {
        ctx.moveTo(leftX, pivotY);
        ctx.lineTo(leftX, pivotY + lay.stringPx + 28);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Feder oder Faden
      if (state.mode === "spring") {
        drawSpring(ctx, leftX, pivotY, massPos.y - 20, theme);
      } else {
        ctx.strokeStyle = theme.textMuted;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(leftX, pivotY);
        ctx.lineTo(massPos.x, massPos.y);
        ctx.stroke();
      }

      // Rückstellkraft F_R & Geschwindigkeit v an der Masse
      const fArrowScale = state.mode === "spring" ? 320 : 52;
      const vArrowScale = state.mode === "spring" ? 75 : 22;
      if (state.mode === "spring") {
        const fLen = PL.clamp(-state.y * fArrowScale, -95, 95);
        const vLen = PL.clamp(state.v * vArrowScale, -95, 95);
        if (Math.abs(fLen) > 8) PL.drawArrow(ctx, massPos.x - 28, massPos.y, massPos.x - 28, massPos.y + fLen, theme.force, { width: 2.6, headLen: 9, label: "F_R", theme });
        if (Math.abs(vLen) > 8) PL.drawArrow(ctx, massPos.x + 28, massPos.y, massPos.x + 28, massPos.y + vLen, theme.emerald, { width: 2.6, headLen: 9, label: "v", theme });
      } else {
        const tx = Math.cos(state.y), ty = -Math.sin(state.y);
        const vLen = PL.clamp(state.v * 35, -90, 90);
        if (Math.abs(vLen) > 8) PL.drawArrow(ctx, massPos.x, massPos.y, massPos.x + tx * vLen, massPos.y + ty * vLen, theme.emerald, { width: 2.6, headLen: 9, label: "v", theme });
      }

      // Pendelmasse (mit Hover/Grab-Halo)
      const isMassHov = state.hoverKeys.has("mass") || state.handGrab[0] === "mass" || state.handGrab[1] === "mass" || state.pointerGrab === "mass";
      const mRad = 17 + state.mass * 5.5;
      if (isMassHov) {
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.1;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(massPos.x, massPos.y, mRad + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = theme.accent;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(massPos.x, massPos.y, mRad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 12px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("m", massPos.x, massPos.y + 0.5);

      // Zeigerdiagramm (synchron zum y(t)-Verlauf)
      const graphMidY = graphY + graphH * 0.5;
      const maxNorm = state.mode === "spring" ? 0.22 : 1.25;
      const omega0 = state.mode === "spring" ? Math.sqrt(state.springD / state.mass) : Math.sqrt(G_ACC / state.lengthM);

      if (state.showPhasor) {
        ctx.strokeStyle = theme.pillBorder;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(phasorX, graphMidY, phasorR, 0, Math.PI * 2);
        ctx.stroke();

        // Phase aus (y, v/omega0)
        const vyNorm = state.v / Math.max(0.5, omega0);
        const curAmp = Math.hypot(state.y, vyNorm);
        const rPx = PL.clamp((curAmp / maxNorm) * phasorR, 4, phasorR);
        const phase = Math.atan2(state.y, vyNorm);
        const px = phasorX + Math.cos(phase) * rPx;
        const py = graphMidY + Math.sin(phase) * rPx;

        // Projektionslinie ins Oszilloskop
        ctx.strokeStyle = PL.hexToRgba(theme.accent, 0.45);
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(graphX + graphW, py);
        ctx.stroke();
        ctx.setLineDash([]);

        PL.drawArrow(ctx, phasorX, graphMidY, px, py, theme.accent, { width: 2.6, headLen: 9 });
        PL.drawPillLabel(ctx, phasorX, graphMidY + phasorR + 20, "Zeigermodell (ω·t)", theme, theme.accent);
      }

      // Live Oszilloskop y(t), v(t), a(t)
      ctx.fillStyle = theme.pillBg;
      ctx.strokeStyle = theme.pillBorder;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(graphX, graphY, graphW, graphH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = theme.gridAxis;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(graphX + 10, graphMidY);
      ctx.lineTo(graphX + graphW - 10, graphMidY);
      ctx.stroke();

      const hist = state.history;
      if (hist.length > 2) {
        const yScale = (graphH * 0.42) / maxNorm;
        const vScale = yScale / Math.max(0.8, omega0);
        const aScale = yScale / Math.max(1.0, omega0 * omega0);

        const drawTrace = (getter, scale, color, width, dashed = false) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.setLineDash(dashed ? [5, 4] : []);
          ctx.beginPath();
          for (let i = 0; i < hist.length; i++) {
            const x = graphX + 10 + (i / 260) * (graphW - 20);
            const y = PL.clamp(graphMidY + getter(hist[i]) * scale, graphY + 8, graphY + graphH - 8);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        };

        if (state.showDerivatives) {
          drawTrace((p) => p.v, vScale, PL.hexToRgba(theme.emerald, 0.72), 1.7, true);
          drawTrace((p) => p.a, aScale, PL.hexToRgba(theme.force, 0.65), 1.5, true);
        }
        drawTrace((p) => p.y, yScale, theme.accent, 2.7, false);
      }

      // Diagramm-Legende
      ctx.font = "600 11.5px -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = theme.accent;
      ctx.fillText("— y(t) Auslenkung", graphX + 14, graphY + 18);
      if (state.showDerivatives) {
        ctx.fillStyle = theme.emerald;
        ctx.fillText("-- v(t)", graphX + 142, graphY + 18);
        ctx.fillStyle = theme.force;
        ctx.fillText("-- a(t)", graphX + 198, graphY + 18);
      }

      // Live-Energiebalken (E_pot, E_kin, E_ges) direkt unter dem Diagramm
      const en = computeEnergies();
      const maxE = Math.max(0.05, state.mode === "spring" ? 0.5 * state.springD * state.ampRef * state.ampRef : state.mass * G_ACC * state.lengthM * (1 - Math.cos(state.ampRef)));
      const barY = graphY + graphH + 22;
      const barH = 12;
      const barW = Math.min(graphW, 380);

      const drawBar = (yOff, val, col, lbl) => {
        const frac = PL.clamp(val / maxE, 0, 1);
        ctx.fillStyle = PL.hexToRgba(theme.text, 0.08);
        ctx.beginPath();
        ctx.roundRect(graphX + 52, yOff, barW - 52, barH, 6);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(graphX + 52, yOff, Math.max(3, (barW - 52) * frac), barH, 6);
        ctx.fill();
        ctx.fillStyle = theme.textMuted;
        ctx.font = "600 11px ui-monospace, Consolas, monospace";
        ctx.textAlign = "left";
        ctx.fillText(lbl, graphX, yOff + 9.5);
      };

      drawBar(barY, en.ep, theme.amber, "E_pot");
      drawBar(barY + 18, en.ek, theme.emerald, "E_kin");
      drawBar(barY + 36, en.etot, theme.accent, "E_ges");

      // Pinch-Schieberegler
      PL.drawCanvasSlider(ctx, lay.slider1, theme, {
        hovered: state.hoverKeys.has("slider1"),
        grabbed: state.handGrab[0] === "slider1" || state.handGrab[1] === "slider1" || state.pointerGrab === "slider1"
      });
      PL.drawCanvasSlider(ctx, lay.slider2, theme, {
        hovered: state.hoverKeys.has("slider2"),
        grabbed: state.handGrab[0] === "slider2" || state.handGrab[1] === "slider2" || state.pointerGrab === "slider2"
      });

      ctx.restore();
    },

    getHudData() {
      const T =
        state.mode === "spring"
          ? 2 * Math.PI * Math.sqrt(state.mass / state.springD)
          : 2 * Math.PI * Math.sqrt(state.lengthM / G_ACC);
      const f = 1 / T;
      const en = computeEnergies();

      return {
        topic: state.mode === "spring" ? "Federpendel" : "Fadenpendel",
        grade: "E-Phase / Q1",
        formula:
          state.mode === "spring"
            ? "T = 2π · √(m / D)   ·   F_R = −D · y"
            : "T = 2π · √(l / g)   (kleine Winkel)",
        metrics: [
          { label: "Periodendauer T", value: `${PL.fmt(T, 2)} s` },
          { label: "Frequenz f", value: `${PL.fmt(f, 2)} Hz` },
          { label: state.mode === "spring" ? "Auslenkung y" : "Winkel φ", value: state.mode === "spring" ? `${PL.fmt(state.y * 100, 1)} cm` : `${PL.fmt((state.y * 180) / Math.PI, 1)}°` },
          { label: "Gesamtenergie", value: `${PL.fmt(en.etot * 1000, 1)} mJ` }
        ],
        note:
          state.mode === "spring"
            ? "Ziehe die Masse per Pinch aus der Ruhelage: v(t) eilt y(t) um π/2 voraus, a(t) ist zu y(t) entgegengesetzt."
            : "Beachte beim Fadenpendel: Die Periodendauer T ist (bei kleinen Winkeln) unabhängig von der Masse m!"
      };
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (PL.dist2D(pt, lay.massPos) < 46) { state.pointerGrab = "mass"; applyMassDrag(pt, lay); return true; }
      if (PL.hitTestSlider(pt, lay.slider1, 22)) { state.pointerGrab = "slider1"; this.onPointerMove(x, y); return true; }
      if (PL.hitTestSlider(pt, lay.slider2, 22)) { state.pointerGrab = "slider2"; this.onPointerMove(x, y); return true; }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "mass") applyMassDrag({ x, y }, lay);
      else if (state.pointerGrab === "slider1") {
        const val = PL.sliderValueFromX(x, lay.slider1);
        if (state.mode === "spring") state.springD = val; else state.lengthM = val;
      } else if (state.pointerGrab === "slider2") {
        state.mass = PL.sliderValueFromX(x, lay.slider2);
      }
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  PL.modules.oscillation = oscillationModule;
})(window);
