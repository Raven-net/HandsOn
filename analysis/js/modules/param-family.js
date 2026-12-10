/* ============================================================================
 * Modul 2.2: Funktionsscharen f_a(x) & Ortskurven (Q-Phase eA / LK Niedersachsen)
 * - 4 typische Abitur-Funktionsscharen (e-Schar, kubische Schar, Parabelschar, ...)
 * - Hintergrund-Scharfächer, Live-Extrem-/Wendepunkte, exakte Ortskurve & Fixpunkte
 * - Parameter a per Pinch-Regler ODER direkt durch Ziehen von H_a auf der Ortskurve!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const E = Math.E;

  const FAMILIES = [
    {
      id: "exp-lin",
      label: "x · e⁻ᵃˣ",
      formula: "f_a(x) = x · e^(−a·x)   (a > 0)",
      aMin: 0.25,
      aMax: 2.2,
      aDefault: 0.65,
      ghosts: [0.35, 0.55, 0.85, 1.25, 1.8],
      bounds: [-1.4, 6.2, -1.2, 2.2],
      f: (x, a) => x * Math.exp(-a * x),
      extrema: (a) => [{ x: 1 / a, y: 1 / (a * E), lbl: "H_a" }],
      inflections: (a) => [{ x: 2 / a, y: 2 / (a * E * E), lbl: "W_a" }],
      fixpoints: [{ x: 0, y: 0, lbl: "Fix (0|0)" }],
      locusExt: (x) => (x > 0 ? x / E : NaN),
      locusExtText: "y_H(x) = (1/e)·x  ≈  0,37·x",
      locusW: (x) => (x > 0 ? x / (E * E) : NaN),
      locusWText: "y_W(x) = (1/e²)·x  ≈  0,14·x",
      aFromExtX: (x) => ML.clamp(1 / Math.max(0.45, x), 0.25, 2.2)
    },
    {
      id: "cubic-bif",
      label: "x³ − a·x",
      formula: "f_a(x) = x³ − a·x   (a ∈ ℝ)",
      aMin: -1.5,
      aMax: 3.6,
      aDefault: 2.1,
      ghosts: [-1.0, 0.0, 1.0, 2.0, 3.0],
      bounds: [-3.0, 3.0, -3.5, 3.5],
      f: (x, a) => x * x * x - a * x,
      extrema: (a) => {
        if (a <= 0.02) return [];
        const r = Math.sqrt(a / 3);
        return [
          { x: -r, y: -r * r * r + a * r, lbl: "H_a" },
          { x: r, y: r * r * r - a * r, lbl: "T_a" }
        ];
      },
      inflections: () => [{ x: 0, y: 0, lbl: "W(0|0)" }],
      fixpoints: [{ x: 0, y: 0, lbl: "Fix (0|0)" }],
      locusExt: (x) => -2 * x * x * x,
      locusExtText: "y_E(x) = −2·x³",
      locusW: null,
      locusWText: "W immer (0|0)",
      aFromExtX: (x) => ML.clamp(3 * x * x, 0.05, 3.6)
    },
    {
      id: "exp-shift",
      label: "(x − a)·e⁻ˣ",
      formula: "f_a(x) = (x − a) · e^(−x)",
      aMin: -1.6,
      aMax: 2.4,
      aDefault: 0.2,
      ghosts: [-1.2, -0.4, 0.4, 1.2, 2.0],
      bounds: [-2.4, 5.4, -1.8, 3.4],
      f: (x, a) => (x - a) * Math.exp(-x),
      extrema: (a) => [{ x: a + 1, y: Math.exp(-(a + 1)), lbl: "H_a" }],
      inflections: (a) => [{ x: a + 2, y: 2 * Math.exp(-(a + 2)), lbl: "W_a" }],
      fixpoints: [],
      locusExt: (x) => Math.exp(-x),
      locusExtText: "y_H(x) = e^(−x)",
      locusW: (x) => 2 * Math.exp(-x),
      locusWText: "y_W(x) = 2·e^(−x)",
      aFromExtX: (x) => ML.clamp(x - 1, -1.6, 2.4)
    },
    {
      id: "parab-fix",
      label: "a·x² − 2a·x + 1",
      formula: "f_a(x) = a·x² − 2a·x + 1",
      aMin: -2.2,
      aMax: 2.6,
      aDefault: 1.2,
      ghosts: [-1.5, -0.7, 0.5, 1.3, 2.2],
      bounds: [-1.8, 3.8, -2.5, 3.8],
      f: (x, a) => a * x * x - 2 * a * x + 1,
      extrema: (a) => (Math.abs(a) < 0.08 ? [] : [{ x: 1, y: 1 - a, lbl: a > 0 ? "T_a" : "H_a" }]),
      inflections: () => [],
      fixpoints: [
        { x: 0, y: 1, lbl: "Fix₁(0|1)" },
        { x: 2, y: 1, lbl: "Fix₂(2|1)" }
      ],
      locusExt: null,
      locusVerticalX: 1,
      locusExtText: "Senkrechte Gerade x = 1",
      locusW: null,
      locusWText: "Keine Wendepunkte",
      aFromExtY: (y) => ML.clamp(1 - y, -2.2, 2.6)
    }
  ];

  const state = {
    famIdx: 0,
    a: 0.65,
    showGhosts: true,
    showLocusExt: true,
    showLocusW: true,
    animateA: false,
    animDir: 1,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function getFam() {
    return FAMILIES[state.famIdx];
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    const fam = getFam();
    state.a = fam.aDefault;
    state.animateA = false;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 126;
    const graphH = Math.max(260, h - topY - 134);
    const graphW = Math.max(320, rightLimit - leftX);
    const fam = getFam();
    const vp = ML.createViewport(
      { x: leftX, y: topY, w: graphW, h: graphH },
      fam.bounds[0],
      fam.bounds[1],
      fam.bounds[2],
      fam.bounds[3]
    );

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const sliderY = Math.min(h - 54, topY + graphH + 74);

    const sliderA = {
      id: "sliderA",
      x: sliderStart,
      y: sliderY,
      w: Math.min(420, availW),
      min: fam.aMin,
      max: fam.aMax,
      value: state.a,
      label: "Scharparameter a",
      valueText: `a = ${ML.fmt(state.a, 2)}`,
      color: "#a78bfa"
    };

    const exts = fam.extrema(state.a);
    const extPx = exts.length > 0 ? vp.toPx(exts[0].x, exts[0].y) : null;

    return { vp, fam, sliderA, exts, extPx };
  }

  const paramFamilyModule = {
    id: "param-family",
    name: "Funktionsscharen & Ortskurven",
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
      return [
        { key: "Pinch auf Regler a", val: "Parameter a durchfahren → Ortskurve erleben" },
        { key: "Pinch auf H_a / T_a", val: "Extrempunkt direkt entlang Ortskurve ziehen" },
        { key: "Pinch oben", val: "Schar-Auswahl, Fächer, Ortskurven & Animation" }
      ];
    },

    getDockItems() {
      return [
        ...FAMILIES.map((f, idx) => ({
          id: `pf-f-${f.id}`,
          label: f.label,
          active: state.famIdx === idx,
          action: (w, h) => {
            state.famIdx = idx;
            resetMod(w, h);
          }
        })),
        { sep: true },
        { id: "pf-ghost", label: "Schar-Fächer", active: state.showGhosts, action: () => { state.showGhosts = !state.showGhosts; } },
        { id: "pf-locE", label: "Ortskurve E", active: state.showLocusExt, action: () => { state.showLocusExt = !state.showLocusExt; } },
        { id: "pf-locW", label: "Ortskurve W", active: state.showLocusW, action: () => { state.showLocusW = !state.showLocusW; } },
        { id: "pf-anim", label: state.animateA ? "Stopp a" : "Auto-a", active: state.animateA, action: () => { state.animateA = !state.animateA; } },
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
      const { vp, fam, sliderA, extPx } = lay;
      let userDragging = state.pointerGrab !== null;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (extPx && ML.dist2D(hand.pinchPos, extPx) < 46) {
              state.hoverKeys.add("ext");
              hand.roleTag = "Pinch · H_a auf Ortskurve";
              hand.roleColor = theme.emerald;
            } else if (ML.hitTestSlider(hand.pinchPos, sliderA)) {
              state.hoverKeys.add("sliderA");
              hand.roleTag = sliderA.label;
              hand.roleColor = sliderA.color;
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          if (extPx && ML.dist2D(hand.pinchPos, extPx) < 58) state.handGrab[s] = "ext";
          else if (ML.hitTestSlider(hand.pinchPos, sliderA, 32)) state.handGrab[s] = "sliderA";
        }

        const g = state.handGrab[s];
        if (g === "sliderA") {
          userDragging = true;
          state.animateA = false;
          state.a = ML.sliderValueFromX(hand.pinchPos.x, sliderA);
          hand.roleTag = `a = ${ML.fmt(state.a, 2)}`;
          hand.roleColor = sliderA.color;
        } else if (g === "ext") {
          userDragging = true;
          state.animateA = false;
          if (fam.aFromExtX) state.a = fam.aFromExtX(vp.toMathX(hand.pinchPos.x));
          else if (fam.aFromExtY) state.a = fam.aFromExtY(vp.toMathY(hand.pinchPos.y));
          hand.roleTag = `a = ${ML.fmt(state.a, 2)}`;
          hand.roleColor = theme.emerald;
        }
      }

      if (state.animateA && !userDragging) {
        const span = fam.aMax - fam.aMin;
        state.a += state.animDir * dt * span * 0.28;
        if (state.a >= fam.aMax) { state.a = fam.aMax; state.animDir = -1; }
        if (state.a <= fam.aMin) { state.a = fam.aMin; state.animDir = 1; }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vp, fam, sliderA, exts, extPx } = lay;

      ML.drawCoordSystem(ctx, vp, theme, { title: `${fam.formula}   (aktuell a = ${ML.fmt(state.a, 2)})` });

      // 1. Hintergrund-Scharfächer
      if (state.showGhosts) {
        for (const ga of fam.ghosts) {
          ML.plotFunction(ctx, vp, (x) => fam.f(x, ga), ML.hexToRgba(theme.fn, 0.19), { width: 1.5 });
        }
      }

      // 2. Ortskurve der Extrempunkte
      if (state.showLocusExt) {
        if (fam.locusExt) {
          ML.plotFunction(ctx, vp, fam.locusExt, theme.emerald, { width: 2.3, dashed: true });
        } else if (fam.locusVerticalX !== undefined) {
          ML.clipViewport(ctx, vp, () => {
            const px = vp.toPxX(fam.locusVerticalX);
            ctx.strokeStyle = theme.emerald;
            ctx.lineWidth = 2.3;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.moveTo(px, vp.box.y);
            ctx.lineTo(px, vp.box.y + vp.box.h);
            ctx.stroke();
            ctx.setLineDash([]);
          });
        }
      }

      // 3. Ortskurve der Wendepunkte
      if (state.showLocusW && fam.locusW) {
        ML.plotFunction(ctx, vp, fam.locusW, theme.violet, { width: 2.0, dashed: true });
      }

      // 4. Aktuelle Scharkurve f_a(x)
      ML.plotFunction(ctx, vp, (x) => fam.f(x, state.a), theme.fn, { width: 3.2 });

      // 5. Fixpunkte (gemeinsame Punkte aller Scharkurven)
      ML.clipViewport(ctx, vp, () => {
        for (const fp of fam.fixpoints) {
          const p = vp.toPx(fp.x, fp.y);
          ctx.fillStyle = theme.amber;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, p.x, p.y + 22, fp.lbl, theme, theme.amber);
        }

        // Wendepunkte W_a
        for (const wp of fam.inflections(state.a)) {
          const p = vp.toPx(wp.x, wp.y);
          ctx.fillStyle = theme.violet;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, p.x, p.y + 20, `${wp.lbl}(${ML.fmt(wp.x, 1)}|${ML.fmt(wp.y, 2)})`, theme, theme.violet);
        }

        // Zweiter Extrempunkt (falls vorhanden)
        for (let i = 1; i < exts.length; i++) {
          const e = exts[i];
          const p = vp.toPx(e.x, e.y);
          ctx.fillStyle = theme.emerald;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, p.x, p.y + 22, `${e.lbl}(${ML.fmt(e.x, 2)}|${ML.fmt(e.y, 2)})`, theme, theme.emerald);
        }
      });

      // Primärer Extrempunkt (direkt per Pinch ziehbar!)
      if (extPx && exts.length > 0) {
        const e0 = exts[0];
        ML.drawHandle(ctx, extPx.x, ML.clamp(extPx.y, vp.box.y + 16, vp.box.y + vp.box.h - 16), theme.emerald, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("ext"),
          grabbed: state.handGrab[0] === "ext" || state.handGrab[1] === "ext" || state.pointerGrab === "ext",
          label: `${e0.lbl}(${ML.fmt(e0.x, 2)} | ${ML.fmt(e0.y, 2)})`,
          labelDy: -22
        });
      }

      // Fallunterscheidungs-Hinweis bei x³ - ax für a <= 0
      if (fam.id === "cubic-bif" && state.a <= 0.02) {
        ML.drawPillLabel(ctx, vp.box.x + vp.box.w * 0.5, vp.box.y + 44, "Fall a ≤ 0: f_a′(x) = 3x² − a ≥ 0 → Keine Extrempunkte!", theme, theme.amber);
      }

      // Legende oben rechts
      ctx.save();
      ctx.font = "600 11.5px -apple-system, sans-serif";
      ctx.textAlign = "right";
      let lx = vp.box.x + vp.box.w - 14;
      const ly = vp.box.y + 20;
      const leg = [
        { col: theme.fn, txt: "— f_a(x)" },
        ...(state.showLocusExt ? [{ col: theme.emerald, txt: "-- Ortskurve E" }] : []),
        ...(state.showLocusW && fam.locusW ? [{ col: theme.violet, txt: "-- Ortskurve W" }] : [])
      ];
      for (let i = leg.length - 1; i >= 0; i--) {
        ctx.fillStyle = leg[i].col;
        ctx.fillText(leg[i].txt, lx, ly);
        lx -= ctx.measureText(leg[i].txt).width + 14;
      }
      ctx.restore();

      ML.drawCanvasSlider(ctx, sliderA, theme, {
        hovered: state.hoverKeys.has("sliderA"),
        grabbed: state.handGrab[0] === "sliderA" || state.handGrab[1] === "sliderA" || state.pointerGrab === "sliderA"
      });
    },

    getHudData() {
      const fam = getFam();
      const exts = fam.extrema(state.a);
      const extStr = exts.length > 0 ? `(${ML.fmt(exts[0].x, 2)} | ${ML.fmt(exts[0].y, 2)})` : "keine";
      const fixStr = fam.fixpoints.length > 0 ? fam.fixpoints.map((f) => `(${f.x}|${f.y})`).join(", ") : "keine";

      return {
        topic: "Funktionsschar & Ortskurve",
        grade: "Q-Phase (eA)",
        formula: fam.formula,
        metrics: [
          { label: "Parameter a", value: ML.fmt(state.a, 2) },
          { label: "Extrempunkt E_a", value: extStr },
          { label: "Ortskurve E", value: fam.locusExtText.split("≈")[0].trim() },
          { label: "Fixpunkte", value: fixStr }
        ],
        note: `Eliminiere Parameter a aus (x(a) | y(a)): Alle Extrempunkte wandern exakt auf ${fam.locusExtText}.`
      };
    },

    getLiveExplanation() {
      const fam = getFam();
      const exts = fam.extrema(state.a);
      if (fam.id === "cubic-bif" && state.a <= 0.02) {
        return `Fallunterscheidung! Bei a = ${ML.fmt(state.a, 2)} ≤ 0 hat f_a′(x) = 3x² − a keine zwei Nullstellen — die Scharkurve steigt streng monoton ohne Extrema.`;
      }
      if (exts.length > 0) {
        return `Für a = ${ML.fmt(state.a, 2)} liegt ${exts[0].lbl} bei (${ML.fmt(exts[0].x, 2)} | ${ML.fmt(exts[0].y, 2)}) — exakt auf der Ortskurve ${fam.locusExtText}!`;
      }
      return `Für a = ${ML.fmt(state.a, 2)} entartet f_a(x) zu einer Geraden y = 1 durch alle Fixpunkte.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (lay.extPx && ML.dist2D(pt, lay.extPx) < 38) { state.pointerGrab = "ext"; state.animateA = false; this.onPointerMove(x, y); return true; }
      if (ML.hitTestSlider(pt, lay.sliderA, 24)) { state.pointerGrab = "sliderA"; state.animateA = false; this.onPointerMove(x, y); return true; }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "sliderA") {
        state.a = ML.sliderValueFromX(x, lay.sliderA);
      } else if (state.pointerGrab === "ext") {
        if (lay.fam.aFromExtX) state.a = lay.fam.aFromExtX(lay.vp.toMathX(x));
        else if (lay.fam.aFromExtY) state.a = lay.fam.aFromExtY(lay.vp.toMathY(y));
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      const fam = getFam();
      state.animateA = false;
      state.a = ML.clamp(state.a - Math.sign(deltaY) * (fam.aMax - fam.aMin) * 0.04, fam.aMin, fam.aMax);
    }
  };

  ML.modules["param-family"] = paramFamilyModule;
})(window);
