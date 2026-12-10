/* ============================================================================
 * Modul 8.1 (Uni-Math 2): Komplexe Ebene, Euler & Mandelbrot/Julia-Fraktal
 * Quellen / Inspiration:
 * - Andreas Lindner (Analysis I — Potenzen in C / Moivre jj6s6tbh, Polarform et4dbhmy)
 * - Georg Wengler (Analysis — Eulers schönste Formel j9apyqfp, Iteration JPJyrfy8)
 * - Ergänzung: Live-Kopplung Mandelbrot-Menge <-> Julia-Menge (z_{k+1} = z_k² + c)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const MODES = [
    { id: "spiral", label: "Potenzspirale & Euler" },
    { id: "julia", label: "Mandelbrot ↔ Julia" }
  ];

  const JULIA_PRESETS = [
    { id: "rabbit", label: "Kaninchen", re: -0.123, im: 0.745 },
    { id: "spiral", label: "Seepferdchen", re: -0.745, im: 0.186 },
    { id: "dendrite", label: "Dendrit", re: 0.0, im: 1.0 },
    { id: "dragon", label: "Drache", re: -0.8, im: 0.156 },
    { id: "dust", label: "Fraktalstaub", re: 0.34, im: 0.42 }
  ];

  // Schnelle, satte Farbpalette für Fraktal-Fluchtzeiten (Dark & Light)
  function escapeColor(iter, maxIter, dark) {
    if (iter >= maxIter) {
      return dark ? [10, 14, 26] : [18, 25, 44];
    }
    const t = iter / maxIter;
    const s = Math.pow(t, 0.55);
    if (dark) {
      const r = Math.round(ML.clamp(22 + 235 * Math.sin(Math.PI * (s * 1.15 + 0.05)) * s + 120 * Math.pow(s, 2.2), 0, 255));
      const g = Math.round(ML.clamp(24 + 210 * Math.pow(Math.sin(Math.PI * s * 0.92), 1.25), 0, 255));
      const b = Math.round(ML.clamp(68 + 187 * Math.sin(Math.PI * (s * 0.72 + 0.2)), 0, 255));
      return [r, g, b];
    }
    const r = Math.round(ML.clamp(242 - 195 * Math.pow(s, 0.72) + 80 * Math.sin(Math.PI * s * 1.5), 0, 255));
    const g = Math.round(ML.clamp(246 - 175 * Math.pow(s, 0.85), 0, 255));
    const b = Math.round(ML.clamp(252 - 90 * Math.pow(s, 1.3), 0, 255));
    return [r, g, b];
  }

  // Mandelbrot- & Julia-Pixel-Cache auf kleinem Offscreen-Canvas (60 fps auf iPad!)
  const cache = {
    mCanvas: null,
    mCtx: null,
    mTheme: "",
    mW: 0,
    mH: 0,
    jCanvas: null,
    jCtx: null,
    jKey: ""
  };

  function ensureOffscreen(kind, w, h) {
    if (typeof document === "undefined") return null;
    const cKey = kind === "m" ? "mCanvas" : "jCanvas";
    const xKey = kind === "m" ? "mCtx" : "jCtx";
    if (!cache[cKey]) {
      cache[cKey] = document.createElement("canvas");
      cache[xKey] = cache[cKey].getContext("2d");
    }
    if (cache[cKey].width !== w || cache[cKey].height !== h) {
      cache[cKey].width = w;
      cache[cKey].height = h;
    }
    return { canvas: cache[cKey], ctx: cache[xKey] };
  }

  const M_XMIN = -2.15, M_XMAX = 0.85, M_YMIN = -1.38, M_YMAX = 1.38;
  const J_XMIN = -1.7, J_XMAX = 1.7, J_YMIN = -1.55, J_YMAX = 1.55;

  function renderMandelbrotBitmap(dark) {
    const W = 200, H = 184;
    const themeKey = dark ? "dark" : "light";
    if (cache.mCanvas && cache.mTheme === themeKey && cache.mW === W && cache.mH === H) {
      return cache.mCanvas;
    }
    const off = ensureOffscreen("m", W, H);
    if (!off || !off.ctx) return null;
    const img = off.ctx.createImageData(W, H);
    const data = img.data;
    const maxIter = 46;

    for (let py = 0; py < H; py++) {
      const ci = M_YMAX - (py / (H - 1)) * (M_YMAX - M_YMIN);
      for (let px = 0; px < W; px++) {
        const cr = M_XMIN + (px / (W - 1)) * (M_XMAX - M_XMIN);
        let zr = 0, zi = 0, it = 0;
        // Schneller Kardioiden- & Kreis-Test
        const q = (cr - 0.25) * (cr - 0.25) + ci * ci;
        if (q * (q + (cr - 0.25)) <= 0.25 * ci * ci || (cr + 1) * (cr + 1) + ci * ci <= 0.0625) {
          it = maxIter;
        } else {
          while (zr * zr + zi * zi <= 4 && it < maxIter) {
            const nr = zr * zr - zi * zi + cr;
            zi = 2 * zr * zi + ci;
            zr = nr;
            it++;
          }
          if (it < maxIter) {
            const logZn = Math.log(zr * zr + zi * zi) * 0.5;
            const nu = Math.log(Math.max(1e-6, logZn / Math.LN2)) / Math.LN2;
            it = Math.max(0, it + 1 - nu);
          }
        }
        const [r, g, b] = escapeColor(it, maxIter, dark);
        const idx = (py * W + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    off.ctx.putImageData(img, 0, 0);
    cache.mTheme = themeKey;
    cache.mW = W;
    cache.mH = H;
    return off.canvas;
  }

  function renderJuliaBitmap(cr, ci, dark) {
    const W = 196, H = 180;
    const key = `${dark ? "d" : "l"}_${Math.round(cr * 400)}_${Math.round(ci * 400)}`;
    if (cache.jCanvas && cache.jKey === key) return cache.jCanvas;
    const off = ensureOffscreen("j", W, H);
    if (!off || !off.ctx) return null;
    const img = off.ctx.createImageData(W, H);
    const data = img.data;
    const maxIter = 44;

    for (let py = 0; py < H; py++) {
      const y0 = J_YMAX - (py / (H - 1)) * (J_YMAX - J_YMIN);
      for (let px = 0; px < W; px++) {
        let zr = J_XMIN + (px / (W - 1)) * (J_XMAX - J_XMIN);
        let zi = y0;
        let it = 0;
        while (zr * zr + zi * zi <= 4 && it < maxIter) {
          const nr = zr * zr - zi * zi + cr;
          zi = 2 * zr * zi + ci;
          zr = nr;
          it++;
        }
        if (it < maxIter) {
          const logZn = Math.log(zr * zr + zi * zi) * 0.5;
          const nu = Math.log(Math.max(1e-6, logZn / Math.LN2)) / Math.LN2;
          it = Math.max(0, it + 1 - nu);
        }
        const [r, g, b] = escapeColor(it, maxIter, dark);
        const idx = (py * W + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    off.ctx.putImageData(img, 0, 0);
    cache.jKey = key;
    return off.canvas;
  }

  const state = {
    modeIdx: 0,
    // Modus 1: Potenzspirale & Euler
    zRe: 0.78,
    zIm: 0.56,
    powerN: 14,
    showRoots: false,
    rootK: 5,
    autoSpin: false,
    // Modus 2: Mandelbrot <-> Julia
    cRe: -0.745,
    cIm: 0.186,
    presetIdx: 1,
    // Interaktion
    width: 1280,
    height: 720,
    pointerGrab: null,
    handGrabs: { 0: null, 1: null },
    hoverId: null
  };

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(18, Math.min(40, w * 0.028));
    const topY = w <= 1220 ? 116 : 126;
    const stageW = Math.max(300, rightLimit - leftX);

    if (state.modeIdx === 0) {
      const boxH = Math.max(250, h - topY - 122);
      const box = { x: leftX, y: topY, w: stageW, h: boxH };
      const aspect = box.w / Math.max(1, box.h);
      const halfY = 2.05;
      const halfX = halfY * aspect;
      const vp = ML.createViewport(box, -halfX, halfX, -halfY, halfY);

      const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
      const sw = Math.min(310, Math.max(160, (rightLimit - sliderStart - 20) * 0.72));
      const sliderY = Math.min(h - 52, topY + boxH + 66);
      const sliderN = {
        id: "slN",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 3,
        max: 24,
        step: 1,
        value: state.powerN,
        label: "Höchste Potenz n (z¹ … zⁿ)",
        valueText: `n = ${state.powerN}`,
        color: "#818cf8"
      };
      return { box, vp, sliderN };
    }

    // Modus 2: Split-Screen Mandelbrot (links) & Julia (rechts)
    const gap = 14;
    const boxH = Math.max(250, h - topY - 46);
    const halfW = Math.max(140, (stageW - gap) * 0.5);
    const mBox = { x: leftX, y: topY, w: halfW, h: boxH };
    const jBox = { x: leftX + halfW + gap, y: topY, w: halfW, h: boxH };
    const mVp = ML.createViewport(mBox, M_XMIN, M_XMAX, M_YMIN, M_YMAX);
    const jVp = ML.createViewport(jBox, J_XMIN, J_XMAX, J_YMIN, J_YMAX);
    return { mBox, jBox, mVp, jVp };
  }

  function complexOrbit(cr, ci, steps = 26) {
    const pts = [{ re: 0, im: 0 }];
    let zr = 0, zi = 0;
    let escapedAt = -1;
    for (let i = 1; i <= steps; i++) {
      const nr = zr * zr - zi * zi + cr;
      const ni = 2 * zr * zi + ci;
      zr = nr;
      zi = ni;
      if (zr * zr + zi * zi > 16) {
        escapedAt = i;
        pts.push({ re: zr, im: zi });
        break;
      }
      pts.push({ re: zr, im: zi });
    }
    return { pts, escapedAt };
  }

  function snapZ(re, im) {
    let r = Math.hypot(re, im);
    let phi = Math.atan2(im, re);
    // Magnet auf Euler e^(iπ) = -1
    if (Math.hypot(re + 1, im) < 0.1) return { re: -1, im: 0 };
    // Magnet auf Einheitskreis |z| = 1
    if (Math.abs(r - 1) < 0.055) r = 1;
    // Magnet auf reelle / imaginäre Achse
    if (Math.abs(phi) < 0.05) phi = 0;
    else if (Math.abs(Math.abs(phi) - Math.PI) < 0.05) phi = Math.PI;
    else if (Math.abs(phi - Math.PI * 0.5) < 0.05) phi = Math.PI * 0.5;
    else if (Math.abs(phi + Math.PI * 0.5) < 0.05) phi = -Math.PI * 0.5;
    r = ML.clamp(r, 0.12, 1.85);
    return { re: r * Math.cos(phi), im: r * Math.sin(phi) };
  }

  function applyDrag(grabId, pt, lay) {
    if (state.modeIdx === 0) {
      if (grabId === "z") {
        const m = lay.vp.toMath(pt.x, pt.y);
        const s = snapZ(m.x, m.y);
        state.zRe = s.re;
        state.zIm = s.im;
      } else if (grabId === "slN") {
        state.powerN = Math.round(ML.sliderValueFromX(pt.x, lay.sliderN));
      }
    } else if (grabId === "c") {
      const m = lay.mVp.toMath(pt.x, pt.y);
      state.cRe = ML.clamp(m.x, M_XMIN + 0.04, M_XMAX - 0.04);
      state.cIm = ML.clamp(m.y, M_YMIN + 0.04, M_YMAX - 0.04);
      state.presetIdx = -1;
    }
  }

  function hitTarget(pt, lay, pad = 34) {
    if (state.modeIdx === 0) {
      const pz = lay.vp.toPx(state.zRe, state.zIm);
      if (ML.dist2D(pt, pz) <= pad) return "z";
      if (ML.hitTestSlider(pt, lay.sliderN, 26)) return "slN";
      if (
        pt.x >= lay.box.x && pt.x <= lay.box.x + lay.box.w &&
        pt.y >= lay.box.y && pt.y <= lay.box.y + lay.box.h
      ) {
        return "z";
      }
      return null;
    }
    const pc = lay.mVp.toPx(state.cRe, state.cIm);
    if (ML.dist2D(pt, pc) <= pad) return "c";
    if (
      pt.x >= lay.mBox.x && pt.x <= lay.mBox.x + lay.mBox.w &&
      pt.y >= lay.mBox.y && pt.y <= lay.mBox.y + lay.mBox.h
    ) {
      return "c";
    }
    return null;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.zRe = 0.78;
    state.zIm = 0.56;
    state.powerN = 14;
    state.showRoots = false;
    state.autoSpin = false;
    state.cRe = -0.745;
    state.cIm = 0.186;
    state.presetIdx = 1;
    state.pointerGrab = null;
    state.handGrabs = { 0: null, 1: null };
  }

  const uni2ComplexModule = {
    id: "uni2-complex",
    name: "Komplexe Zahlen, Euler & Mandelbrot/Julia",
    short: "Komplex & Julia",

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
      if (state.modeIdx === 0) {
        return [
          { key: "Pinch auf z", val: "Punkt z = r·e^(iφ) in ℂ ziehen (rastet auf |z|=1 ein!)" },
          { key: "Regler n", val: "Potenzspirale z¹, z², …, zⁿ live verlängern" },
          { key: "Euler / Wurzeln", val: "e^(iπ) + 1 = 0 oder reguläres 5-Eck der Wurzeln zeigen" }
        ];
      }
      return [
        { key: "Pinch links (c)", val: "Punkt c über die Mandelbrot-Menge ziehen" },
        { key: "Rechts live", val: "Zugehörige Julia-Menge J_c morpht in Echtzeit!" },
        { key: "Grenze überqueren", val: "Zusammenhängendes Fraktal zerbricht in Staub" }
      ];
    },

    getDockItems() {
      const items = MODES.map((m, idx) => ({
        id: `u2c-m-${m.id}`,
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
          id: "u2c-euler",
          label: "Euler e^(iπ)",
          active: Math.abs(state.zRe + 1) < 0.02 && Math.abs(state.zIm) < 0.02,
          action: () => {
            state.zRe = -1;
            state.zIm = 0;
            state.autoSpin = false;
            ML.audio.playTick(660, 0.07);
          }
        });
        items.push({
          id: "u2c-roots",
          label: "5. Wurzeln",
          active: state.showRoots,
          action: () => {
            state.showRoots = !state.showRoots;
          }
        });
        items.push({
          id: "u2c-spin",
          label: state.autoSpin ? "Stopp" : "Drehen",
          active: state.autoSpin,
          action: () => {
            state.autoSpin = !state.autoSpin;
          }
        });
      } else {
        const curPreset = state.presetIdx >= 0 ? JULIA_PRESETS[state.presetIdx] : null;
        items.push({
          id: "u2c-preset",
          label: `Form: ${curPreset ? curPreset.label : "Frei"}`,
          active: state.presetIdx >= 0,
          action: () => {
            state.presetIdx = (state.presetIdx + 1) % JULIA_PRESETS.length;
            const p = JULIA_PRESETS[state.presetIdx];
            state.cRe = p.re;
            state.cIm = p.im;
            ML.audio.playTick(580, 0.06);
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

      if (!frozen && state.modeIdx === 0 && state.autoSpin && !state.pointerGrab && !state.handGrabs[0] && !state.handGrabs[1]) {
        const r = Math.hypot(state.zRe, state.zIm);
        const phi = Math.atan2(state.zIm, state.zRe) + dt * 0.72;
        state.zRe = r * Math.cos(phi);
        state.zIm = r * Math.sin(phi);
      }

      if (frozen) return;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) {
          state.handGrabs[s] = null;
          continue;
        }
        if (hand.activePinch) {
          if (!state.handGrabs[s]) {
            const hit = hitTarget(hand.pinchPos, lay, 42);
            if (hit) {
              state.handGrabs[s] = hit;
              ML.audio.playTick(540, 0.05);
            }
          }
          if (state.handGrabs[s]) {
            applyDrag(state.handGrabs[s], hand.pinchPos, lay);
            hand.roleTag = state.handGrabs[s] === "slN" ? "n" : state.handGrabs[s];
            hand.roleColor = "#818cf8";
          }
        } else {
          state.handGrabs[s] = null;
          const hHit = hitTarget(hand.pinchPos, lay, 40);
          if (hHit) state.hoverId = hHit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const dark = theme.id === "dark";

      if (state.modeIdx === 0) {
        const vp = lay.vp;
        ML.drawCoordSystem(ctx, vp, theme, {
          showGrid: true,
          card: true,
          title: "Gaußsche Zahlenebene ℂ — Potenzspirale zⁿ & Eulersche Formel",
          xLabel: "Re(z)",
          yLabel: "Im(z)"
        });

        const r = Math.hypot(state.zRe, state.zIm);
        const phi = Math.atan2(state.zIm, state.zRe);
        const orig = vp.toPx(0, 0);
        const rx = Math.abs(vp.toPxX(1) - orig.x);

        ML.clipViewport(ctx, vp, () => {
          // Polare Hilfskreise (0,5 / 1 / 1,5)
          for (const rad of [0.5, 1.0, 1.5]) {
            ctx.save();
            ctx.strokeStyle = rad === 1.0
              ? ML.hexToRgba(theme.emerald, 0.65)
              : ML.hexToRgba(theme.textDim, 0.24);
            ctx.lineWidth = rad === 1.0 ? 2.0 : 1.1;
            if (rad !== 1.0) ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.arc(orig.x, orig.y, rad * rx, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Label |z| = 1
          ctx.font = "600 11px ui-monospace, Consolas, monospace";
          ctx.fillStyle = theme.emerald;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText("|z| = 1", orig.x + rx + 6, orig.y - 10);

          // Winkelbogen φ
          const arcR = Math.min(46, Math.max(22, r * rx * 0.42));
          ctx.save();
          ctx.strokeStyle = theme.amber;
          ctx.fillStyle = ML.hexToRgba(theme.amber, 0.16);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(orig.x, orig.y);
          ctx.arc(orig.x, orig.y, arcR, 0, -phi, phi > 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          // Potenzspirale z¹, z², ..., z^n (Satz von Moivre!)
          const pts = [];
          let curRe = state.zRe, curIm = state.zIm;
          for (let k = 1; k <= state.powerN; k++) {
            pts.push({ k, re: curRe, im: curIm, px: vp.toPx(curRe, curIm) });
            const nr = curRe * state.zRe - curIm * state.zIm;
            const ni = curRe * state.zIm + curIm * state.zRe;
            curRe = nr;
            curIm = ni;
          }

          // Verbindungslinie als leuchtende Spirale
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1];
            const t = i / Math.max(1, pts.length - 1);
            const hue = Math.round(ML.lerp(205, 325, t));
            ctx.strokeStyle = `hsla(${hue}, 88%, ${dark ? 64 : 46}%, 0.85)`;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(a.px.x, a.px.y);
            ctx.lineTo(b.px.x, b.px.y);
            ctx.stroke();
          }

          // Vektorpfeil vom Ursprung zu z
          const pz = vp.toPx(state.zRe, state.zIm);
          ML.drawArrow(ctx, orig.x, orig.y, pz.x, pz.y, theme.fn, { width: 2.6, headLen: 10 });

          // Punkte z^2 .. z^n
          for (let i = 1; i < pts.length; i++) {
            const p = pts[i];
            if (Math.hypot(p.re, p.im) > 8) continue;
            const t = i / Math.max(1, pts.length - 1);
            const hue = Math.round(ML.lerp(205, 325, t));
            ctx.fillStyle = `hsl(${hue}, 88%, ${dark ? 64 : 46}%)`;
            ctx.strokeStyle = dark ? "#0f172a" : "#ffffff";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(p.px.x, p.px.y, i < 5 ? 5.2 : 4.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (p.k <= 6 || p.k === state.powerN) {
              ctx.font = "650 10.5px ui-monospace, Consolas, monospace";
              ctx.fillStyle = theme.textMuted;
              ctx.textAlign = "center";
              ctx.textBaseline = "bottom";
              ctx.fillText(`z${p.k <= 9 ? "¹²³⁴⁵⁶⁷⁸⁹"[p.k - 1] : "^" + p.k}`, p.px.x, p.px.y - 7);
            }
          }

          // Optionale 5. komplexe Wurzeln (reguläres 5-Eck!)
          if (state.showRoots) {
            const kRoots = state.rootK;
            const rRoot = Math.pow(Math.max(1e-6, r), 1 / kRoots);
            const rootPts = [];
            for (let j = 0; j < kRoots; j++) {
              const ang = (phi + 2 * Math.PI * j) / kRoots;
              const re = rRoot * Math.cos(ang);
              const im = rRoot * Math.sin(ang);
              rootPts.push({ j, px: vp.toPx(re, im) });
            }
            ctx.save();
            ctx.fillStyle = ML.hexToRgba(theme.amber, 0.14);
            ctx.strokeStyle = theme.amber;
            ctx.lineWidth = 2;
            ctx.beginPath();
            rootPts.forEach((p, idx) => {
              if (idx === 0) ctx.moveTo(p.px.x, p.px.y);
              else ctx.lineTo(p.px.x, p.px.y);
            });
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            for (const p of rootPts) {
              ctx.fillStyle = theme.amber;
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(p.px.x, p.px.y, 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          }

          // Euler-Highlight-Banner wenn z ≈ -1
          if (Math.abs(state.zRe + 1) < 0.03 && Math.abs(state.zIm) < 0.03) {
            ML.drawPillLabel(ctx, orig.x, orig.y - rx - 22, "★ Eulersche Identität: e^(i·π) + 1 = 0", theme, theme.amber);
          }

          // Ziehbarer Griff z
          ML.drawHandle(ctx, pz.x, pz.y, theme.fn, theme, {
            hovered: state.hoverId === "z",
            grabbed: state.pointerGrab === "z" || state.handGrabs[0] === "z" || state.handGrabs[1] === "z",
            label: `z = ${ML.fmt(state.zRe, 2)} ${state.zIm >= 0 ? "+" : "−"} ${ML.fmt(Math.abs(state.zIm), 2)}i`,
            labelDy: -24
          });
        });

        ML.drawCanvasSlider(ctx, lay.sliderN, theme, {
          hovered: state.hoverId === "slN",
          grabbed: state.pointerGrab === "slN" || state.handGrabs[0] === "slN" || state.handGrabs[1] === "slN"
        });
        return;
      }

      // Modus 2: Split-Screen Mandelbrot <-> Julia
      const mBmp = renderMandelbrotBitmap(dark);
      const jBmp = renderJuliaBitmap(state.cRe, state.cIm, dark);
      const orb = complexOrbit(state.cRe, state.cIm, 26);

      // Linke Karte: Mandelbrot-Menge
      const { mBox, jBox, mVp, jVp } = lay;
      const drawPanelFrame = (box, title, sub, accent) => {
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
        return () => {
          // Titel-Leiste oben als dezente Pill
          ML.drawPillLabel(ctx, box.x + box.w * 0.5, box.y + 20, title, theme, accent);
          if (sub) {
            ctx.font = "600 10.5px ui-monospace, Consolas, monospace";
            ctx.fillStyle = "rgba(241, 245, 249, 0.92)";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.fillText(sub, box.x + box.w * 0.5, box.y + box.h - 8);
          }
          ctx.restore();
        };
      };

      const closeM = drawPanelFrame(
        mBox,
        "Mandelbrot-Menge 𝓜 (Parameter c ziehen)",
        `c = ${ML.fmt(state.cRe, 3)} ${state.cIm >= 0 ? "+" : "−"} ${ML.fmt(Math.abs(state.cIm), 3)}i`,
        "#38bdf8"
      );
      if (mBmp) ctx.drawImage(mBmp, mBox.x, mBox.y, mBox.w, mBox.h);

      // Koordinatenkreuz in Mandelbrot
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mBox.x, mVp.toPxY(0));
      ctx.lineTo(mBox.x + mBox.w, mVp.toPxY(0));
      ctx.moveTo(mVp.toPxX(0), mBox.y);
      ctx.lineTo(mVp.toPxX(0), mBox.y + mBox.h);
      ctx.stroke();

      // Orbit z_0 -> z_1 -> z_2 -> ... auf Mandelbrot
      ctx.strokeStyle = orb.escapedAt === -1 ? "#34d399" : "#fb7185";
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      orb.pts.forEach((p, idx) => {
        const px = mVp.toPx(p.re, p.im);
        if (idx === 0) ctx.moveTo(px.x, px.y);
        else ctx.lineTo(px.x, px.y);
      });
      ctx.stroke();
      for (let i = 1; i < Math.min(orb.pts.length, 14); i++) {
        const px = mVp.toPx(orb.pts[i].re, orb.pts[i].im);
        ctx.fillStyle = orb.escapedAt === -1 ? "#6ee7b7" : "#fda4af";
        ctx.beginPath();
        ctx.arc(px.x, px.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      const pc = mVp.toPx(state.cRe, state.cIm);
      ML.drawHandle(ctx, pc.x, pc.y, "#fbbf24", theme, {
        radius: 8,
        hovered: state.hoverId === "c",
        grabbed: state.pointerGrab === "c" || state.handGrabs[0] === "c" || state.handGrabs[1] === "c",
        label: "c",
        labelDy: -20
      });
      closeM();

      // Rechte Karte: Live-Julia-Menge J_c
      const connected = orb.escapedAt === -1;
      const closeJ = drawPanelFrame(
        jBox,
        connected ? "Julia-Menge J_c — zusammenhängend" : "Julia-Menge J_c — Fraktalstaub!",
        connected ? "c ∈ 𝓜 → Orbit bleibt gefangen" : `c ∉ 𝓜 → Flucht nach ${orb.escapedAt} Schritten`,
        connected ? "#34d399" : "#fb7185"
      );
      if (jBmp) ctx.drawImage(jBmp, jBox.x, jBox.y, jBox.w, jBox.h);
      // Dezentes Achsenkreuz auf Julia
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(jBox.x, jVp.toPxY(0));
      ctx.lineTo(jBox.x + jBox.w, jVp.toPxY(0));
      ctx.moveTo(jVp.toPxX(0), jBox.y);
      ctx.lineTo(jVp.toPxX(0), jBox.y + jBox.h);
      ctx.stroke();
      closeJ();
    },

    getHudData() {
      if (state.modeIdx === 0) {
        const r = Math.hypot(state.zRe, state.zIm);
        const phi = Math.atan2(state.zIm, state.zRe);
        const deg = (phi * 180) / Math.PI;
        const rn = Math.pow(r, state.powerN);
        const behavior = Math.abs(r - 1) < 0.015
          ? "Bleibt auf |z| = 1 (Rotation!)"
          : r < 1
          ? "Spirale → 0 (konvergent)"
          : "Spirale → ∞ (divergent)";
        return {
          topic: "Uni-Math 2 · Komplexe Ebene",
          grade: "Über den Tellerrand II",
          formula: "z = r·e^(iφ)  ⇒  zⁿ = rⁿ · e^(i·n·φ)   (Satz von Moivre)",
          metrics: [
            { label: "Betrag r = |z|", value: ML.fmt(r, 3) },
            { label: "Winkel φ", value: `${ML.fmt(deg, 1)}° (${ML.fmt(phi / Math.PI, 2)}π)` },
            { label: `|z^${state.powerN}|`, value: rn > 999 ? "> 999" : ML.fmt(rn, 3) },
            { label: "Langzeitverhalten", value: behavior }
          ],
          note: "Multiplikation in ℂ ist eine Drehstreckung: Radien multiplizieren sich, Winkel addieren sich!"
        };
      }
      const orb = complexOrbit(state.cRe, state.cIm, 32);
      const inside = orb.escapedAt === -1;
      return {
        topic: "Uni-Math 2 · Mandelbrot & Julia",
        grade: "Über den Tellerrand II",
        formula: "z_{k+1} = z_k² + c   mit  z₀ = 0 (𝓜)  bzw.  z₀ ∈ ℂ (J_c)",
        metrics: [
          { label: "Parameter c", value: `${ML.fmt(state.cRe, 3)} ${state.cIm >= 0 ? "+" : "−"} ${ML.fmt(Math.abs(state.cIm), 3)}i` },
          { label: "Betrag |c|", value: ML.fmt(Math.hypot(state.cRe, state.cIm), 3) },
          { label: "Orbit von 0", value: inside ? "Gebunden (c ∈ 𝓜)" : `Flieht nach k = ${orb.escapedAt}` },
          { label: "Julia-Topologie", value: inside ? "Zusammenhängend" : "Cantor-Staub (zerfallen)" }
        ],
        note: "Die Mandelbrot-Menge ist das Inhaltsverzeichnis aller Julia-Mengen: Am Rand entstehen die reichsten Fraktale!"
      };
    },

    getLiveExplanation() {
      if (state.modeIdx === 0) {
        const r = Math.hypot(state.zRe, state.zIm);
        const deg = (Math.atan2(state.zIm, state.zRe) * 180) / Math.PI;
        if (Math.abs(state.zRe + 1) < 0.03 && Math.abs(state.zIm) < 0.03) {
          return "Eulersche Identität erreicht: Für r = 1 und φ = π (180°) liegt z = e^(iπ) exakt bei −1, also gilt e^(iπ) + 1 = 0 — fünf Grundkonstanten in einer Gleichung!";
        }
        if (Math.abs(r - 1) < 0.015) {
          return `z liegt auf dem Einheitskreis (|z| = 1, φ ≈ ${ML.fmt(deg, 0)}°): Jede Potenz z^k dreht nur um φ weiter, ohne zu schrumpfen oder zu wachsen!`;
        }
        return r < 1
          ? `Da |z| = ${ML.fmt(r, 2)} < 1 ist, schrumpfen die Potenzen r^n → 0: Die Spirale strudelt in den Ursprung (konvergente komplexe Folge).`
          : `Da |z| = ${ML.fmt(r, 2)} > 1 ist, wachsen die Potenzen r^n → ∞: Die Spirale schießt unter ständigem Drehen nach außen davon.`;
      }
      const orb = complexOrbit(state.cRe, state.cIm, 32);
      if (orb.escapedAt === -1) {
        return `c = ${ML.fmt(state.cRe, 2)} ${state.cIm >= 0 ? "+" : "−"} ${ML.fmt(Math.abs(state.cIm), 2)}i liegt IN der Mandelbrot-Menge 𝓜: Der Orbit bleibt gefangen und die Julia-Menge rechts bildet ein einziges zusammenhängendes Fraktal!`;
      }
      return `c liegt AUSSERHALB von 𝓜 (Flucht nach ${orb.escapedAt} Schritten): Nach dem Satz von Fatou & Julia zerfällt das Julia-Fraktal rechts sofort in unendlich viele isolierte Staub-Inseln!`;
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
      if (state.pointerGrab) {
        applyDrag(state.pointerGrab, { x, y }, lay);
      } else {
        state.hoverId = hitTarget({ x, y }, lay, 30);
      }
    },

    onPointerUp() {
      state.pointerGrab = null;
    },

    onWheel(deltaY) {
      if (state.modeIdx === 0) {
        state.powerN = ML.clamp(state.powerN - Math.sign(deltaY), 3, 24);
      }
    }
  };

  ML.modules["uni2-complex"] = uni2ComplexModule;
})(window);
