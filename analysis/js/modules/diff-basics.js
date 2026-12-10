/* ============================================================================
 * Modul 1.1: Sekante, Tangente & Ableitungsbegriff (E-Phase, Jg. 11)
 * - Differenzenquotient (mittlere Änderungsrate) -> Differentialquotient f'(x0)
 * - Direkte Pinch-Manipulation von P(x0|f(x0)) und Q(x0+h|f(x0+h)) auf der Kurve
 * - Steigungsdreieck, Sekante, Tangente, Normale & Live-Ableitungsgraph f'(x)
 * - Inkl. Gegenbeispiel f(x) = |x| (Knickstelle / nicht differenzierbar in 0)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const FUNCTIONS = [
    {
      id: "quad",
      label: "0,5·x²",
      formula: "f(x) = 0,5·x²",
      derivFormula: "f′(x) = x",
      f: (x) => 0.5 * x * x,
      df: (x) => x,
      bounds: [-4.2, 4.2, -2.2, 5.8],
      defaultX0: 1.0,
      defaultH: 1.6,
      piTicks: false
    },
    {
      id: "cubic",
      label: "¼x³ − x",
      formula: "f(x) = 0,25·x³ − x",
      derivFormula: "f′(x) = 0,75·x² − 1",
      f: (x) => 0.25 * x * x * x - x,
      df: (x) => 0.75 * x * x - 1,
      bounds: [-3.8, 3.8, -3.5, 3.8],
      defaultX0: 0.6,
      defaultH: 1.5,
      piTicks: false
    },
    {
      id: "sin",
      label: "sin(x)",
      formula: "f(x) = sin(x)",
      derivFormula: "f′(x) = cos(x)",
      f: (x) => Math.sin(x),
      df: (x) => Math.cos(x),
      bounds: [-Math.PI * 1.4, Math.PI * 1.4, -2.1, 2.2],
      defaultX0: 0.5,
      defaultH: 1.2,
      piTicks: true
    },
    {
      id: "abs",
      label: "|x| (Knick)",
      formula: "f(x) = |x|",
      derivFormula: "f′(x) = sgn(x) (x ≠ 0)",
      f: (x) => Math.abs(x),
      df: (x) => (Math.abs(x) < 0.03 ? NaN : x > 0 ? 1 : -1),
      bounds: [-4.2, 4.2, -1.6, 4.6],
      defaultX0: 0.0,
      defaultH: 1.5,
      piTicks: false
    }
  ];

  const state = {
    fnIdx: 0,
    x0: 1.0,
    h: 1.6,
    showTangent: true,
    showNormal: false,
    showDerivGraph: true,
    showTriangle: true,
    tracePts: [],
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function getFn() {
    return FUNCTIONS[state.fnIdx];
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    const fn = getFn();
    state.x0 = fn.defaultX0;
    state.h = fn.defaultH;
    state.tracePts = [];
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 126;
    const graphH = Math.max(260, h - topY - 134);
    const graphW = Math.max(320, rightLimit - leftX);
    const fn = getFn();
    const vp = ML.createViewport(
      { x: leftX, y: topY, w: graphW, h: graphH },
      fn.bounds[0],
      fn.bounds[1],
      fn.bounds[2],
      fn.bounds[3]
    );

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const gap = 46;
    const sw = Math.min(265, Math.max(118, (availW - gap) * 0.5));
    const sliderY = Math.min(h - 54, topY + graphH + 74);

    const sliderX0 = {
      id: "sliderX0",
      x: sliderStart,
      y: sliderY,
      w: sw,
      min: fn.bounds[0] + 0.5,
      max: fn.bounds[1] - 0.5,
      value: state.x0,
      label: "Stelle x₀",
      valueText: `x₀ = ${ML.fmt(state.x0, 2)}`,
      color: "#38bdf8"
    };

    const sliderH = {
      id: "sliderH",
      x: sliderStart + sw + gap,
      y: sliderY,
      w: sw,
      min: -2.4,
      max: 2.4,
      value: state.h,
      label: "Schrittweite h (Q → P)",
      valueText: Math.abs(state.h) < 0.03 ? "h → 0" : `h = ${ML.fmt(state.h, 2)}`,
      color: "#f97316"
    };

    const pPx = vp.toPx(state.x0, fn.f(state.x0));
    const qX = ML.clamp(state.x0 + state.h, fn.bounds[0] + 0.1, fn.bounds[1] - 0.1);
    const qPx = vp.toPx(qX, fn.f(qX));

    return { vp, fn, pPx, qPx, qX, sliderX0, sliderH };
  }

  function recordTrace() {
    const fn = getFn();
    const d = fn.df(state.x0);
    if (!Number.isFinite(d)) return;
    if (
      state.tracePts.length === 0 ||
      Math.abs(state.tracePts[state.tracePts.length - 1].x - state.x0) > 0.07
    ) {
      state.tracePts.push({ x: state.x0, y: d });
      if (state.tracePts.length > 90) state.tracePts.shift();
    }
  }

  function getSecantAndDeriv() {
    const fn = getFn();
    const y0 = fn.f(state.x0);
    const hEff = Math.abs(state.h) < 0.015 ? (state.h >= 0 ? 0.001 : -0.001) : state.h;
    const x1 = state.x0 + hEff;
    const y1 = fn.f(x1);
    const mSec = (y1 - y0) / hEff;
    const dfVal = fn.df(state.x0);
    const isKink = fn.id === "abs" && Math.abs(state.x0) < 0.05;
    return { y0, x1, y1, hEff, mSec, dfVal, isKink };
  }

  const diffBasicsModule = {
    id: "diff-basics",
    name: "Sekante, Tangente & f′(x)",
    grade: "E-Phase (Jg. 11)",

    init(w, h) {
      resetMod(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
    },

    reset(w, h) {
      resetMod(w, h);
    },

    getGestures() {
      return [
        { key: "Pinch auf P / Q", val: "x₀ verschieben oder Q an P (h → 0) ziehen" },
        { key: "Pinch auf Regler", val: "Stelle x₀ & Schrittweite h feinjustieren" },
        { key: "Pinch oben", val: "Funktion (inkl. |x|-Knick), Tangente & f′(x)" }
      ];
    },

    getDockItems() {
      return [
        ...FUNCTIONS.map((fn, idx) => ({
          id: `db-fn-${fn.id}`,
          label: fn.label,
          active: state.fnIdx === idx,
          action: (w, h) => {
            state.fnIdx = idx;
            resetMod(w, h);
          }
        })),
        { sep: true },
        { id: "db-tan", label: "Tangente", active: state.showTangent, action: () => { state.showTangent = !state.showTangent; } },
        { id: "db-norm", label: "Normale", active: state.showNormal, action: () => { state.showNormal = !state.showNormal; } },
        { id: "db-df", label: "Ableitung f′(x)", active: state.showDerivGraph, action: () => { state.showDerivGraph = !state.showDerivGraph; } },
        { id: "db-h0", label: "h → 0", active: Math.abs(state.h) < 0.05, action: () => { state.h = 0.02; } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const { vp, fn, pPx, qPx, sliderX0, sliderH } = lay;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (ML.dist2D(hand.pinchPos, qPx) < 42) {
              state.hoverKeys.add("Q");
              hand.roleTag = "Pinch · Q (h → 0)";
              hand.roleColor = theme.fn2;
            } else if (ML.dist2D(hand.pinchPos, pPx) < 42) {
              state.hoverKeys.add("P");
              hand.roleTag = "Pinch · Punkt P";
              hand.roleColor = theme.fn;
            } else if (ML.hitTestSlider(hand.pinchPos, sliderX0)) {
              state.hoverKeys.add("sliderX0");
              hand.roleTag = sliderX0.label;
              hand.roleColor = sliderX0.color;
            } else if (ML.hitTestSlider(hand.pinchPos, sliderH)) {
              state.hoverKeys.add("sliderH");
              hand.roleTag = sliderH.label;
              hand.roleColor = sliderH.color;
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          if (ML.dist2D(hand.pinchPos, qPx) < 54) state.handGrab[s] = "Q";
          else if (ML.dist2D(hand.pinchPos, pPx) < 54) state.handGrab[s] = "P";
          else if (ML.hitTestSlider(hand.pinchPos, sliderX0, 30)) state.handGrab[s] = "sliderX0";
          else if (ML.hitTestSlider(hand.pinchPos, sliderH, 30)) state.handGrab[s] = "sliderH";
        }

        const g = state.handGrab[s];
        if (g === "P") {
          state.x0 = ML.clamp(vp.toMathX(hand.pinchPos.x), fn.bounds[0] + 0.4, fn.bounds[1] - 0.4);
          if (fn.id === "abs" && Math.abs(state.x0) < 0.14) state.x0 = 0;
          recordTrace();
          hand.roleTag = `x₀ = ${ML.fmt(state.x0, 2)}`;
          hand.roleColor = theme.fn;
        } else if (g === "Q") {
          const mx = ML.clamp(vp.toMathX(hand.pinchPos.x), fn.bounds[0] + 0.15, fn.bounds[1] - 0.15);
          state.h = ML.clamp(mx - state.x0, -2.5, 2.5);
          if (Math.abs(state.h) < 0.05) state.h = state.h >= 0 ? 0.01 : -0.01;
          hand.roleTag = `h = ${ML.fmt(state.h, 2)}`;
          hand.roleColor = theme.fn2;
        } else if (g === "sliderX0") {
          state.x0 = ML.sliderValueFromX(hand.pinchPos.x, sliderX0);
          if (fn.id === "abs" && Math.abs(state.x0) < 0.1) state.x0 = 0;
          recordTrace();
          hand.roleTag = sliderX0.valueText;
          hand.roleColor = sliderX0.color;
        } else if (g === "sliderH") {
          state.h = ML.sliderValueFromX(hand.pinchPos.x, sliderH);
          if (Math.abs(state.h) < 0.04) state.h = state.h >= 0 ? 0.01 : -0.01;
          hand.roleTag = sliderH.valueText;
          hand.roleColor = sliderH.color;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vp, fn, pPx, qPx, qX, sliderX0, sliderH } = lay;
      const calc = getSecantAndDeriv();

      ML.drawCoordSystem(ctx, vp, theme, {
        title: `${fn.formula}   ·   Mittlere vs. lokale Änderungsrate (Jg. 11)`,
        piTicks: fn.piTicks
      });

      // 1. Optional: Ableitungsgraph f'(x) (gestrichelt) + grafisches-Differenzieren-Spur
      if (state.showDerivGraph) {
        ML.plotFunction(ctx, vp, fn.df, ML.hexToRgba(theme.deriv1, 0.72), { width: 2.0, dashed: true });
        if (state.tracePts.length > 0) {
          ML.clipViewport(ctx, vp, () => {
            ctx.fillStyle = ML.hexToRgba(theme.deriv1, 0.55);
            for (const pt of state.tracePts) {
              const p = vp.toPx(pt.x, pt.y);
              ctx.beginPath();
              ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        }
      }

      // 2. Hauptfunktion f(x)
      ML.plotFunction(ctx, vp, fn.f, theme.fn, { width: 3.1 });

      ML.clipViewport(ctx, vp, () => {
        // 3. Steigungsdreieck zwischen P und Q
        if (state.showTriangle && Math.abs(state.h) > 0.08) {
          const corner = vp.toPx(qX, calc.y0);
          ctx.fillStyle = ML.hexToRgba(theme.fn2, 0.12);
          ctx.beginPath();
          ctx.moveTo(pPx.x, pPx.y);
          ctx.lineTo(corner.x, corner.y);
          ctx.lineTo(qPx.x, qPx.y);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = ML.hexToRgba(theme.fn2, 0.8);
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(pPx.x, pPx.y);
          ctx.lineTo(corner.x, corner.y);
          ctx.lineTo(qPx.x, qPx.y);
          ctx.stroke();
          ctx.setLineDash([]);

          // Δx und Δy Beschriftung
          const midDxX = (pPx.x + corner.x) * 0.5;
          const midDyY = (corner.y + qPx.y) * 0.5;
          ctx.font = "650 11.5px ui-monospace, Consolas, monospace";
          ctx.fillStyle = theme.fn2;
          ctx.textAlign = "center";
          ctx.fillText(`Δx = h = ${ML.fmt(qX - state.x0, 2)}`, midDxX, corner.y + (qPx.y < corner.y ? 16 : -10));
          ctx.textAlign = qX >= state.x0 ? "left" : "right";
          ctx.fillText(`Δy = ${ML.fmt(fn.f(qX) - calc.y0, 2)}`, corner.x + (qX >= state.x0 ? 8 : -8), midDyY);
        }

        // 4. Sekante durch P und Q
        const secFn = (x) => calc.y0 + calc.mSec * (x - state.x0);
        ML.plotFunction(ctx, vp, secFn, theme.fn2, { width: 2.3 });

        // 5. Tangente & Normale (nur wenn differenzierbar)
        if (state.showTangent && !calc.isKink && Number.isFinite(calc.dfVal)) {
          const tanFn = (x) => calc.y0 + calc.dfVal * (x - state.x0);
          ML.plotFunction(ctx, vp, tanFn, theme.deriv1, { width: 2.6 });

          if (state.showNormal && Math.abs(calc.dfVal) > 0.04) {
            const normFn = (x) => calc.y0 - (1 / calc.dfVal) * (x - state.x0);
            ML.plotFunction(ctx, vp, normFn, theme.deriv2, { width: 1.9, dashed: true });
          }
        }

        // 6. Vertikale Verbindung zu (x0, f'(x0)) auf dem Ableitungsgraphen
        if (state.showDerivGraph && !calc.isKink && Number.isFinite(calc.dfVal)) {
          const dPx = vp.toPx(state.x0, calc.dfVal);
          ctx.strokeStyle = ML.hexToRgba(theme.deriv1, 0.45);
          ctx.lineWidth = 1.3;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(pPx.x, pPx.y);
          ctx.lineTo(dPx.x, dPx.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = theme.deriv1;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(dPx.x, dPx.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, dPx.x + 48, dPx.y, `f′(x₀) = ${ML.fmt(calc.dfVal, 2)}`, theme, theme.deriv1);
        }

        // Knick-Warnung bei f(x) = |x| an x0 = 0
        if (calc.isKink) {
          ML.drawPillLabel(
            ctx,
            pPx.x,
            pPx.y - 36,
            "Knickstelle: links m = −1 ≠ rechts m = +1 → nicht differenzierbar!",
            theme,
            theme.rose
          );
        }
      });

      // 7. Draggable Punkte P und Q
      ML.drawHandle(ctx, qPx.x, qPx.y, theme.fn2, theme, {
        radius: 8,
        hovered: state.hoverKeys.has("Q"),
        grabbed: state.handGrab[0] === "Q" || state.handGrab[1] === "Q" || state.pointerGrab === "Q",
        label: `Q(${ML.fmt(qX, 1)} | ${ML.fmt(fn.f(qX), 1)})`,
        labelDy: qPx.y < vp.box.y + 42 ? 24 : -22
      });

      ML.drawHandle(ctx, pPx.x, pPx.y, theme.fn, theme, {
        radius: 9,
        hovered: state.hoverKeys.has("P"),
        grabbed: state.handGrab[0] === "P" || state.handGrab[1] === "P" || state.pointerGrab === "P",
        label: `P(${ML.fmt(state.x0, 1)} | ${ML.fmt(calc.y0, 1)})`,
        labelDy: pPx.y > vp.box.y + vp.box.h - 46 ? -24 : 24
      });

      // Legende oben rechts im Koordinatensystem
      ctx.save();
      ctx.font = "600 11.5px -apple-system, sans-serif";
      ctx.textAlign = "right";
      let lx = vp.box.x + vp.box.w - 14;
      const ly = vp.box.y + 20;
      const leg = [
        { col: theme.fn, txt: "— f(x)" },
        { col: theme.fn2, txt: "— Sekante" },
        ...(state.showTangent ? [{ col: theme.deriv1, txt: "— Tangente" }] : []),
        ...(state.showDerivGraph ? [{ col: theme.deriv1, txt: "-- f′(x)" }] : [])
      ];
      for (let i = leg.length - 1; i >= 0; i--) {
        ctx.fillStyle = leg[i].col;
        ctx.fillText(leg[i].txt, lx, ly);
        lx -= ctx.measureText(leg[i].txt).width + 14;
      }
      ctx.restore();

      // 8. Pinch-Schieberegler
      ML.drawCanvasSlider(ctx, sliderX0, theme, {
        hovered: state.hoverKeys.has("sliderX0"),
        grabbed: state.handGrab[0] === "sliderX0" || state.handGrab[1] === "sliderX0" || state.pointerGrab === "sliderX0"
      });
      ML.drawCanvasSlider(ctx, sliderH, theme, {
        hovered: state.hoverKeys.has("sliderH"),
        grabbed: state.handGrab[0] === "sliderH" || state.handGrab[1] === "sliderH" || state.pointerGrab === "sliderH"
      });
    },

    getHudData() {
      const fn = getFn();
      const c = getSecantAndDeriv();
      const diff = Number.isFinite(c.dfVal) ? Math.abs(c.mSec - c.dfVal) : NaN;
      return {
        topic: "Differentialrechnung (Jg. 11)",
        grade: "E-Phase",
        formula: `${fn.formula}   ·   ${fn.derivFormula}`,
        metrics: [
          { label: "Sekante m_s (Δy/Δx)", value: ML.fmt(c.mSec, 3) },
          { label: "Tangente f′(x₀)", value: c.isKink ? "n. exist." : ML.fmt(c.dfVal, 3) },
          { label: "Schrittweite h", value: Math.abs(state.h) < 0.03 ? "→ 0" : ML.fmt(state.h, 2) },
          { label: "|m_s − f′(x₀)|", value: c.isKink ? "Knick!" : ML.fmt(diff, 3) }
        ],
        note: c.isKink
          ? "An der Knickstelle x₀ = 0 nähert sich die Sekante von rechts (+1) und von links (−1) verschiedenen Steigungen!"
          : "Ziehe Punkt Q per Pinch zu P (h → 0): Die orange Sekante geht sichtbar in die grüne Tangente über."
      };
    },

    getLiveExplanation() {
      const fn = getFn();
      const c = getSecantAndDeriv();
      if (c.isKink) {
        return `An der Knickstelle x₀ = 0 von f(x) = |x| ergibt h = ${ML.fmt(state.h, 2)} die Sekantensteigung ${ML.fmt(c.mSec, 2)}. Ziehe h über 0 ins Negative — die Steigung springt von +1 auf −1!`;
      }
      if (Math.abs(state.h) < 0.12) {
        return `Sehr kleines h = ${ML.fmt(state.h, 2)}: Sekantensteigung (${ML.fmt(c.mSec, 3)}) und lokale Änderungsrate f′(${ML.fmt(state.x0, 2)}) = ${ML.fmt(c.dfVal, 3)} stimmen nahezu exakt überein!`;
      }
      return `Aktuell bei ${fn.formula} an x₀ = ${ML.fmt(state.x0, 2)} mit h = ${ML.fmt(state.h, 2)}: mittlere Änderungsrate m_s = ${ML.fmt(c.mSec, 2)}, lokale Ableitung f′(x₀) = ${ML.fmt(c.dfVal, 2)}.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.dist2D(pt, lay.qPx) < 36) { state.pointerGrab = "Q"; this.onPointerMove(x, y); return true; }
      if (ML.dist2D(pt, lay.pPx) < 36) { state.pointerGrab = "P"; this.onPointerMove(x, y); return true; }
      if (ML.hitTestSlider(pt, lay.sliderX0, 24)) { state.pointerGrab = "sliderX0"; this.onPointerMove(x, y); return true; }
      if (ML.hitTestSlider(pt, lay.sliderH, 24)) { state.pointerGrab = "sliderH"; this.onPointerMove(x, y); return true; }
      return false;
    },

    onPointerMove(x) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      const { vp, fn, sliderX0, sliderH } = lay;
      if (state.pointerGrab === "P") {
        state.x0 = ML.clamp(vp.toMathX(x), fn.bounds[0] + 0.4, fn.bounds[1] - 0.4);
        if (fn.id === "abs" && Math.abs(state.x0) < 0.12) state.x0 = 0;
        recordTrace();
      } else if (state.pointerGrab === "Q") {
        const mx = ML.clamp(vp.toMathX(x), fn.bounds[0] + 0.15, fn.bounds[1] - 0.15);
        state.h = ML.clamp(mx - state.x0, -2.5, 2.5);
        if (Math.abs(state.h) < 0.04) state.h = state.h >= 0 ? 0.01 : -0.01;
      } else if (state.pointerGrab === "sliderX0") {
        state.x0 = ML.sliderValueFromX(x, sliderX0);
        if (fn.id === "abs" && Math.abs(state.x0) < 0.08) state.x0 = 0;
        recordTrace();
      } else if (state.pointerGrab === "sliderH") {
        state.h = ML.sliderValueFromX(x, sliderH);
        if (Math.abs(state.h) < 0.03) state.h = state.h >= 0 ? 0.01 : -0.01;
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      state.h = ML.clamp(state.h - Math.sign(deltaY) * 0.12, -2.4, 2.4);
    }
  };

  ML.modules["diff-basics"] = diffBasicsModule;
})(window);
