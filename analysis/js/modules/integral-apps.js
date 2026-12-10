/* ============================================================================
 * Modul 3.2: Fläche zwischen Graphen, Mittelwert & Uneigentliche Integrale (eA)
 * - Modus 1: Fläche zwischen f(x) und g(x) (inkl. automatischer Schnittpunkte)
 * - Modus 2: Mittelwert einer Funktion ȳ = (1/(b-a))∫f(x)dx (flächengleiches Rechteck)
 * - Modus 3: Uneigentliche Integrale (Typ 1: ∫_1^z 1/x^p dx & e^-kx, Typ 2: Polstelle)
 *            inkl. Live-Konvergenz-Diagramm A(z) bzw. A(ε)!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    mode: "improper", // "between" | "mean" | "improper"
    // Between-Modus
    a: -1.8,
    b: 2.2,
    gSlope: 0.45,
    gOffset: 0.5,
    // Mean-Modus
    mA: 0.3,
    mB: 4.8,
    // Improper-Modus
    impType: "power", // "power" (1/x^p auf [1,z]) | "exp" (e^-kx auf [0,z]) | "pole" (1/x^p auf [eps,1])
    pExp: 2.0,
    zMax: 8.0,
    eps: 0.08,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function fBetween(x) { return 2.8 - 0.45 * x * x; }
  function gBetween(x) { return state.gSlope * x + state.gOffset; }
  function fMean(x) { return 1.85 + 1.25 * Math.sin(x * 1.05) + 0.12 * x; }

  // Schnittpunkte von 2.8 - 0.45 x² = m x + t  =>  0.45 x² + m x + (t - 2.8) = 0
  function getIntersections() {
    const A = 0.45, B = state.gSlope, C = state.gOffset - 2.8;
    const disc = B * B - 4 * A * C;
    if (disc < 0) return [];
    const s = Math.sqrt(disc);
    const x1 = (-B - s) / (2 * A);
    const x2 = (-B + s) / (2 * A);
    return Math.abs(x2 - x1) < 1e-4 ? [x1] : [x1, x2];
  }

  function evalImproperArea(boundVal) {
    const p = state.pExp;
    if (state.impType === "exp") {
      const k = Math.max(0.25, p * 0.5);
      return (1 - Math.exp(-k * boundVal)) / k;
    }
    if (state.impType === "power") {
      if (Math.abs(p - 1) < 0.015) return Math.log(boundVal);
      return (Math.pow(boundVal, 1 - p) - 1) / (1 - p);
    }
    // pole: int_eps^1 x^(-p) dx
    if (Math.abs(p - 1) < 0.015) return -Math.log(boundVal);
    return (1 - Math.pow(boundVal, 1 - p)) / (1 - p);
  }

  function getImproperLimit() {
    const p = state.pExp;
    if (state.impType === "exp") {
      const k = Math.max(0.25, p * 0.5);
      return { converges: true, limit: 1 / k, label: `Konvergent → ${ML.fmt(1 / k, 2)}` };
    }
    if (state.impType === "power") {
      if (p > 1.015) {
        const lim = 1 / (p - 1);
        return { converges: true, limit: lim, label: `Konvergent (p > 1) → ${ML.fmt(lim, 2)}` };
      }
      return { converges: false, limit: Infinity, label: "Divergent (p ≤ 1) → +∞" };
    }
    // pole
    if (p < 0.985) {
      const lim = 1 / (1 - p);
      return { converges: true, limit: lim, label: `Konvergent (p < 1) → ${ML.fmt(lim, 2)}` };
    }
    return { converges: false, limit: Infinity, label: "Divergent (p ≥ 1) → +∞" };
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.a = -1.8;
    state.b = 2.2;
    state.gSlope = 0.45;
    state.gOffset = 0.5;
    state.mA = 0.3;
    state.mB = 4.8;
    state.pExp = state.impType === "pole" ? 0.5 : 2.0;
    state.zMax = 8.0;
    state.eps = 0.08;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 126;
    const totalH = Math.max(260, h - topY - 134);
    const totalW = Math.max(320, rightLimit - leftX);
    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const gapS = 42;
    const sw = Math.min(265, Math.max(120, (availW - gapS) * 0.5));
    const sliderY = Math.min(h - 54, topY + totalH + 74);

    if (state.mode === "between") {
      const vp = ML.createViewport({ x: leftX, y: topY, w: totalW, h: totalH }, -3.6, 3.6, -2.0, 4.0);
      const aPx = vp.toPx(state.a, 0);
      const bPx = vp.toPx(state.b, 0);
      const sliders = [
        { id: "slSlope", x: sliderStart, y: sliderY, w: sw, min: -1.4, max: 1.4, value: state.gSlope, label: "Steigung m von g(x)", valueText: `m = ${ML.fmt(state.gSlope, 2)}`, color: "#f97316" },
        { id: "slOff", x: sliderStart + sw + gapS, y: sliderY, w: sw, min: -1.2, max: 2.2, value: state.gOffset, label: "Achsenabschnitt t", valueText: `t = ${ML.fmt(state.gOffset, 2)}`, color: "#a78bfa" }
      ];
      return { vp, vpSub: null, aPx, bPx, sliders };
    }

    if (state.mode === "mean") {
      const vp = ML.createViewport({ x: leftX, y: topY, w: totalW, h: totalH }, -0.4, 6.2, -0.4, 4.4);
      const aPx = vp.toPx(state.mA, 0);
      const bPx = vp.toPx(state.mB, 0);
      const sliders = [
        { id: "slMA", x: sliderStart, y: sliderY, w: sw, min: 0.0, max: 5.5, value: state.mA, label: "Untere Grenze a", valueText: `a = ${ML.fmt(state.mA, 2)}`, color: "#fbbf24" },
        { id: "slMB", x: sliderStart + sw + gapS, y: sliderY, w: sw, min: 0.5, max: 5.9, value: state.mB, label: "Obere Grenze b", valueText: `b = ${ML.fmt(state.mB, 2)}`, color: "#34d399" }
      ];
      return { vp, vpSub: null, aPx, bPx, sliders };
    }

    // Improper mode: links Hauptgraph f(x), rechts Konvergenz-Chart A(z)
    const splitGap = 14;
    const wMain = Math.round((totalW - splitGap) * 0.62);
    const wSub = totalW - splitGap - wMain;

    let vp, vpSub, zPx;
    if (state.impType === "pole") {
      vp = ML.createViewport({ x: leftX, y: topY, w: wMain, h: totalH }, -0.1, 1.35, -0.4, 6.5);
      vpSub = ML.createViewport({ x: leftX + wMain + splitGap, y: topY, w: wSub, h: totalH }, 0, 1.0, 0, 5.2);
      zPx = vp.toPx(state.eps, 0);
    } else {
      const xHi = state.impType === "exp" ? 12 : 16;
      vp = ML.createViewport({ x: leftX, y: topY, w: wMain, h: totalH }, -0.5, xHi, -0.25, 1.5);
      vpSub = ML.createViewport({ x: leftX + wMain + splitGap, y: topY, w: wSub, h: totalH }, state.impType === "exp" ? 0 : 1, xHi, 0, 4.5);
      zPx = vp.toPx(ML.clamp(state.zMax, 1, xHi), 0);
    }

    const sliders = [];
    if (state.impType === "pole") {
      sliders.push({ id: "slP", x: sliderStart, y: sliderY, w: sw, min: 0.25, max: 1.5, value: state.pExp, label: "Exponent p in 1/xᵖ (krit. p=1)", valueText: `p = ${ML.fmt(state.pExp, 2)}`, color: "#a78bfa" });
      sliders.push({ id: "slEps", x: sliderStart + sw + gapS, y: sliderY, w: sw, min: 0.005, max: 0.6, value: state.eps, label: "Pol-Abstand ε → 0⁺", valueText: `ε = ${ML.fmt(state.eps, 3)}`, color: "#34d399" });
    } else {
      const isExp = state.impType === "exp";
      sliders.push({
        id: "slP",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: isExp ? 0.5 : 0.4,
        max: isExp ? 3.2 : 3.0,
        value: state.pExp,
        label: isExp ? "Faktor k in e^(−kx)" : "Exponent p in 1/xᵖ (krit. p=1)",
        valueText: isExp ? `k = ${ML.fmt(state.pExp * 0.5, 2)}` : `p = ${ML.fmt(state.pExp, 2)}`,
        color: "#a78bfa"
      });
      sliders.push({
        id: "slZ",
        x: sliderStart + sw + gapS,
        y: sliderY,
        w: sw,
        min: isExp ? 0.5 : 1.5,
        max: isExp ? 12 : 16,
        value: state.zMax,
        label: "Variable Grenze z → ∞",
        valueText: `z = ${ML.fmt(state.zMax, 1)}`,
        color: "#34d399"
      });
    }

    return { vp, vpSub, aPx: null, bPx: zPx, sliders };
  }

  const integralAppsModule = {
    id: "integral-apps",
    name: "Flächen, Mittelwert & Uneigentl.",
    grade: "Q-Phase (eA / LK)",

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
      if (state.mode === "improper") {
        return [
          { key: "Pinch auf z / ε", val: "Grenze Richtung ∞ (bzw. Polstelle 0) ziehen" },
          { key: "Pinch auf Regler p", val: "Konvergenzgrenze p = 1 live überschreiten" },
          { key: "Pinch oben", val: "Fläche zw. Graphen, Mittelwert & Uneigentl." }
        ];
      }
      return [
        { key: "Pinch auf a / b", val: "Intervallgrenzen direkt auf der x-Achse ziehen" },
        { key: "Pinch auf Regler", val: "Gerade g(x) kippen oder Intervall justieren" },
        { key: "Pinch oben", val: "Modus wechseln oder auf Schnittpunkte rasten" }
      ];
    },

    getDockItems() {
      const items = [
        { id: "ia-bet", label: "Zwischen Graphen", active: state.mode === "between", action: () => { state.mode = "between"; } },
        { id: "ia-mean", label: "Mittelwert ȳ", active: state.mode === "mean", action: () => { state.mode = "mean"; } },
        { id: "ia-imp", label: "Uneigentlich (eA)", active: state.mode === "improper", action: () => { state.mode = "improper"; } },
        { sep: true }
      ];

      if (state.mode === "between") {
        items.push({
          id: "ia-snap",
          label: "Auf Schnittpunkte",
          active: false,
          action: () => {
            const pts = getIntersections();
            if (pts.length === 2) { state.a = pts[0]; state.b = pts[1]; }
          }
        });
      } else if (state.mode === "improper") {
        items.push(
          { id: "ia-pow", label: "∫₁^∞ 1/xᵖ", active: state.impType === "power", action: () => { state.impType = "power"; state.pExp = 2.0; state.zMax = 10; } },
          { id: "ia-exp", label: "∫₀^∞ e⁻ᵏˣ", active: state.impType === "exp", action: () => { state.impType = "exp"; state.pExp = 1.4; state.zMax = 8; } },
          { id: "ia-pole", label: "Pol ∫₀¹ 1/xᵖ", active: state.impType === "pole", action: () => { state.impType = "pole"; state.pExp = 0.5; state.eps = 0.08; } }
        );
      }

      items.push({ sep: true }, { id: "reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) });
      return items;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const { vp, aPx, bPx, sliders } = lay;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (bPx && ML.dist2D(hand.pinchPos, bPx) < 42) {
              state.hoverKeys.add("b");
              hand.roleTag = state.mode === "improper" ? (state.impType === "pole" ? "Pinch · ε → 0⁺" : "Pinch · z → ∞") : "Pinch · Grenze b";
              hand.roleColor = theme.emerald;
            } else if (aPx && ML.dist2D(hand.pinchPos, aPx) < 42) {
              state.hoverKeys.add("a");
              hand.roleTag = "Pinch · Grenze a";
              hand.roleColor = theme.amber;
            } else {
              for (const sl of sliders) {
                if (ML.hitTestSlider(hand.pinchPos, sl)) {
                  state.hoverKeys.add(sl.id);
                  hand.roleTag = sl.label;
                  hand.roleColor = sl.color;
                  break;
                }
              }
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          if (bPx && ML.dist2D(hand.pinchPos, bPx) < 54) state.handGrab[s] = "b";
          else if (aPx && ML.dist2D(hand.pinchPos, aPx) < 54) state.handGrab[s] = "a";
          else {
            for (const sl of sliders) {
              if (ML.hitTestSlider(hand.pinchPos, sl, 30)) { state.handGrab[s] = sl.id; break; }
            }
          }
        }

        const g = state.handGrab[s];
        if (g === "a") {
          if (state.mode === "between") state.a = ML.clamp(vp.toMathX(hand.pinchPos.x), -3.4, 3.4);
          else if (state.mode === "mean") state.mA = ML.clamp(vp.toMathX(hand.pinchPos.x), 0, state.mB - 0.35);
          hand.roleTag = `a = ${ML.fmt(state.mode === "between" ? state.a : state.mA, 2)}`;
          hand.roleColor = theme.amber;
        } else if (g === "b") {
          if (state.mode === "between") state.b = ML.clamp(vp.toMathX(hand.pinchPos.x), -3.4, 3.4);
          else if (state.mode === "mean") state.mB = ML.clamp(vp.toMathX(hand.pinchPos.x), state.mA + 0.35, 6.0);
          else if (state.impType === "pole") state.eps = ML.clamp(vp.toMathX(hand.pinchPos.x), 0.005, 0.7);
          else state.zMax = ML.clamp(vp.toMathX(hand.pinchPos.x), state.impType === "exp" ? 0.5 : 1.3, state.impType === "exp" ? 12 : 16);
          hand.roleTag = state.mode === "improper" ? (state.impType === "pole" ? `ε = ${ML.fmt(state.eps, 3)}` : `z = ${ML.fmt(state.zMax, 1)}`) : `b = ${ML.fmt(state.mode === "between" ? state.b : state.mB, 2)}`;
          hand.roleColor = theme.emerald;
        } else {
          const sl = sliders.find((x) => x.id === g);
          if (sl) {
            const val = ML.sliderValueFromX(hand.pinchPos.x, sl);
            if (g === "slSlope") state.gSlope = val;
            else if (g === "slOff") state.gOffset = val;
            else if (g === "slMA") state.mA = Math.min(val, state.mB - 0.35);
            else if (g === "slMB") state.mB = Math.max(val, state.mA + 0.35);
            else if (g === "slP") {
              state.pExp = Math.abs(val - 1.0) < 0.05 ? 1.0 : val;
            } else if (g === "slZ") state.zMax = val;
            else if (g === "slEps") state.eps = val;
            hand.roleTag = sl.valueText;
            hand.roleColor = sl.color;
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vp, vpSub, aPx, bPx, sliders } = lay;

      if (state.mode === "between") {
        ML.drawCoordSystem(ctx, vp, theme, { title: "Fläche zwischen f(x) = 2,8 − 0,45x²  und  g(x) = m·x + t" });
        ML.fillAreaBetween(ctx, vp, fBetween, gBetween, state.a, state.b, theme.areaPos, theme.areaNeg);
        ML.plotFunction(ctx, vp, fBetween, theme.fn, { width: 3.0 });
        ML.plotFunction(ctx, vp, gBetween, theme.fn2, { width: 2.6 });

        const inters = getIntersections();
        ML.clipViewport(ctx, vp, () => {
          for (let i = 0; i < inters.length; i++) {
            const sx = inters[i];
            const p = vp.toPx(sx, fBetween(sx));
            ctx.fillStyle = theme.amber;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ML.drawPillLabel(ctx, p.x, p.y - 20, `S${i + 1}(${ML.fmt(sx, 2)})`, theme, theme.amber);
          }
        });

        ML.drawHandle(ctx, aPx.x, aPx.y, theme.amber, theme, { radius: 8.5, hovered: state.hoverKeys.has("a"), grabbed: state.handGrab[0] === "a" || state.handGrab[1] === "a" || state.pointerGrab === "a", label: `a = ${ML.fmt(state.a, 2)}`, labelDy: 22 });
        ML.drawHandle(ctx, bPx.x, bPx.y, theme.emerald, theme, { radius: 8.5, hovered: state.hoverKeys.has("b"), grabbed: state.handGrab[0] === "b" || state.handGrab[1] === "b" || state.pointerGrab === "b", label: `b = ${ML.fmt(state.b, 2)}`, labelDy: -22 });
      } else if (state.mode === "mean") {
        ML.drawCoordSystem(ctx, vp, theme, { title: "Mittelwert einer Funktion: ȳ = (1 / (b − a)) · ∫_a^b f(x) dx" });
        const area = ML.simpson(fMean, state.mA, state.mB, 100);
        const yMean = area / Math.max(0.05, state.mB - state.mA);

        ML.fillAreaUnder(ctx, vp, fMean, state.mA, state.mB, theme.areaPos, theme.areaNeg);

        // Flächengleiches Mittelwert-Rechteck
        ML.clipViewport(ctx, vp, () => {
          const x1 = vp.toPxX(state.mA);
          const x2 = vp.toPxX(state.mB);
          const y0 = vp.toPxY(0);
          const ym = vp.toPxY(yMean);
          ctx.fillStyle = theme.areaAmber;
          ctx.strokeStyle = theme.amber;
          ctx.lineWidth = 2.4;
          ctx.fillRect(x1, ym, x2 - x1, y0 - ym);
          ctx.strokeRect(x1, ym, x2 - x1, y0 - ym);

          ML.drawPillLabel(ctx, (x1 + x2) * 0.5, ym - 16, `Mittelwert ȳ = ${ML.fmt(yMean, 2)}`, theme, theme.amber);
        });

        ML.plotFunction(ctx, vp, fMean, theme.fn, { width: 3.1 });
        ML.drawHandle(ctx, aPx.x, aPx.y, theme.amber, theme, { radius: 8.5, hovered: state.hoverKeys.has("a"), grabbed: state.handGrab[0] === "a" || state.handGrab[1] === "a" || state.pointerGrab === "a", label: `a = ${ML.fmt(state.mA, 2)}`, labelDy: 22 });
        ML.drawHandle(ctx, bPx.x, bPx.y, theme.emerald, theme, { radius: 8.5, hovered: state.hoverKeys.has("b"), grabbed: state.handGrab[0] === "b" || state.handGrab[1] === "b" || state.pointerGrab === "b", label: `b = ${ML.fmt(state.mB, 2)}`, labelDy: 22 });
      } else {
        // Uneigentliche Integrale (links Graph, rechts Grenzwertverlauf A(z) / A(eps))
        const limInfo = getImproperLimit();
        const isPole = state.impType === "pole";
        const isExp = state.impType === "exp";
        const k = Math.max(0.25, state.pExp * 0.5);
        const fn = isExp
          ? (x) => (x >= -0.01 ? Math.exp(-k * x) : NaN)
          : (x) => (x > 0.002 ? Math.pow(x, -state.pExp) : NaN);

        const titleLeft = isExp
          ? `Uneigentliches Integral (Typ 1): f(x) = e^(−${ML.fmt(k, 2)}x) auf [0; z]`
          : isPole
            ? `Polstelle (Typ 2): f(x) = 1 / x^${ML.fmt(state.pExp, 2)} auf [ε; 1]`
            : `Uneigentliches Integral (Typ 1): f(x) = 1 / x^${ML.fmt(state.pExp, 2)} auf [1; z]`;

        ML.drawCoordSystem(ctx, vp, theme, { title: titleLeft });

        const lo = isPole ? state.eps : isExp ? 0 : 1;
        const hi = isPole ? 1 : state.zMax;
        ML.fillAreaUnder(ctx, vp, fn, lo, hi, limInfo.converges ? theme.areaGreen : theme.areaNeg, theme.areaNeg);
        ML.plotFunction(ctx, vp, fn, theme.fn, { width: 3.0 });

        // Polstelle / Grenze hervorheben
        ML.clipViewport(ctx, vp, () => {
          const bLineX = vp.toPxX(isPole ? state.eps : state.zMax);
          ctx.strokeStyle = theme.emerald;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(bLineX, vp.box.y);
          ctx.lineTo(bLineX, vp.box.y + vp.box.h);
          ctx.stroke();
          ctx.setLineDash([]);
        });

        ML.drawHandle(ctx, bPx.x, bPx.y, theme.emerald, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("b"),
          grabbed: state.handGrab[0] === "b" || state.handGrab[1] === "b" || state.pointerGrab === "b",
          label: isPole ? `ε = ${ML.fmt(state.eps, 3)}` : `z = ${ML.fmt(state.zMax, 1)}`,
          labelDy: -22
        });

        // Rechtes Konvergenz-Diagramm A(z) bzw. A(ε)
        ML.drawCoordSystem(ctx, vpSub, theme, {
          title: isPole ? "Fläche A(ε) für ε → 0⁺" : "Fläche A(z) für z → ∞",
          xLabel: isPole ? "ε" : "z",
          yLabel: "A"
        });

        const areaFn = (t) => evalImproperArea(Math.max(isPole ? 0.004 : isExp ? 0.01 : 1.0, t));
        ML.plotFunction(ctx, vpSub, areaFn, limInfo.converges ? theme.emerald : theme.rose, { width: 2.8 });

        if (limInfo.converges && Number.isFinite(limInfo.limit)) {
          ML.plotFunction(ctx, vpSub, () => limInfo.limit, theme.amber, { width: 1.8, dashed: true });
          ML.clipViewport(ctx, vpSub, () => {
            const ly = vpSub.toPxY(limInfo.limit);
            if (ly > vpSub.box.y + 18 && ly < vpSub.box.y + vpSub.box.h - 14) {
              ML.drawPillLabel(ctx, vpSub.box.x + vpSub.box.w * 0.55, ly - 14, `Grenzwert = ${ML.fmt(limInfo.limit, 2)}`, theme, theme.amber);
            }
          });
        }

        // Aktueller Punkt auf A(z)
        const curArg = isPole ? state.eps : state.zMax;
        const curVal = evalImproperArea(curArg);
        ML.clipViewport(ctx, vpSub, () => {
          const pt = vpSub.toPx(curArg, curVal);
          ctx.fillStyle = limInfo.converges ? theme.emerald : theme.rose;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, ML.clamp(pt.y, vpSub.box.y + 8, vpSub.box.y + vpSub.box.h - 8), 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        ML.drawPillLabel(
          ctx,
          vp.box.x + vp.box.w * 0.5,
          vp.box.y + 42,
          limInfo.label,
          theme,
          limInfo.converges ? theme.emerald : theme.rose
        );
      }

      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.handGrab[0] === sl.id || state.handGrab[1] === sl.id || state.pointerGrab === sl.id
        });
      }
    },

    getHudData() {
      if (state.mode === "between") {
        const diffInt = ML.simpson((x) => fBetween(x) - gBetween(x), state.a, state.b, 120);
        const absArea = ML.simpson((x) => Math.abs(fBetween(x) - gBetween(x)), Math.min(state.a, state.b), Math.max(state.a, state.b), 120);
        const inters = getIntersections();
        return {
          topic: "Fläche zwischen Graphen",
          grade: "Q-Phase (eA)",
          formula: "A = ∫_a^b |f(x) − g(x)| dx",
          metrics: [
            { label: "Eingeschl. Fläche A", value: ML.fmt(absArea, 3) },
            { label: "Differenzintegral", value: ML.fmt(diffInt, 3) },
            { label: "Schnittstellen", value: inters.length === 2 ? `${ML.fmt(inters[0], 1)} ; ${ML.fmt(inters[1], 1)}` : "keine 2" },
            { label: "Intervall [a; b]", value: `[${ML.fmt(state.a, 1)}; ${ML.fmt(state.b, 1)}]` }
          ],
          note: "Wenn sich f und g innerhalb von [a; b] schneiden, wechselt f(x) − g(x) das Vorzeichen: Beträge abschnittsweise addieren!"
        };
      }
      if (state.mode === "mean") {
        const area = ML.simpson(fMean, state.mA, state.mB, 100);
        const yMean = area / Math.max(0.05, state.mB - state.mA);
        return {
          topic: "Mittelwert einer Funktion",
          grade: "Q-Phase (eA)",
          formula: "ȳ = (1 / (b − a)) · ∫_a^b f(x) dx",
          metrics: [
            { label: "Mittelwert ȳ", value: ML.fmt(yMean, 3) },
            { label: "Integralfläche", value: ML.fmt(area, 3) },
            { label: "Intervallbreite", value: ML.fmt(state.mB - state.mA, 2) },
            { label: "Rechteck (b−a)·ȳ", value: ML.fmt((state.mB - state.mA) * yMean, 3) }
          ],
          note: "Das goldene Rechteck mit Höhe ȳ besitzt exakt dieselbe Fläche wie die blaue Kurve über [a; b]."
        };
      }
      const limInfo = getImproperLimit();
      const isPole = state.impType === "pole";
      const curA = evalImproperArea(isPole ? state.eps : state.zMax);
      return {
        topic: "Uneigentliche Integrale",
        grade: "Q-Phase (eA / LK)",
        formula: isPole
          ? "lim_{ε→0⁺} ∫_ε^1 x^(−p) dx"
          : state.impType === "exp"
            ? "lim_{z→∞} ∫_0^z e^(−kx) dx = 1/k"
            : "lim_{z→∞} ∫_1^z x^(−p) dx = 1/(p−1)",
        metrics: [
          { label: isPole ? "A(ε) aktuell" : "A(z) aktuell", value: ML.fmt(curA, 3) },
          { label: "Grenzwert", value: limInfo.converges ? ML.fmt(limInfo.limit, 3) : "+∞ (div.)" },
          { label: "Verhalten", value: limInfo.converges ? "Konvergent" : "Divergent" },
          { label: state.impType === "exp" ? "Faktor k" : "Exponent p", value: state.impType === "exp" ? ML.fmt(state.pExp * 0.5, 2) : ML.fmt(state.pExp, 2) }
        ],
        note: isPole
          ? "An der Polstelle x = 0 konvergiert 1/xᵖ genau für p < 1 (z.B. 1/√x → 2), während 1/x divergiert!"
          : "Für x → ∞ konvergiert 1/xᵖ genau für p > 1 (z.B. 1/x² → 1), während 1/x logarithmisch divergiert!"
      };
    },

    getLiveExplanation() {
      if (state.mode === "between") {
        const diffInt = ML.simpson((x) => fBetween(x) - gBetween(x), state.a, state.b, 100);
        const absArea = ML.simpson((x) => Math.abs(fBetween(x) - gBetween(x)), Math.min(state.a, state.b), Math.max(state.a, state.b), 100);
        if (Math.abs(absArea - Math.abs(diffInt)) > 0.08) {
          return `In [${ML.fmt(state.a, 1)}; ${ML.fmt(state.b, 1)}] kreuzen sich f und g! Differenzintegral (${ML.fmt(diffInt, 2)}) ≠ echte Fläche (${ML.fmt(absArea, 2)}). Klicke oben auf „Auf Schnittpunkte“!`;
        }
        return `Im Intervall [${ML.fmt(state.a, 1)}; ${ML.fmt(state.b, 1)}] liegt eine Kurve durchgehend über der anderen — die eingeschlossene Fläche beträgt ${ML.fmt(absArea, 2)} FE.`;
      }
      if (state.mode === "mean") {
        const area = ML.simpson(fMean, state.mA, state.mB, 100);
        const yMean = area / Math.max(0.05, state.mB - state.mA);
        return `Über [${ML.fmt(state.mA, 2)}; ${ML.fmt(state.mB, 2)}] beträgt die Integralfläche ${ML.fmt(area, 2)}; geteilt durch die Breite ${ML.fmt(state.mB - state.mA, 2)} ergibt den Mittelwert ȳ = ${ML.fmt(yMean, 2)}.`;
      }
      const limInfo = getImproperLimit();
      if (state.impType === "power") {
        return `Exponent p = ${ML.fmt(state.pExp, 2)}: ${limInfo.converges ? `Weil p > 1 ist, fällt 1/xᵖ schnell genug ab — A(z) = ${ML.fmt(evalImproperArea(state.zMax), 2)} nähert sich der Schranke ${ML.fmt(limInfo.limit, 2)}!` : `Weil p ≤ 1 ist, wächst A(z) = ${ML.fmt(evalImproperArea(state.zMax), 2)} unbegrenzt weiter (divergent)!`}`;
      }
      if (state.impType === "pole") {
        return `Polstelle x = 0 mit p = ${ML.fmt(state.pExp, 2)}: ${limInfo.converges ? `Für p < 1 bleibt die unendlich hohe Fläche endlich und konvergiert gegen ${ML.fmt(limInfo.limit, 2)}!` : `Für p ≥ 1 divergiert die Fläche an der Polstelle gegen +∞!`}`;
      }
      return `Die e-Funktion e^(−${ML.fmt(state.pExp * 0.5, 2)}x) fällt exponentiell ab und konvergiert stets gegen 1/k = ${ML.fmt(limInfo.limit, 2)}.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (lay.bPx && ML.dist2D(pt, lay.bPx) < 36) { state.pointerGrab = "b"; this.onPointerMove(x, y); return true; }
      if (lay.aPx && ML.dist2D(pt, lay.aPx) < 36) { state.pointerGrab = "a"; this.onPointerMove(x, y); return true; }
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      return false;
    },

    onPointerMove(x) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "a") {
        if (state.mode === "between") state.a = ML.clamp(lay.vp.toMathX(x), -3.4, 3.4);
        else state.mA = ML.clamp(lay.vp.toMathX(x), 0, state.mB - 0.35);
      } else if (state.pointerGrab === "b") {
        if (state.mode === "between") state.b = ML.clamp(lay.vp.toMathX(x), -3.4, 3.4);
        else if (state.mode === "mean") state.mB = ML.clamp(lay.vp.toMathX(x), state.mA + 0.35, 6.0);
        else if (state.impType === "pole") state.eps = ML.clamp(lay.vp.toMathX(x), 0.005, 0.7);
        else state.zMax = ML.clamp(lay.vp.toMathX(x), state.impType === "exp" ? 0.5 : 1.3, state.impType === "exp" ? 12 : 16);
      } else {
        const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
        if (!sl) return;
        const val = ML.sliderValueFromX(x, sl);
        if (sl.id === "slSlope") state.gSlope = val;
        else if (sl.id === "slOff") state.gOffset = val;
        else if (sl.id === "slMA") state.mA = Math.min(val, state.mB - 0.35);
        else if (sl.id === "slMB") state.mB = Math.max(val, state.mA + 0.35);
        else if (sl.id === "slP") state.pExp = Math.abs(val - 1.0) < 0.05 ? 1.0 : val;
        else if (sl.id === "slZ") state.zMax = val;
        else if (sl.id === "slEps") state.eps = val;
      }
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  ML.modules["integral-apps"] = integralAppsModule;
})(window);
