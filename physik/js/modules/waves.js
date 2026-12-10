/* ============================================================================
 * Modul 2: Wellen & Interferenz (Wellenlehre — Q1 / Sek I–II)
 * - Reine Pinch-Steuerung: Offene Hände bewegen keine Erreger versehentlich!
 *   Pinch greift E₁, E₂ oder Messsonde; 2× Pinch im freien Raum skaliert λ;
 *   Phase / Modus / Hyperbeln per Air-Pinch oben umschaltbar.
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const BUF_W = 220;
  const BUF_H = 132;
  const offCanvas = document.createElement("canvas");
  offCanvas.width = BUF_W;
  offCanvas.height = BUF_H;
  const offCtx = offCanvas.getContext("2d");
  const imgData = offCtx.createImageData(BUF_W, BUF_H);

  const state = {
    mode: "interference", // "interference" | "standing"
    time: 0,
    width: 1280,
    height: 720,
    s1: { x: 460, y: 380 },
    s2: { x: 820, y: 380 },
    sensor: { x: 640, y: 235 },
    lambdaPx: 66,
    phaseDiff: 0,
    showHyperbolas: true,
    showSensor: true,
    twoPinchStartDist: null,
    twoPinchStartLambda: 66,
    harmonic: 3,
    amplitude: 0.78,
    showComponents: true,
    handGrabs: { 0: null, 1: null }, // 's1' | 's2' | 'sensor' | 'standing'
    hoverKeys: new Set(),
    dragTarget: null
  };

  function resetLayout(w, h) {
    state.width = w;
    state.height = h;
    const cx = w * 0.5;
    const cy = h * 0.56;
    const halfD = Math.min(w * 0.14, 155);
    state.s1 = { x: cx - halfD, y: cy + 16 };
    state.s2 = { x: cx + halfD, y: cy + 16 };
    state.sensor = { x: cx + halfD * 0.52, y: cy - Math.min(h * 0.2, 135) };
    state.lambdaPx = 66;
    state.phaseDiff = 0;
    state.harmonic = 3;
    state.amplitude = 0.78;
    state.dragTarget = null;
    state.handGrabs = { 0: null, 1: null };
    state.hoverKeys.clear();
  }

  function findWaveHandle(pt, maxR = 64) {
    const candidates = [
      { key: "s1", pt: state.s1 },
      { key: "s2", pt: state.s2 }
    ];
    if (state.showSensor) candidates.push({ key: "sensor", pt: state.sensor });

    let best = null;
    let bestD = maxR;
    for (const c of candidates) {
      const d = PL.dist2D(pt, c.pt);
      if (d < bestD) {
        bestD = d;
        best = c.key;
      }
    }
    return best;
  }

  function renderInterference2D(ctx, w, h, theme) {
    const data = imgData.data;
    const sx = w / BUF_W;
    const sy = h / BUF_H;
    const k = (Math.PI * 2) / state.lambdaPx;
    const omegaT = state.time * 5.2;
    const s1x = state.s1.x, s1y = state.s1.y;
    const s2x = state.s2.x, s2y = state.s2.y;
    const dPhi = state.phaseDiff;

    const cPos = theme.wavePos;
    const cNeg = theme.waveNeg;
    const isLight = theme.id === "light";

    let p = 0;
    for (let j = 0; j < BUF_H; j++) {
      const py = (j + 0.5) * sy;
      const dy1Sq = (py - s1y) * (py - s1y);
      const dy2Sq = (py - s2y) * (py - s2y);
      for (let i = 0; i < BUF_W; i++) {
        const px = (i + 0.5) * sx;
        const r1 = Math.sqrt((px - s1x) * (px - s1x) + dy1Sq);
        const r2 = Math.sqrt((px - s2x) * (px - s2x) + dy2Sq);
        const val =
          (Math.sin(k * r1 - omegaT) / (1 + r1 * 0.0022) +
            Math.sin(k * r2 - omegaT + dPhi) / (1 + r2 * 0.0022)) *
          0.5;
        const mag = Math.min(1, Math.abs(val) * 1.18);
        const col = val >= 0 ? cPos : cNeg;
        data[p] = col[0];
        data[p + 1] = col[1];
        data[p + 2] = col[2];
        data[p + 3] = Math.round(mag * (isLight ? 195 : 232));
        p += 4;
      }
    }

    offCtx.putImageData(imgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(offCanvas, 0, 0, w, h);
    ctx.restore();

    if (state.showHyperbolas) drawInterferenceHyperbolas(ctx, w, h, theme);

    ctx.save();
    ctx.strokeStyle = PL.hexToRgba(theme.text, 0.35);
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(state.s1.x, state.s1.y);
    ctx.lineTo(state.s2.x, state.s2.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const midX = (state.s1.x + state.s2.x) * 0.5;
    const midY = (state.s1.y + state.s2.y) * 0.5;
    const dLam = PL.dist2D(state.s1, state.s2) / state.lambdaPx;
    PL.drawPillLabel(ctx, midX, midY + 24, `d = ${PL.fmt(dLam, 2)} λ`, theme);

    const emitters = [
      { key: "s1", pt: state.s1, label: "E₁", col: theme.accent, phiTxt: "φ = 0" },
      {
        key: "s2",
        pt: state.s2,
        label: "E₂",
        col: state.phaseDiff > 0.5 ? theme.force : theme.accent,
        phiTxt: state.phaseDiff > 0.5 ? "φ = π (Gegenphase)" : "φ = 0"
      }
    ];

    for (const em of emitters) {
      const hovered = state.hoverKeys.has(em.key);
      const grabbed = state.handGrabs[0] === em.key || state.handGrabs[1] === em.key;
      const pulse = 13 + Math.sin(omegaT - (em.key === "s2" ? dPhi : 0)) * 3.5;

      if (hovered || grabbed) {
        ctx.strokeStyle = grabbed ? theme.text : em.col;
        ctx.lineWidth = grabbed ? 2.4 : 1.8;
        ctx.setLineDash(grabbed ? [] : [5, 4]);
        ctx.beginPath();
        ctx.arc(em.pt.x, em.pt.y, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.strokeStyle = PL.hexToRgba(em.col, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(em.pt.x, em.pt.y, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = em.col;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(em.pt.x, em.pt.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      PL.drawPillLabel(ctx, em.pt.x, em.pt.y - 26, `${em.label} · ${em.phiTxt}`, theme, em.col);
    }

    if (state.showSensor) {
      const sp = state.sensor;
      const r1 = PL.dist2D(sp, state.s1);
      const r2 = PL.dist2D(sp, state.s2);
      const dsLam = Math.abs(r1 - r2) / state.lambdaPx;
      const effDs = dsLam + (state.phaseDiff > 0.5 ? 0.5 : 0);
      const frac = Math.abs((effDs % 1) - 0.5);
      const isMax = frac > 0.34;
      const isMin = frac < 0.16;
      const sCol = isMax ? theme.emerald : isMin ? theme.force : theme.amber;
      const statusTxt = isMax ? "Maximum" : isMin ? "Minimum (Knoten)" : "Zwischenwert";

      ctx.strokeStyle = PL.hexToRgba(sCol, 0.55);
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(state.s1.x, state.s1.y);
      ctx.lineTo(sp.x, sp.y);
      ctx.lineTo(state.s2.x, state.s2.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const hovered = state.hoverKeys.has("sensor");
      const grabbed = state.handGrabs[0] === "sensor" || state.handGrabs[1] === "sensor";
      if (hovered || grabbed) {
        ctx.strokeStyle = sCol;
        ctx.lineWidth = 1.8;
        ctx.setLineDash(grabbed ? [] : [4, 4]);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = sCol;
      ctx.strokeStyle = theme.bgInner;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      PL.drawPillLabel(ctx, sp.x, sp.y - 24, `Δs = ${PL.fmt(dsLam, 2)} λ · ${statusTxt}`, theme, sCol);
    }

    ctx.restore();
  }

  function drawInterferenceHyperbolas(ctx, w, h, theme) {
    const mx = (state.s1.x + state.s2.x) * 0.5;
    const my = (state.s1.y + state.s2.y) * 0.5;
    const dx = state.s2.x - state.s1.x;
    const dy = state.s2.y - state.s1.y;
    const d = Math.hypot(dx, dy);
    if (d < 16) return;

    const c = d * 0.5;
    const ux = dx / d, uy = dy / d;
    const vx = -uy, vy = ux;
    const lam = state.lambdaPx;
    const maxOrder = Math.floor(d / lam);
    const phaseShift = state.phaseDiff > 0.5 ? 0.5 : 0;

    ctx.save();
    const maxR = Math.hypot(w, h) * 0.85;

    function plotBranch(deltaS, isMax) {
      const a = Math.abs(deltaS) * 0.5;
      if (a >= c - 1) return;
      ctx.strokeStyle = isMax ? PL.hexToRgba(theme.emerald, 0.42) : PL.hexToRgba(theme.text, 0.34);
      ctx.lineWidth = isMax ? 1.4 : 1.25;
      ctx.setLineDash(isMax ? [] : [5, 5]);

      if (a < 0.8) {
        ctx.beginPath();
        ctx.moveTo(mx - vx * maxR, my - vy * maxR);
        ctx.lineTo(mx + vx * maxR, my + vy * maxR);
        ctx.stroke();
        return;
      }

      const b = Math.sqrt(c * c - a * a);
      const sign = deltaS >= 0 ? 1 : -1;
      const tMax = Math.acosh(Math.max(1.01, maxR / a));
      const steps = 46;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = -tMax + (2 * tMax * i) / steps;
        const lx = sign * a * Math.cosh(t);
        const ly = b * Math.sinh(t);
        const px = mx + lx * ux + ly * vx;
        const py = my + lx * uy + ly * vy;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    for (let ord = -maxOrder; ord <= maxOrder; ord++) {
      plotBranch((ord - phaseShift) * lam, true);
      plotBranch((ord + 0.5 - phaseShift) * lam, false);
    }
    ctx.restore();
  }

  function renderStandingWave1D(ctx, w, h, theme) {
    const padX = Math.max(90, w * 0.12);
    const xStart = padX;
    const xEnd = w - padX;
    const len = xEnd - xStart;
    const cy = h * 0.56;
    const maxAmp = Math.min(h * 0.25, 165) * state.amplitude;
    const n = state.harmonic;
    const omega = 2.6 + n * 1.15;
    const t = state.time;

    ctx.save();
    ctx.strokeStyle = theme.gridAxis;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(xStart - 20, cy);
    ctx.lineTo(xEnd + 20, cy);
    ctx.stroke();

    ctx.strokeStyle = PL.hexToRgba(theme.text, 0.16);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 5]);
    for (const sgn of [+1, -1]) {
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const px = xStart + u * len;
        const py = cy - sgn * maxAmp * Math.sin(n * Math.PI * u);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);

    if (state.showComponents) {
      const kL = n * Math.PI;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);

      ctx.strokeStyle = PL.hexToRgba(theme.accent, 0.55);
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const px = xStart + u * len;
        const y1 = 0.5 * maxAmp * Math.sin(kL * u - omega * t);
        if (i === 0) ctx.moveTo(px, cy - y1);
        else ctx.lineTo(px, cy - y1);
      }
      ctx.stroke();

      ctx.strokeStyle = PL.hexToRgba(theme.force, 0.55);
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const px = xStart + u * len;
        const y2 = 0.5 * maxAmp * Math.sin(kL * u + omega * t);
        if (i === 0) ctx.moveTo(px, cy - y2);
        else ctx.lineTo(px, cy - y2);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const cosT = Math.cos(omega * t);
    ctx.strokeStyle = PL.hexToRgba(theme.accent, 0.25);
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const u = i / 200;
      const px = xStart + u * len;
      const py = cy - maxAmp * Math.sin(n * Math.PI * u) * cosT;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    for (const ex of [xStart, xEnd]) {
      ctx.fillStyle = theme.text;
      ctx.fillRect(ex - 4, cy - 38, 8, 76);
    }

    for (let kIdx = 0; kIdx <= n; kIdx++) {
      const kx = xStart + (kIdx / n) * len;
      ctx.fillStyle = theme.force;
      ctx.strokeStyle = theme.bgInner;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(kx, cy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.force;
      ctx.font = "700 12px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("K", kx, cy + 22);
    }

    for (let bIdx = 0; bIdx < n; bIdx++) {
      const bx = xStart + ((bIdx + 0.5) / n) * len;
      const sign = bIdx % 2 === 0 ? 1 : -1;
      const by = cy - sign * maxAmp * cosT;

      ctx.strokeStyle = PL.hexToRgba(theme.emerald, 0.45);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, cy);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.fillStyle = theme.emerald;
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "700 12px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("B", bx, cy - maxAmp - 18);
    }

    const lamSpan = Math.min(len, (2 / n) * len);
    const byLine = cy + maxAmp + 36;
    ctx.strokeStyle = theme.amber;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(xStart, byLine - 7);
    ctx.lineTo(xStart, byLine);
    ctx.lineTo(xStart + lamSpan, byLine);
    ctx.lineTo(xStart + lamSpan, byLine - 7);
    ctx.stroke();
    PL.drawPillLabel(ctx, xStart + lamSpan * 0.5, byLine + 16, n === 1 ? "L = ½ λ" : `λ = 2L / ${n}`, theme, theme.amber);
    ctx.restore();
  }

  const wavesModule = {
    id: "waves",
    name: "Wellen & Interferenz",
    grade: "Q1 / Sek II",

    init(w, h) {
      resetLayout(w, h);
    },

    resize(w, h) {
      const sx = state.width ? w / state.width : 1;
      const sy = state.height ? h / state.height : 1;
      state.width = w;
      state.height = h;
      state.s1.x *= sx; state.s1.y *= sy;
      state.s2.x *= sx; state.s2.y *= sy;
      state.sensor.x *= sx; state.sensor.y *= sy;
    },

    reset(w, h) {
      resetLayout(w, h);
    },

    onDeactivate() {
      PL.audio.stopWaveTone();
    },

    getGestures() {
      if (state.mode === "standing") {
        return [
          { key: "Pinch & Ziehen", val: "Harmonische n (x) & Amplitude (y)" },
          { key: "Offene Hand", val: "Frei zeigen (verändert nichts)" },
          { key: "Pinch oben", val: "n = 1–6 & Teilwellen direkt klicken" }
        ];
      }
      return [
        { key: "Pinch auf E₁ / E₂", val: "Erreger oder Messsonde bewegen" },
        { key: "2× Pinch (frei)", val: "Wellenlänge λ skalieren" },
        { key: "Pinch oben", val: "Gegenphase (π), Hyperbeln & 1D" }
      ];
    },

    getDockItems() {
      if (state.mode === "standing") {
        return [
          { id: "m-2d", label: "2D-Wellenwanne", active: false, action: () => { state.mode = "interference"; PL.audio.stopWaveTone(); } },
          { id: "m-1d", label: "1D-Stehende Welle", active: true, action: () => { state.mode = "standing"; } },
          { sep: true },
          ...[1, 2, 3, 4, 5, 6].map((n) => ({
            id: `h-${n}`,
            label: `n = ${n}`,
            active: state.harmonic === n,
            action: () => {
              state.harmonic = n;
              PL.audio.playTick(110 * n, 0.08);
            }
          })),
          { sep: true },
          { id: "tog-comp", label: "Teilwellen", active: state.showComponents, action: () => { state.showComponents = !state.showComponents; } }
        ];
      }

      return [
        { id: "m-2d", label: "2D-Wellenwanne", active: true, action: () => { state.mode = "interference"; } },
        { id: "m-1d", label: "1D-Stehende Welle", active: false, action: () => { state.mode = "standing"; } },
        { sep: true },
        { id: "lam-down", label: "λ −", active: false, action: () => { state.lambdaPx = PL.clamp(state.lambdaPx - 10, 34, 130); } },
        { id: "lam-up", label: "λ +", active: false, action: () => { state.lambdaPx = PL.clamp(state.lambdaPx + 10, 34, 130); } },
        { id: "phase-flip", label: state.phaseDiff > 0.5 ? "Gegenphase (π)" : "Gleichphase (0)", active: state.phaseDiff > 0.5, action: () => { state.phaseDiff = state.phaseDiff > 0.5 ? 0 : Math.PI; } },
        { sep: true },
        { id: "tog-hyp", label: "Hyperbeln", active: state.showHyperbolas, action: () => { state.showHyperbolas = !state.showHyperbolas; } },
        { id: "tog-sens", label: "Messsonde", active: state.showSensor, action: () => { state.showSensor = !state.showSensor; } },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetLayout(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();

      if (!frozen) state.time += dt;

      if (state.mode === "standing") {
        if (!frozen) {
          for (const hand of hands) {
            if (!hand.present || !hand.activePinch) continue;
            const nx = PL.clamp((hand.pinchPos.x - w * 0.14) / (w * 0.72), 0, 1);
            state.harmonic = PL.clamp(Math.floor(nx * 6) + 1, 1, 6);
            const ny = PL.clamp(Math.abs(hand.pinchPos.y - h * 0.56) / (h * 0.3), 0.18, 1.0);
            state.amplitude = PL.lerp(state.amplitude, ny, 0.3);
            hand.roleTag = `n = ${state.harmonic} · A = ${Math.round(state.amplitude * 100)}%`;
            hand.roleColor = theme.accent;
            break;
          }
          PL.audio.updateWaveTone(110 * state.harmonic, state.amplitude);
        } else {
          PL.audio.stopWaveTone();
        }
        return;
      }

      PL.audio.stopWaveTone();
      if (frozen) {
        state.handGrabs = { 0: null, 1: null };
        state.twoPinchStartDist = null;
        return;
      }

      const activePinchers = hands.filter((hh) => hh.present && hh.activePinch);

      // Freie Grabs bei Loslassen sauber zurücksetzen & Hover markieren
      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrabs[s] = null;
          if (hand.present && !hand.hoveringUI) {
            const hov = findWaveHandle(hand.pinchPos, 56);
            if (hov) {
              state.hoverKeys.add(hov);
              hand.roleTag = hov === "sensor" ? "Pinch · Sonde" : hov === "s1" ? "Pinch · E₁" : "Pinch · E₂";
              hand.roleColor = hov === "sensor" ? theme.emerald : theme.accent;
            }
          }
        }
      }

      // 2× Pinch: wenn beide Hände NICHT bereits an E1/E2/Sonde hängen und beide im freien Raum pinchen -> λ skalieren!
      if (activePinchers.length === 2) {
        const h0 = activePinchers[0];
        const h1 = activePinchers[1];
        const g0 = state.handGrabs[h0.slotIndex];
        const g1 = state.handGrabs[h1.slotIndex];

        if (!g0 && !g1) {
          const hit0 = findWaveHandle(h0.pinchPos, 66);
          const hit1 = findWaveHandle(h1.pinchPos, 66);
          if (!hit0 && !hit1) {
            const d = Math.max(40, PL.dist2D(h0.pinchPos, h1.pinchPos));
            if (state.twoPinchStartDist === null) {
              state.twoPinchStartDist = d;
              state.twoPinchStartLambda = state.lambdaPx;
            } else {
              state.lambdaPx = PL.clamp(state.twoPinchStartLambda * (d / state.twoPinchStartDist), 34, 130);
            }
            h0.roleTag = `λ = ${PL.fmt(state.lambdaPx / 20, 1)} cm`;
            h1.roleTag = "λ skalieren";
            h0.roleColor = theme.amber;
            h1.roleColor = theme.amber;
            return;
          }
        }
      }
      state.twoPinchStartDist = null;

      // Einzel- oder Doppel-Pinch auf E₁, E₂ oder Messsonde
      for (const hand of activePinchers) {
        const s = hand.slotIndex;
        if (!state.handGrabs[s]) {
          const hit = findWaveHandle(hand.pinchPos, 74);
          if (hit) state.handGrabs[s] = hit;
        }
        const key = state.handGrabs[s];
        if (!key) continue;

        const tx = PL.clamp(hand.pinchPos.x, 40, w - 40);
        const ty = PL.clamp(hand.pinchPos.y, 122, h - 40);
        if (key === "s1") {
          state.s1.x = PL.lerp(state.s1.x, tx, 0.45);
          state.s1.y = PL.lerp(state.s1.y, ty, 0.45);
          hand.roleTag = "Erreger E₁";
          hand.roleColor = theme.accent;
        } else if (key === "s2") {
          state.s2.x = PL.lerp(state.s2.x, tx, 0.45);
          state.s2.y = PL.lerp(state.s2.y, ty, 0.45);
          hand.roleTag = "Erreger E₂";
          hand.roleColor = theme.accent;
        } else if (key === "sensor") {
          state.sensor.x = PL.lerp(state.sensor.x, tx, 0.45);
          state.sensor.y = PL.lerp(state.sensor.y, ty, 0.45);
          hand.roleTag = "Messsonde Δs";
          hand.roleColor = theme.emerald;
        }
      }
    },

    render(ctx, w, h, theme) {
      if (state.mode === "standing") renderStandingWave1D(ctx, w, h, theme);
      else renderInterference2D(ctx, w, h, theme);
    },

    getHudData() {
      if (state.mode === "standing") {
        const n = state.harmonic;
        const f1 = 110;
        return {
          topic: "Stehende Welle",
          grade: "Q1 / Sek II",
          formula: "L = n · (λ / 2)   ·   fₙ = n · f₁",
          metrics: [
            { label: "Harmonische n", value: `${n}. Eigenmode` },
            { label: "Frequenz fₙ", value: `${n * f1} Hz` },
            { label: "Knoten / Bäuche", value: `${n + 1} K · ${n} B` },
            { label: "Amplitude A", value: `${Math.round(state.amplitude * 100)} %` }
          ],
          note: "Per Pinch auf der Welle oder über die oberen Buttons lassen sich Grund- und Oberschwingungen gezielt einstellen."
        };
      }

      const dPx = PL.dist2D(state.s1, state.s2);
      const lamCm = state.lambdaPx / 20;
      const dCm = dPx / 20;
      const dsLam = Math.abs(PL.dist2D(state.sensor, state.s1) - PL.dist2D(state.sensor, state.s2)) / state.lambdaPx;

      return {
        topic: "2D-Interferenz",
        grade: "Q1 / Sek II",
        formula:
          state.phaseDiff > 0.5
            ? "Gegenphase: Max bei Δs = (k + ½)·λ"
            : "Gleichphase: Max bei Δs = k · λ",
        metrics: [
          { label: "Wellenlänge λ", value: `${PL.fmt(lamCm, 1)} cm` },
          { label: "Abstand d", value: `${PL.fmt(dCm, 1)} cm (${PL.fmt(dPx / state.lambdaPx, 1)} λ)` },
          { label: "Phasendifferenz", value: state.phaseDiff > 0.5 ? "Δφ = π (180°)" : "Δφ = 0" },
          { label: "Sonde Δs", value: `${PL.fmt(dsLam, 2)} λ` }
        ],
        note: "Greife E₁, E₂ oder die Messsonde per Pinch; Gegenphase (π) und Wellenlänge lassen sich auch direkt oben schalten."
      };
    },

    onPointerDown(x, y) {
      if (state.mode === "standing") {
        state.dragTarget = "standing";
        this.onPointerMove(x, y);
        return true;
      }
      if (state.showSensor && Math.hypot(x - state.sensor.x, y - state.sensor.y) < 30) { state.dragTarget = "sensor"; return true; }
      if (Math.hypot(x - state.s1.x, y - state.s1.y) < 34) { state.dragTarget = "s1"; return true; }
      if (Math.hypot(x - state.s2.x, y - state.s2.y) < 34) { state.dragTarget = "s2"; return true; }
      if (state.showSensor) { state.sensor.x = x; state.sensor.y = y; state.dragTarget = "sensor"; return true; }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.dragTarget) return;
      if (state.dragTarget === "standing") {
        const nx = PL.clamp((x - state.width * 0.12) / (state.width * 0.76), 0, 1);
        state.harmonic = PL.clamp(Math.floor(nx * 6) + 1, 1, 6);
        state.amplitude = PL.clamp(Math.abs(y - state.height * 0.56) / (state.height * 0.32), 0.15, 1.0);
      } else if (state.dragTarget === "s1") {
        state.s1.x = PL.clamp(x, 40, state.width - 40);
        state.s1.y = PL.clamp(y, 122, state.height - 40);
      } else if (state.dragTarget === "s2") {
        state.s2.x = PL.clamp(x, 40, state.width - 40);
        state.s2.y = PL.clamp(y, 122, state.height - 40);
      } else if (state.dragTarget === "sensor") {
        state.sensor.x = PL.clamp(x, 30, state.width - 30);
        state.sensor.y = PL.clamp(y, 120, state.height - 36);
      }
    },

    onPointerUp() { state.dragTarget = null; },

    onWheel(deltaY) {
      if (state.mode === "interference") state.lambdaPx = PL.clamp(state.lambdaPx - Math.sign(deltaY) * 5, 34, 130);
      else state.harmonic = PL.clamp(state.harmonic + (deltaY < 0 ? 1 : -1), 1, 6);
    }
  };

  PL.modules.waves = wavesModule;
})(window);
