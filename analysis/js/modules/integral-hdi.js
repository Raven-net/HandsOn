/* ============================================================================
 * Modul 3.1: Ober-, Untersumme & Hauptsatz (HDI) (Q-Phase eA / LK)
 * - Eigenständige Darstellung für Untersumme U_n, Obersumme O_n, Mittelwertsumme M_n & Exakt
 * - Orientierter Flächeninhalt (blau/rot) vs. absoluter Flächeninhalt ∫|f|dx
 * - Synchroner 2. Graph für Integralfunktion I_a(x) = ∫_a^x f(t)dt & F(x) + C
 * - Direkte Pinch-Grenzen a und b auf der x-Achse + Regler für n und C
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const INTEGRANDS = [
    {
      id: "poly3",
      label: "¼x³ − x",
      formula: "f(x) = 0,25·x³ − x",
      antiFormula: "F(x) = (1/16)x⁴ − 0,5x²",
      f: (x) => 0.25 * x * x * x - x,
      F: (x) => 0.0625 * x ** 4 - 0.5 * x * x,
      bounds: [-3.4, 3.4, -2.6, 2.8],
      iBounds: [-2.8, 3.2],
      defA: -2.0,
      defB: 2.2,
      piTicks: false
    },
    {
      id: "quad",
      label: "0,4·x²",
      formula: "f(x) = 0,4·x²",
      antiFormula: "F(x) = (2/15)·x³",
      f: (x) => 0.4 * x * x,
      F: (x) => (0.4 / 3) * x ** 3,
      bounds: [-3.4, 3.8, -0.8, 4.6],
      iBounds: [-3.2, 5.2],
      defA: 0.0,
      defB: 2.8,
      piTicks: false
    },
    {
      id: "sin",
      label: "sin(x)",
      formula: "f(x) = sin(x)",
      antiFormula: "F(x) = −cos(x)",
      f: (x) => Math.sin(x),
      F: (x) => -Math.cos(x),
      bounds: [-Math.PI * 1.25, Math.PI * 1.25, -1.6, 1.6],
      iBounds: [-2.5, 2.8],
      defA: -Math.PI,
      defB: Math.PI,
      piTicks: true
    },
    {
      id: "exp",
      label: "e^(0,5x) − 1",
      formula: "f(x) = e^(0,5x) − 1",
      antiFormula: "F(x) = 2·e^(0,5x) − x",
      f: (x) => Math.exp(0.5 * x) - 1,
      F: (x) => 2 * Math.exp(0.5 * x) - x,
      bounds: [-3.2, 3.4, -1.4, 4.4],
      iBounds: [-2.4, 5.4],
      defA: -1.8,
      defB: 2.4,
      piTicks: false
    }
  ];

  const state = {
    fnIdx: 0,
    a: -2.0,
    b: 2.2,
    n: 8,
    constC: 0.0,
    sumMode: "lower", // "lower" (Untersumme U_n) | "upper" (Obersumme O_n) | "mid" (Mittelwertsumme M_n) | "exact"
    showHDI: true,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function getFn() {
    return INTEGRANDS[state.fnIdx];
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    const fn = getFn();
    state.a = fn.defA;
    state.b = fn.defB;
    state.n = 8;
    state.constC = 0.0;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function computeSums() {
    const fn = getFn();
    const lo = Math.min(state.a, state.b);
    const hi = Math.max(state.a, state.b);
    const sign = state.b >= state.a ? 1 : -1;
    const n = Math.max(2, Math.round(state.n));
    const dx = (hi - lo) / n;

    let uSum = 0;
    let oSum = 0;
    let mSum = 0;
    const rects = [];

    for (let i = 0; i < n; i++) {
      const x1 = lo + i * dx;
      const x2 = x1 + dx;
      let yMin = Infinity;
      let yMax = -Infinity;
      const samples = 10;
      for (let s = 0; s <= samples; s++) {
        const y = fn.f(x1 + (s / samples) * dx);
        if (y < yMin) yMin = y;
        if (y > yMax) yMax = y;
      }
      const yMid = fn.f(x1 + dx * 0.5);
      uSum += yMin * dx;
      oSum += yMax * dx;
      mSum += yMid * dx;
      rects.push({ x1, x2, yMin, yMax, yMid });
    }

    const exact = fn.F(state.b) - fn.F(state.a);
    const absArea = ML.simpson((x) => Math.abs(fn.f(x)), lo, hi, 140);

    return {
      uSum: uSum * sign,
      oSum: oSum * sign,
      mSum: mSum * sign,
      exact,
      absArea,
      rects,
      dx
    };
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 124;
    const totalH = Math.max(280, h - topY - 134);
    const totalW = Math.max(320, rightLimit - leftX);
    const fn = getFn();

    let vpF, vpI;
    if (state.showHDI) {
      const gap = 12;
      const h1 = Math.round((totalH - gap) * 0.56);
      const h2 = totalH - gap - h1;
      vpF = ML.createViewport({ x: leftX, y: topY, w: totalW, h: h1 }, fn.bounds[0], fn.bounds[1], fn.bounds[2], fn.bounds[3]);
      vpI = ML.createViewport({ x: leftX, y: topY + h1 + gap, w: totalW, h: h2 }, fn.bounds[0], fn.bounds[1], fn.iBounds[0], fn.iBounds[1]);
    } else {
      vpF = ML.createViewport({ x: leftX, y: topY, w: totalW, h: totalH }, fn.bounds[0], fn.bounds[1], fn.bounds[2], fn.bounds[3]);
      vpI = null;
    }

    const aPx = vpF.toPx(state.a, 0);
    const bPx = vpF.toPx(state.b, 0);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const gapS = 44;
    const sw = Math.min(260, Math.max(120, (availW - gapS) * 0.5));
    const sliderY = Math.min(h - 54, topY + totalH + 74);

    const sliderN = {
      id: "sliderN",
      x: sliderStart,
      y: sliderY,
      w: sw,
      min: 2,
      max: 60,
      step: 1,
      value: state.n,
      label: "Zerlegungszahl n (Streifen)",
      valueText: `n = ${Math.round(state.n)}`,
      color: "#34d399"
    };

    const sliderC = {
      id: "sliderC",
      x: sliderStart + sw + gapS,
      y: sliderY,
      w: sw,
      min: -2.2,
      max: 2.2,
      value: state.constC,
      label: "Stammfunktions-Konstante C",
      valueText: `C = ${ML.fmt(state.constC, 2)}`,
      color: "#fbbf24"
    };

    return { vpF, vpI, fn, aPx, bPx, sliderN, sliderC, leftX, topY, totalW, totalH };
  }

  const integralHdiModule = {
    id: "integral-hdi",
    name: "Riemann-Summen & Hauptsatz (HDI)",
    grade: "Q-Phase (eA)",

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
        { key: "Pinch auf a / b", val: "Integrationsgrenzen auf der x-Achse verschieben" },
        { key: "Pinch auf Regler n", val: "Streifenanzahl n erhöhen → U_n & O_n nähern sich" },
        { key: "Pinch auf Regler C", val: "Stammfunktion F(x) + C vertikal verschieben" }
      ];
    },

    getDockItems() {
      return [
        ...INTEGRANDS.map((fn, idx) => ({
          id: `ih-fn-${fn.id}`,
          label: fn.label,
          active: state.fnIdx === idx,
          action: (w, h) => {
            state.fnIdx = idx;
            resetMod(w, h);
          }
        })),
        { sep: true },
        { id: "ih-lower", label: "Untersumme", active: state.sumMode === "lower", action: () => { state.sumMode = "lower"; } },
        { id: "ih-upper", label: "Obersumme", active: state.sumMode === "upper", action: () => { state.sumMode = "upper"; } },
        { id: "ih-mid", label: "Mittelwertsumme", active: state.sumMode === "mid", action: () => { state.sumMode = "mid"; } },
        { id: "ih-ex", label: "Exakt", active: state.sumMode === "exact", action: () => { state.sumMode = "exact"; } },
        { id: "ih-hdi", label: "HDI", active: state.showHDI, action: () => { state.showHDI = !state.showHDI; } },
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
      const { vpF, fn, aPx, bPx, sliderN, sliderC } = lay;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (ML.dist2D(hand.pinchPos, bPx) < 42) {
              state.hoverKeys.add("b");
              hand.roleTag = "Pinch · Grenze b";
              hand.roleColor = theme.emerald;
            } else if (ML.dist2D(hand.pinchPos, aPx) < 42) {
              state.hoverKeys.add("a");
              hand.roleTag = "Pinch · Grenze a";
              hand.roleColor = theme.amber;
            } else if (ML.hitTestSlider(hand.pinchPos, sliderN)) {
              state.hoverKeys.add("sliderN");
              hand.roleTag = sliderN.label;
              hand.roleColor = sliderN.color;
            } else if (state.showHDI && ML.hitTestSlider(hand.pinchPos, sliderC)) {
              state.hoverKeys.add("sliderC");
              hand.roleTag = sliderC.label;
              hand.roleColor = sliderC.color;
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          if (ML.dist2D(hand.pinchPos, bPx) < 54) state.handGrab[s] = "b";
          else if (ML.dist2D(hand.pinchPos, aPx) < 54) state.handGrab[s] = "a";
          else if (ML.hitTestSlider(hand.pinchPos, sliderN, 30)) state.handGrab[s] = "sliderN";
          else if (state.showHDI && ML.hitTestSlider(hand.pinchPos, sliderC, 30)) state.handGrab[s] = "sliderC";
        }

        const g = state.handGrab[s];
        if (g === "a") {
          state.a = ML.clamp(vpF.toMathX(hand.pinchPos.x), fn.bounds[0] + 0.15, fn.bounds[1] - 0.15);
          hand.roleTag = `a = ${ML.fmt(state.a, 2)}`;
          hand.roleColor = theme.amber;
        } else if (g === "b") {
          state.b = ML.clamp(vpF.toMathX(hand.pinchPos.x), fn.bounds[0] + 0.15, fn.bounds[1] - 0.15);
          hand.roleTag = `b = ${ML.fmt(state.b, 2)}`;
          hand.roleColor = theme.emerald;
        } else if (g === "sliderN") {
          state.n = Math.round(ML.sliderValueFromX(hand.pinchPos.x, sliderN));
          hand.roleTag = `n = ${state.n}`;
          hand.roleColor = sliderN.color;
        } else if (g === "sliderC") {
          state.constC = ML.sliderValueFromX(hand.pinchPos.x, sliderC);
          if (Math.abs(state.constC) < 0.08) state.constC = 0;
          hand.roleTag = `C = ${ML.fmt(state.constC, 2)}`;
          hand.roleColor = sliderC.color;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vpF, vpI, fn, aPx, bPx, sliderN, sliderC, topY, totalH } = lay;
      const calc = computeSums();

      ML.drawCoordSystem(ctx, vpF, theme, {
        title: `Integrand ${fn.formula}   auf [${ML.fmt(state.a, 2)}; ${ML.fmt(state.b, 2)}]`,
        yLabel: "f(x)",
        piTicks: fn.piTicks
      });

      // 1. Exakte Fläche oder Rechtecksummen im oberen Graph
      if (state.sumMode === "exact") {
        ML.fillAreaUnder(ctx, vpF, fn.f, state.a, state.b, theme.areaPos, theme.areaNeg);
      } else {
        ML.clipViewport(ctx, vpF, () => {
          const y0 = vpF.toPxY(0);
          for (const r of calc.rects) {
            const x1 = vpF.toPxX(r.x1);
            const x2 = vpF.toPxX(r.x2);
            const rw = Math.max(1, x2 - x1);

            if (state.sumMode === "lower") {
              // Eigenständige Untersumme U_n (Minimum je Teilintervall)
              const pyU = vpF.toPxY(r.yMin);
              const uCol = r.yMin >= 0 ? theme.fn : theme.rose;
              ctx.fillStyle = ML.hexToRgba(uCol, 0.30);
              ctx.strokeStyle = ML.hexToRgba(uCol, 0.88);
              ctx.lineWidth = 1.4;
              ctx.fillRect(x1, Math.min(y0, pyU), rw, Math.abs(y0 - pyU));
              ctx.strokeRect(x1, Math.min(y0, pyU), rw, Math.abs(y0 - pyU));
            } else if (state.sumMode === "upper") {
              // Eigenständige Obersumme O_n (Maximum je Teilintervall)
              const pyO = vpF.toPxY(r.yMax);
              const oCol = r.yMax >= 0 ? theme.amber : theme.rose;
              ctx.fillStyle = ML.hexToRgba(oCol, 0.26);
              ctx.strokeStyle = ML.hexToRgba(oCol, 0.90);
              ctx.lineWidth = 1.4;
              ctx.fillRect(x1, Math.min(y0, pyO), rw, Math.abs(y0 - pyO));
              ctx.strokeRect(x1, Math.min(y0, pyO), rw, Math.abs(y0 - pyO));
            } else {
              // Mittelwertsumme M_n (Mittelpunkts-Rechtecke je Teilintervall)
              const pyM = vpF.toPxY(r.yMid);
              const mCol = r.yMid >= 0 ? theme.emerald : theme.rose;
              ctx.fillStyle = ML.hexToRgba(mCol, 0.28);
              ctx.strokeStyle = ML.hexToRgba(mCol, 0.90);
              ctx.lineWidth = 1.4;
              ctx.fillRect(x1, Math.min(y0, pyM), rw, Math.abs(y0 - pyM));
              ctx.strokeRect(x1, Math.min(y0, pyM), rw, Math.abs(y0 - pyM));
              // Mittelpunkt auf der Kurve markieren, wenn Streifen breit genug
              if (rw >= 10) {
                ctx.fillStyle = mCol;
                ctx.beginPath();
                ctx.arc((x1 + x2) * 0.5, pyM, 2.7, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        });
      }

      // 2. Hauptkurve f(x)
      ML.plotFunction(ctx, vpF, fn.f, theme.fn, { width: 3.0 });

      // Vertikale Begrenzungslinien für a und b
      ctx.save();
      ctx.strokeStyle = ML.hexToRgba(theme.amber, 0.55);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(aPx.x, topY + 6);
      ctx.lineTo(aPx.x, topY + totalH - 6);
      ctx.stroke();

      ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.65);
      ctx.beginPath();
      ctx.moveTo(bPx.x, topY + 6);
      ctx.lineTo(bPx.x, topY + totalH - 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 3. Synchroner HDI-Graph: Integralfunktion I_a(x) und F(x) + C
      if (state.showHDI && vpI) {
        ML.drawCoordSystem(ctx, vpI, theme, {
          title: `Hauptsatz (HDI): Integralfunktion I_a(x) = ∫_a^x f(t) dt   (I_a′(x) = f(x))`,
          yLabel: "I_a(x)",
          piTicks: fn.piTicks
        });

        const Fa = fn.F(state.a);
        const Ia = (x) => fn.F(x) - Fa;
        const Fshift = (x) => Ia(x) + state.constC;

        // Verschobene Stammfunktion F(x) + C (wenn C != 0)
        if (Math.abs(state.constC) > 0.04) {
          ML.plotFunction(ctx, vpI, Fshift, theme.amber, { width: 2.0, dashed: true });
        }
        // Integralfunktion I_a(x)
        ML.plotFunction(ctx, vpI, Ia, theme.emerald, { width: 2.9 });

        // Punkt (a | 0) — Nullstelle der Integralfunktion
        const iaZero = vpI.toPx(state.a, 0);
        // Punkt (b | I_a(b)) mit lokaler Tangente der Steigung f(b)!
        const ibVal = Ia(state.b);
        const ibPx = vpI.toPx(state.b, ibVal);

        ML.clipViewport(ctx, vpI, () => {
          const slopeB = fn.f(state.b);
          ML.plotFunction(ctx, vpI, (x) => ibVal + slopeB * (x - state.b), theme.fn, {
            width: 2.1,
            xFrom: state.b - 0.85,
            xTo: state.b + 0.85
          });

          ctx.fillStyle = theme.amber;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(iaZero.x, iaZero.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, iaZero.x, iaZero.y + 18, "I_a(a) = 0", theme, theme.amber);

          ctx.fillStyle = theme.emerald;
          ctx.beginPath();
          ctx.arc(ibPx.x, ibPx.y, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, ibPx.x + 58, ibPx.y - 16, `I_a(b) = ${ML.fmt(ibVal, 2)}`, theme, theme.emerald);
        });
      }

      // 4. Draggable Grenzen a und b direkt auf der x-Achse
      ML.drawHandle(ctx, aPx.x, aPx.y, theme.amber, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("a"),
        grabbed: state.handGrab[0] === "a" || state.handGrab[1] === "a" || state.pointerGrab === "a",
        label: `a = ${ML.fmt(state.a, 2)}`,
        labelDy: 22
      });

      ML.drawHandle(ctx, bPx.x, bPx.y, theme.emerald, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("b"),
        grabbed: state.handGrab[0] === "b" || state.handGrab[1] === "b" || state.pointerGrab === "b",
        label: `b = ${ML.fmt(state.b, 2)}`,
        labelDy: -22
      });

      // 5. Pinch-Regler
      ML.drawCanvasSlider(ctx, sliderN, theme, {
        hovered: state.hoverKeys.has("sliderN"),
        grabbed: state.handGrab[0] === "sliderN" || state.handGrab[1] === "sliderN" || state.pointerGrab === "sliderN"
      });
      if (state.showHDI) {
        ML.drawCanvasSlider(ctx, sliderC, theme, {
          hovered: state.hoverKeys.has("sliderC"),
          grabbed: state.handGrab[0] === "sliderC" || state.handGrab[1] === "sliderC" || state.pointerGrab === "sliderC"
        });
      }
    },

    getHudData() {
      const fn = getFn();
      const c = computeSums();
      return {
        topic: "Riemann & Hauptsatz (HDI)",
        grade: "Q-Phase (eA)",
        formula: `∫_a^b f(x) dx = F(b) − F(a)   ·   ${fn.antiFormula}`,
        metrics:
          state.sumMode === "mid"
            ? [
                { label: "Exaktes Integral", value: ML.fmt(c.exact, 3) },
                { label: "Fläche ∫|f|dx", value: ML.fmt(c.absArea, 3) },
                { label: `Mittelwertsumme M_${Math.round(state.n)}`, value: ML.fmt(c.mSum, 3) },
                { label: "Abweichung |M_n − ∫|", value: ML.fmt(Math.abs(c.mSum - c.exact), 4) }
              ]
            : [
                { label: "Exaktes Integral", value: ML.fmt(c.exact, 3) },
                { label: "Fläche ∫|f|dx", value: ML.fmt(c.absArea, 3) },
                { label: `Untersumme U_${Math.round(state.n)}`, value: ML.fmt(c.uSum, 3) },
                { label: `Obersumme O_${Math.round(state.n)}`, value: ML.fmt(c.oSum, 3) }
              ],
        note:
          state.sumMode === "mid"
            ? `Mittelwertsumme M_${Math.round(state.n)} = ${ML.fmt(c.mSum, 3)} nutzt den Funktionswert in jeder Streifenmitte — sie nähert das Integral deutlich schneller an als U_n und O_n!`
            : `Differenz O_n − U_n = ${ML.fmt(Math.abs(c.oSum - c.uSum), 3)}: Erhöhe n per Pinch — Unter-, Ober- und Mittelwertsumme konvergieren gegen das exakte Integral!`
      };
    },

    getLiveExplanation() {
      const c = computeSums();
      const modeName =
        state.sumMode === "lower"
          ? `Untersumme U_${Math.round(state.n)} = ${ML.fmt(c.uSum, 2)}`
          : state.sumMode === "upper"
            ? `Obersumme O_${Math.round(state.n)} = ${ML.fmt(c.oSum, 2)}`
            : state.sumMode === "mid"
              ? `Mittelwertsumme M_${Math.round(state.n)} = ${ML.fmt(c.mSum, 2)} (Abweichung: ${ML.fmt(Math.abs(c.mSum - c.exact), 3)})`
              : `Exaktes Integral ∫f(x)dx = ${ML.fmt(c.exact, 2)}`;
      const diffArea = Math.abs(c.absArea - Math.abs(c.exact));
      if (diffArea > 0.12) {
        return `${modeName} · Achtung Vorzeichenwechsel in [${ML.fmt(state.a, 2)}; ${ML.fmt(state.b, 2)}]: Integral = ${ML.fmt(c.exact, 2)}, geometrische Fläche ∫|f|dx = ${ML.fmt(c.absArea, 2)}!`;
      }
      return `Aktive Ansicht: ${modeName} (exaktes Integral: ${ML.fmt(c.exact, 2)}). Die Tangentensteigung von I_a bei b ist f(b) = ${ML.fmt(getFn().f(state.b), 2)}.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.dist2D(pt, lay.bPx) < 36) { state.pointerGrab = "b"; this.onPointerMove(x, y); return true; }
      if (ML.dist2D(pt, lay.aPx) < 36) { state.pointerGrab = "a"; this.onPointerMove(x, y); return true; }
      if (ML.hitTestSlider(pt, lay.sliderN, 22)) { state.pointerGrab = "sliderN"; this.onPointerMove(x, y); return true; }
      if (state.showHDI && ML.hitTestSlider(pt, lay.sliderC, 22)) { state.pointerGrab = "sliderC"; this.onPointerMove(x, y); return true; }
      return false;
    },

    onPointerMove(x) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "a") {
        state.a = ML.clamp(lay.vpF.toMathX(x), lay.fn.bounds[0] + 0.15, lay.fn.bounds[1] - 0.15);
      } else if (state.pointerGrab === "b") {
        state.b = ML.clamp(lay.vpF.toMathX(x), lay.fn.bounds[0] + 0.15, lay.fn.bounds[1] - 0.15);
      } else if (state.pointerGrab === "sliderN") {
        state.n = Math.round(ML.sliderValueFromX(x, lay.sliderN));
      } else if (state.pointerGrab === "sliderC") {
        state.constC = ML.sliderValueFromX(x, lay.sliderC);
        if (Math.abs(state.constC) < 0.08) state.constC = 0;
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      state.n = ML.clamp(Math.round(state.n - Math.sign(deltaY) * 2), 2, 60);
    }
  };

  ML.modules["integral-hdi"] = integralHdiModule;
})(window);
