/* ============================================================================
 * Modul 2.1: e-, ln- & Verknüpfte Funktionen (Q-Phase eA / LK Niedersachsen)
 * - Entdeckung von e: f(x) = b^x vs. f'(x) = ln(b)·b^x -> Deckung bei b = e!
 * - Umkehrfunktion e^x <-> ln(x) an der Winkelhalbierenden y = x
 * - Verknüpfte LK-Funktionen: (x + b)·e^(-kx) & Gauß c·e^(-kx²)
 * - Live-Extrema, Wendepunkte, Asymptote y = 0 & Pinch-Sondierung x0
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const MODES = [
    { id: "base", label: "Basis bˣ → e" },
    { id: "inv", label: "eˣ & ln(x)" },
    { id: "prod", label: "(x + b)·e⁻ᵏˣ" },
    { id: "gauss", label: "Gauß c·e⁻ᵏˣ²" }
  ];

  const state = {
    modeIdx: 2, // Starte mit dem eA-Klassiker (x+b)*e^(-kx) oder Basis b^x
    baseB: 2.0,
    k: 0.75,
    bParam: 0.5,
    x0: 0.8,
    showDeriv: true,
    showTangent: true,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function getMode() {
    return MODES[state.modeIdx];
  }

  function evalModel(x) {
    const m = getMode().id;
    if (m === "base") {
      const y = Math.pow(state.baseB, x);
      const dy = Math.log(state.baseB) * y;
      return { y, dy };
    }
    if (m === "inv") {
      return { y: Math.exp(x), dy: Math.exp(x) };
    }
    if (m === "prod") {
      const e = Math.exp(-state.k * x);
      const y = (x + state.bParam) * e;
      const dy = (1 - state.k * (x + state.bParam)) * e;
      return { y, dy };
    }
    // gauss
    const c = Math.max(0.5, state.bParam + 2.5);
    const e = Math.exp(-state.k * x * x);
    const y = c * e;
    const dy = -2 * state.k * x * y;
    return { y, dy };
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.baseB = 2.0;
    state.k = 0.75;
    state.bParam = 0.5;
    state.x0 = getMode().id === "inv" ? 0.6 : 0.8;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 126;
    const graphH = Math.max(260, h - topY - 134);
    const graphW = Math.max(320, rightLimit - leftX);
    const m = getMode().id;

    let bounds = [-3.2, 6.2, -1.8, 4.2];
    if (m === "base") bounds = [-3.2, 3.5, -0.8, 6.2];
    else if (m === "inv") bounds = [-3.2, 5.2, -3.0, 5.2];
    else if (m === "gauss") bounds = [-4.0, 4.0, -2.2, 4.4];

    const vp = ML.createViewport({ x: leftX, y: topY, w: graphW, h: graphH }, bounds[0], bounds[1], bounds[2], bounds[3]);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const gap = 42;
    const sliderY = Math.min(h - 54, topY + graphH + 74);

    const sliders = [];
    if (m === "base") {
      const sw = Math.min(265, Math.max(120, (availW - gap) * 0.5));
      sliders.push({
        id: "slBase",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 0.35,
        max: 4.5,
        value: state.baseB,
        label: "Basis b (e ≈ 2,72)",
        valueText: `b = ${ML.fmt(state.baseB, 3)}`,
        color: "#a78bfa"
      });
      sliders.push({
        id: "slX0",
        x: sliderStart + sw + gap,
        y: sliderY,
        w: sw,
        min: bounds[0] + 0.4,
        max: bounds[1] - 0.5,
        value: state.x0,
        label: "Sondierung x₀",
        valueText: `x₀ = ${ML.fmt(state.x0, 2)}`,
        color: "#38bdf8"
      });
    } else if (m === "inv") {
      const sw = Math.min(320, availW);
      sliders.push({
        id: "slX0",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: -1.8,
        max: 1.55,
        value: ML.clamp(state.x0, -1.8, 1.55),
        label: "Punkt x₀ auf eˣ (gespiegelt auf ln x)",
        valueText: `x₀ = ${ML.fmt(ML.clamp(state.x0, -1.8, 1.55), 2)}`,
        color: "#38bdf8"
      });
    } else {
      const sw = Math.min(210, Math.max(108, (availW - gap * 2) / 3));
      sliders.push({
        id: "slK",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 0.25,
        max: 1.8,
        value: state.k,
        label: "Zerfallsfaktor k",
        valueText: `k = ${ML.fmt(state.k, 2)}`,
        color: "#a78bfa"
      });
      sliders.push({
        id: "slB",
        x: sliderStart + sw + gap,
        y: sliderY,
        w: sw,
        min: m === "prod" ? -1.5 : -1.5,
        max: m === "prod" ? 2.5 : 1.5,
        value: state.bParam,
        label: m === "prod" ? "Parameter b" : "Höhe c",
        valueText: m === "prod" ? `b = ${ML.fmt(state.bParam, 2)}` : `c = ${ML.fmt(Math.max(0.5, state.bParam + 2.5), 2)}`,
        color: "#fbbf24"
      });
      sliders.push({
        id: "slX0",
        x: sliderStart + (sw + gap) * 2,
        y: sliderY,
        w: sw,
        min: bounds[0] + 0.4,
        max: bounds[1] - 0.4,
        value: ML.clamp(state.x0, bounds[0] + 0.4, bounds[1] - 0.4),
        label: "Stelle x₀",
        valueText: `x₀ = ${ML.fmt(ML.clamp(state.x0, bounds[0] + 0.4, bounds[1] - 0.4), 2)}`,
        color: "#38bdf8"
      });
    }

    const x0Clamped = ML.clamp(state.x0, bounds[0] + 0.3, m === "inv" ? 1.55 : bounds[1] - 0.3);
    const val0 = evalModel(x0Clamped);
    const pPx = vp.toPx(x0Clamped, val0.y);

    return { vp, bounds, sliders, x0Clamped, val0, pPx };
  }

  const expLogModule = {
    id: "exp-log",
    name: "e-, ln- & Verknüpfte Funktionen",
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
        { key: "Pinch auf Punkt P", val: "Stelle x₀ & Tangente über die Kurve ziehen" },
        { key: "Pinch auf Regler", val: "Basis b (auf e!) bzw. Parameter k & b variieren" },
        { key: "Pinch oben", val: "Modus (bˣ, eˣ/ln x, Produkt, Gauß) & f′(x)" }
      ];
    },

    getDockItems() {
      const m = getMode().id;
      const items = MODES.map((mo, idx) => ({
        id: `el-m-${mo.id}`,
        label: mo.label,
        active: state.modeIdx === idx,
        action: () => {
          state.modeIdx = idx;
          if (mo.id === "inv") state.x0 = 0.6;
        }
      }));
      items.push({ sep: true });
      if (m === "base") {
        items.push({
          id: "el-snap-e",
          label: "Setze b = e",
          active: Math.abs(state.baseB - Math.E) < 0.03,
          action: () => { state.baseB = Math.E; }
        });
      }
      items.push({ id: "el-df", label: "Ableitung f′(x)", active: state.showDeriv, action: () => { state.showDeriv = !state.showDeriv; } });
      items.push({ id: "el-tan", label: "Tangente", active: state.showTangent, action: () => { state.showTangent = !state.showTangent; } });
      items.push({ sep: true });
      items.push({ id: "reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) });
      return items;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const { vp, bounds, sliders, pPx } = lay;
      const m = getMode().id;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (ML.dist2D(hand.pinchPos, pPx) < 46) {
              state.hoverKeys.add("P");
              hand.roleTag = "Pinch · Punkt P";
              hand.roleColor = theme.fn;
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
          if (ML.dist2D(hand.pinchPos, pPx) < 58) state.handGrab[s] = "P";
          else {
            for (const sl of sliders) {
              if (ML.hitTestSlider(hand.pinchPos, sl, 30)) {
                state.handGrab[s] = sl.id;
                break;
              }
            }
          }
        }

        const g = state.handGrab[s];
        if (g === "P") {
          state.x0 = ML.clamp(vp.toMathX(hand.pinchPos.x), bounds[0] + 0.3, m === "inv" ? 1.55 : bounds[1] - 0.3);
          hand.roleTag = `x₀ = ${ML.fmt(state.x0, 2)}`;
          hand.roleColor = theme.fn;
        } else {
          const sl = sliders.find((x) => x.id === g);
          if (sl) {
            let val = ML.sliderValueFromX(hand.pinchPos.x, sl);
            if (g === "slBase") {
              if (Math.abs(val - Math.E) < 0.06) val = Math.E;
              state.baseB = val;
            } else if (g === "slK") state.k = val;
            else if (g === "slB") state.bParam = val;
            else if (g === "slX0") state.x0 = val;
            hand.roleTag = sl.valueText;
            hand.roleColor = sl.color;
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vp, sliders, x0Clamped, val0, pPx } = lay;
      const m = getMode().id;

      const titleMap = {
        base: `f(x) = ${ML.fmt(state.baseB, 2)}ˣ   und   f′(x) = ln(${ML.fmt(state.baseB, 2)}) · ${ML.fmt(state.baseB, 2)}ˣ`,
        inv: "Umkehrfunktionen: f(x) = eˣ  ↔  g(x) = ln(x)  (Spiegelung an y = x)",
        prod: `f(x) = (x ${ML.fmtSigned(state.bParam, 2)}) · e^(−${ML.fmt(state.k, 2)}x)   [Produkt- & Kettenregel]`,
        gauss: `f(x) = ${ML.fmt(Math.max(0.5, state.bParam + 2.5), 2)} · e^(−${ML.fmt(state.k, 2)}x²)   [Gaußsche Glockenkurve]`
      };

      ML.drawCoordSystem(ctx, vp, theme, { title: titleMap[m] });

      // Spezifische Zusatzlinien & Kurven
      if (m === "inv") {
        // Winkelhalbierende y = x
        ML.plotFunction(ctx, vp, (x) => x, theme.textDim, { width: 1.6, dashed: true });
        // ln(x) für x > 0
        ML.plotFunction(ctx, vp, (x) => (x > 0.005 ? Math.log(x) : NaN), theme.fn2, { width: 3.0 });
        if (state.showDeriv) {
          ML.plotFunction(ctx, vp, (x) => (x > 0.04 ? 1 / x : NaN), ML.hexToRgba(theme.deriv2, 0.7), { width: 1.8, dashed: true });
        }
      } else {
        // Waagerechte Asymptote y = 0 hervorheben
        ML.clipViewport(ctx, vp, () => {
          const y0 = vp.toPxY(0);
          ctx.strokeStyle = ML.hexToRgba(theme.amber, 0.45);
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(vp.box.x, y0);
          ctx.lineTo(vp.box.x + vp.box.w, y0);
          ctx.stroke();
          ctx.setLineDash([]);
        });

        if (state.showDeriv) {
          ML.plotFunction(ctx, vp, (x) => evalModel(x).dy, theme.deriv1, { width: 2.3, dashed: true });
        }
      }

      // Hauptfunktion f(x)
      ML.plotFunction(ctx, vp, (x) => evalModel(x).y, theme.fn, { width: 3.1 });

      // Charakteristische Punkte bei prod & gauss
      if (m === "prod") {
        const xN = -state.bParam;
        const xH = 1 / state.k - state.bParam;
        const xW = 2 / state.k - state.bParam;
        const pts = [
          { x: xN, y: 0, col: theme.textMuted, lbl: `N(${ML.fmt(xN, 1)} | 0)` },
          { x: xH, y: evalModel(xH).y, col: theme.emerald, lbl: `H(${ML.fmt(xH, 2)} | ${ML.fmt(evalModel(xH).y, 2)})` },
          { x: xW, y: evalModel(xW).y, col: theme.violet, lbl: `W(${ML.fmt(xW, 2)} | ${ML.fmt(evalModel(xW).y, 2)})` }
        ];
        ML.clipViewport(ctx, vp, () => {
          for (const pt of pts) {
            const px = vp.toPx(pt.x, pt.y);
            ctx.fillStyle = pt.col;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(px.x, px.y, 5.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ML.drawPillLabel(ctx, px.x, px.y - 20, pt.lbl, theme, pt.col);
          }
        });
      } else if (m === "gauss") {
        const xW = 1 / Math.sqrt(2 * state.k);
        const y0 = evalModel(0).y;
        const yW = evalModel(xW).y;
        ML.clipViewport(ctx, vp, () => {
          for (const [x, y, col, lbl] of [
            [0, y0, theme.emerald, `H(0 | ${ML.fmt(y0, 2)})`],
            [-xW, yW, theme.violet, `W₁`],
            [xW, yW, theme.violet, `W₂(${ML.fmt(xW, 2)})`]
          ]) {
            const px = vp.toPx(x, y);
            ctx.fillStyle = col;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(px.x, px.y, 5.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ML.drawPillLabel(ctx, px.x, px.y - 20, lbl, theme, col);
          }
        });
      } else if (m === "inv") {
        // Spiegelverbindung P(x0 | e^x0) <-> P'(e^x0 | x0)
        const ex = Math.exp(x0Clamped);
        const qPx = vp.toPx(ex, x0Clamped);
        ML.clipViewport(ctx, vp, () => {
          ctx.strokeStyle = ML.hexToRgba(theme.amber, 0.62);
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(pPx.x, pPx.y);
          ctx.lineTo(qPx.x, qPx.y);
          ctx.stroke();
          ctx.setLineDash([]);

          if (state.showTangent) {
            ML.plotFunction(ctx, vp, (x) => x0Clamped + (1 / ex) * (x - ex), theme.fn2, { width: 2.0, dashed: true, xFrom: ex - 1.4, xTo: ex + 1.4 });
          }

          ctx.fillStyle = theme.fn2;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(qPx.x, qPx.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, qPx.x, qPx.y + 22, `P′(${ML.fmt(ex, 2)} | ${ML.fmt(x0Clamped, 2)})`, theme, theme.fn2);
        });
      }

      // Lokale Tangente am Punkt P
      if (state.showTangent) {
        ML.plotFunction(ctx, vp, (x) => val0.y + val0.dy * (x - x0Clamped), theme.deriv1, {
          width: 2.2,
          xFrom: x0Clamped - 1.4,
          xTo: x0Clamped + 1.4
        });
      }

      // Basis-b=e Treffer-Highlight
      if (m === "base" && Math.abs(state.baseB - Math.E) < 0.04) {
        ML.drawPillLabel(ctx, vp.box.x + vp.box.w * 0.5, vp.box.y + 42, "b = e ≈ 2,718 → f(x) und f′(x) sind identisch!", theme, theme.emerald);
      }

      // Draggable Punkt P
      ML.drawHandle(ctx, pPx.x, ML.clamp(pPx.y, vp.box.y + 16, vp.box.y + vp.box.h - 16), theme.fn, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("P"),
        grabbed: state.handGrab[0] === "P" || state.handGrab[1] === "P" || state.pointerGrab === "P",
        label: `P(${ML.fmt(x0Clamped, 2)} | ${ML.fmt(val0.y, 2)})`,
        labelDy: -22
      });

      // Pinch-Regler
      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.handGrab[0] === sl.id || state.handGrab[1] === sl.id || state.pointerGrab === sl.id
        });
      }
    },

    getHudData() {
      const m = getMode().id;
      const lay = getLayout(state.width, state.height);
      const x0 = lay.x0Clamped;
      const v = lay.val0;

      if (m === "base") {
        const lnb = Math.log(state.baseB);
        return {
          topic: "Exponentialfunktion bˣ",
          grade: "Q-Phase (eA)",
          formula: "(bˣ)′ = ln(b) · bˣ   ·   (eˣ)′ = eˣ",
          metrics: [
            { label: "Basis b", value: ML.fmt(state.baseB, 3) },
            { label: "Faktor ln(b)", value: ML.fmt(lnb, 3) },
            { label: "f(x₀)", value: ML.fmt(v.y, 2) },
            { label: "f′(x₀)", value: ML.fmt(v.dy, 2) }
          ],
          note: "Schiebe b per Pinch auf e ≈ 2,718: Genau dort gilt ln(b) = 1 und f(x) = f′(x) an jeder Stelle!"
        };
      }
      if (m === "inv") {
        const ex = Math.exp(x0);
        return {
          topic: "Umkehrfunktion eˣ ↔ ln(x)",
          grade: "Q-Phase (eA)",
          formula: "ln(eˣ) = x   ·   (ln x)′ = 1 / x",
          metrics: [
            { label: "P auf eˣ", value: `(${ML.fmt(x0, 2)} | ${ML.fmt(ex, 2)})` },
            { label: "Steigung (eˣ)′", value: ML.fmt(ex, 2) },
            { label: "P′ auf ln(x)", value: `(${ML.fmt(ex, 2)} | ${ML.fmt(x0, 2)})` },
            { label: "Steigung (ln)′", value: ML.fmt(1 / ex, 2) }
          ],
          note: "Die Tangentensteigungen in P und Spiegelpunkt P′ sind Kehrwerte voneinander: m₁ · m₂ = 1!"
        };
      }
      if (m === "prod") {
        const xH = 1 / state.k - state.bParam;
        const xW = 2 / state.k - state.bParam;
        return {
          topic: "Verknüpfte e-Funktion",
          grade: "Q-Phase (eA)",
          formula: "f′(x) = [1 − k(x + b)] · e^(−kx)",
          metrics: [
            { label: "Hochpunkt x_H", value: ML.fmt(xH, 2) },
            { label: "Wendepunkt x_W", value: ML.fmt(xW, 2) },
            { label: "lim (x → +∞)", value: "0 (Asymptote)" },
            { label: "f′(x₀)", value: ML.fmt(v.dy, 2) }
          ],
          note: "e^(−kx) > 0 für alle x: Ausklammern liefert Nullstellen von f, f′, f″ direkt aus der linearen Klammer!"
        };
      }
      const xW = 1 / Math.sqrt(2 * state.k);
      return {
        topic: "Gaußsche Glockenkurve",
        grade: "Q-Phase (eA)",
        formula: "f(x) = c · e^(−kx²)   ·   f′(x) = −2kx·f(x)",
        metrics: [
          { label: "Maximum H(0|c)", value: ML.fmt(evalModel(0).y, 2) },
          { label: "Wendestellen ±x_W", value: `±${ML.fmt(xW, 2)}` },
          { label: "Symmetrie", value: "Achse (x = 0)" },
          { label: "f′(x₀)", value: ML.fmt(v.dy, 2) }
        ],
        note: "Die Glockenkurve ist achsensymmetrisch, nähert sich beidseitig y = 0 an und bildet die Basis der Normalverteilung."
      };
    },

    getLiveExplanation() {
      const m = getMode().id;
      if (m === "base") {
        const diff = Math.abs(state.baseB - Math.E);
        if (diff < 0.05) return `Treffer! Bei b = e ≈ 2,718 ist ln(b) = 1,00 — der Graph von f(x) und seine Ableitung f′(x) sind deckungsgleich!`;
        return `Aktuell b = ${ML.fmt(state.baseB, 2)} → f′(x) = ${ML.fmt(Math.log(state.baseB), 2)} · bˣ liegt ${state.baseB < Math.E ? "unterhalb" : "oberhalb"} von f(x).`;
      }
      if (m === "inv") {
        const ex = Math.exp(ML.clamp(state.x0, -1.8, 1.55));
        return `Spiegelung an y = x: P(${ML.fmt(state.x0, 2)} | ${ML.fmt(ex, 2)}) hat Steigung ${ML.fmt(ex, 2)}, der gespiegelte Punkt auf ln(x) genau den Kehrwert ${ML.fmt(1 / ex, 2)}.`;
      }
      if (m === "prod") {
        const xH = 1 / state.k - state.bParam;
        return `Für k = ${ML.fmt(state.k, 2)} und b = ${ML.fmt(state.bParam, 2)} liegt der Hochpunkt bei x_H = 1/k − b = ${ML.fmt(xH, 2)}. Für x → +∞ dominiert e^(−kx) und zieht f(x) gegen 0.`;
      }
      const xW = 1 / Math.sqrt(2 * state.k);
      return `Gauß-Kurve mit k = ${ML.fmt(state.k, 2)}: Größeres k macht die Glocke schmaler; die Wendepunkte liegen bei x_W = ±1/√(2k) = ±${ML.fmt(xW, 2)}.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.dist2D(pt, lay.pPx) < 38) { state.pointerGrab = "P"; this.onPointerMove(x, y); return true; }
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      return false;
    },

    onPointerMove(x) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      const m = getMode().id;
      if (state.pointerGrab === "P") {
        state.x0 = ML.clamp(lay.vp.toMathX(x), lay.bounds[0] + 0.3, m === "inv" ? 1.55 : lay.bounds[1] - 0.3);
      } else {
        const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
        if (!sl) return;
        let val = ML.sliderValueFromX(x, sl);
        if (sl.id === "slBase") {
          if (Math.abs(val - Math.E) < 0.05) val = Math.E;
          state.baseB = val;
        } else if (sl.id === "slK") state.k = val;
        else if (sl.id === "slB") state.bParam = val;
        else if (sl.id === "slX0") state.x0 = val;
      }
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  ML.modules["exp-log"] = expLogModule;
})(window);
