/* ============================================================================
 * Modul 6.2 (Uni-Math): Fourier-Epizykel (Kreise zeichnen Funktionen & Formen!)
 * Quelle / Inspiration: Georg Wengler (Analysis — Fourier-Reihen mit Kreisen)
 * - 1D-Wellen: Rechteck (Gibbs-Phänomen!), Sägezahn, Dreieck
 * - 2D-Kurven: Herz & „★ Eigene Form“ (per Pinch/Finger zeichnen → echte DFT!)
 * - On-Canvas-Regler für Kreis-Anzahl N & Geschwindigkeit ω
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const MODES = [
    { id: "square",   label: "Rechteck",      kind: "wave",  formula: "f(t) = (4/π) · Σ sin((2k−1)t) / (2k−1)" },
    { id: "sawtooth", label: "Sägezahn",      kind: "wave",  formula: "f(t) = (2/π) · Σ (−1)^(k+1) · sin(kt) / k" },
    { id: "triangle", label: "Dreieck",       kind: "wave",  formula: "f(t) = (8/π²) · Σ (−1)^k · sin((2k+1)t) / (2k+1)²" },
    { id: "heart",    label: "Herz (2D-DFT)", kind: "shape", formula: "z(t) = Σ c_k · e^(i·k·t)  (Komplexe Fourier-Reihe)" },
    { id: "custom",   label: "★ Eigene Form", kind: "shape", formula: "c_k = (1/M) · Σ z_m · e^(−i·2πkm/M)  (Diskrete FT)" }
  ];

  // Komplexe Diskrete Fourier-Transformation (sortiert nach Amplitude absteigend)
  function computeDFT(points) {
    const M = points.length;
    if (M < 4) return [];
    const coeffs = [];
    const half = Math.floor(M / 2);
    for (let k = -half; k < half; k++) {
      let re = 0;
      let im = 0;
      for (let n = 0; n < M; n++) {
        const phi = (2 * Math.PI * k * n) / M;
        const c = Math.cos(phi);
        const s = -Math.sin(phi);
        re += points[n].x * c - points[n].y * s;
        im += points[n].x * s + points[n].y * c;
      }
      re /= M;
      im /= M;
      const amp = Math.hypot(re, im);
      const phase = Math.atan2(im, re);
      coeffs.push({ freq: k, re, im, amp, phase });
    }
    coeffs.sort((a, b) => b.amp - a.amp);
    return coeffs;
  }

  function resampleClosedPath(rawPts, count = 96) {
    if (rawPts.length < 3) return [];
    const pts = [...rawPts, rawPts[0]];
    const segs = [0];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      segs.push(total);
    }
    if (total < 12) return [];
    const out = [];
    let j = 0;
    for (let k = 0; k < count; k++) {
      const target = (k / count) * total;
      while (j < segs.length - 2 && segs[j + 1] < target) j++;
      const span = Math.max(1e-6, segs[j + 1] - segs[j]);
      const u = (target - segs[j]) / span;
      out.push({
        x: ML.lerp(pts[j].x, pts[j + 1].x, u),
        y: ML.lerp(pts[j].y, pts[j + 1].y, u)
      });
    }
    // Zentrieren & normieren auf Radius ~1
    let cx = 0, cy = 0;
    for (const p of out) { cx += p.x; cy += p.y; }
    cx /= out.length; cy /= out.length;
    let maxR = 1;
    for (const p of out) maxR = Math.max(maxR, Math.hypot(p.x - cx, p.y - cy));
    return out.map((p) => ({ x: (p.x - cx) / maxR, y: (p.y - cy) / maxR }));
  }

  function buildHeartPoints(count = 96) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push({ x: x / 17, y: y / 17 });
    }
    return pts;
  }

  function buildStarPoints(count = 96) {
    const verts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
      const r = i % 2 === 0 ? 1.0 : 0.44;
      verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return resampleClosedPath(verts, count);
  }

  const HEART_PTS = buildHeartPoints(96);
  const HEART_DFT = computeDFT(HEART_PTS);
  const DEFAULT_CUSTOM_PTS = buildStarPoints(96);
  const DEFAULT_CUSTOM_DFT = computeDFT(DEFAULT_CUSTOM_PTS);

  const state = {
    modeIdx: 0,
    termsN: 6,
    speed: 1.0,
    time: 0,
    waveTrail: [],
    shapeTrail: [],
    customPts: DEFAULT_CUSTOM_PTS,
    customDft: DEFAULT_CUSTOM_DFT,
    drawing: { active: false, slot: -1, raw: [] },
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null,
    width: 1280,
    height: 720
  };

  function getMode() {
    return MODES[state.modeIdx];
  }

  function clearTrails() {
    state.waveTrail = [];
    state.shapeTrail = [];
    state.time = 0;
  }

  function selectMode(idx) {
    state.modeIdx = ((idx % MODES.length) + MODES.length) % MODES.length;
    const m = getMode();
    if (m.kind === "shape" && state.termsN < 10) state.termsN = 18;
    else if (m.kind === "wave" && state.termsN > 25) state.termsN = 7;
    state.drawing.active = false;
    clearTrails();
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.termsN = getMode().kind === "shape" ? 18 : 6;
    state.speed = 1.0;
    state.drawing = { active: false, slot: -1, raw: [] };
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
    clearTrails();
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(20, Math.min(44, w * 0.03));
    const topY = w <= 1220 ? 116 : 126;
    const stageW = Math.max(300, rightLimit - leftX);
    const stageH = Math.max(240, h - topY - 124);
    const stageBox = { x: leftX, y: topY, w: stageW, h: stageH };

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const availW = Math.max(220, rightLimit - sliderStart - 16);
    const gap = 36;
    const sw = Math.min(230, Math.max(115, (availW - gap) / 2));
    const sliderY = Math.min(h - 52, topY + stageH + 68);
    const maxN = getMode().kind === "shape" ? 48 : 30;

    const sliders = [
      {
        id: "slN",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 1,
        max: maxN,
        step: 1,
        value: ML.clamp(state.termsN, 1, maxN),
        label: "Anzahl Kreise N",
        valueText: `N = ${Math.round(ML.clamp(state.termsN, 1, maxN))}`,
        color: "#38bdf8"
      },
      {
        id: "slSpeed",
        x: sliderStart + sw + gap,
        y: sliderY,
        w: sw,
        min: 0.2,
        max: 2.2,
        step: 0.1,
        value: state.speed,
        label: "Tempo ω",
        valueText: `${ML.fmt(state.speed, 1)}×`,
        color: "#a78bfa"
      }
    ];

    return { stageBox, sliders, mode: getMode() };
  }

  function getWaveTerms(modeId, count) {
    const terms = [];
    for (let i = 0; i < count; i++) {
      if (modeId === "square") {
        const k = 2 * i + 1;
        terms.push({ freq: k, amp: 4 / (Math.PI * k), phase: 0 });
      } else if (modeId === "sawtooth") {
        const k = i + 1;
        const sign = i % 2 === 0 ? 1 : -1;
        terms.push({ freq: k, amp: (2 * sign) / (Math.PI * k), phase: 0 });
      } else {
        const k = 2 * i + 1;
        const sign = i % 2 === 0 ? 1 : -1;
        terms.push({ freq: k, amp: (8 * sign) / (Math.PI * Math.PI * k * k), phase: 0 });
      }
    }
    return terms;
  }

  function targetWaveValue(modeId, t) {
    const u = ((t % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (modeId === "square") return u < Math.PI ? 1 : -1;
    if (modeId === "sawtooth") {
      const s = ((t + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      return s / Math.PI;
    }
    // Triangle
    if (u < Math.PI * 0.5) return (2 * u) / Math.PI;
    if (u < Math.PI * 1.5) return 2 - (2 * u) / Math.PI;
    return -4 + (2 * u) / Math.PI;
  }

  function finishCustomDrawing() {
    if (!state.drawing.active) return;
    state.drawing.active = false;
    state.drawing.slot = -1;
    if (state.drawing.raw.length >= 8) {
      const resampled = resampleClosedPath(state.drawing.raw, 96);
      if (resampled.length >= 16) {
        state.customPts = resampled;
        state.customDft = computeDFT(resampled);
        state.termsN = Math.min(26, state.customDft.length);
        clearTrails();
        ML.audio.playTick(620, 0.07);
      }
    }
    state.drawing.raw = [];
  }

  function inStage(pt, box) {
    return pt.x >= box.x && pt.x <= box.x + box.w && pt.y >= box.y && pt.y <= box.y + box.h;
  }

  const uniFourierModule = {
    id: "uni-fourier",
    name: "Fourier-Epizykel (Kreise zeichnen Funktionen)",
    short: "Fourier-Kreise",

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
      const isCustom = getMode().id === "custom";
      return [
        { key: "Pinch auf Regler", val: "Kreis-Anzahl N (1–48) & Tempo ω steuern" },
        { key: isCustom ? "Pinch auf Fläche" : "Dock oben", val: isCustom ? "Eigene geschlossene Figur frei zeichnen!" : "Rechteck, Sägezahn, Dreieck, Herz oder Eigene Form" },
        { key: "Erläuterungen ▾", val: "Warum Kreise jede Kurve & MP3-Töne bauen" }
      ];
    },

    getDockItems() {
      return [
        ...MODES.map((m, idx) => ({
          id: `uf-m-${m.id}`,
          label: m.label,
          active: state.modeIdx === idx,
          action: () => selectMode(idx)
        })),
        { sep: true },
        {
          id: "uf-reset",
          label: "Neu starten",
          active: false,
          action: () => clearTrails()
        }
      ];
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);
      const mode = lay.mode;

      // 1. Hand-Steuerung für Regler und eigenes Zeichnen im Modus "custom"
      state.hoverKeys.clear();
      for (const hand of hands) {
        const sIdx = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) {
          if (state.drawing.active && state.drawing.slot === sIdx) finishCustomDrawing();
          state.handGrab[sIdx] = null;
          continue;
        }
        const pt = hand.pinchPos;

        if (state.drawing.active && state.drawing.slot === sIdx) {
          if (hand.activePinch) {
            const raw = state.drawing.raw;
            const prev = raw[raw.length - 1];
            if (!prev || ML.dist2D(prev, pt) > 5) raw.push({ x: pt.x, y: pt.y });
            hand.roleTag = "Form zeichnen";
            continue;
          } else {
            finishCustomDrawing();
          }
        }

        if (state.handGrab[sIdx]) {
          if (hand.activePinch) {
            const sl = lay.sliders.find((s) => s.id === state.handGrab[sIdx]);
            if (sl) {
              const v = ML.sliderValueFromX(pt.x, sl);
              if (sl.id === "slN") {
                const nv = Math.round(v);
                if (nv !== state.termsN) { state.termsN = nv; if (mode.kind === "shape") state.shapeTrail = []; }
              } else if (sl.id === "slSpeed") {
                state.speed = v;
              }
              hand.roleTag = sl.label;
            }
            continue;
          } else {
            state.handGrab[sIdx] = null;
          }
        }

        let hitSl = null;
        for (const sl of lay.sliders) {
          if (ML.hitTestSlider(pt, sl, 26)) {
            state.hoverKeys.add(sl.id);
            hitSl = sl;
            break;
          }
        }
        if (hitSl && hand.activePinch) {
          state.handGrab[sIdx] = hitSl.id;
          const v = ML.sliderValueFromX(pt.x, hitSl);
          if (hitSl.id === "slN") state.termsN = Math.round(v);
          else state.speed = v;
          hand.roleTag = hitSl.label;
        } else if (mode.id === "custom" && hand.activePinch && inStage(pt, lay.stageBox) && !state.drawing.active) {
          state.drawing = { active: true, slot: sIdx, raw: [{ x: pt.x, y: pt.y }] };
          hand.roleTag = "Form zeichnen";
        }
      }

      // 2. Animation fortschreiben
      if (!frozen && !state.drawing.active) {
        const omega = mode.kind === "wave" ? 1.55 : 0.88;
        state.time += dt * omega * state.speed;

        if (mode.kind === "wave") {
          const terms = getWaveTerms(mode.id, Math.round(state.termsN));
          let ySum = 0;
          for (const tm of terms) ySum += tm.amp * Math.sin(tm.freq * state.time + tm.phase);
          state.waveTrail.unshift({ t: state.time, y: ySum });
          if (state.waveTrail.length > 360) state.waveTrail.pop();
        } else {
          const dft = mode.id === "heart" ? HEART_DFT : state.customDft;
          const N = Math.min(Math.round(state.termsN), dft.length);
          let sx = 0, sy = 0;
          for (let i = 0; i < N; i++) {
            const c = dft[i];
            const ang = c.freq * state.time + c.phase;
            sx += c.amp * Math.cos(ang);
            sy += c.amp * Math.sin(ang);
          }
          state.shapeTrail.push({ x: sx, y: sy });
          if (state.shapeTrail.length > 420) state.shapeTrail.shift();
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { stageBox, mode } = lay;
      const isLight = theme.id === "light";

      // Bühne
      ctx.save();
      ctx.fillStyle = theme.cardBg;
      ctx.strokeStyle = theme.pillBorder;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(stageBox.x, stageBox.y, stageBox.w, stageBox.h, 16);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(stageBox.x + 1, stageBox.y + 1, stageBox.w - 2, stageBox.h - 2, 15);
      ctx.clip();

      if (mode.kind === "wave") {
        // Links: Epizykel-Kette · Rechts: Gezeichnete Welle + Zielkurve
        const cy = stageBox.y + stageBox.h * 0.52;
        const unitR = Math.min(stageBox.h * 0.25, stageBox.w * 0.14);
        const epiCx = stageBox.x + Math.max(unitR * 1.48, stageBox.w * 0.24);
        const waveLeft = epiCx + unitR * 1.55;
        const waveW = Math.max(120, stageBox.x + stageBox.w - waveLeft - 18);

        // Nulllinie
        ctx.strokeStyle = ML.hexToRgba(theme.text, 0.16);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(stageBox.x + 16, cy);
        ctx.lineTo(stageBox.x + stageBox.w - 16, cy);
        ctx.stroke();

        // Epizykel berechnen & zeichnen
        const N = Math.round(ML.clamp(state.termsN, 1, 30));
        const terms = getWaveTerms(mode.id, N);
        let x = epiCx;
        let y = cy;
        const ringColors = [theme.fn, theme.emerald, theme.violet, theme.amber, theme.orange];

        for (let i = 0; i < terms.length; i++) {
          const tm = terms[i];
          const r = Math.abs(tm.amp) * unitR;
          const prevX = x;
          const prevY = y;
          const ang = tm.freq * state.time + tm.phase;
          const sgn = tm.amp >= 0 ? 1 : -1;
          x += r * Math.cos(ang) * sgn;
          y -= r * Math.sin(ang) * sgn;

          const col = ringColors[i % ringColors.length];
          ctx.strokeStyle = ML.hexToRgba(col, i < 5 ? 0.42 : 0.24);
          ctx.lineWidth = i === 0 ? 1.7 : 1.15;
          ctx.beginPath();
          ctx.arc(prevX, prevY, r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = ML.hexToRgba(col, i < 5 ? 0.92 : 0.65);
          ctx.lineWidth = i === 0 ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(x, y);
          ctx.stroke();

          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(x, y, i === terms.length - 1 ? 4.5 : 2.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Gestrichelte Zielkurve (ideal)
        ctx.strokeStyle = ML.hexToRgba(theme.textDim, 0.36);
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        const pxPerRad = waveW / (Math.PI * 3.2);
        for (let px = 0; px <= waveW; px += 3) {
          const tSample = state.time - px / pxPerRad;
          const vy = cy - targetWaveValue(mode.id, tSample) * unitR;
          if (px === 0) ctx.moveTo(waveLeft + px, vy);
          else ctx.lineTo(waveLeft + px, vy);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Projektionsstrahl vom Epizykel-Ende zur Wellen-Spitze
        ctx.strokeStyle = ML.hexToRgba(theme.amber, 0.72);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(waveLeft, y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Gezeichnete Fourier-Welle
        if (state.waveTrail.length > 1) {
          ctx.strokeStyle = theme.fn;
          ctx.lineWidth = 2.9;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          for (let i = 0; i < state.waveTrail.length; i++) {
            const pt = state.waveTrail[i];
            const px = waveLeft + (state.time - pt.t) * pxPerRad;
            if (px > stageBox.x + stageBox.w - 14) break;
            const py = cy - pt.y * unitR;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        ctx.fillStyle = theme.amber;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(waveLeft, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // 2D-Komplexe Epizykel (Herz oder Eigene Form)
        const cx = stageBox.x + stageBox.w * 0.5;
        const cy = stageBox.y + stageBox.h * 0.52;
        const R = Math.min(stageBox.w, stageBox.h) * 0.36;

        // Wenn der Nutzer gerade selbst zeichnet: Live-Skizze anzeigen!
        if (state.drawing.active) {
          ctx.strokeStyle = theme.amber;
          ctx.lineWidth = 3.2;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          state.drawing.raw.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.stroke();
          ML.drawPillLabel(ctx, cx, stageBox.y + 24, "Weiterzeichnen & loslassen → Zerlegung in rotierende Kreise!", theme, theme.amber);
        } else {
          // Zielkontur als zarter Geist
          const refPts = mode.id === "heart" ? HEART_PTS : state.customPts;
          if (refPts.length > 2) {
            ctx.strokeStyle = ML.hexToRgba(theme.textDim, 0.24);
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            refPts.forEach((p, i) => (i === 0 ? ctx.moveTo(cx + p.x * R, cy + p.y * R) : ctx.lineTo(cx + p.x * R, cy + p.y * R)));
            ctx.closePath();
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Epizykel-Kette
          const dft = mode.id === "heart" ? HEART_DFT : state.customDft;
          const N = Math.min(Math.round(state.termsN), dft.length);
          let x = cx;
          let y = cy;
          const ringColors = [theme.fn, theme.violet, theme.emerald, theme.amber, theme.rose];
          for (let i = 0; i < N; i++) {
            const c = dft[i];
            const r = c.amp * R;
            const prevX = x;
            const prevY = y;
            const ang = c.freq * state.time + c.phase;
            x += r * Math.cos(ang);
            y += r * Math.sin(ang);

            const col = ringColors[i % ringColors.length];
            if (r > 1.2) {
              ctx.strokeStyle = ML.hexToRgba(col, i < 6 ? 0.38 : 0.20);
              ctx.lineWidth = i < 2 ? 1.5 : 1.0;
              ctx.beginPath();
              ctx.arc(prevX, prevY, r, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.strokeStyle = ML.hexToRgba(col, i < 8 ? 0.85 : 0.55);
            ctx.lineWidth = i < 3 ? 2.1 : 1.25;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(x, y);
            ctx.stroke();
          }

          // Leuchtende Spur der rekonstruierten Kurve
          if (state.shapeTrail.length > 1) {
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            const total = state.shapeTrail.length;
            const traceCol = mode.id === "heart" ? theme.rose : theme.emerald;
            for (let i = 1; i < total; i++) {
              const a = state.shapeTrail[i - 1];
              const b = state.shapeTrail[i];
              const alpha = 0.25 + 0.75 * (i / total);
              ctx.strokeStyle = ML.hexToRgba(traceCol, alpha);
              ctx.lineWidth = 2.8;
              ctx.beginPath();
              ctx.moveTo(cx + a.x * R, cy + a.y * R);
              ctx.lineTo(cx + b.x * R, cy + b.y * R);
              ctx.stroke();
            }
          }

          ctx.fillStyle = theme.amber;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (mode.id === "custom") {
            ML.drawPillLabel(ctx, cx, stageBox.y + 24, "Tipp: Halte Pinch oder Finger gedrückt & zeichne deine eigene Figur!", theme, theme.emerald);
          }
        }
      }

      // dezenter Modus-Stempel oben links
      ctx.font = "600 12px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
      ctx.fillStyle = isLight ? "rgba(15,23,42,0.55)" : "rgba(226,232,240,0.58)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`${mode.label} · ${Math.round(state.termsN)} rotierende Kreise`, stageBox.x + 14, stageBox.y + 12);

      ctx.restore();
      ctx.restore();

      // On-Canvas-Regler
      for (const sl of lay.sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.pointerGrab === sl.id || state.handGrab[0] === sl.id || state.handGrab[1] === sl.id
        });
      }
    },

    getHudData() {
      const m = getMode();
      const N = Math.round(state.termsN);
      const maxHarmonic = m.id === "square" || m.id === "triangle" ? 2 * N - 1 : N;
      return {
        topic: `Uni-Math · Fourier (${m.label})`,
        grade: "Über den Tellerrand",
        formula: m.formula,
        metrics: [
          { label: "Kreise (Terme N)", value: `${N}` },
          { label: "Höchste Frequenz", value: m.kind === "wave" ? `${maxHarmonic}·ω` : `±${Math.min(48, Math.ceil(N / 2))}·ω` },
          { label: "Tempo", value: `${ML.fmt(state.speed, 1)}×` },
          { label: "Typ", value: m.kind === "wave" ? "1D-Welle" : "2D-Komplex-DFT" }
        ],
        note: m.id === "custom"
          ? "Zeichne eine beliebige Figur per Finger/Pinch — die Diskrete Fourier-Transformation zerlegt sie live in rotierende Kreise!"
          : "Jede periodische Kurve (und jedes Musiksignal!) lässt sich aus perfekt runden Kreisbewegungen zusammensetzen."
      };
    },

    getLiveExplanation() {
      const m = getMode();
      const N = Math.round(state.termsN);
      if (m.id === "square") {
        return `Rechteckwelle mit N = ${N} Kreisen: Auch bei vielen Kreisen bleiben an den Sprungstellen kleine „Ohren“ (≈ 9 % Überschwingen) sichtbar — das berühmte Gibbs-Phänomen!`;
      }
      if (m.id === "custom") {
        return `Deine eigene Zeichnung wird durch N = ${N} komplexe Zeiger (Kreise) rekonstruiert. Erhöhe N für scharfe Ecken oder senke N auf 3–5 für eine weiche „MP3/JPEG-Kompression“!`;
      }
      return `Mit N = ${N} rotierenden Kreisen (Epizykeln) nähert sich die Summe der Sinus-/Cosinus-Schwingungen der Kurve „${m.label}“ an. Ziehe den Regler N live hoch!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) {
          state.pointerGrab = sl.id;
          this.onPointerMove(x, y);
          return true;
        }
      }
      if (lay.mode.id === "custom" && inStage(pt, lay.stageBox)) {
        state.pointerGrab = "draw";
        state.drawing = { active: true, slot: -1, raw: [{ x, y }] };
        return true;
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "draw" && state.drawing.active) {
        const raw = state.drawing.raw;
        const prev = raw[raw.length - 1];
        if (!prev || Math.hypot(x - prev.x, y - prev.y) > 4) raw.push({ x, y });
        return;
      }
      const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
      if (!sl) return;
      const v = ML.sliderValueFromX(x, sl);
      if (sl.id === "slN") {
        const nv = Math.round(v);
        if (nv !== state.termsN) { state.termsN = nv; if (lay.mode.kind === "shape") state.shapeTrail = []; }
      } else if (sl.id === "slSpeed") {
        state.speed = v;
      }
    },

    onPointerUp() {
      if (state.pointerGrab === "draw") finishCustomDrawing();
      state.pointerGrab = null;
    },

    onWheel(deltaY) {
      const maxN = getMode().kind === "shape" ? 48 : 30;
      state.termsN = ML.clamp(Math.round(state.termsN - Math.sign(deltaY)), 1, maxN);
      if (getMode().kind === "shape") state.shapeTrail = [];
    }
  };

  ML.modules["uni-fourier"] = uniFourierModule;
})(window);
