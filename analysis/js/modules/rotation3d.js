/* ============================================================================
 * Modul 4.1: 3D-Rotationskörper um die x-Achse (Q-Phase eA / LK Niedersachsen)
 * - V = π · ∫_a^b (f(x))² dx — 5 klassische eA-Körper (inkl. Gabriels Horn!)
 * - 1-Hand-Pinch dreht 3D-Körper frei im Raum, 2-Hand-Pinch zoomt
 * - Rotationswinkel φ (0°–360°), obere Grenze b & Zylinderscheiben-Approximation
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const PROFILES = [
    {
      id: "paraboloid",
      label: "Paraboloid √x",
      formula: "f(x) = √x   auf [0; b]",
      a: 0,
      bMin: 0.6,
      bMax: 3.6,
      bDef: 2.8,
      xCenter: 1.5,
      f: (x) => Math.sqrt(Math.max(0, x)),
      exactVol: (b) => Math.PI * 0.5 * b * b,
      volFormula: "V = π · [0,5x²]_0^b = 0,5·π·b²"
    },
    {
      id: "cone",
      label: "Kegel",
      formula: "f(x) = 0,55·x   auf [0; b]",
      a: 0,
      bMin: 0.6,
      bMax: 3.6,
      bDef: 3.0,
      xCenter: 1.5,
      f: (x) => 0.55 * Math.max(0, x),
      exactVol: (b) => (Math.PI / 3) * (0.55 * b) ** 2 * b,
      volFormula: "V = (1/3) · π · r² · h"
    },
    {
      id: "sphere",
      label: "Kugel (R = 1,8)",
      formula: "f(x) = √(1,8² − x²)   auf [−1,8; b]",
      a: -1.8,
      bMin: -1.4,
      bMax: 1.8,
      bDef: 1.8,
      xCenter: 0,
      f: (x) => Math.sqrt(Math.max(0, 1.8 * 1.8 - x * x)),
      exactVol: (b) => {
        const R = 1.8;
        const F = (x) => R * R * x - (x * x * x) / 3;
        return Math.PI * (F(b) - F(-R));
      },
      volFormula: "V_Kugel = (4/3) · π · R³"
    },
    {
      id: "vase",
      label: "Vase / Kelch",
      formula: "f(x) = 1,0 + 0,42·sin(1,4x)   auf [0; b]",
      a: 0,
      bMin: 0.8,
      bMax: 3.8,
      bDef: 3.4,
      xCenter: 1.7,
      f: (x) => 1.0 + 0.42 * Math.sin(1.4 * x),
      exactVol: (b) => Math.PI * ML.simpson((x) => (1.0 + 0.42 * Math.sin(1.4 * x)) ** 2, 0, b, 100),
      volFormula: "V = π · ∫_0^b (f(x))² dx"
    },
    {
      id: "horn",
      label: "Gabriels Horn 1/x",
      formula: "f(x) = 1 / x   auf [1; b]  (b → ∞: V → π!)",
      a: 1.0,
      bMin: 1.4,
      bMax: 5.5,
      bDef: 4.5,
      xCenter: 2.7,
      f: (x) => 1 / Math.max(0.2, x),
      exactVol: (b) => Math.PI * (1 - 1 / b),
      volFormula: "V(b) = π·(1 − 1/b)  →  π  (für b → ∞)"
    }
  ];

  const state = {
    profIdx: 0,
    b: 2.8,
    sweepDeg: 360,
    slicesN: 10,
    showDiscs: true,
    rot: ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.30), ML.mat3AxisAngle(0, 1, 0, -0.48)),
    angVelX: 0,
    angVelY: 0.08,
    scale: 1.0,
    targetScale: 1.0,
    singlePinch: { active: false, slot: -1, lastPos: { x: 0, y: 0 } },
    twoPinch: { active: false, startDist: 1, startScale: 1 },
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null,
    lastMouse: { x: 0, y: 0 },
    width: 1280,
    height: 720
  };

  function getProf() {
    return PROFILES[state.profIdx];
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    const p = getProf();
    state.b = p.bDef;
    state.sweepDeg = 360;
    state.slicesN = 10;
    state.rot = ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.30), ML.mat3AxisAngle(0, 1, 0, -0.48));
    state.angVelX = 0;
    state.angVelY = 0.08;
    state.scale = 1.0;
    state.targetScale = 1.0;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
    state.singlePinch.active = false;
    state.twoPinch.active = false;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 124;
    const stageW = Math.max(320, rightLimit - leftX);
    const stageH = Math.max(260, h - topY - 134);
    const cx = leftX + stageW * 0.5;
    const cy = topY + stageH * 0.5;
    const baseR = Math.min(stageW, stageH) * 0.24;

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const gap = 38;
    const sw = Math.min(205, Math.max(106, (availW - gap * 2) / 3));
    const sliderY = Math.min(h - 54, topY + stageH + 74);
    const p = getProf();

    const sliders = [
      { id: "slSweep", x: sliderStart, y: sliderY, w: sw, min: 0, max: 360, step: 5, value: state.sweepDeg, label: "Rotationswinkel φ", valueText: `${Math.round(state.sweepDeg)}°`, color: "#f97316" },
      { id: "slB", x: sliderStart + sw + gap, y: sliderY, w: sw, min: p.bMin, max: p.bMax, value: state.b, label: "Obere Grenze b", valueText: `b = ${ML.fmt(state.b, 2)}`, color: "#38bdf8" },
      { id: "slN", x: sliderStart + (sw + gap) * 2, y: sliderY, w: sw, min: 3, max: 30, step: 1, value: state.slicesN, label: "Zylinderscheiben n", valueText: `n = ${Math.round(state.slicesN)}`, color: "#34d399" }
    ];

    return { leftX, topY, stageW, stageH, cx, cy, baseR, sliders, prof: p };
  }

  function project3D(x, y, z, cx, cy, R) {
    const v = ML.mat3Vec(state.rot, x, y, z);
    const camZ = 6.2;
    const persp = camZ / Math.max(1.2, camZ - v.z);
    return {
      x: cx + v.x * R * state.scale * persp,
      y: cy - v.y * R * state.scale * persp,
      z: v.z,
      persp
    };
  }

  function computeDiscVolume() {
    const p = getProf();
    const n = Math.max(2, Math.round(state.slicesN));
    const dx = (state.b - p.a) / n;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const xm = p.a + (i + 0.5) * dx;
      const r = p.f(xm);
      sum += Math.PI * r * r * dx;
    }
    return sum;
  }

  const rotation3dModule = {
    id: "rotation3d",
    name: "3D-Rotationskörper",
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
        { key: "1× Pinch (Raum)", val: "3D-Rotationskörper frei im Raum drehen" },
        { key: "2× Pinch", val: "Zoomen · Regler für φ (0°–360°), b & Scheiben n" },
        { key: "Pinch oben", val: "Körper wählen (Kegel, Kugel, Vase, Gabriels Horn)" }
      ];
    },

    getDockItems() {
      return [
        ...PROFILES.map((p, idx) => ({
          id: `r3-p-${p.id}`,
          label: p.label,
          active: state.profIdx === idx,
          action: (w, h) => {
            state.profIdx = idx;
            state.b = p.bDef;
          }
        })),
        { sep: true },
        { id: "r3-discs", label: "Zylinderscheiben", active: state.showDiscs, action: () => { state.showDiscs = !state.showDiscs; } },
        { id: "r3-2d", label: state.sweepDeg < 180 ? "360° drehen" : "2D-Schnitt", active: state.sweepDeg < 180, action: () => { state.sweepDeg = state.sweepDeg < 180 ? 360 : 90; } },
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
      const { sliders } = lay;
      const freePinches = [];

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            for (const sl of sliders) {
              if (ML.hitTestSlider(hand.pinchPos, sl)) {
                state.hoverKeys.add(sl.id);
                hand.roleTag = sl.label;
                hand.roleColor = sl.color;
                break;
              }
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          for (const sl of sliders) {
            if (ML.hitTestSlider(hand.pinchPos, sl, 30)) {
              state.handGrab[s] = sl.id;
              break;
            }
          }
          if (!state.handGrab[s]) state.handGrab[s] = "orbit";
        }

        const g = state.handGrab[s];
        if (g === "orbit") {
          freePinches.push(hand);
        } else {
          const sl = sliders.find((x) => x.id === g);
          if (sl) {
            const val = ML.sliderValueFromX(hand.pinchPos.x, sl);
            if (g === "slSweep") state.sweepDeg = val;
            else if (g === "slB") state.b = val;
            else if (g === "slN") state.slicesN = Math.round(val);
            hand.roleTag = sl.valueText;
            hand.roleColor = sl.color;
          }
        }
      }

      if (freePinches.length >= 2) {
        state.singlePinch.active = false;
        const p0 = freePinches[0].pinchPos;
        const p1 = freePinches[1].pinchPos;
        const dist = Math.max(20, ML.dist2D(p0, p1));
        if (!state.twoPinch.active) {
          state.twoPinch.active = true;
          state.twoPinch.startDist = dist;
          state.twoPinch.startScale = state.targetScale;
        } else {
          state.targetScale = ML.clamp(state.twoPinch.startScale * (dist / state.twoPinch.startDist), 0.55, 1.9);
        }
        freePinches[0].roleTag = "Zoom";
        freePinches[1].roleTag = "Zoom";
      } else if (freePinches.length === 1) {
        state.twoPinch.active = false;
        const hand = freePinches[0];
        if (!state.singlePinch.active || state.singlePinch.slot !== hand.slotIndex) {
          state.singlePinch.active = true;
          state.singlePinch.slot = hand.slotIndex;
          state.singlePinch.lastPos = { ...hand.pinchPos };
        } else {
          const dx = hand.pinchPos.x - state.singlePinch.lastPos.x;
          const dy = hand.pinchPos.y - state.singlePinch.lastPos.y;
          state.singlePinch.lastPos = { ...hand.pinchPos };
          const ry = ML.mat3AxisAngle(0, 1, 0, dx * 0.0085);
          const rx = ML.mat3AxisAngle(1, 0, 0, dy * 0.0085);
          state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
          state.angVelY = dx * 0.06;
          state.angVelX = dy * 0.06;
        }
        hand.roleTag = "3D-Drehen";
        hand.roleColor = theme.orange;
      } else {
        state.singlePinch.active = false;
        state.twoPinch.active = false;
        if (state.pointerGrab !== "orbit") {
          state.angVelX *= Math.pow(0.18, dt);
          state.angVelY = ML.lerp(state.angVelY, 0.07, dt * 1.4);
          const ry = ML.mat3AxisAngle(0, 1, 0, state.angVelY * dt);
          const rx = ML.mat3AxisAngle(1, 0, 0, state.angVelX * dt);
          state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
        }
      }

      state.scale = ML.lerp(state.scale, state.targetScale, Math.min(1, dt * 10));
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { leftX, topY, stageW, stageH, cx, cy, baseR, sliders, prof } = lay;

      // Bühnen-Karte
      ctx.save();
      ctx.fillStyle = theme.cardBg;
      ctx.strokeStyle = theme.pillBorder;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(leftX, topY, stageW, stageH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.font = "650 12.5px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
      ctx.fillStyle = theme.text;
      ctx.textAlign = "left";
      ctx.fillText(`3D-Rotationskörper um die x-Achse:  ${prof.formula}`, leftX + 16, topY + 22);
      ctx.restore();

      const xc = (prof.a + prof.bMax) * 0.5;
      const xScale = 3.2 / Math.max(2.6, prof.bMax - prof.a + 0.6);
      const to3D = (mx, my, mz) => project3D((mx - xc) * xScale, my * xScale, mz * xScale, cx, cy, baseR);

      const items = [];

      // 1. 3D-Koordinatenachsen
      const axNeg = to3D(prof.a - 0.6, 0, 0);
      const axPos = to3D(prof.bMax + 0.7, 0, 0);
      const ayNeg = to3D(0, -1.6, 0);
      const ayPos = to3D(0, 2.2, 0);
      const azNeg = to3D(0, 0, -1.8);
      const azPos = to3D(0, 0, 1.8);

      items.push({
        z: -5,
        draw() {
          ML.drawArrow(ctx, axNeg.x, axNeg.y, axPos.x, axPos.y, theme.textMuted, { width: 2.0, headLen: 9, label: "x", theme });
          ML.drawArrow(ctx, ayNeg.x, ayNeg.y, ayPos.x, ayPos.y, ML.hexToRgba(theme.textMuted, 0.7), { width: 1.5, headLen: 8, label: "y", theme });
          ML.drawArrow(ctx, azNeg.x, azNeg.y, azPos.x, azPos.y, ML.hexToRgba(theme.textMuted, 0.5), { width: 1.3, headLen: 7, label: "z", theme });
        }
      });

      const sweepRad = (state.sweepDeg * Math.PI) / 180;
      const phiSegs = Math.max(4, Math.round((state.sweepDeg / 360) * 26));

      // 2. Zylinderscheiben (Riemann-Annäherung) ODER glatte Rotationsfläche
      if (state.showDiscs && sweepRad > 0.05) {
        const n = Math.max(3, Math.round(state.slicesN));
        const dx = (state.b - prof.a) / n;
        for (let i = 0; i < n; i++) {
          const x1 = prof.a + i * dx;
          const x2 = x1 + dx;
          const r = prof.f(x1 + dx * 0.5);
          if (r < 0.01) continue;

          for (let j = 0; j < phiSegs; j++) {
            const p0 = (j / phiSegs) * sweepRad;
            const p1 = ((j + 1) / phiSegs) * sweepRad;
            const q00 = to3D(x1, r * Math.cos(p0), r * Math.sin(p0));
            const q10 = to3D(x2, r * Math.cos(p0), r * Math.sin(p0));
            const q11 = to3D(x2, r * Math.cos(p1), r * Math.sin(p1));
            const q01 = to3D(x1, r * Math.cos(p1), r * Math.sin(p1));
            const zAvg = (q00.z + q10.z + q11.z + q01.z) * 0.25;
            const shade = ML.clamp(0.45 + 0.38 * Math.cos(p0 + 0.6), 0.16, 0.85);
            items.push({
              z: zAvg,
              draw() {
                ctx.fillStyle = ML.hexToRgba(theme.emerald, 0.18 + shade * 0.24);
                ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.42);
                ctx.lineWidth = 0.85;
                ctx.beginPath();
                ctx.moveTo(q00.x, q00.y);
                ctx.lineTo(q10.x, q10.y);
                ctx.lineTo(q11.x, q11.y);
                ctx.lineTo(q01.x, q01.y);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              }
            });
          }
        }
      } else if (sweepRad > 0.05) {
        // Glatte Rotationsfläche (Quads)
        const uSteps = 28;
        const dx = (state.b - prof.a) / uSteps;
        for (let i = 0; i < uSteps; i++) {
          const x1 = prof.a + i * dx;
          const x2 = x1 + dx;
          const r1 = prof.f(x1);
          const r2 = prof.f(x2);

          for (let j = 0; j < phiSegs; j++) {
            const p0 = (j / phiSegs) * sweepRad;
            const p1 = ((j + 1) / phiSegs) * sweepRad;
            const q00 = to3D(x1, r1 * Math.cos(p0), r1 * Math.sin(p0));
            const q10 = to3D(x2, r2 * Math.cos(p0), r2 * Math.sin(p0));
            const q11 = to3D(x2, r2 * Math.cos(p1), r2 * Math.sin(p1));
            const q01 = to3D(x1, r1 * Math.cos(p1), r1 * Math.sin(p1));
            const zAvg = (q00.z + q10.z + q11.z + q01.z) * 0.25;
            const shade = ML.clamp(0.45 + 0.40 * Math.cos(p0 + 0.5), 0.15, 0.9);
            items.push({
              z: zAvg,
              draw() {
                ctx.fillStyle = ML.hexToRgba(theme.orange, 0.16 + shade * 0.26);
                ctx.strokeStyle = ML.hexToRgba(theme.orange, 0.34);
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(q00.x, q00.y);
                ctx.lineTo(q10.x, q10.y);
                ctx.lineTo(q11.x, q11.y);
                ctx.lineTo(q01.x, q01.y);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              }
            });
          }
        }
      }

      // 3. Profilkurve y = f(x) in der xy-Ebene kräftig hervorheben
      items.push({
        z: 3.5,
        draw() {
          const steps = 60;
          ctx.save();
          ctx.strokeStyle = theme.fn;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const mx = prof.a + (i / steps) * (state.b - prof.a);
            const pt = to3D(mx, prof.f(mx), 0);
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();

          // Radius-Strecke r = f(b) am rechten Deckel
          const pb0 = to3D(state.b, 0, 0);
          const pbr = to3D(state.b, prof.f(state.b), 0);
          ML.drawArrow(ctx, pb0.x, pb0.y, pbr.x, pbr.y, theme.amber, { width: 2.3, headLen: 8, label: "r = f(b)", theme });
          ctx.restore();
        }
      });

      // Tiefensortiert rendern (geclippt auf Bühnenkarte)
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(leftX + 1, topY + 1, stageW - 2, stageH - 2, 15);
      ctx.clip();
      items.sort((a, b) => a.z - b.z);
      for (const it of items) it.draw();
      ctx.restore();

      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.handGrab[0] === sl.id || state.handGrab[1] === sl.id || state.pointerGrab === sl.id
        });
      }
    },

    getHudData() {
      const p = getProf();
      const vExact = p.exactVol(state.b);
      const vDisc = computeDiscVolume();
      const errPct = vExact > 1e-4 ? (Math.abs(vDisc - vExact) / vExact) * 100 : 0;

      return {
        topic: `Rotationskörper (${p.label})`,
        grade: "Q-Phase (eA / LK)",
        formula: "V = π · ∫_a^b (f(x))² dx",
        metrics: [
          { label: "Exaktes Volumen V", value: `${ML.fmt(vExact, 2)} VE` },
          { label: "In Vielfachen von π", value: `${ML.fmt(vExact / Math.PI, 2)} · π` },
          { label: `Zylinder V_${Math.round(state.slicesN)}`, value: `${ML.fmt(vDisc, 2)} VE` },
          { label: "Abweichung", value: `${ML.fmt(errPct, 1)} %` }
        ],
        note: `${p.volFormula} · Drehe das 3D-Modell per Pinch und erhöhe n, um die Zylinderscheiben-Herleitung zu sehen!`
      };
    },

    getLiveExplanation() {
      const p = getProf();
      const vExact = p.exactVol(state.b);
      const vDisc = computeDiscVolume();
      if (p.id === "horn") {
        return `Gabriels Horn auf [1; ${ML.fmt(state.b, 2)}]: V = π·(1 − 1/b) = ${ML.fmt(vExact, 2)} VE — obwohl die Fläche ∫1/x dx gegen ∞ geht, bleibt das Rotationsvolumen unter π ≈ 3,14!`;
      }
      return `${p.label} auf [${ML.fmt(p.a, 1)}; ${ML.fmt(state.b, 2)}]: ${Math.round(state.slicesN)} Zylinderscheiben ergeben ${ML.fmt(vDisc, 2)} VE (exaktes Integral: ${ML.fmt(vExact, 2)} VE = ${ML.fmt(vExact / Math.PI, 2)}π).`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      state.pointerGrab = "orbit";
      state.lastMouse = { x, y };
      return true;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "orbit") {
        const dx = x - state.lastMouse.x;
        const dy = y - state.lastMouse.y;
        state.lastMouse = { x, y };
        const ry = ML.mat3AxisAngle(0, 1, 0, dx * 0.0085);
        const rx = ML.mat3AxisAngle(1, 0, 0, dy * 0.0085);
        state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
        state.angVelY = dx * 0.05;
        state.angVelX = dy * 0.05;
      } else {
        const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
        if (!sl) return;
        const val = ML.sliderValueFromX(x, sl);
        if (sl.id === "slSweep") state.sweepDeg = val;
        else if (sl.id === "slB") state.b = val;
        else if (sl.id === "slN") state.slicesN = Math.round(val);
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      state.targetScale = ML.clamp(state.targetScale - Math.sign(deltaY) * 0.1, 0.55, 1.9);
    }
  };

  ML.modules.rotation3d = rotation3dModule;
})(window);
