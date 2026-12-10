/* ============================================================================
 * Modul 8.4 (Uni-Math 2): Newton-Verfahren, Newton-Fraktal (ℂ) & Banach-Fixpunkt
 * Quellen / Inspiration:
 * - Andreas Lindner (Analysis I — Das Newtonsche Näherungsverfahren uN22nP6P)
 * - Andreas Lindner (Analysis II — Banachscher Fixpunktsatz B9TxbyZm)
 * - Ergänzung: Komplexes 3-/4-farbiges Newton-Fraktal & Cobweb-Diagramm
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const MODES = [
    { id: "newton1d", label: "Newton 1D" },
    { id: "fractal", label: "Newton-Fraktal (ℂ)" },
    { id: "cobweb", label: "Banach-Fixpunkt" }
  ];

  const N1D_FUNCS = [
    {
      id: "sqrt2",
      label: "x² − 2 (→ √2)",
      formula: "f(x) = x² − 2   (Nullstelle √2 ≈ 1,414214)",
      f: (x) => x * x - 2,
      df: (x) => 2 * x,
      xMin: -2.6, xMax: 3.6, yMin: -2.8, yMax: 5.2, defX0: 2.85,
      root: Math.SQRT2
    },
    {
      id: "cubic",
      label: "x³ − x − 1",
      formula: "f(x) = x³ − x − 1   (Nullstelle ≈ 1,324718)",
      f: (x) => x * x * x - x - 1,
      df: (x) => 3 * x * x - 1,
      xMin: -2.2, xMax: 2.8, yMin: -3.2, yMax: 4.5, defX0: 2.15,
      root: 1.324717957
    },
    {
      id: "trap",
      label: "Falle: x³−2x+2",
      formula: "f(x) = x³ − 2x + 2   (Bei x₀ ≈ 0 droht der 2-Zyklus 0 ↔ 1!)",
      f: (x) => x * x * x - 2 * x + 2,
      df: (x) => 3 * x * x - 2,
      xMin: -2.6, xMax: 2.4, yMin: -2.8, yMax: 4.2, defX0: 0.08,
      root: -1.769292354
    }
  ];

  const COBWEB_FUNCS = [
    {
      id: "cos",
      label: "cos(x) (Kontraktion)",
      formula: "x_{n+1} = cos(x_n)   (|g′(x*)| ≈ 0,67 < 1 ⇒ Dottie-Zahl 0,7391!)",
      g: (x) => Math.cos(x),
      dg: (x) => -Math.sin(x),
      xMin: -0.2, xMax: 1.55, yMin: -0.2, yMax: 1.35, defX0: 1.35, hasR: false
    },
    {
      id: "heron",
      label: "Heron (→ √2)",
      formula: "x_{n+1} = ½·(x_n + 2/x_n)   (Babylonisches Wurzelziehen)",
      g: (x) => 0.5 * (x + 2 / Math.max(0.15, x)),
      dg: (x) => 0.5 * (1 - 2 / Math.max(0.02, x * x)),
      xMin: 0.4, xMax: 3.4, yMin: 0.4, yMax: 3.2, defX0: 3.1, hasR: false
    },
    {
      id: "logistic",
      label: "Logistisch r·x(1−x)",
      formula: "x_{n+1} = r · x_n · (1 − x_n)   (Fixpunkt → 2-Zyklus → Chaos!)",
      g: (x, r) => r * x * (1 - x),
      dg: (x, r) => r * (1 - 2 * x),
      xMin: -0.05, xMax: 1.08, yMin: -0.05, yMax: 1.08, defX0: 0.22, hasR: true
    }
  ];

  // Komplexe Einheitswurzeln & Newton-Schritt für z^deg - 1 = 0
  function getRoots(deg) {
    const out = [];
    for (let k = 0; k < deg; k++) {
      const a = (2 * Math.PI * k) / deg;
      out.push({ re: Math.cos(a), im: Math.sin(a) });
    }
    return out;
  }

  function complexPow(re, im, n) {
    let rr = 1, ri = 0;
    for (let i = 0; i < n; i++) {
      const nr = rr * re - ri * im;
      ri = rr * im + ri * re;
      rr = nr;
    }
    return { re: rr, im: ri };
  }

  function newtonStepC(re, im, deg) {
    // z_{k+1} = z - (z^deg - 1) / (deg * z^(deg-1))
    const p1 = complexPow(re, im, deg - 1);
    const p = { re: p1.re * re - p1.im * im - 1, im: p1.re * im + p1.im * re };
    const dr = deg * p1.re;
    const di = deg * p1.im;
    const den = dr * dr + di * di;
    if (den < 1e-12) return { re, im };
    const qr = (p.re * dr + p.im * di) / den;
    const qi = (p.im * dr - p.re * di) / den;
    return { re: re - qr, im: im - qi };
  }

  function newtonOrbitC(z0Re, z0Im, deg, maxSteps = 26) {
    const roots = getRoots(deg);
    const pts = [{ re: z0Re, im: z0Im }];
    let re = z0Re, im = z0Im;
    let winRoot = -1;
    for (let i = 0; i < maxSteps; i++) {
      for (let r = 0; r < roots.length; r++) {
        if (Math.hypot(re - roots[r].re, im - roots[r].im) < 1e-3) {
          winRoot = r;
          break;
        }
      }
      if (winRoot !== -1) break;
      const nxt = newtonStepC(re, im, deg);
      re = nxt.re;
      im = nxt.im;
      if (!Number.isFinite(re) || !Number.isFinite(im) || Math.hypot(re, im) > 20) break;
      pts.push({ re, im });
    }
    if (winRoot === -1) {
      let bestD = Infinity;
      for (let r = 0; r < roots.length; r++) {
        const d = Math.hypot(re - roots[r].re, im - roots[r].im);
        if (d < bestD) { bestD = d; winRoot = r; }
      }
    }
    return { pts, winRoot, steps: pts.length - 1 };
  }

  const ROOT_COLORS_DARK = [
    [56, 189, 248],   // Cyan
    [244, 114, 182],  // Pink
    [52, 211, 153],   // Emerald
    [251, 191, 36]    // Amber
  ];
  const ROOT_COLORS_HEX = ["#38bdf8", "#f472b6", "#34d399", "#fbbf24"];

  const fracCache = {
    canvas: null,
    ctx: null,
    key: ""
  };

  const F_RANGE = 1.65;

  function renderNewtonFractalBitmap(deg, dark) {
    const W = 220, H = 196;
    const key = `${deg}_${dark ? "d" : "l"}`;
    if (fracCache.canvas && fracCache.key === key) return fracCache.canvas;
    if (typeof document === "undefined") return null;
    if (!fracCache.canvas) {
      fracCache.canvas = document.createElement("canvas");
      fracCache.ctx = fracCache.canvas.getContext("2d");
    }
    fracCache.canvas.width = W;
    fracCache.canvas.height = H;
    const ctxOff = fracCache.ctx;
    if (!ctxOff) return null;

    const img = ctxOff.createImageData(W, H);
    const data = img.data;
    const roots = getRoots(deg);
    const maxIt = 24;

    for (let py = 0; py < H; py++) {
      const im0 = F_RANGE - (py / (H - 1)) * (2 * F_RANGE);
      for (let px = 0; px < W; px++) {
        let re = -F_RANGE * 1.12 + (px / (W - 1)) * (2 * F_RANGE * 1.12);
        let im = im0;
        let win = 0;
        let it = 0;
        for (; it < maxIt; it++) {
          let hit = -1;
          for (let r = 0; r < roots.length; r++) {
            const dr = re - roots[r].re;
            const di = im - roots[r].im;
            if (dr * dr + di * di < 0.0012) { hit = r; break; }
          }
          if (hit !== -1) { win = hit; break; }
          const nxt = newtonStepC(re, im, deg);
          re = nxt.re;
          im = nxt.im;
        }
        const base = ROOT_COLORS_DARK[win % ROOT_COLORS_DARK.length];
        // Schattierung nach Konvergenzgeschwindigkeit (langsame Fraktalgrenze leuchtet tief/kontrastreich)
        const speed = 1 - Math.min(1, it / maxIt);
        const factor = dark ? (0.22 + 0.78 * Math.pow(speed, 0.75)) : (0.42 + 0.52 * Math.pow(speed, 0.75));
        const idx = (py * W + px) * 4;
        if (dark) {
          data[idx] = Math.round(base[0] * factor);
          data[idx + 1] = Math.round(base[1] * factor);
          data[idx + 2] = Math.round(base[2] * factor);
        } else {
          data[idx] = Math.round(ML.lerp(245, base[0] * 0.85, 1 - 0.55 * speed));
          data[idx + 1] = Math.round(ML.lerp(247, base[1] * 0.85, 1 - 0.55 * speed));
          data[idx + 2] = Math.round(ML.lerp(252, base[2] * 0.85, 1 - 0.55 * speed));
        }
        data[idx + 3] = 255;
      }
    }
    ctxOff.putImageData(img, 0, 0);
    fracCache.key = key;
    return fracCache.canvas;
  }

  const state = {
    modeIdx: 0,
    // Modus 1: Newton 1D
    n1dIdx: 0,
    x0: 2.85,
    steps1D: 4,
    // Modus 2: Newton-Fraktal C
    fracDeg: 3,
    z0Re: -0.42,
    z0Im: 0.62,
    // Modus 3: Banach Cobweb
    cobIdx: 0,
    cobX0: 1.35,
    logR: 3.15,
    cobSteps: 22,
    // Interaktion
    width: 1280,
    height: 720,
    pointerGrab: null,
    handGrabs: { 0: null, 1: null },
    hoverId: null
  };

  function getN1D() { return N1D_FUNCS[state.n1dIdx]; }
  function getCob() { return COBWEB_FUNCS[state.cobIdx]; }

  function computeNewton1D() {
    const fn = getN1D();
    const xs = [state.x0];
    let x = state.x0;
    for (let i = 0; i < state.steps1D; i++) {
      const d = fn.df(x);
      if (Math.abs(d) < 1e-4) break;
      const nx = x - fn.f(x) / d;
      if (!Number.isFinite(nx) || Math.abs(nx) > 40) break;
      xs.push(nx);
      x = nx;
    }
    return xs;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(18, Math.min(40, w * 0.028));
    const topY = w <= 1220 ? 116 : 126;
    const stageW = Math.max(300, rightLimit - leftX);
    const hasSlider = state.modeIdx === 0 || (state.modeIdx === 2 && getCob().hasR);
    const boxH = Math.max(240, h - topY - (hasSlider ? 122 : 46));
    const box = { x: leftX, y: topY, w: stageW, h: boxH };

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const sw = Math.min(310, Math.max(165, (rightLimit - sliderStart - 20) * 0.75));
    const sliderY = Math.min(h - 52, topY + boxH + 66);

    if (state.modeIdx === 0) {
      const fn = getN1D();
      const vp = ML.createViewport(box, fn.xMin, fn.xMax, fn.yMin, fn.yMax);
      const slSteps = {
        id: "slSteps",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 1,
        max: 6,
        step: 1,
        value: state.steps1D,
        label: "Newton-Schritte k",
        valueText: `k = ${state.steps1D}`,
        color: "#38bdf8"
      };
      return { box, vp, slider: slSteps };
    }

    if (state.modeIdx === 1) {
      const vp = ML.createViewport(box, -F_RANGE * 1.12, F_RANGE * 1.12, -F_RANGE, F_RANGE);
      return { box, vp };
    }

    const cob = getCob();
    const vp = ML.createViewport(box, cob.xMin, cob.xMax, cob.yMin, cob.yMax);
    const slR = cob.hasR
      ? {
          id: "slR",
          x: sliderStart,
          y: sliderY,
          w: sw,
          min: 1.8,
          max: 3.95,
          step: 0.01,
          value: state.logR,
          label: "Wachstumsparameter r",
          valueText: `r = ${ML.fmt(state.logR, 2)}`,
          color: state.logR < 3.0 ? "#34d399" : state.logR < 3.57 ? "#fbbf24" : "#fb7185"
        }
      : null;
    return { box, vp, slider: slR };
  }

  function applyDrag(grabId, pt, lay) {
    if (grabId === "slSteps") {
      state.steps1D = Math.round(ML.sliderValueFromX(pt.x, lay.slider));
    } else if (grabId === "slR") {
      state.logR = ML.sliderValueFromX(pt.x, lay.slider);
    } else if (grabId === "x0") {
      const fn = getN1D();
      state.x0 = ML.clamp(lay.vp.toMathX(pt.x), fn.xMin + 0.15, fn.xMax - 0.15);
    } else if (grabId === "z0") {
      const m = lay.vp.toMath(pt.x, pt.y);
      state.z0Re = ML.clamp(m.x, -F_RANGE * 1.08, F_RANGE * 1.08);
      state.z0Im = ML.clamp(m.y, -F_RANGE * 0.96, F_RANGE * 0.96);
    } else if (grabId === "cobX0") {
      const cob = getCob();
      state.cobX0 = ML.clamp(lay.vp.toMathX(pt.x), cob.xMin + 0.05, cob.xMax - 0.05);
    }
  }

  function hitTarget(pt, lay, pad = 34) {
    if (lay.slider && ML.hitTestSlider(pt, lay.slider, 24)) return lay.slider.id;
    const inBox = pt.x >= lay.box.x && pt.x <= lay.box.x + lay.box.w &&
                  pt.y >= lay.box.y && pt.y <= lay.box.y + lay.box.h;
    if (!inBox) return null;

    if (state.modeIdx === 0) {
      const p0 = lay.vp.toPx(state.x0, 0);
      if (ML.dist2D(pt, p0) <= pad) return "x0";
      return "x0";
    }
    if (state.modeIdx === 1) return "z0";
    return "cobX0";
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.n1dIdx = 0;
    state.x0 = N1D_FUNCS[0].defX0;
    state.steps1D = 4;
    state.fracDeg = 3;
    state.z0Re = -0.42;
    state.z0Im = 0.62;
    state.cobIdx = 0;
    state.cobX0 = COBWEB_FUNCS[0].defX0;
    state.logR = 3.15;
    state.pointerGrab = null;
    state.handGrabs = { 0: null, 1: null };
  }

  const uni2NewtonModule = {
    id: "uni2-newton",
    name: "Newton-Verfahren, Newton-Fraktal & Banach-Fixpunkt",
    short: "Newton & Fixpunkt",

    init(w, h) { resetMod(w, h); },
    resize(w, h) { state.width = w; state.height = h; },
    reset(w, h) { resetMod(w, h); },

    getGestures() {
      if (state.modeIdx === 0) {
        return [
          { key: "Pinch auf x₀", val: "Startwert verschieben & Tangenten-Sprint beobachten" },
          { key: "Regler k", val: "Anzahl Newton-Schritte (1 bis 6) einstellen" },
          { key: "Funktion wechseln", val: "Auch den Newton-2-Zyklus bei x³−2x+2 testen!" }
        ];
      }
      if (state.modeIdx === 1) {
        return [
          { key: "Pinch auf z₀", val: "Startpunkt quer über das Newton-Fraktal ziehen" },
          { key: "Fraktal-Grenze", val: "Dort liegen ALLE 3 (bzw. 4) Farben direkt nebeneinander!" },
          { key: "Dock: z³ / z⁴", val: "Zwischen 3-farbigem & 4-farbigem Fraktal wechseln" }
        ];
      }
      return [
        { key: "Pinch auf x₀", val: "Startwert für das Spinnennetz x_{n+1} = g(x_n) wählen" },
        { key: "Banach-Magnet", val: "Für |g′| < 1 saugt der Fixpunkt jeden Startwert an!" },
        { key: "Logistisch r", val: "Periodenverdopplung bis ins Chaos aufziehen" }
      ];
    },

    getDockItems() {
      const items = MODES.map((m, idx) => ({
        id: `u2n-m-${m.id}`,
        label: m.label,
        active: state.modeIdx === idx,
        action: () => {
          state.modeIdx = idx;
          state.pointerGrab = null;
          state.handGrabs = { 0: null, 1: null };
        }
      }));
      items.push({ sep: true });

      if (state.modeIdx === 0) {
        items.push({
          id: "u2n-fn",
          label: `f: ${getN1D().label.split(" ")[0]}`,
          active: false,
          action: () => {
            state.n1dIdx = (state.n1dIdx + 1) % N1D_FUNCS.length;
            state.x0 = getN1D().defX0;
          }
        });
      } else if (state.modeIdx === 1) {
        items.push({
          id: "u2n-deg3",
          label: "z³ − 1 = 0",
          active: state.fracDeg === 3,
          action: () => { state.fracDeg = 3; }
        });
        items.push({
          id: "u2n-deg4",
          label: "z⁴ − 1 = 0",
          active: state.fracDeg === 4,
          action: () => { state.fracDeg = 4; }
        });
      } else {
        items.push({
          id: "u2n-cob",
          label: `g: ${getCob().label.split(" ")[0]}`,
          active: false,
          action: () => {
            state.cobIdx = (state.cobIdx + 1) % COBWEB_FUNCS.length;
            state.cobX0 = getCob().defX0;
          }
        });
      }
      return items;
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);
      state.hoverId = null;
      if (frozen) return;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) {
          state.handGrabs[s] = null;
          continue;
        }
        if (hand.activePinch) {
          if (!state.handGrabs[s]) {
            const hit = hitTarget(hand.pinchPos, lay, 40);
            if (hit) {
              state.handGrabs[s] = hit;
              ML.audio.playTick(540, 0.05);
            }
          }
          if (state.handGrabs[s]) {
            applyDrag(state.handGrabs[s], hand.pinchPos, lay);
            hand.roleTag = "Ziehen";
            hand.roleColor = "#818cf8";
          }
        } else {
          state.handGrabs[s] = null;
          const hHit = hitTarget(hand.pinchPos, lay, 36);
          if (hHit) state.hoverId = hHit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const dark = theme.id === "dark";

      // ----------------------------------------------------------------------
      // Modus 1: Newton 1D (Tangenten-Sprint)
      // ----------------------------------------------------------------------
      if (state.modeIdx === 0) {
        const fn = getN1D();
        const vp = lay.vp;
        const xs = computeNewton1D();

        ML.drawCoordSystem(ctx, vp, theme, {
          showGrid: true,
          card: true,
          title: `Newton-Verfahren in ℝ — ${fn.formula}`
        });

        ML.plotFunction(ctx, vp, fn.f, theme.fn, { width: 3.0 });

        ML.clipViewport(ctx, vp, () => {
          // Exakte Nullstelle markieren
          const pr = vp.toPx(fn.root, 0);
          ctx.fillStyle = theme.emerald;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Tangenten-Treppe zeichnen
          for (let i = 0; i < xs.length - 1; i++) {
            const xi = xs[i];
            const xNext = xs[i + 1];
            const yi = fn.f(xi);
            const pAxis = vp.toPx(xi, 0);
            const pCurve = vp.toPx(xi, yi);
            const pNext = vp.toPx(xNext, 0);

            const t = i / Math.max(1, xs.length - 1);
            const col = i === 0 ? theme.amber : i === 1 ? theme.emerald : "#f472b6";

            // Vertikaler Lift (x_i, 0) -> (x_i, f(x_i))
            ctx.strokeStyle = ML.hexToRgba(col, 0.55);
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(pAxis.x, pAxis.y);
            ctx.lineTo(pCurve.x, pCurve.y);
            ctx.stroke();
            ctx.setLineDash([]);

            // Tangente von (x_i, f(x_i)) zur Nullstelle (x_{i+1}, 0)
            ctx.strokeStyle = col;
            ctx.lineWidth = 2.4 - t * 0.4;
            ctx.beginPath();
            ctx.moveTo(pCurve.x, pCurve.y);
            ctx.lineTo(pNext.x, pNext.y);
            ctx.stroke();

            // Kurvenpunkt
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(pCurve.x, pCurve.y, 4.5, 0, Math.PI * 2);
            ctx.fill();

            // Schnittpunkt x_{i+1}
            ctx.fillStyle = col;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(pNext.x, pNext.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            if (i < 3) {
              ctx.font = "650 10.5px ui-monospace, Consolas, monospace";
              ctx.fillStyle = col;
              ctx.textAlign = "center";
              ctx.textBaseline = "top";
              ctx.fillText(`x${"₁₂₃₄₅₆"[i]}`, pNext.x, pNext.y + 8);
            }
          }

          // Ziehbarer Startpunkt x₀ auf der x-Achse
          const p0 = vp.toPx(state.x0, 0);
          ML.drawHandle(ctx, p0.x, p0.y, theme.amber, theme, {
            hovered: state.hoverId === "x0",
            grabbed: state.pointerGrab === "x0" || state.handGrabs[0] === "x0" || state.handGrabs[1] === "x0",
            label: `Start x₀ = ${ML.fmt(state.x0, 2)}`,
            labelDy: 24
          });
        });

        ML.drawCanvasSlider(ctx, lay.slider, theme, {
          hovered: state.hoverId === "slSteps",
          grabbed: state.pointerGrab === "slSteps" || state.handGrabs[0] === "slSteps" || state.handGrabs[1] === "slSteps"
        });
        return;
      }

      // ----------------------------------------------------------------------
      // Modus 2: Newton-Fraktal in ℂ (z^3 - 1 = 0 oder z^4 - 1 = 0)
      // ----------------------------------------------------------------------
      if (state.modeIdx === 1) {
        const { box, vp } = lay;
        const bmp = renderNewtonFractalBitmap(state.fracDeg, dark);
        const roots = getRoots(state.fracDeg);
        const orb = newtonOrbitC(state.z0Re, state.z0Im, state.fracDeg, 24);

        ctx.save();
        ctx.fillStyle = theme.cardBg;
        ctx.strokeStyle = theme.pillBorder;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(box.x, box.y, box.w, box.h, 16);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2, 15);
        ctx.clip();

        if (bmp) ctx.drawImage(bmp, box.x, box.y, box.w, box.h);

        // Achsenkreuz + Einheitskreis
        const orig = vp.toPx(0, 0);
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(box.x, orig.y);
        ctx.lineTo(box.x + box.w, orig.y);
        ctx.moveTo(orig.x, box.y);
        ctx.lineTo(orig.x, box.y + box.h);
        ctx.stroke();

        // Komplexe Wurzeln w_1 .. w_d
        roots.forEach((rt, idx) => {
          const pr = vp.toPx(rt.re, rt.im);
          const col = ROOT_COLORS_HEX[idx % ROOT_COLORS_HEX.length];
          ctx.fillStyle = col;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, pr.x, pr.y - 20, `w${idx + 1}`, theme, col);
        });

        // Newton-Orbit von z₀ zur Gewinner-Wurzel!
        const winCol = ROOT_COLORS_HEX[Math.max(0, orb.winRoot) % ROOT_COLORS_HEX.length];
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        orb.pts.forEach((p, idx) => {
          const px = vp.toPx(p.re, p.im);
          if (idx === 0) ctx.moveTo(px.x, px.y);
          else ctx.lineTo(px.x, px.y);
        });
        ctx.stroke();

        for (let i = 1; i < orb.pts.length; i++) {
          const px = vp.toPx(orb.pts[i].re, orb.pts[i].im);
          ctx.fillStyle = winCol;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px.x, px.y, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Ziehbarer Startpunkt z₀
        const pz0 = vp.toPx(state.z0Re, state.z0Im);
        ML.drawHandle(ctx, pz0.x, pz0.y, "#ffffff", theme, {
          radius: 8,
          hovered: state.hoverId === "z0",
          grabbed: state.pointerGrab === "z0" || state.handGrabs[0] === "z0" || state.handGrabs[1] === "z0",
          label: `z₀ → w${orb.winRoot + 1} (${orb.steps} Schr.)`,
          labelDy: -22
        });

        ML.drawPillLabel(ctx, box.x + box.w * 0.5, box.y + 22,
          `Newton-Fraktal in ℂ: z${state.fracDeg === 3 ? "³" : "⁴"} − 1 = 0  (z₀ an die farbige Grenze ziehen!)`,
          theme, winCol);

        ctx.restore();
        return;
      }

      // ----------------------------------------------------------------------
      // Modus 3: Banach-Fixpunkt / Spinnennetz (Cobweb-Diagramm)
      // ----------------------------------------------------------------------
      const cob = getCob();
      const vp = lay.vp;
      ML.drawCoordSystem(ctx, vp, theme, {
        showGrid: true,
        card: true,
        title: `Banach-Fixpunkt & Spinnennetz — ${cob.label}`
      });

      // Winkelhalbierende y = x
      ML.plotFunction(ctx, vp, (x) => x, ML.hexToRgba(theme.textMuted, 0.55), { width: 1.8, dashed: true });
      // Iterationsfunktion y = g(x)
      ML.plotFunction(ctx, vp, (x) => cob.g(x, state.logR), theme.fn, { width: 3.0 });

      ML.clipViewport(ctx, vp, () => {
        // Spinnennetz-Pfad x_0 -> (x_0, g(x_0)) -> (g(x_0), g(x_0)) -> ...
        let x = state.cobX0;
        const pStart = vp.toPx(x, 0);
        ctx.save();
        ctx.strokeStyle = theme.amber;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(pStart.x, pStart.y);
        for (let i = 0; i < state.cobSteps; i++) {
          const y = cob.g(x, state.logR);
          if (!Number.isFinite(y)) break;
          const p1 = vp.toPx(x, y);
          const p2 = vp.toPx(y, y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          x = y;
        }
        ctx.stroke();

        // Endpunkt hervorheben
        const pEnd = vp.toPx(x, x);
        ctx.fillStyle = theme.emerald;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pEnd.x, pEnd.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Ziehbarer Startwert x₀
        ML.drawHandle(ctx, pStart.x, vp.toPxY(cob.yMin + (cob.yMax - cob.yMin) * 0.08), theme.amber, theme, {
          hovered: state.hoverId === "cobX0",
          grabbed: state.pointerGrab === "cobX0" || state.handGrabs[0] === "cobX0" || state.handGrabs[1] === "cobX0",
          label: `x₀ = ${ML.fmt(state.cobX0, 2)}`,
          labelDy: -22
        });
      });

      if (lay.slider) {
        ML.drawCanvasSlider(ctx, lay.slider, theme, {
          hovered: state.hoverId === "slR",
          grabbed: state.pointerGrab === "slR" || state.handGrabs[0] === "slR" || state.handGrabs[1] === "slR"
        });
      }
    },

    getHudData() {
      if (state.modeIdx === 0) {
        const fn = getN1D();
        const xs = computeNewton1D();
        const last = xs[xs.length - 1];
        const err = Math.abs(last - fn.root);
        return {
          topic: "Uni-Math 2 · Newton-Verfahren",
          grade: "Über den Tellerrand II",
          formula: "x_{k+1} = x_k − f(x_k) / f′(x_k)   (quadratische Konvergenz!)",
          metrics: [
            { label: "Startwert x₀", value: ML.fmt(state.x0, 3) },
            { label: `Nach k = ${xs.length - 1} Schritten`, value: ML.fmt(last, 6) },
            { label: "Exakte Nullstelle", value: ML.fmt(fn.root, 6) },
            { label: "Fehler |x_k − x*|", value: err < 1e-6 ? "< 0,000001!" : ML.fmt(err, 5) }
          ],
          note: "Quadratische Konvergenz: Mit jedem Tangenten-Schritt verdoppelt sich die Anzahl korrekter Nachkommastellen!"
        };
      }
      if (state.modeIdx === 1) {
        const orb = newtonOrbitC(state.z0Re, state.z0Im, state.fracDeg, 24);
        return {
          topic: "Uni-Math 2 · Newton-Fraktal (ℂ)",
          grade: "Über den Tellerrand II",
          formula: `z_{k+1} = z_k − (z_k${state.fracDeg === 3 ? "³" : "⁴"} − 1) / (${state.fracDeg}·z_k${state.fracDeg === 3 ? "²" : "³"})`,
          metrics: [
            { label: "Startpunkt z₀", value: `${ML.fmt(state.z0Re, 2)} ${state.z0Im >= 0 ? "+" : "−"} ${ML.fmt(Math.abs(state.z0Im), 2)}i` },
            { label: "Gewinner-Wurzel", value: `w${orb.winRoot + 1} (von ${state.fracDeg})` },
            { label: "Schritte bis Ziel", value: `${orb.steps}` },
            { label: "Grenz-Eigenschaft", value: "Wada-Eigenschaft (alle Farben!)" }
          ],
          note: "Verrückt: Jeder Punkt auf der Grenze zwischen zwei Farben berührt zugleich auch die dritte Farbe!"
        };
      }
      const cob = getCob();
      let x = state.cobX0;
      for (let i = 0; i < 40; i++) x = cob.g(x, state.logR);
      const slope = Math.abs(cob.dg(x, state.logR));
      return {
        topic: "Uni-Math 2 · Banach-Fixpunkt",
        grade: "Über den Tellerrand II",
        formula: "x_{n+1} = g(x_n)  ⇒  x* = g(x*)   falls  |g′(x)| ≤ q < 1",
        metrics: [
          { label: "Startwert x₀", value: ML.fmt(state.cobX0, 3) },
          { label: "Wert nach 40 Schritten", value: ML.fmt(x, 4) },
          { label: "|g′(x₄₀)|", value: ML.fmt(slope, 3) },
          { label: "Dynamik", value: slope < 1 ? "Stabiler Fixpunkt (Magnet)" : "Zyklus / Chaos!" }
        ],
        note: "Banachscher Fixpunktsatz: Jede Kontraktion hat genau einen Fixpunkt — Grundlage moderner Gleichungslöser!"
      };
    },

    getLiveExplanation() {
      if (state.modeIdx === 0) {
        const fn = getN1D();
        const xs = computeNewton1D();
        const last = xs[xs.length - 1];
        const err = Math.abs(last - fn.root);
        if (fn.id === "trap" && err > 0.35) {
          return `Achtung Newton-Falle! Startwert x₀ = ${ML.fmt(state.x0, 2)} gerät in die Nähe des 2-Zyklus zwischen 0 und 1 — das Verfahren springt hin und her statt die Nullstelle −1,77 zu finden!`;
        }
        return `Von x₀ = ${ML.fmt(state.x0, 2)} rast die Tangenten-Treppe in nur ${xs.length - 1} Schritten auf x = ${ML.fmt(last, 5)} (Fehler: ${err < 1e-5 ? "< 0,00001" : ML.fmt(err, 4)}).`;
      }
      if (state.modeIdx === 1) {
        const orb = newtonOrbitC(state.z0Re, state.z0Im, state.fracDeg, 24);
        return `Dein Startpunkt z₀ konvergiert in ${orb.steps} Newton-Sprüngen zur Wurzel w${orb.winRoot + 1}. Ziehst du z₀ in die feinen Blütenblätter an der Farbgrenze, genügen winzige Bewegungen für eine völlig andere Wurzel!`;
      }
      const cob = getCob();
      if (cob.hasR && state.logR >= 3.57) {
        return `Bei r = ${ML.fmt(state.logR, 2)} ist das logistische Spinnennetz chaotisch! Aus dem einfachen Term r·x(1−x) entsteht unvorhersagbares Verhalten (Feigenbaum-Route).`;
      }
      return `Das gelbe Spinnennetz spiegelt jeden Funktionswert g(x_n) an der Diagonalen y = x zurück auf die x-Achse und strebt bei Kontraktion (|g′| < 1) spiralförmig in den Fixpunkt!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const hit = hitTarget({ x, y }, lay, 36);
      if (hit) {
        state.pointerGrab = hit;
        applyDrag(hit, { x, y }, lay);
        ML.audio.playTick(540, 0.05);
        return true;
      }
      return false;
    },

    onPointerMove(x, y) {
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab) applyDrag(state.pointerGrab, { x, y }, lay);
      else state.hoverId = hitTarget({ x, y }, lay, 30);
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      if (state.modeIdx === 0) {
        state.steps1D = ML.clamp(state.steps1D - Math.sign(deltaY), 1, 6);
      } else if (state.modeIdx === 2 && getCob().hasR) {
        state.logR = ML.clamp(Math.round((state.logR - Math.sign(deltaY) * 0.05) * 100) / 100, 1.8, 3.95);
      }
    }
  };

  ML.modules["uni2-newton"] = uni2NewtonModule;
})(window);
