/* ============================================================================
 * Modul 6.3 (Uni-Math): Taylor-Polynome & Konvergenzradius
 * Quelle / Inspiration: Andreas Lindner (Analysis I — CARd6jnt, Analysis II —
 *   djtsc85n, Md3wrsRB)
 * - 4 Funktionen mit exakten Taylor-Koeffizienten bis Grad n = 17:
 *   sin(x), e^x, ln(1+x) (R = 1+x₀) und 1/(1+x²) (komplexe Polstellen ±i!)
 * - Pinch auf Entwicklungspunkt x₀, Prüfpunkt x & Grad-Regler n
 * - Sichtbare Konvergenzmauer (x₀ − R; x₀ + R) & Tangenten-Vergleich T₁
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  function factorial(k) {
    let r = 1;
    for (let i = 2; i <= k; i++) r *= i;
    return r;
  }

  const FUNCS = [
    {
      id: "sin",
      label: "sin(x)",
      formula: "f(x) = sin(x)  ·  R = ∞",
      xMin: -6.5, xMax: 6.5, yMin: -2.4, yMax: 2.4,
      x0Min: -4.2, x0Max: 4.2, x0Def: 0.0, xTestDef: 2.4, degDef: 5,
      f: (x) => Math.sin(x),
      coeff: (k, x0) => Math.sin(x0 + k * Math.PI * 0.5) / factorial(k),
      radius: () => Infinity,
      wallText: "Überall konvergent (R = ∞)"
    },
    {
      id: "exp",
      label: "e^x",
      formula: "f(x) = eˣ  ·  R = ∞",
      xMin: -4.2, xMax: 3.4, yMin: -1.6, yMax: 7.5,
      x0Min: -2.2, x0Max: 1.6, x0Def: 0.0, xTestDef: 1.6, degDef: 3,
      f: (x) => Math.exp(x),
      coeff: (k, x0) => Math.exp(x0) / factorial(k),
      radius: () => Infinity,
      wallText: "Überall konvergent (R = ∞)"
    },
    {
      id: "ln",
      label: "ln(1 + x)",
      formula: "f(x) = ln(1 + x)  ·  R = 1 + x₀",
      xMin: -1.6, xMax: 4.2, yMin: -2.8, yMax: 2.6,
      x0Min: -0.55, x0Max: 2.0, x0Def: 0.0, xTestDef: 0.85, degDef: 6,
      f: (x) => (x > -0.999 ? Math.log(1 + x) : NaN),
      coeff: (k, x0) => {
        if (k === 0) return Math.log(1 + x0);
        const s = k % 2 === 1 ? 1 : -1;
        return s / (k * Math.pow(1 + x0, k));
      },
      radius: (x0) => 1 + x0,
      wallText: "Konvergenzradius R = 1 + x₀ (Polstelle bei x = −1)"
    },
    {
      id: "runge",
      label: "1 / (1 + x²)",
      formula: "f(x) = 1 / (1 + x²)  ·  R = √(1 + x₀²)",
      xMin: -3.2, xMax: 3.2, yMin: -1.2, yMax: 1.85,
      x0Min: -1.8, x0Max: 1.8, x0Def: 0.0, xTestDef: 0.85, degDef: 8,
      f: (x) => 1 / (1 + x * x),
      coeff: (k, x0) => {
        const r = Math.hypot(x0, 1);
        const th = Math.atan2(1, x0);
        const s = k % 2 === 0 ? 1 : -1;
        return (s * Math.sin((k + 1) * th)) / Math.pow(r, k + 1);
      },
      radius: (x0) => Math.hypot(x0, 1),
      wallText: "R = √(1 + x₀²) wegen komplexer Polstellen bei ±i!"
    }
  ];

  const state = {
    fnIdx: 0,
    x0: 0.0,
    xTest: 2.4,
    degree: 5,
    showTangent: true,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null,
    width: 1280,
    height: 720
  };

  function getFn() {
    return FUNCS[state.fnIdx];
  }

  function evalTaylor(fnObj, x, x0, deg) {
    const dx = x - x0;
    let sum = 0;
    let pow = 1;
    for (let k = 0; k <= deg; k++) {
      sum += fnObj.coeff(k, x0) * pow;
      pow *= dx;
    }
    return sum;
  }

  function selectFn(idx) {
    state.fnIdx = ((idx % FUNCS.length) + FUNCS.length) % FUNCS.length;
    const fn = getFn();
    state.x0 = fn.x0Def;
    state.xTest = fn.xTestDef;
    state.degree = fn.degDef;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    const fn = getFn();
    state.x0 = fn.x0Def;
    state.xTest = fn.xTestDef;
    state.degree = fn.degDef;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const fn = getFn();
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(20, Math.min(44, w * 0.03));
    const topY = w <= 1220 ? 116 : 126;
    const boxW = Math.max(300, rightLimit - leftX);
    const boxH = Math.max(240, h - topY - 124);
    const box = { x: leftX, y: topY, w: boxW, h: boxH };
    const vp = ML.createViewport(box, fn.xMin, fn.xMax, fn.yMin, fn.yMax);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const availW = Math.max(220, rightLimit - sliderStart - 16);
    const sw = Math.min(320, Math.max(170, availW * 0.62));
    const sliderY = Math.min(h - 52, topY + boxH + 68);

    const sliders = [
      {
        id: "slDeg",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 0,
        max: 17,
        step: 1,
        value: state.degree,
        label: "Polynomgrad n",
        valueText: `T_${Math.round(state.degree)}(x)`,
        color: "#f97316"
      }
    ];

    return { vp, sliders, fn };
  }

  function getHandles(vp, fn) {
    const y0 = fn.f(state.x0);
    const yt = fn.f(state.xTest);
    return [
      {
        id: "x0",
        x: vp.toPxX(state.x0),
        y: vp.toPxY(Number.isFinite(y0) ? y0 : 0)
      },
      {
        id: "xTest",
        x: vp.toPxX(state.xTest),
        y: vp.toPxY(Number.isFinite(yt) ? yt : 0)
      }
    ];
  }

  const uniTaylorModule = {
    id: "uni-taylor",
    name: "Taylor-Polynome & Konvergenzradius",
    short: "Taylor-Reihe",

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
        { key: "Pinch auf Grad n", val: "Von Tangente T₁ bis Polynom T₁₇ aufziehen" },
        { key: "Pinch auf x₀", val: "Entwicklungspunkt direkt auf f(x) verschieben" },
        { key: "Pinch auf Prüfpunkt", val: "Abweichung |f(x) − Tₙ(x)| live messen" }
      ];
    },

    getDockItems() {
      return [
        ...FUNCS.map((f, idx) => ({
          id: `ut-f-${f.id}`,
          label: f.label,
          active: state.fnIdx === idx,
          action: () => selectFn(idx)
        })),
        { sep: true },
        {
          id: "ut-tan",
          label: "Tangente T₁",
          active: state.showTangent,
          action: () => { state.showTangent = !state.showTangent; }
        },
        {
          id: "ut-reset",
          label: "Reset",
          active: false,
          action: (w, h) => resetMod(w, h)
        }
      ];
    },

    update(dt, hands, w, h) {
      state.width = w;
      state.height = h;
      const { vp, sliders, fn } = getLayout(w, h);
      const handles = getHandles(vp, fn);

      state.hoverKeys.clear();
      for (const hand of hands) {
        const sIdx = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) {
          state.handGrab[sIdx] = null;
          continue;
        }
        const pt = hand.pinchPos;

        if (state.handGrab[sIdx]) {
          if (hand.activePinch) {
            const gId = state.handGrab[sIdx];
            if (gId === "slDeg") {
              state.degree = Math.round(ML.sliderValueFromX(pt.x, sliders[0]));
              hand.roleTag = `Grad n = ${state.degree}`;
            } else if (gId === "x0") {
              state.x0 = ML.clamp(vp.toMathX(pt.x), fn.x0Min, fn.x0Max);
              hand.roleTag = `x₀ = ${ML.fmt(state.x0, 2)}`;
            } else if (gId === "xTest") {
              const minX = fn.id === "ln" ? -0.92 : fn.xMin + 0.2;
              state.xTest = ML.clamp(vp.toMathX(pt.x), minX, fn.xMax - 0.2);
              hand.roleTag = `x = ${ML.fmt(state.xTest, 2)}`;
            }
            continue;
          } else {
            state.handGrab[sIdx] = null;
          }
        }

        // Hit-Test: Slider -> Handles
        if (ML.hitTestSlider(pt, sliders[0], 26)) {
          state.hoverKeys.add("slDeg");
          if (hand.activePinch) {
            state.handGrab[sIdx] = "slDeg";
            state.degree = Math.round(ML.sliderValueFromX(pt.x, sliders[0]));
            hand.roleTag = `Grad n = ${state.degree}`;
          }
          continue;
        }

        let best = null;
        let bestD = 38;
        for (const hd of handles) {
          const d = ML.dist2D(pt, hd);
          if (d < bestD) { bestD = d; best = hd; }
        }
        if (best) {
          state.hoverKeys.add(best.id);
          if (hand.activePinch) {
            state.handGrab[sIdx] = best.id;
            if (best.id === "x0") state.x0 = ML.clamp(vp.toMathX(pt.x), fn.x0Min, fn.x0Max);
            else state.xTest = ML.clamp(vp.toMathX(pt.x), fn.id === "ln" ? -0.92 : fn.xMin + 0.2, fn.xMax - 0.2);
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      const { vp, sliders, fn } = getLayout(w, h);
      const deg = Math.round(state.degree);
      const R = fn.radius(state.x0);

      ML.drawCoordSystem(ctx, vp, theme, {
        title: `Taylor-Approximation T_${deg}(x) um x₀ = ${ML.fmt(state.x0, 2)}`,
        piTicks: fn.id === "sin"
      });

      // 1. Konvergenzintervall (x₀ - R, x₀ + R) sichtbar einfärben, wenn R < ∞
      if (Number.isFinite(R)) {
        const lo = state.x0 - R;
        const hi = state.x0 + R;
        ML.clipViewport(ctx, vp, () => {
          const pxLo = Math.max(vp.box.x, vp.toPxX(lo));
          const pxHi = Math.min(vp.box.x + vp.box.w, vp.toPxX(hi));
          if (pxHi > pxLo) {
            ctx.fillStyle = ML.hexToRgba(theme.emerald, theme.id === "light" ? 0.08 : 0.09);
            ctx.fillRect(pxLo, vp.box.y, pxHi - pxLo, vp.box.h);
          }

          // Rote Konvergenzmauern
          ctx.strokeStyle = ML.hexToRgba(theme.rose, 0.78);
          ctx.lineWidth = 1.9;
          ctx.setLineDash([6, 5]);
          for (const bx of [lo, hi]) {
            if (bx <= vp.xMin || bx >= vp.xMax) continue;
            const px = vp.toPxX(bx);
            ctx.beginPath();
            ctx.moveTo(px, vp.box.y + 4);
            ctx.lineTo(px, vp.box.y + vp.box.h - 4);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        });

        // Beschriftung der Konvergenzmauern
        if (hi < vp.xMax - 0.25) {
          ML.drawPillLabel(ctx, vp.toPxX(hi), vp.box.y + 38, `Konvergenzgrenze x₀+R`, theme, theme.rose);
        }
      }

      // 2. Tangente T₁(x) als Vergleich (Schul-Brücke!)
      if (state.showTangent && deg !== 1) {
        ML.plotFunction(ctx, vp, (x) => evalTaylor(fn, x, state.x0, 1), ML.hexToRgba(theme.deriv1, 0.55), {
          width: 1.8,
          dashed: true
        });
      }

      // 3. Originalfunktion f(x)
      ML.plotFunction(ctx, vp, fn.f, theme.fn, { width: 3.1 });

      // 4. Taylor-Polynom T_n(x)
      ML.plotFunction(ctx, vp, (x) => evalTaylor(fn, x, state.x0, deg), theme.fn2, { width: 2.9 });

      // 5. Fehlerbalken am Prüfpunkt xTest
      const yExact = fn.f(state.xTest);
      const yTay = evalTaylor(fn, state.xTest, state.x0, deg);
      if (Number.isFinite(yExact) && Number.isFinite(yTay)) {
        const pxT = vp.toPxX(state.xTest);
        const pyE = vp.toPxY(yExact);
        const pyT = ML.clamp(vp.toPxY(yTay), vp.box.y + 6, vp.box.y + vp.box.h - 6);

        ML.clipViewport(ctx, vp, () => {
          ctx.strokeStyle = theme.amber;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(pxT, pyE);
          ctx.lineTo(pxT, pyT);
          ctx.stroke();

          ctx.fillStyle = theme.fn2;
          ctx.beginPath();
          ctx.arc(pxT, pyT, 5, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // 6. Ziehpunkte P(x₀) & Prüfpunkt x
      const handles = getHandles(vp, fn);
      ML.drawHandle(ctx, handles[0].x, handles[0].y, theme.emerald, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("x0"),
        grabbed: state.pointerGrab === "x0" || state.handGrab[0] === "x0" || state.handGrab[1] === "x0",
        label: `x₀ = ${ML.fmt(state.x0, 2)}`,
        labelDy: -24
      });

      ML.drawHandle(ctx, handles[1].x, handles[1].y, theme.amber, theme, {
        radius: 7.8,
        hovered: state.hoverKeys.has("xTest"),
        grabbed: state.pointerGrab === "xTest" || state.handGrab[0] === "xTest" || state.handGrab[1] === "xTest",
        label: `Prüf x = ${ML.fmt(state.xTest, 2)}`,
        labelDy: 24
      });

      // 7. Grad-Slider
      ML.drawCanvasSlider(ctx, sliders[0], theme, {
        hovered: state.hoverKeys.has("slDeg"),
        grabbed: state.pointerGrab === "slDeg" || state.handGrab[0] === "slDeg" || state.handGrab[1] === "slDeg"
      });
    },

    getHudData() {
      const fn = getFn();
      const deg = Math.round(state.degree);
      const R = fn.radius(state.x0);
      const yExact = fn.f(state.xTest);
      const yTay = evalTaylor(fn, state.xTest, state.x0, deg);
      const err = Number.isFinite(yExact) && Number.isFinite(yTay) ? Math.abs(yExact - yTay) : NaN;

      return {
        topic: `Uni-Math · Taylor (${fn.label})`,
        grade: "Über den Tellerrand",
        formula: "T_n(x) = Σ [f^(k)(x₀) / k!] · (x − x₀)^k",
        metrics: [
          { label: "Grad n", value: `${deg} ${deg === 1 ? "(Tangente!)" : ""}` },
          { label: "Konvergenzradius R", value: Number.isFinite(R) ? ML.fmt(R, 2) : "∞" },
          { label: `f(${ML.fmt(state.xTest, 2)}) vs. T_${deg}`, value: `${ML.fmt(yExact, 3)} / ${ML.fmt(yTay, 3)}` },
          { label: "Fehler |f − T_n|", value: err < 0.0005 ? "< 0,0005" : ML.fmt(err, 4) }
        ],
        note: fn.wallText
      };
    },

    getLiveExplanation() {
      const fn = getFn();
      const deg = Math.round(state.degree);
      const R = fn.radius(state.x0);
      if (deg === 1) {
        return `Bei Grad n = 1 ist das Taylor-Polynom T₁(x) exakt die aus dem LK bekannte Tangente in x₀ = ${ML.fmt(state.x0, 2)}! Ziehe den Regler n hoch, um höhere Ableitungen zuzuschalten.`;
      }
      if (fn.id === "runge") {
        return `Rätsel bei 1/(1+x²): Auf der reellen Achse ist die Kurve völlig glatt — trotzdem divergiert T_${deg}(x) exakt ab |x − x₀| > R = ${ML.fmt(R, 2)}, weil bei ±i im Komplexen Polstellen liegen!`;
      }
      if (fn.id === "ln") {
        return `Bei ln(1+x) sperrt die Polstelle bei x = −1 den Konvergenzradius auf R = 1 + x₀ = ${ML.fmt(R, 2)} ein — deshalb divergiert T_${deg}(x) auch rechts symmetrisch ab x = ${ML.fmt(state.x0 + R, 2)}!`;
      }
      return `Für ${fn.label} gilt R = ∞: Schon mit Grad n = ${deg} schmiegt sich T_${deg}(x) über einen weiten Bereich nahezu perfekt an f(x) an — so berechnen Taschenrechner und Computer Funktionswerte!`;
    },

    onPointerDown(x, y) {
      const { vp, sliders, fn } = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.hitTestSlider(pt, sliders[0], 22)) {
        state.pointerGrab = "slDeg";
        this.onPointerMove(x, y);
        return true;
      }
      const handles = getHandles(vp, fn);
      let best = null;
      let bestD = 32;
      for (const hd of handles) {
        const d = ML.dist2D(pt, hd);
        if (d < bestD) { bestD = d; best = hd; }
      }
      if (best) {
        state.pointerGrab = best.id;
        return true;
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const { vp, sliders, fn } = getLayout(state.width, state.height);
      if (state.pointerGrab === "slDeg") {
        state.degree = Math.round(ML.sliderValueFromX(x, sliders[0]));
      } else if (state.pointerGrab === "x0") {
        state.x0 = ML.clamp(vp.toMathX(x), fn.x0Min, fn.x0Max);
      } else if (state.pointerGrab === "xTest") {
        state.xTest = ML.clamp(vp.toMathX(x), fn.id === "ln" ? -0.92 : fn.xMin + 0.2, fn.xMax - 0.2);
      }
    },

    onPointerUp() {
      state.pointerGrab = null;
    },

    onWheel(deltaY) {
      state.degree = ML.clamp(Math.round(state.degree - Math.sign(deltaY)), 0, 17);
    }
  };

  ML.modules["uni-taylor"] = uniTaylorModule;
})(window);
