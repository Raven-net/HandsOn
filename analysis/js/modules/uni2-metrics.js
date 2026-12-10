/* ============================================================================
 * Modul 8.5 (Uni-Math 2): Nicht-Euklidische L_p-Metriken & Live-Voronoi-Welten
 * Quelle / Inspiration:
 * - Andreas Lindner (Analysis II — Metriken in R² und R³ JNU9s8Zs)
 * - Ergänzung: Interaktive Echtzeit-Voronoi-Landkarte in beliebiger L_p-Metrik
 *   (Manhattan-Taxi p=1, Euklid p=2, Maximums-Schachbrett p=∞, Stern p=0,5)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const MODES = [
    { id: "ball", label: "Lₚ-Einheitskreis" },
    { id: "voronoi", label: "Voronoi-Welt (Lₚ)" }
  ];

  // pSlider s in [0, 1] -> p in [0.4, ∞]:
  // 0.0 -> 0.4, 0.25 -> 1.0 (Manhattan), 0.5 -> 2.0 (Euklid), 0.75 -> 4.0, 0.96..1.0 -> ∞!
  function sliderToP(s) {
    if (s >= 0.96) return Infinity;
    if (s <= 0.25) return ML.lerp(0.4, 1.0, s / 0.25);
    if (s <= 0.5) return ML.lerp(1.0, 2.0, (s - 0.25) / 0.25);
    if (s <= 0.75) return ML.lerp(2.0, 4.0, (s - 0.5) / 0.25);
    return ML.lerp(4.0, 16.0, (s - 0.75) / 0.21);
  }

  function pToSlider(p) {
    if (!Number.isFinite(p) || p > 20) return 1.0;
    if (p <= 1.0) return ((p - 0.4) / 0.6) * 0.25;
    if (p <= 2.0) return 0.25 + (p - 1.0) * 0.25;
    if (p <= 4.0) return 0.5 + ((p - 2.0) / 2.0) * 0.25;
    return ML.clamp(0.75 + ((p - 4.0) / 12.0) * 0.21, 0.75, 0.95);
  }

  function lpDist(dx, dy, p) {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (!Number.isFinite(p)) return Math.max(ax, ay);
    if (Math.abs(p - 1) < 1e-4) return ax + ay;
    if (Math.abs(p - 2) < 1e-4) return Math.hypot(ax, ay);
    return Math.pow(Math.pow(ax, p) + Math.pow(ay, p), 1 / p);
  }

  function metricName(p) {
    if (!Number.isFinite(p)) return "Maximums-Metrik (L∞ · Schachbrett)";
    if (Math.abs(p - 1) < 0.04) return "Manhattan-Metrik (L₁ · Taxi)";
    if (Math.abs(p - 2) < 0.05) return "Euklidische Metrik (L₂ · Luftlinie)";
    if (p < 1) return "Quasinorm (p < 1 · nicht konvex!)";
    return `Minkowski-Metrik (L_${ML.fmt(p, 1)})`;
  }

  const SITE_COLORS = [
    { hex: "#38bdf8", rgb: [56, 189, 248], name: "A" },
    { hex: "#f472b6", rgb: [244, 114, 182], name: "B" },
    { hex: "#34d399", rgb: [52, 211, 153], name: "C" },
    { hex: "#fbbf24", rgb: [251, 191, 36], name: "D" },
    { hex: "#a78bfa", rgb: [167, 139, 250], name: "E" }
  ];

  const vCache = {
    canvas: null,
    ctx: null,
    key: ""
  };

  function renderVoronoiBitmap(sites, p, dark) {
    const W = 188, H = 148;
    const pKey = Number.isFinite(p) ? Math.round(p * 100) : "inf";
    const sKey = sites.map((s) => `${Math.round(s.x * 100)},${Math.round(s.y * 100)}`).join("|");
    const key = `${dark ? "d" : "l"}_${pKey}_${sKey}`;
    if (vCache.canvas && vCache.key === key) return vCache.canvas;
    if (typeof document === "undefined") return null;

    if (!vCache.canvas) {
      vCache.canvas = document.createElement("canvas");
      vCache.ctx = vCache.canvas.getContext("2d");
    }
    vCache.canvas.width = W;
    vCache.canvas.height = H;
    const ctxOff = vCache.ctx;
    if (!ctxOff) return null;

    const owner = new Int32Array(W * H);
    const xMin = -3.0, xMax = 3.0, yMin = -2.2, yMax = 2.2;

    for (let py = 0; py < H; py++) {
      const my = yMax - (py / (H - 1)) * (yMax - yMin);
      for (let px = 0; px < W; px++) {
        const mx = xMin + (px / (W - 1)) * (xMax - xMin);
        let bestI = 0;
        let bestD = Infinity;
        for (let i = 0; i < sites.length; i++) {
          const d = lpDist(mx - sites[i].x, my - sites[i].y, p);
          if (d < bestD) { bestD = d; bestI = i; }
        }
        owner[py * W + px] = bestI;
      }
    }

    const img = ctxOff.createImageData(W, H);
    const data = img.data;
    for (let py = 0; py < H; py++) {
      for (let px = 0; px < W; px++) {
        const pos = py * W + px;
        const id = owner[pos];
        const border =
          (px + 1 < W && owner[pos + 1] !== id) ||
          (py + 1 < H && owner[pos + W] !== id);
        const rgb = SITE_COLORS[id % SITE_COLORS.length].rgb;
        const idx = pos * 4;
        if (border) {
          data[idx] = dark ? 245 : 22;
          data[idx + 1] = dark ? 248 : 30;
          data[idx + 2] = dark ? 255 : 48;
          data[idx + 3] = 225;
        } else if (dark) {
          data[idx] = Math.round(rgb[0] * 0.34 + 14);
          data[idx + 1] = Math.round(rgb[1] * 0.34 + 18);
          data[idx + 2] = Math.round(rgb[2] * 0.34 + 28);
          data[idx + 3] = 255;
        } else {
          data[idx] = Math.round(ML.lerp(248, rgb[0], 0.28));
          data[idx + 1] = Math.round(ML.lerp(250, rgb[1], 0.28));
          data[idx + 2] = Math.round(ML.lerp(253, rgb[2], 0.28));
          data[idx + 3] = 255;
        }
      }
    }
    ctxOff.putImageData(img, 0, 0);
    vCache.key = key;
    return vCache.canvas;
  }

  const state = {
    modeIdx: 0,
    pSlider: 0.25, // Start auf Manhattan (p = 1) — sofortiger Aha-Effekt!
    // Modus 1: Einheitskreis + Punkte A, B
    ax: -1.1,
    ay: -0.65,
    bx: 1.25,
    by: 0.95,
    // Modus 2: 5 Voronoi-Zentren
    sites: [
      { x: -1.65, y: 0.85 },
      { x: 1.55, y: 0.95 },
      { x: -0.1, y: 0.1 },
      { x: -1.35, y: -1.05 },
      { x: 1.45, y: -0.95 }
    ],
    // Interaktion
    width: 1280,
    height: 720,
    pointerGrab: null,
    handGrabs: { 0: null, 1: null },
    hoverId: null
  };

  function getP() {
    return sliderToP(state.pSlider);
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(18, Math.min(40, w * 0.028));
    const topY = w <= 1220 ? 116 : 126;
    const stageW = Math.max(300, rightLimit - leftX);
    const boxH = Math.max(240, h - topY - 122);
    const box = { x: leftX, y: topY, w: stageW, h: boxH };

    let vp;
    if (state.modeIdx === 0) {
      const halfY = 1.95;
      const halfX = halfY * (box.w / Math.max(1, box.h));
      vp = ML.createViewport(box, -halfX, halfX, -halfY, halfY);
    } else {
      vp = ML.createViewport(box, -3.0, 3.0, -2.2, 2.2);
    }

    const p = getP();
    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const sw = Math.min(320, Math.max(170, (rightLimit - sliderStart - 20) * 0.76));
    const sliderY = Math.min(h - 52, topY + boxH + 66);
    const slP = {
      id: "slP",
      x: sliderStart,
      y: sliderY,
      w: sw,
      min: 0,
      max: 1,
      step: 0.005,
      value: state.pSlider,
      label: "Metrik-Exponent p (Lₚ-Norm)",
      valueText: Number.isFinite(p) ? `p = ${ML.fmt(p, 2)}` : "p = ∞ (Max)",
      color: Number.isFinite(p) ? (Math.abs(p - 1) < 0.05 ? "#fbbf24" : Math.abs(p - 2) < 0.06 ? "#38bdf8" : "#a78bfa") : "#f472b6"
    };

    return { box, vp, slP };
  }

  function snapPSlider(val) {
    for (const target of [0.25, 0.5, 0.75, 1.0]) {
      if (Math.abs(val - target) < 0.025) return target;
    }
    return val;
  }

  function applyDrag(grabId, pt, lay) {
    if (grabId === "slP") {
      state.pSlider = snapPSlider(ML.sliderValueFromX(pt.x, lay.slP));
      return;
    }
    const m = lay.vp.toMath(pt.x, pt.y);
    if (state.modeIdx === 0) {
      const x = ML.clamp(m.x, lay.vp.xMin + 0.15, lay.vp.xMax - 0.15);
      const y = ML.clamp(m.y, lay.vp.yMin + 0.15, lay.vp.yMax - 0.15);
      if (grabId === "A") { state.ax = x; state.ay = y; }
      else if (grabId === "B") { state.bx = x; state.by = y; }
    } else if (grabId && grabId.startsWith("site-")) {
      const idx = parseInt(grabId.slice(5), 10);
      if (state.sites[idx]) {
        state.sites[idx].x = ML.clamp(m.x, -2.85, 2.85);
        state.sites[idx].y = ML.clamp(m.y, -2.05, 2.05);
      }
    }
  }

  function hitTarget(pt, lay, pad = 34) {
    if (ML.hitTestSlider(pt, lay.slP, 26)) return "slP";
    if (state.modeIdx === 0) {
      const pA = lay.vp.toPx(state.ax, state.ay);
      const pB = lay.vp.toPx(state.bx, state.by);
      const dA = ML.dist2D(pt, pA);
      const dB = ML.dist2D(pt, pB);
      if (dA <= pad && dA <= dB) return "A";
      if (dB <= pad) return "B";
      return null;
    }
    let bestId = null;
    let bestD = pad;
    state.sites.forEach((s, idx) => {
      const ps = lay.vp.toPx(s.x, s.y);
      const d = ML.dist2D(pt, ps);
      if (d < bestD) { bestD = d; bestId = `site-${idx}`; }
    });
    return bestId;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.pSlider = 0.25;
    state.ax = -1.1;
    state.ay = -0.65;
    state.bx = 1.25;
    state.by = 0.95;
    state.sites = [
      { x: -1.65, y: 0.85 },
      { x: 1.55, y: 0.95 },
      { x: -0.1, y: 0.1 },
      { x: -1.35, y: -1.05 },
      { x: 1.45, y: -0.95 }
    ];
    state.pointerGrab = null;
    state.handGrabs = { 0: null, 1: null };
  }

  const uni2MetricsModule = {
    id: "uni2-metrics",
    name: "Nicht-Euklidische Lₚ-Metriken & Voronoi-Welten",
    short: "Lₚ-Metriken",

    init(w, h) { resetMod(w, h); },
    resize(w, h) { state.width = w; state.height = h; },
    reset(w, h) { resetMod(w, h); },

    getGestures() {
      if (state.modeIdx === 0) {
        return [
          { key: "Regler p", val: "Kreis verwandelt sich: Stern → Raute → Kreis → Quadrat!" },
          { key: "Pinch auf A / B", val: "Punkte ziehen & Luftlinie vs. Taxi-Abstand vergleichen" },
          { key: "Schnelltasten", val: "Manhattan (p=1), Euklid (p=2) & Maximum (p=∞)" }
        ];
      }
      return [
        { key: "Pinch auf A–E", val: "Zentren verschieben — Reviergrenzen wandern live!" },
        { key: "Regler p ziehen", val: "Zellgrenzen morphen zwischen Taxi- & Waben-Karte!" },
        { key: "Aha-Effekt", val: "Für p = 1 & p = ∞ knicken Grenzen im 45°/90°-Winkel" }
      ];
    },

    getDockItems() {
      const p = getP();
      const items = MODES.map((m, idx) => ({
        id: `u2m-m-${m.id}`,
        label: m.label,
        active: state.modeIdx === idx,
        action: () => {
          state.modeIdx = idx;
          state.pointerGrab = null;
          state.handGrabs = { 0: null, 1: null };
        }
      }));
      items.push({ sep: true });
      items.push({
        id: "u2m-p05",
        label: "p = 0,5",
        active: Number.isFinite(p) && Math.abs(p - 0.5) < 0.06,
        action: () => { state.pSlider = pToSlider(0.5); }
      });
      items.push({
        id: "u2m-p1",
        label: "L₁ Taxi",
        active: Number.isFinite(p) && Math.abs(p - 1) < 0.05,
        action: () => { state.pSlider = 0.25; }
      });
      items.push({
        id: "u2m-p2",
        label: "L₂ Euklid",
        active: Number.isFinite(p) && Math.abs(p - 2) < 0.05,
        action: () => { state.pSlider = 0.5; }
      });
      items.push({
        id: "u2m-pinf",
        label: "L∞ Max",
        active: !Number.isFinite(p),
        action: () => { state.pSlider = 1.0; }
      });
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
            const hit = hitTarget(hand.pinchPos, lay, 42);
            if (hit) {
              state.handGrabs[s] = hit;
              ML.audio.playTick(540, 0.05);
            }
          }
          if (state.handGrabs[s]) {
            applyDrag(state.handGrabs[s], hand.pinchPos, lay);
            hand.roleTag = state.handGrabs[s] === "slP" ? "p" : "Ziehen";
            hand.roleColor = lay.slP.color;
          }
        } else {
          state.handGrabs[s] = null;
          const hHit = hitTarget(hand.pinchPos, lay, 38);
          if (hHit) state.hoverId = hHit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const dark = theme.id === "dark";
      const p = getP();

      // ----------------------------------------------------------------------
      // Modus 1: L_p-Einheitskreis & Abstandsvergleich A ↔ B
      // ----------------------------------------------------------------------
      if (state.modeIdx === 0) {
        const vp = lay.vp;
        ML.drawCoordSystem(ctx, vp, theme, {
          showGrid: true,
          card: true,
          title: `Einheitskreis { (x,y) : ‖(x,y)‖_p = 1 } — ${metricName(p)}`
        });

        ML.clipViewport(ctx, vp, () => {
          const orig = vp.toPx(0, 0);
          const rx = Math.abs(vp.toPxX(1) - orig.x);

          // Vergleichs-Euklidkreis (dezent gestrichelt)
          ctx.save();
          ctx.strokeStyle = ML.hexToRgba(theme.textDim, 0.35);
          ctx.lineWidth = 1.4;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(orig.x, orig.y, rx, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // Leuchtender L_p-Einheitskreis (und r = 0,5 Hilfskreis)
          for (const rad of [0.5, 1.0]) {
            ctx.save();
            const isMain = rad === 1.0;
            ctx.fillStyle = isMain ? ML.hexToRgba(lay.slP.color, 0.16) : "transparent";
            ctx.strokeStyle = isMain ? lay.slP.color : ML.hexToRgba(lay.slP.color, 0.42);
            ctx.lineWidth = isMain ? 3.2 : 1.4;
            if (!isMain) ctx.setLineDash([4, 4]);
            ctx.beginPath();
            const steps = 220;
            for (let i = 0; i <= steps; i++) {
              const theta = (i / steps) * Math.PI * 2;
              const c = Math.cos(theta);
              const s = Math.sin(theta);
              const norm = lpDist(c, s, p);
              const mx = (c / Math.max(1e-6, norm)) * rad;
              const my = (s / Math.max(1e-6, norm)) * rad;
              const pt = vp.toPx(mx, my);
              if (i === 0) ctx.moveTo(pt.x, pt.y);
              else ctx.lineTo(pt.x, pt.y);
            }
            ctx.closePath();
            if (isMain) ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Weg-Visualisierung zwischen A und B
          const pA = vp.toPx(state.ax, state.ay);
          const pB = vp.toPx(state.bx, state.by);
          const pCorner = vp.toPx(state.bx, state.ay);

          // Euklidische Luftlinie (immer dezent sichtbar)
          ctx.save();
          ctx.strokeStyle = ML.hexToRgba(theme.fn, Number.isFinite(p) && Math.abs(p - 2) < 0.06 ? 0.95 : 0.45);
          ctx.lineWidth = Number.isFinite(p) && Math.abs(p - 2) < 0.06 ? 2.8 : 1.6;
          ctx.setLineDash(Number.isFinite(p) && Math.abs(p - 2) < 0.06 ? [] : [5, 4]);
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();
          ctx.setLineDash([]);

          // Manhattan-Weg (Treppen-L) für p ≈ 1 hervorheben
          if (Number.isFinite(p) && p < 1.35) {
            ctx.strokeStyle = theme.amber;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pCorner.x, pCorner.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.stroke();
          } else if (!Number.isFinite(p) || p > 8) {
            // Maximums-Metrik (Schach-König: erst 45°-Diagonale, dann gerade!)
            const dx = state.bx - state.ax;
            const dy = state.by - state.ay;
            const diag = Math.min(Math.abs(dx), Math.abs(dy));
            const midX = state.ax + Math.sign(dx) * diag;
            const midY = state.ay + Math.sign(dy) * diag;
            const pMid = vp.toPx(midX, midY);
            ctx.strokeStyle = "#f472b6";
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pMid.x, pMid.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.stroke();
          }
          ctx.restore();

          // Live-Abstandspille in der Mitte von A & B
          const dp = lpDist(state.bx - state.ax, state.by - state.ay, p);
          ML.drawPillLabel(
            ctx,
            (pA.x + pB.x) * 0.5,
            (pA.y + pB.y) * 0.5 - 16,
            `d_${Number.isFinite(p) ? ML.fmt(p, 1) : "∞"}(A, B) = ${ML.fmt(dp, 2)}`,
            theme,
            lay.slP.color
          );

          // Griffe A und B
          ML.drawHandle(ctx, pA.x, pA.y, theme.emerald, theme, {
            hovered: state.hoverId === "A",
            grabbed: state.pointerGrab === "A" || state.handGrabs[0] === "A" || state.handGrabs[1] === "A",
            label: "A",
            labelDy: -20
          });
          ML.drawHandle(ctx, pB.x, pB.y, theme.rose, theme, {
            hovered: state.hoverId === "B",
            grabbed: state.pointerGrab === "B" || state.handGrabs[0] === "B" || state.handGrabs[1] === "B",
            label: "B",
            labelDy: -20
          });
        });

        ML.drawCanvasSlider(ctx, lay.slP, theme, {
          hovered: state.hoverId === "slP",
          grabbed: state.pointerGrab === "slP" || state.handGrabs[0] === "slP" || state.handGrabs[1] === "slP"
        });
        return;
      }

      // ----------------------------------------------------------------------
      // Modus 2: Echtzeit-Voronoi-Landkarte in L_p-Metrik
      // ----------------------------------------------------------------------
      const { box, vp } = lay;
      const bmp = renderVoronoiBitmap(state.sites, p, dark);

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

      // Dezentes Raster auf der Karte
      ctx.strokeStyle = dark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)";
      ctx.lineWidth = 1;
      for (let x = -2; x <= 2; x++) {
        const px = vp.toPxX(x);
        ctx.beginPath(); ctx.moveTo(px, box.y); ctx.lineTo(px, box.y + box.h); ctx.stroke();
      }
      for (let y = -2; y <= 2; y++) {
        const py = vp.toPxY(y);
        ctx.beginPath(); ctx.moveTo(box.x, py); ctx.lineTo(box.x + box.w, py); ctx.stroke();
      }

      // 5 ziehbare Zentren A..E
      state.sites.forEach((s, idx) => {
        const ps = vp.toPx(s.x, s.y);
        const col = SITE_COLORS[idx % SITE_COLORS.length];
        const id = `site-${idx}`;
        ML.drawHandle(ctx, ps.x, ps.y, col.hex, theme, {
          radius: 8.5,
          hovered: state.hoverId === id,
          grabbed: state.pointerGrab === id || state.handGrabs[0] === id || state.handGrabs[1] === id,
          label: col.name,
          labelDy: -22
        });
      });

      ML.drawPillLabel(ctx, box.x + box.w * 0.5, box.y + 22,
        `Voronoi-Einzugsgebiete in ${metricName(p)} — Zentren A–E ziehen!`,
        theme, lay.slP.color);

      ctx.restore();

      ML.drawCanvasSlider(ctx, lay.slP, theme, {
        hovered: state.hoverId === "slP",
        grabbed: state.pointerGrab === "slP" || state.handGrabs[0] === "slP" || state.handGrabs[1] === "slP"
      });
    },

    getHudData() {
      const p = getP();
      const dx = state.bx - state.ax;
      const dy = state.by - state.ay;
      const d1 = lpDist(dx, dy, 1);
      const d2 = lpDist(dx, dy, 2);
      const dinf = lpDist(dx, dy, Infinity);
      const dp = lpDist(dx, dy, p);

      if (state.modeIdx === 0) {
        return {
          topic: "Uni-Math 2 · Lₚ-Metriken",
          grade: "Über den Tellerrand II",
          formula: Number.isFinite(p)
            ? `d_p(A, B) = ( |Δx|^p + |Δy|^p )^(1/p)   mit  p = ${ML.fmt(p, 2)}`
            : "d_∞(A, B) = max( |Δx|, |Δy| )   (Maximums-Metrik)",
          metrics: [
            { label: "Aktiver Abstand d_p", value: ML.fmt(dp, 3) },
            { label: "L₁ (Manhattan / Taxi)", value: ML.fmt(d1, 3) },
            { label: "L₂ (Euklid / Luftlinie)", value: ML.fmt(d2, 3) },
            { label: "L∞ (Maximum / Schach)", value: ML.fmt(dinf, 3) }
          ],
          note: "Je größer p, desto kleiner der Abstand: stets gilt d_∞ ≤ d₂ ≤ d₁! Und für p < 1 ist die Dreiecksungleichung verletzt."
        };
      }
      return {
        topic: "Uni-Math 2 · Voronoi-Welten",
        grade: "Über den Tellerrand II",
        formula: "V_i = { x ∈ ℝ² : d_p(x, S_i) ≤ d_p(x, S_j)  ∀ j }",
        metrics: [
          { label: "Aktive Metrik", value: Number.isFinite(p) ? `L_${ML.fmt(p, 2)}` : "L∞ (Max)" },
          { label: "Zentren", value: `${state.sites.length} (A – E)` },
          { label: "Geometrie der Grenzen", value: Math.abs(p - 2) < 0.08 ? "Gerade Mittelsenkrechten" : "Geknickte / gekrümmte Kurven!" },
          { label: "Anwendung", value: "Mobilfunk, Logistik, KI-Cluster" }
        ],
        note: "Ein ‚Kreis‘ muss gar nicht rund sein — und genauso verändern sich alle Zuständigkeitsgrenzen je nach Metrik!"
      };
    },

    getLiveExplanation() {
      const p = getP();
      if (state.modeIdx === 0) {
        if (!Number.isFinite(p)) {
          return "In der Maximums-Metrik (p = ∞) zählt nur die größere Koordinate (wie ein König beim Schach): Alle Punkte mit Abstand 1 zum Ursprung bilden ein Quadrat!";
        }
        if (Math.abs(p - 1) < 0.06) {
          return "In der Manhattan-Metrik (p = 1) darf man nur entlang waagerechter und senkrechter Straßen fahren: Der ‚Einheitskreis‘ ist eine auf der Spitze stehende Raute!";
        }
        if (p < 1) {
          return `Für p = ${ML.fmt(p, 2)} < 1 wölbt sich die Kurve sternförmig nach innen — sie ist nicht mehr konvex, weshalb die Dreiecksungleichung verletzt ist (keine echte Metrik!).`;
        }
        return `Für p = ${ML.fmt(p, 2)} liegt die Einheitskugel zwischen Raute (p=1), Kreis (p=2) und Quadrat (p=∞). Vergleiche die drei Abstände d_∞ ≤ d₂ ≤ d₁ zwischen A und B!`;
      }
      return `Jeder farbige Bereich gehört zu dem Zentrum (A–E), das in der ${metricName(p)} am nächsten liegt. Ziehe den Regler p von 1 nach 2 nach ∞ und beobachte, wie sich die Grenzen verformen!`;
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
      state.pSlider = ML.clamp(state.pSlider - Math.sign(deltaY) * 0.03, 0, 1);
    }
  };

  ML.modules["uni2-metrics"] = uni2MetricsModule;
})(window);
