/* ============================================================================
 * Modul 1.4 (Jg. 10 · Sek I): Exponentialfunktionen, Wachstum & Logarithmus
 * Kerncurriculum Mathematik Gymnasium Niedersachsen:
 * - Ansicht 1 (Wachstum & Zerfall): f(x) = c·a^x mit Startwert c, Prozentrate p,
 *   visuellen Verdopplungs-/Halbwerts-Stufen (T₂ / T₁/₂), ziehbarer Zielhöhe
 *   (Logarithmus x = log_a(y/c)) & Wettrennen gegen lineares Wachstum c + m·x!
 * - Ansicht 2 (Logarithmus-Spiegelung): a^x ↔ log_a(x) gespiegelt an y = x
 *   mit ziehbarem Punkt P(x₀ | a^x₀) und seinem Spiegelpunkt P'(a^x₀ | x₀)!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    view: "growth", // "growth" | "log"
    // Ansicht 1: c * a^x vs. c + m * x
    startC: 1.0,
    factorA: 1.35,
    linM: 0.90,
    targetY: 4.5,
    showLinear: true,
    showSteps: true,
    // Ansicht 2: Spiegelung a^x <-> log_a(x)
    logBase: 2.0,
    xMirror: 1.5,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function evalExp(x) {
    return state.startC * Math.pow(state.factorA, x);
  }

  function evalLin(x) {
    return state.startC + state.linM * x;
  }

  function solveLogX(yVal) {
    if (yVal <= 0 || state.startC <= 0 || Math.abs(state.factorA - 1) < 0.005) return NaN;
    return Math.log(yVal / state.startC) / Math.log(state.factorA);
  }

  function getDoubleOrHalfTime() {
    if (state.factorA > 1.005) return { kind: "double", T: Math.log(2) / Math.log(state.factorA) };
    if (state.factorA < 0.995) return { kind: "half", T: Math.log(0.5) / Math.log(state.factorA) };
    return { kind: "const", T: Infinity };
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    if (state.view === "growth") {
      state.startC = 1.0;
      state.factorA = 1.35;
      state.linM = 0.90;
      state.targetY = 4.5;
      state.showLinear = true;
      state.showSteps = true;
    } else {
      state.logBase = 2.0;
      state.xMirror = 1.5;
    }
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(20, Math.min(44, w * 0.03));
    const topY = w <= 1220 ? 116 : 126;
    const boxW = Math.max(300, rightLimit - leftX);
    const boxH = Math.max(240, h - topY - 124);
    const box = { x: leftX, y: topY, w: boxW, h: boxH };

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const availW = Math.max(220, rightLimit - sliderStart - 16);
    const sliderY = Math.min(h - 52, topY + boxH + 68);

    if (state.view === "growth") {
      const vp = ML.createViewport(box, -1.2, 8.2, -0.8, 10.5);
      const gap = 36;
      const sw = Math.min(230, Math.max(115, (availW - gap) / 2));
      const pct = Math.round((state.factorA - 1) * 100);
      const sliders = [
        { id: "slA", x: sliderStart, y: sliderY, w: sw, min: 0.55, max: 1.75, step: 0.05, value: state.factorA, label: `Faktor a (${pct >= 0 ? "+" : ""}${pct} %)`, valueText: `a = ${ML.fmt(state.factorA, 2)}`, color: "#38bdf8" },
        { id: "slM", x: sliderStart + sw + gap, y: sliderY, w: sw, min: -1.0, max: 2.0, step: 0.05, value: state.linM, label: "Lineare Steigung m", valueText: `m = ${ML.fmt(state.linM, 2)}`, color: "#f97316" }
      ];
      const hStart = vp.toPx(0, state.startC);
      const hTarget = vp.toPx(6.8, state.targetY);
      return { vp, sliders, hStart, hTarget };
    }

    // Ansicht 2: Symmetrisches Koordinatensystem für Spiegelung an y = x!
    const aspect = boxW / Math.max(1, boxH);
    const ySpan = 8.4;
    const xSpan = ySpan * aspect;
    const vp = ML.createViewport(box, -2.4, xSpan - 2.4, -2.4, ySpan - 2.4);
    const sw = Math.min(310, Math.max(165, availW * 0.65));
    const sliders = [
      { id: "slBase", x: sliderStart, y: sliderY, w: sw, min: 1.3, max: 3.5, step: 0.05, value: state.logBase, label: "Basis a (z.B. 2 oder e ≈ 2,72)", valueText: `a = ${ML.fmt(state.logBase, 2)}`, color: "#38bdf8" }
    ];
    const yMir = Math.pow(state.logBase, state.xMirror);
    const pExp = vp.toPx(state.xMirror, ML.clamp(yMir, vp.yMin + 0.3, vp.yMax - 0.3));
    const pLog = vp.toPx(ML.clamp(yMir, vp.xMin + 0.3, vp.xMax - 0.3), state.xMirror);
    return { vp, sliders, pExp, pLog, yMir };
  }

  const jg10ExpModule = {
    id: "jg10-exp",
    name: "Exponentialfunktionen, Wachstum & Logarithmus",
    short: "Wachstum & log",

    init(w, h) { resetMod(w, h); },
    resize(w, h) { state.width = w; state.height = h; },
    reset(w, h) { resetMod(w, h); },

    getGestures() {
      if (state.view === "growth") {
        return [
          { key: "Pinch auf Start c / Ziel", val: "Anfangswert c & Zielhöhe y (Logarithmus) ziehen" },
          { key: "Pinch auf Faktor a", val: "Wachstum (a > 1) oder Zerfall (0 < a < 1) steuern" },
          { key: "Dock: aˣ ↔ logₐ(x)", val: "Logarithmus als Umkehrfunktion an y = x spiegeln" }
        ];
      }
      return [
        { key: "Pinch auf P(x₀ | aˣ⁰)", val: "Punkt ziehen & Spiegelpunkt P′ auf logₐ(x) verfolgen" },
        { key: "Pinch auf Basis a", val: "Basis a (z.B. 2, e ≈ 2,72 oder 3) variieren" },
        { key: "Dock: Wachstum", val: "Zurück zu Bakterien, Zinseszins & Halbwertszeit" }
      ];
    },

    getDockItems() {
      if (state.view === "growth") {
        return [
          { id: "je-g", label: "Wachstum & Zerfall", active: true, action: () => { state.view = "growth"; } },
          { id: "je-l", label: "aˣ ↔ logₐ(x)", active: false, action: () => { state.view = "log"; } },
          { sep: true },
          { id: "je-bact", label: "Bakterien (+35%)", active: Math.abs(state.factorA - 1.35) < 0.02, action: () => { state.startC = 1.0; state.factorA = 1.35; state.linM = 0.9; state.targetY = 4.5; } },
          { id: "je-zins", label: "Zinsen (+15%)", active: Math.abs(state.factorA - 1.15) < 0.02, action: () => { state.startC = 2.0; state.factorA = 1.15; state.linM = 0.45; state.targetY = 5.0; } },
          { id: "je-dec", label: "Zerfall (−25%)", active: state.factorA < 0.99, action: () => { state.startC = 8.0; state.factorA = 0.75; state.linM = -0.85; state.targetY = 2.0; } },
          { id: "je-lin", label: "Linear", active: state.showLinear, action: () => { state.showLinear = !state.showLinear; } },
          { id: "je-st", label: "T₂ / T₁/₂", active: state.showSteps, action: () => { state.showSteps = !state.showSteps; } }
        ];
      }
      return [
        { id: "je-g", label: "Wachstum & Zerfall", active: false, action: () => { state.view = "growth"; } },
        { id: "je-l", label: "aˣ ↔ logₐ(x)", active: true, action: () => { state.view = "log"; } },
        { sep: true },
        { id: "je-b2", label: "Basis 2", active: Math.abs(state.logBase - 2.0) < 0.03, action: () => { state.logBase = 2.0; } },
        { id: "je-be", label: "Basis e ≈ 2,72", active: Math.abs(state.logBase - Math.E) < 0.04, action: () => { state.logBase = Math.E; } },
        { id: "je-b3", label: "Basis 3", active: Math.abs(state.logBase - 3.0) < 0.03, action: () => { state.logBase = 3.0; } },
        { id: "je-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);

      state.hoverKeys.clear();
      for (const hand of hands) {
        const sIdx = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) { state.handGrab[sIdx] = null; continue; }
        const pt = hand.pinchPos;

        if (state.handGrab[sIdx]) {
          if (hand.activePinch) {
            const gId = state.handGrab[sIdx];
            const sl = lay.sliders.find((s) => s.id === gId);
            if (sl) {
              const v = ML.sliderValueFromX(pt.x, sl);
              if (gId === "slA") state.factorA = Math.abs(v - 1) < 0.03 ? 1.0 : v;
              else if (gId === "slM") state.linM = v;
              else if (gId === "slBase") state.logBase = v;
              hand.roleTag = sl.label;
            } else if (gId === "startC" && state.view === "growth") {
              state.startC = ML.clamp(Math.round(lay.vp.toMathY(pt.y) * 4) / 4, 0.5, 9.0);
              hand.roleTag = `Start c = ${ML.fmt(state.startC, 2)}`;
            } else if (gId === "targetY" && state.view === "growth") {
              state.targetY = ML.clamp(Math.round(lay.vp.toMathY(pt.y) * 4) / 4, 0.5, 9.5);
              hand.roleTag = `Ziel y = ${ML.fmt(state.targetY, 1)}`;
            } else if (gId === "pExp" && state.view === "log") {
              const maxX = Math.log(Math.max(1.5, lay.vp.yMax - 0.5)) / Math.log(state.logBase);
              state.xMirror = ML.clamp(Math.round(lay.vp.toMathX(pt.x) * 10) / 10, -1.8, Math.min(3.0, maxX));
              hand.roleTag = `x₀ = ${ML.fmt(state.xMirror, 1)}`;
            }
            continue;
          } else {
            state.handGrab[sIdx] = null;
          }
        }

        let hit = null;
        for (const sl of lay.sliders) {
          if (ML.hitTestSlider(pt, sl, 26)) { hit = sl.id; break; }
        }
        if (!hit && state.view === "growth") {
          if (ML.dist2D(pt, lay.hStart) < 38) hit = "startC";
          else if (ML.dist2D(pt, lay.hTarget) < 40) hit = "targetY";
        } else if (!hit && state.view === "log") {
          if (ML.dist2D(pt, lay.pExp) < 40) hit = "pExp";
        }
        if (hit) {
          state.hoverKeys.add(hit);
          if (hand.activePinch) state.handGrab[sIdx] = hit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vp, sliders } = lay;

      if (state.view === "growth") {
        const pct = Math.round((state.factorA - 1) * 100);
        ML.drawCoordSystem(ctx, vp, theme, {
          title: `f(x) = ${ML.fmt(state.startC, 2)} · ${ML.fmt(state.factorA, 2)}ˣ  (${pct >= 0 ? "+" : ""}${pct} % pro Schritt)`,
          xLabel: "Zeit x",
          yLabel: "Bestand y"
        });

        ML.clipViewport(ctx, vp, () => {
          // Ziel-Linie y = targetY
          const tyPx = vp.toPxY(state.targetY);
          ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.65);
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(vp.box.x + 6, tyPx); ctx.lineTo(vp.box.x + vp.box.w - 6, tyPx);
          ctx.stroke();
          ctx.setLineDash([]);

          // Verdopplungs- bzw. Halbwerts-Stufen visuell einzeichnen!
          if (state.showSteps) {
            const dh = getDoubleOrHalfTime();
            if (Number.isFinite(dh.T) && dh.T > 0.3 && dh.T < 7.8) {
              const mult = dh.kind === "double" ? 2 : 0.5;
              const col = dh.kind === "double" ? theme.violet : theme.rose;
              for (let k = 1; k <= 3; k++) {
                const xk = k * dh.T;
                const yk = state.startC * Math.pow(mult, k);
                if (xk > vp.xMax || yk > vp.yMax || yk < 0.1) break;
                const pPrev = vp.toPx((k - 1) * dh.T, state.startC * Math.pow(mult, k - 1));
                const pCur = vp.toPx(xk, yk);
                ctx.strokeStyle = ML.hexToRgba(col, 0.65);
                ctx.lineWidth = 1.7;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo(pPrev.x, pPrev.y);
                ctx.lineTo(pCur.x, pPrev.y);
                ctx.lineTo(pCur.x, pCur.y);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = col;
                ctx.beginPath();
                ctx.arc(pCur.x, pCur.y, 4.5, 0, Math.PI * 2);
                ctx.fill();
                if (k === 1) {
                  ML.drawPillLabel(ctx, (pPrev.x + pCur.x) * 0.5, pPrev.y + 16, `${dh.kind === "double" ? "T₂" : "T₁/₂"} = ${ML.fmt(dh.T, 2)}`, theme, col);
                }
              }
            }
          }
        });

        if (state.showLinear) {
          ML.plotFunction(ctx, vp, evalLin, theme.fn2, { width: 2.3, dashed: true });
        }
        ML.plotFunction(ctx, vp, evalExp, theme.fn, { width: 3.3 });

        // Logarithmus-Schnittpunkt mit Zielhöhe
        const xSol = solveLogX(state.targetY);
        if (Number.isFinite(xSol) && xSol >= vp.xMin && xSol <= vp.xMax) {
          const sPx = vp.toPx(xSol, state.targetY);
          const x0Px = vp.toPx(xSol, 0);
          ML.clipViewport(ctx, vp, () => {
            ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.72);
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(sPx.x, sPx.y); ctx.lineTo(x0Px.x, x0Px.y);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = theme.emerald;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sPx.x, sPx.y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
          ML.drawPillLabel(ctx, sPx.x, sPx.y - 22, `x = log_a = ${ML.fmt(xSol, 2)}`, theme, theme.emerald);
        }

        ML.drawHandle(ctx, lay.hStart.x, lay.hStart.y, theme.amber, theme, {
          radius: 8.5, hovered: state.hoverKeys.has("startC"),
          grabbed: state.pointerGrab === "startC" || state.handGrab[0] === "startC" || state.handGrab[1] === "startC",
          label: `Start c = ${ML.fmt(state.startC, 2)}`, labelDx: 54, labelDy: 0
        });
        ML.drawHandle(ctx, lay.hTarget.x, lay.hTarget.y, theme.emerald, theme, {
          radius: 8, hovered: state.hoverKeys.has("targetY"),
          grabbed: state.pointerGrab === "targetY" || state.handGrab[0] === "targetY" || state.handGrab[1] === "targetY",
          label: `Ziel y = ${ML.fmt(state.targetY, 1)}`, labelDy: -22
        });
      } else {
        // Ansicht 2: Umkehrfunktion a^x <-> log_a(x) gespiegelt an y = x
        const baseStr = Math.abs(state.logBase - Math.E) < 0.03 ? "e" : ML.fmt(state.logBase, 2);
        ML.drawCoordSystem(ctx, vp, theme, {
          title: `Umkehrfunktion: f(x) = ${baseStr}ˣ (blau)  ↔  g(x) = log_${baseStr}(x) (grün)  ·  Spiegelung an y = x`
        });

        // Winkelhalbierende y = x
        ML.plotFunction(ctx, vp, (x) => x, ML.hexToRgba(theme.textDim, 0.55), { width: 1.7, dashed: true });
        // Exponentialfunktion a^x & Logarithmus log_a(x)
        ML.plotFunction(ctx, vp, (x) => Math.pow(state.logBase, x), theme.fn, { width: 3.2 });
        ML.plotFunction(ctx, vp, (x) => (x > 0.002 ? Math.log(x) / Math.log(state.logBase) : NaN), theme.emerald, { width: 3.1 });

        // Spiegellinie zwischen P(x₀ | y₀) und P'(y₀ | x₀)
        ML.clipViewport(ctx, vp, () => {
          ctx.strokeStyle = ML.hexToRgba(theme.amber, 0.72);
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(lay.pExp.x, lay.pExp.y);
          ctx.lineTo(lay.pLog.x, lay.pLog.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = theme.emerald;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(lay.pLog.x, lay.pLog.y, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        ML.drawPillLabel(ctx, lay.pLog.x, lay.pLog.y + 24, `P′(${ML.fmt(lay.yMir, 2)} | ${ML.fmt(state.xMirror, 1)})`, theme, theme.emerald);
        ML.drawHandle(ctx, lay.pExp.x, lay.pExp.y, theme.amber, theme, {
          radius: 8.8, hovered: state.hoverKeys.has("pExp"),
          grabbed: state.pointerGrab === "pExp" || state.handGrab[0] === "pExp" || state.handGrab[1] === "pExp",
          label: `P(${ML.fmt(state.xMirror, 1)} | ${ML.fmt(lay.yMir, 2)})`,
          labelDy: -24
        });
      }

      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.pointerGrab === sl.id || state.handGrab[0] === sl.id || state.handGrab[1] === sl.id
        });
      }
    },

    getHudData() {
      if (state.view === "growth") {
        const pct = Math.round((state.factorA - 1) * 100);
        const dh = getDoubleOrHalfTime();
        const xSol = solveLogX(state.targetY);
        return {
          topic: "Jg. 10 · Exponentialfunktion",
          grade: "Jahrgang 10 (Sek I)",
          formula: `f(x) = ${ML.fmt(state.startC, 2)} · ${ML.fmt(state.factorA, 2)}ˣ`,
          metrics: [
            { label: "Prozentrate p", value: `${pct >= 0 ? "+" : ""}${pct} %  (a = ${ML.fmt(state.factorA, 2)})` },
            { label: dh.kind === "half" ? "Halbwertszeit T₁/₂" : "Verdopplungszeit T₂", value: Number.isFinite(dh.T) ? ML.fmt(dh.T, 2) : "∞" },
            { label: `f(x) = ${ML.fmt(state.targetY, 1)}`, value: Number.isFinite(xSol) ? `x = ${ML.fmt(xSol, 2)}` : "—" },
            { label: "Vergleich bei x = 5", value: `Exp: ${ML.fmt(evalExp(5), 2)} · Lin: ${ML.fmt(evalLin(5), 2)}` }
          ],
          note: "Exponentielles Wachstum multipliziert mit a — die violetten/roten Stufen zeigen die konstante Verdopplungs- bzw. Halbwertszeit!"
        };
      }
      const yMir = Math.pow(state.logBase, state.xMirror);
      const bStr = Math.abs(state.logBase - Math.E) < 0.03 ? "e" : ML.fmt(state.logBase, 2);
      return {
        topic: "Jg. 10 · Logarithmus als Umkehrung",
        grade: "Jahrgang 10 (Sek I)",
        formula: `y = ${bStr}ˣ   ⇔   x = log_${bStr}(y)`,
        metrics: [
          { label: "Basis a", value: bStr },
          { label: "Punkt P auf aˣ", value: `(${ML.fmt(state.xMirror, 1)} | ${ML.fmt(yMir, 2)})` },
          { label: "Spiegelpunkt P′", value: `(${ML.fmt(yMir, 2)} | ${ML.fmt(state.xMirror, 1)})` },
          { label: "Fixpunkte", value: "a⁰ = 1  ↔  log_a(1) = 0" }
        ],
        note: "x- und y-Koordinate vertauschen: Der Logarithmus beantwortet „Mit welcher Hochzahl ergibt Basis a die Zahl y?“!"
      };
    },

    getLiveExplanation() {
      if (state.view === "growth") {
        const pct = Math.round((state.factorA - 1) * 100);
        const dh = getDoubleOrHalfTime();
        const xSol = solveLogX(state.targetY);
        if (dh.kind === "half") {
          return `Exponentieller Zerfall um ${Math.abs(pct)} % je Schritt: Alle T₁/₂ = ${ML.fmt(dh.T, 2)} Schritte halbiert sich der Bestand! Der Zielwert y = ${ML.fmt(state.targetY, 1)} wird bei x ≈ ${ML.fmt(xSol, 2)} erreicht.`;
        }
        return `Exponentielles Wachstum um +${pct} % je Schritt: Alle T₂ = ${ML.fmt(dh.T, 2)} Schritte verdoppelt sich der Bestand (unabhängig vom Startwert c!). Zielwert ${ML.fmt(state.targetY, 1)} bei x = log_a(${ML.fmt(state.targetY / state.startC, 2)}) ≈ ${ML.fmt(xSol, 2)}.`;
      }
      const yMir = Math.pow(state.logBase, state.xMirror);
      return `Spiegelung an y = x: Weil ${ML.fmt(state.logBase, 2)}^(${ML.fmt(state.xMirror, 1)}) = ${ML.fmt(yMir, 2)} ist, gilt umgekehrt log_${ML.fmt(state.logBase, 2)}(${ML.fmt(yMir, 2)}) = ${ML.fmt(state.xMirror, 1)}!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      if (state.view === "growth") {
        if (ML.dist2D(pt, lay.hStart) < 34) { state.pointerGrab = "startC"; return true; }
        if (ML.dist2D(pt, lay.hTarget) < 36) { state.pointerGrab = "targetY"; return true; }
      } else if (ML.dist2D(pt, lay.pExp) < 36) {
        state.pointerGrab = "pExp"; return true;
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
      if (sl) {
        const v = ML.sliderValueFromX(x, sl);
        if (sl.id === "slA") state.factorA = Math.abs(v - 1) < 0.03 ? 1.0 : v;
        else if (sl.id === "slM") state.linM = v;
        else if (sl.id === "slBase") state.logBase = v;
        return;
      }
      if (state.pointerGrab === "startC") state.startC = ML.clamp(Math.round(lay.vp.toMathY(y) * 4) / 4, 0.5, 9.0);
      else if (state.pointerGrab === "targetY") state.targetY = ML.clamp(Math.round(lay.vp.toMathY(y) * 4) / 4, 0.5, 9.5);
      else if (state.pointerGrab === "pExp") {
        const maxX = Math.log(Math.max(1.5, lay.vp.yMax - 0.5)) / Math.log(state.logBase);
        state.xMirror = ML.clamp(Math.round(lay.vp.toMathX(x) * 10) / 10, -1.8, Math.min(3.0, maxX));
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      if (state.view === "growth") {
        state.factorA = ML.clamp(Math.round((state.factorA - Math.sign(deltaY) * 0.05) * 20) / 20, 0.55, 1.75);
      } else {
        state.logBase = ML.clamp(Math.round((state.logBase - Math.sign(deltaY) * 0.1) * 20) / 20, 1.3, 3.5);
      }
    }
  };

  ML.modules["jg10-exp"] = jg10ExpModule;
})(window);
