/* ============================================================================
 * Modul 8.3 (Uni-Math 2): 3D-Doppelintegral (Fubini) & Monte-Carlo-Regen
 * Quellen / Inspiration:
 * - Andreas Lindner (Analysis II — Satz von Fubini 1 & 2 MUYgWMTY, pnufYgVE)
 * - Georg Wengler (Doppelintegral tkQW0ybs, Gauß-Integral vgtwqshf,
 *   Monte-Carlo-Approximation avRRKNjV / j74d5xwj)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const MODES = [
    { id: "fubini", label: "3D-Fubini (Volumen)" },
    { id: "mc", label: "Monte-Carlo-Regen" }
  ];

  const SURFACES = [
    {
      id: "gauss",
      label: "2D-Gauß-Glocke",
      formula: "f(x, y) = 1,6 · e^(−0,55·(x² + y²))  auf [−2, 2]²",
      L: 2.0,
      f: (x, y) => 1.6 * Math.exp(-0.55 * (x * x + y * y))
    },
    {
      id: "dome",
      label: "Paraboloid-Kuppel",
      formula: "f(x, y) = 1,75 − 0,18 · (x² + y²)  auf [−2, 2]²",
      L: 2.0,
      f: (x, y) => Math.max(0.05, 1.75 - 0.18 * (x * x + y * y))
    },
    {
      id: "wave",
      label: "Wellen-Gebirge",
      formula: "f(x, y) = 1,0 + 0,48 · cos(1,1x) · cos(1,1y)  auf [−2, 2]²",
      L: 2.0,
      f: (x, y) => 1.0 + 0.48 * Math.cos(1.1 * x) * Math.cos(1.1 * y)
    }
  ];

  // Hochgenaues Referenz-Doppelintegral (2D-Mittelpunktregel 64x64)
  function exactVolume(surf) {
    const M = 64;
    const step = (2 * surf.L) / M;
    let sum = 0;
    for (let i = 0; i < M; i++) {
      const x = -surf.L + (i + 0.5) * step;
      for (let j = 0; j < M; j++) {
        const y = -surf.L + (j + 0.5) * step;
        sum += surf.f(x, y);
      }
    }
    return sum * step * step;
  }

  for (const s of SURFACES) s.exactV = exactVolume(s);

  const MC_EXPERIMENTS = [
    {
      id: "pi",
      label: "π (Viertelkreis)",
      formula: "π̂ = 4 · (Treffer / N)   mit  x² + y² ≤ 1",
      targetName: "π",
      exact: Math.PI,
      xMin: 0, xMax: 1, yMin: 0, yMax: 1,
      boxArea: 4, // 4 * (1x1 Quadrat) schätzt π!
      hit: (x, y) => x * x + y * y <= 1,
      curveY: (x) => Math.sqrt(Math.max(0, 1 - x * x))
    },
    {
      id: "gauss",
      label: "Gauß e^(−x²)",
      formula: "Î = 2 · (Treffer / N)  ≈  ∫₀² e^(−x²) dx  (keine Stammfkt.!)",
      targetName: "∫₀² e^(−x²) dx",
      exact: 0.88208139,
      xMin: 0, xMax: 2, yMin: 0, yMax: 1,
      boxArea: 2,
      hit: (x, y) => y <= Math.exp(-x * x),
      curveY: (x) => Math.exp(-x * x)
    },
    {
      id: "heart",
      label: "Herz-Fläche",
      formula: "Â = 9 · (Treffer / N)   für  (x² + y² − 1)³ ≤ x²·y³",
      targetName: "A_Herz",
      exact: 3.6585,
      xMin: -1.5, xMax: 1.5, yMin: -1.4, yMax: 1.6,
      boxArea: 9,
      hit: (x, y) => {
        const u = x * x + y * y - 1;
        return u * u * u - x * x * y * y * y <= 0;
      },
      curveY: null
    }
  ];

  const state = {
    modeIdx: 0,
    // 3D-Fubini
    surfIdx: 0,
    fubiniView: "pillars", // "pillars" | "slice"
    gridN: 7,
    sliceX: 0.25,
    autoSlice: false,
    rot: ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.56), ML.mat3AxisAngle(0, 1, 0, -0.62)),
    angVelX: 0,
    angVelY: 0.06,
    scale: 1.0,
    targetScale: 1.0,
    // Monte-Carlo
    mcIdx: 0,
    mcRain: true,
    mcTotal: 0,
    mcHits: 0,
    mcPoints: [],   // max 1800 sichtbare Punkte
    mcHistory: [],  // { n, est }
    mcAccum: 0,
    // Interaktion
    width: 1280,
    height: 720,
    singlePinch: { active: false, slot: -1, lastPos: { x: 0, y: 0 } },
    twoPinch: { active: false, startDist: 1, startScale: 1 },
    handSliderSlot: -1,
    pointerGrab: null,
    lastMouse: { x: 0, y: 0 },
    hoverSlider: false
  };

  function getSurf() {
    return SURFACES[state.surfIdx];
  }

  function getMc() {
    return MC_EXPERIMENTS[state.mcIdx];
  }

  function resetMc() {
    state.mcTotal = 0;
    state.mcHits = 0;
    state.mcPoints = [];
    state.mcHistory = [];
    state.mcAccum = 0;
    addMcDrops(140);
  }

  function addMcDrops(count) {
    const exp = getMc();
    for (let i = 0; i < count; i++) {
      const x = exp.xMin + Math.random() * (exp.xMax - exp.xMin);
      const y = exp.yMin + Math.random() * (exp.yMax - exp.yMin);
      const inside = exp.hit(x, y);
      state.mcTotal++;
      if (inside) state.mcHits++;
      if (state.mcPoints.length < 1800) {
        state.mcPoints.push({ x, y, inside });
      } else {
        // Reservoir-Ersetzung für fließendes Bild
        const k = Math.floor(Math.random() * state.mcPoints.length);
        state.mcPoints[k] = { x, y, inside };
      }
      if (
        state.mcTotal <= 40 ||
        (state.mcTotal <= 400 && state.mcTotal % 6 === 0) ||
        (state.mcTotal <= 3000 && state.mcTotal % 25 === 0) ||
        state.mcTotal % 100 === 0
      ) {
        state.mcHistory.push({
          n: state.mcTotal,
          est: exp.boxArea * (state.mcHits / state.mcTotal)
        });
        if (state.mcHistory.length > 260) {
          // sanft ausdünnen
          state.mcHistory = state.mcHistory.filter((_, idx) => idx % 2 === 0 || idx === state.mcHistory.length - 1);
        }
      }
    }
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(18, Math.min(40, w * 0.028));
    const topY = w <= 1220 ? 116 : 126;
    const stageW = Math.max(300, rightLimit - leftX);
    const boxH = Math.max(240, h - topY - (state.modeIdx === 0 ? 122 : 46));

    if (state.modeIdx === 0) {
      const box = { x: leftX, y: topY, w: stageW, h: boxH };
      const cx = box.x + box.w * 0.5;
      const cy = box.y + box.h * 0.56;
      const baseR = Math.min(box.w, box.h) * 0.34;
      const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
      const sw = Math.min(310, Math.max(165, (rightLimit - sliderStart - 20) * 0.75));
      const sliderY = Math.min(h - 52, topY + boxH + 66);

      const slider = state.fubiniView === "pillars"
        ? {
            id: "slN",
            x: sliderStart,
            y: sliderY,
            w: sw,
            min: 3,
            max: 14,
            step: 1,
            value: state.gridN,
            label: "Quader-Raster N × N",
            valueText: `${state.gridN}×${state.gridN} (${state.gridN * state.gridN} Säulen)`,
            color: "#38bdf8"
          }
        : {
            id: "slSlice",
            x: sliderStart,
            y: sliderY,
            w: sw,
            min: -1.92,
            max: 1.92,
            step: 0.04,
            value: state.sliceX,
            label: "Fubini-Schnittstelle x₀",
            valueText: `x₀ = ${ML.fmt(state.sliceX, 2)}`,
            color: "#fbbf24"
          };

      return { box, cx, cy, baseR, slider };
    }

    // Modus 2: Split-Screen Monte-Carlo
    const gap = 14;
    const leftW = Math.max(160, Math.min(boxH * 1.02, (stageW - gap) * 0.52));
    const rightW = Math.max(150, stageW - leftW - gap);
    const targetBox = { x: leftX, y: topY, w: leftW, h: boxH };
    const graphBox = { x: leftX + leftW + gap, y: topY, w: rightW, h: boxH };
    const exp = getMc();
    const targetVp = ML.createViewport(targetBox, exp.xMin, exp.xMax, exp.yMin, exp.yMax);
    return { targetBox, graphBox, targetVp };
  }

  function project3D(mx, my, mz, lay) {
    // Mathe (x, y, z) -> Kamera (x, z nach oben, y nach hinten)
    const nx = mx / 2.0;
    const ny = (mz - 0.85) / 1.45;
    const nz = my / 2.0;
    const v = ML.mat3Vec(state.rot, nx, ny, nz);
    const camZ = 5.4;
    const persp = camZ / Math.max(1.2, camZ - v.z);
    return {
      x: lay.cx + v.x * lay.baseR * state.scale * persp,
      y: lay.cy - v.y * lay.baseR * state.scale * persp,
      z: v.z
    };
  }

  function heightColor(zVal, dark, alpha = 0.92) {
    const t = ML.clamp(zVal / 1.75, 0, 1);
    const hue = Math.round(ML.lerp(215, 38, t));
    const light = dark ? Math.round(ML.lerp(46, 62, t)) : Math.round(ML.lerp(42, 54, t));
    return `hsla(${hue}, 82%, ${light}%, ${alpha})`;
  }

  function riemannVolume(surf, N) {
    const step = (2 * surf.L) / N;
    let sum = 0;
    for (let i = 0; i < N; i++) {
      const x = -surf.L + (i + 0.5) * step;
      for (let j = 0; j < N; j++) {
        const y = -surf.L + (j + 0.5) * step;
        sum += surf.f(x, y);
      }
    }
    return sum * step * step;
  }

  function sliceArea(surf, x0) {
    return ML.simpson((y) => surf.f(x0, y), -surf.L, surf.L, 48);
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.surfIdx = 0;
    state.fubiniView = "pillars";
    state.gridN = 7;
    state.sliceX = 0.25;
    state.autoSlice = false;
    state.rot = ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.56), ML.mat3AxisAngle(0, 1, 0, -0.62));
    state.angVelX = 0;
    state.angVelY = 0.06;
    state.scale = 1.0;
    state.targetScale = 1.0;
    state.mcIdx = 0;
    state.mcRain = true;
    state.pointerGrab = null;
    state.singlePinch.active = false;
    state.twoPinch.active = false;
    state.handSliderSlot = -1;
    resetMc();
  }

  const uni2Integral3DModule = {
    id: "uni2-integral3d",
    name: "3D-Doppelintegral (Fubini) & Monte-Carlo",
    short: "3D-Fubini & MC",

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
          { key: "1× Pinch", val: "3D-Säulengebirge / Fubini-Schnitt frei drehen" },
          { key: "2× Pinch", val: "3D-Szene heranzoomen oder verkleinern" },
          { key: "Regler unten", val: state.fubiniView === "pillars" ? "Raster N × N von 3×3 bis 14×14 erhöhen" : "Schnittscheibe x₀ längs der x-Achse schieben" }
        ];
      }
      return [
        { key: "Dock: +500", val: "Sofort 500 neue Zufallstropfen regnen lassen" },
        { key: "Experiment", val: "Zwischen π (Kreis), Gauß e^(−x²) & Herz wechseln" },
        { key: "Rechts live", val: "1/√N-Konvergenz zum exakten Integral beobachten" }
      ];
    },

    getDockItems() {
      const items = MODES.map((m, idx) => ({
        id: `u2i-m-${m.id}`,
        label: m.label,
        active: state.modeIdx === idx,
        action: () => {
          state.modeIdx = idx;
          state.pointerGrab = null;
          state.singlePinch.active = false;
          state.twoPinch.active = false;
          if (idx === 1 && state.mcTotal === 0) resetMc();
        }
      }));
      items.push({ sep: true });

      if (state.modeIdx === 0) {
        items.push({
          id: "u2i-view",
          label: state.fubiniView === "pillars" ? "Schnittscheibe" : "3D-Säulen",
          active: state.fubiniView === "slice",
          action: () => {
            state.fubiniView = state.fubiniView === "pillars" ? "slice" : "pillars";
          }
        });
        items.push({
          id: "u2i-surf",
          label: `Fläche: ${getSurf().label.split(" ")[0]}`,
          active: false,
          action: () => {
            state.surfIdx = (state.surfIdx + 1) % SURFACES.length;
          }
        });
        if (state.fubiniView === "slice") {
          items.push({
            id: "u2i-scan",
            label: state.autoSlice ? "Stopp" : "Scan x₀",
            active: state.autoSlice,
            action: () => { state.autoSlice = !state.autoSlice; }
          });
        }
      } else {
        items.push({
          id: "u2i-mcexp",
          label: `Ziel: ${getMc().label.split(" ")[0]}`,
          active: false,
          action: () => {
            state.mcIdx = (state.mcIdx + 1) % MC_EXPERIMENTS.length;
            resetMc();
          }
        });
        items.push({
          id: "u2i-burst",
          label: "+500",
          active: false,
          action: () => {
            addMcDrops(500);
            ML.audio.playTick(620, 0.05);
          }
        });
        items.push({
          id: "u2i-rain",
          label: state.mcRain ? "Regen Pause" : "Regen Start",
          active: state.mcRain,
          action: () => { state.mcRain = !state.mcRain; }
        });
        items.push({
          id: "u2i-clear",
          label: "Neu",
          active: false,
          action: () => { resetMc(); }
        });
      }
      return items;
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);
      state.hoverSlider = false;

      if (state.modeIdx === 1) {
        if (!frozen && state.mcRain && state.mcTotal < 40000) {
          state.mcAccum += dt * 210;
          const n = Math.floor(state.mcAccum);
          if (n > 0) {
            state.mcAccum -= n;
            addMcDrops(Math.min(n, 32));
          }
        }
        return;
      }

      // 3D-Fubini Animation & Hand-Interaktion
      state.scale += (state.targetScale - state.scale) * Math.min(1, dt * 10);

      if (!frozen && state.fubiniView === "slice" && state.autoSlice && !state.pointerGrab && state.handSliderSlot === -1) {
        state.sliceX += dt * 0.9;
        if (state.sliceX > 1.92) state.sliceX = -1.92;
      }

      if (!frozen) {
        const activeHands = hands.filter((hh) => hh.present && hh.activePinch && !hh.hoveringUI);

        // Slider-Check zuerst
        if (state.handSliderSlot !== -1) {
          const sh = hands.find((hh) => hh.slotIndex === state.handSliderSlot && hh.present && hh.activePinch && !hh.hoveringUI);
          if (sh) {
            const val = ML.sliderValueFromX(sh.pinchPos.x, lay.slider);
            if (state.fubiniView === "pillars") state.gridN = Math.round(val);
            else state.sliceX = val;
            sh.roleTag = state.fubiniView === "pillars" ? "N" : "x₀";
            sh.roleColor = lay.slider.color;
            return;
          }
          state.handSliderSlot = -1;
        }

        for (const hh of hands) {
          if (!hh.present || hh.hoveringUI) continue;
          if (ML.hitTestSlider(hh.pinchPos, lay.slider, 28)) {
            if (hh.activePinch) {
              state.handSliderSlot = hh.slotIndex;
              const val = ML.sliderValueFromX(hh.pinchPos.x, lay.slider);
              if (state.fubiniView === "pillars") state.gridN = Math.round(val);
              else state.sliceX = val;
              return;
            }
            state.hoverSlider = true;
          }
        }

        if (activeHands.length === 2) {
          const d = ML.dist2D(activeHands[0].pinchPos, activeHands[1].pinchPos);
          if (!state.twoPinch.active) {
            state.twoPinch = { active: true, startDist: Math.max(30, d), startScale: state.targetScale };
          } else {
            state.targetScale = ML.clamp(state.twoPinch.startScale * (d / state.twoPinch.startDist), 0.62, 1.75);
          }
          state.singlePinch.active = false;
          activeHands[0].roleTag = "Zoom";
          activeHands[1].roleTag = "Zoom";
          activeHands[0].roleColor = "#38bdf8";
          activeHands[1].roleColor = "#38bdf8";
        } else if (activeHands.length === 1) {
          state.twoPinch.active = false;
          const h0 = activeHands[0];
          if (!state.singlePinch.active || state.singlePinch.slot !== h0.slotIndex) {
            state.singlePinch = { active: true, slot: h0.slotIndex, lastPos: { ...h0.pinchPos } };
          } else {
            const dx = h0.pinchPos.x - state.singlePinch.lastPos.x;
            const dy = h0.pinchPos.y - state.singlePinch.lastPos.y;
            state.singlePinch.lastPos = { ...h0.pinchPos };
            const ry = ML.mat3AxisAngle(0, 1, 0, dx * 0.0085);
            const rx = ML.mat3AxisAngle(1, 0, 0, dy * 0.0085);
            state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
            state.angVelY = dx * 0.035;
            state.angVelX = dy * 0.035;
          }
          h0.roleTag = "3D-Drehen";
          h0.roleColor = "#38bdf8";
        } else {
          state.singlePinch.active = false;
          state.twoPinch.active = false;
          if (!state.pointerGrab) {
            const ry = ML.mat3AxisAngle(0, 1, 0, state.angVelY * dt);
            const rx = ML.mat3AxisAngle(1, 0, 0, state.angVelX * dt);
            state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
            state.angVelX *= Math.pow(0.25, dt);
            state.angVelY = ML.lerp(state.angVelY, 0.07, Math.min(1, dt * 1.4));
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const dark = theme.id === "dark";

      // ----------------------------------------------------------------------
      // Modus 1: 3D-Fubini (Säulengebirge oder Schnittscheibe)
      // ----------------------------------------------------------------------
      if (state.modeIdx === 0) {
        const surf = getSurf();
        const L = surf.L;
        const { box } = lay;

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

        // Bodenebene z = 0
        const b0 = project3D(-L, -L, 0, lay);
        const b1 = project3D(L, -L, 0, lay);
        const b2 = project3D(L, L, 0, lay);
        const b3 = project3D(-L, L, 0, lay);
        ctx.fillStyle = dark ? "rgba(148, 163, 184, 0.08)" : "rgba(15, 23, 42, 0.05)";
        ctx.strokeStyle = theme.gridAxis;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(b0.x, b0.y);
        ctx.lineTo(b1.x, b1.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.lineTo(b3.x, b3.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 3D-Achsen x, y, z
        const axO = project3D(0, 0, 0, lay);
        const axX = project3D(L * 1.22, 0, 0, lay);
        const axY = project3D(0, L * 1.22, 0, lay);
        const axZ = project3D(0, 0, 2.05, lay);
        ML.drawArrow(ctx, axO.x, axO.y, axX.x, axX.y, theme.fn, { width: 1.8, headLen: 8, label: "x", theme });
        ML.drawArrow(ctx, axO.x, axO.y, axY.x, axY.y, theme.emerald, { width: 1.8, headLen: 8, label: "y", theme });
        ML.drawArrow(ctx, axO.x, axO.y, axZ.x, axZ.y, theme.amber, { width: 1.8, headLen: 8, label: "z", theme });

        if (state.fubiniView === "pillars") {
          // Alle Quaderflächen sammeln und nach Kameratiefe sortieren (Painter's Algorithm)
          const N = state.gridN;
          const step = (2 * L) / N;
          const gap = step * 0.04;
          const faces = [];

          for (let i = 0; i < N; i++) {
            const x0 = -L + i * step + gap;
            const x1 = -L + (i + 1) * step - gap;
            const xm = (x0 + x1) * 0.5;
            for (let j = 0; j < N; j++) {
              const y0 = -L + j * step + gap;
              const y1 = -L + (j + 1) * step - gap;
              const ym = (y0 + y1) * 0.5;
              const zv = surf.f(xm, ym);

              const p000 = project3D(x0, y0, 0, lay);
              const p100 = project3D(x1, y0, 0, lay);
              const p110 = project3D(x1, y1, 0, lay);
              const p010 = project3D(x0, y1, 0, lay);
              const p001 = project3D(x0, y0, zv, lay);
              const p101 = project3D(x1, y0, zv, lay);
              const p111 = project3D(x1, y1, zv, lay);
              const p011 = project3D(x0, y1, zv, lay);

              const addQuad = (pts, shade) => {
                const depth = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25;
                faces.push({ pts, depth, zv, shade });
              };
              // 4 Seiten + Deckel (nur sichtbare Front-Faces über 2D-Kreuzprodukt oder volle Tiefe)
              addQuad([p000, p100, p101, p001], 0.72);
              addQuad([p100, p110, p111, p101], 0.58);
              addQuad([p110, p010, p011, p111], 0.66);
              addQuad([p010, p000, p001, p011], 0.52);
              addQuad([p001, p101, p111, p011], 1.0);
            }
          }

          faces.sort((a, b) => a.depth - b.depth);
          const strokeCol = dark ? "rgba(15, 23, 42, 0.55)" : "rgba(255, 255, 255, 0.55)";
          ctx.lineWidth = N <= 8 ? 1.0 : 0.7;

          for (const fc of faces) {
            const t = ML.clamp(fc.zv / 1.75, 0, 1);
            const hue = Math.round(ML.lerp(212, 34, t));
            const lightBase = dark ? ML.lerp(42, 60, t) : ML.lerp(38, 52, t);
            const light = Math.round(lightBase * (0.58 + 0.42 * fc.shade));
            ctx.fillStyle = `hsla(${hue}, 82%, ${light}%, 0.92)`;
            ctx.strokeStyle = strokeCol;
            ctx.beginPath();
            ctx.moveTo(fc.pts[0].x, fc.pts[0].y);
            ctx.lineTo(fc.pts[1].x, fc.pts[1].y);
            ctx.lineTo(fc.pts[2].x, fc.pts[2].y);
            ctx.lineTo(fc.pts[3].x, fc.pts[3].y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // Fubini-Schnittscheiben-Ansicht: Transparente Fläche + leuchtende Scheibe bei x = sliceX!
          const M = 18;
          const step = (2 * L) / M;
          const quads = [];
          for (let i = 0; i < M; i++) {
            const x0 = -L + i * step, x1 = x0 + step;
            for (let j = 0; j < M; j++) {
              const y0 = -L + j * step, y1 = y0 + step;
              const p0 = project3D(x0, y0, surf.f(x0, y0), lay);
              const p1 = project3D(x1, y0, surf.f(x1, y0), lay);
              const p2 = project3D(x1, y1, surf.f(x1, y1), lay);
              const p3 = project3D(x0, y1, surf.f(x0, y1), lay);
              const zm = surf.f((x0 + x1) * 0.5, (y0 + y1) * 0.5);
              quads.push({ pts: [p0, p1, p2, p3], depth: (p0.z + p1.z + p2.z + p3.z) * 0.25, zm });
            }
          }
          quads.sort((a, b) => a.depth - b.depth);
          for (const q of quads) {
            ctx.fillStyle = heightColor(q.zm, dark, 0.32);
            ctx.strokeStyle = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(q.pts[0].x, q.pts[0].y);
            ctx.lineTo(q.pts[1].x, q.pts[1].y);
            ctx.lineTo(q.pts[2].x, q.pts[2].y);
            ctx.lineTo(q.pts[3].x, q.pts[3].y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          // Leuchtende Fubini-Schnittscheibe bei x = state.sliceX
          const S = 36;
          const topPts = [];
          const botPts = [];
          for (let j = 0; j <= S; j++) {
            const y = -L + (j / S) * (2 * L);
            topPts.push(project3D(state.sliceX, y, surf.f(state.sliceX, y), lay));
            botPts.push(project3D(state.sliceX, y, 0, lay));
          }
          ctx.fillStyle = ML.hexToRgba(theme.amber, 0.42);
          ctx.strokeStyle = theme.amber;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          topPts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          for (let j = S; j >= 0; j--) ctx.lineTo(botPts[j].x, botPts[j].y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          const midTop = topPts[Math.floor(S * 0.5)];
          ML.drawPillLabel(ctx, midTop.x, midTop.y - 22,
            `A(${ML.fmt(state.sliceX, 2)}) = ∫ f(x₀, y) dy ≈ ${ML.fmt(sliceArea(surf, state.sliceX), 2)}`,
            theme, theme.amber);
        }

        ML.drawPillLabel(ctx, box.x + box.w * 0.5, box.y + 22,
          state.fubiniView === "pillars"
            ? `3D-Doppelintegral: ${surf.label} (${state.gridN}×${state.gridN} Riemann-Quader)`
            : `Satz von Fubini: Querschnittsscheibe A(x₀) längs x integrieren`,
          theme, state.fubiniView === "pillars" ? theme.fn : theme.amber);

        ctx.restore();

        ML.drawCanvasSlider(ctx, lay.slider, theme, {
          hovered: state.hoverSlider,
          grabbed: state.pointerGrab === "slider" || state.handSliderSlot !== -1
        });
        return;
      }

      // ----------------------------------------------------------------------
      // Modus 2: Monte-Carlo-Regen (Split-Screen: Zielgebiet + Konvergenzgraph)
      // ----------------------------------------------------------------------
      const exp = getMc();
      const { targetBox, graphBox, targetVp } = lay;

      ML.drawCoordSystem(ctx, targetVp, theme, {
        showGrid: true,
        card: true,
        title: `Monte-Carlo: ${exp.label} (N = ${state.mcTotal})`
      });

      ML.clipViewport(ctx, targetVp, () => {
        // Exakter Rand des Zielgebiets
        if (exp.curveY) {
          ML.plotFunction(ctx, targetVp, exp.curveY, theme.fn, { width: 2.6 });
        } else if (exp.id === "heart") {
          // Herz-Kontur parametrisch zeichnen (näherungsweise über feines Marschieren / Kontur)
          ctx.save();
          ctx.strokeStyle = theme.rose;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          const steps = 180;
          for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * Math.PI * 2;
            const hx = 1.15 * Math.pow(Math.sin(t), 3);
            const hy = (0.93 * Math.cos(t) - 0.36 * Math.cos(2 * t) - 0.14 * Math.cos(3 * t) - 0.07 * Math.cos(4 * t)) + 0.14;
            const p = targetVp.toPx(hx, hy);
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        // Zufallstropfen zeichnen
        for (const pt of state.mcPoints) {
          const p = targetVp.toPx(pt.x, pt.y);
          ctx.fillStyle = pt.inside
            ? (dark ? "rgba(52, 211, 153, 0.85)" : "rgba(5, 150, 105, 0.82)")
            : (dark ? "rgba(251, 113, 133, 0.42)" : "rgba(225, 29, 72, 0.35)");
          ctx.fillRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2);
        }
      });

      // Rechts: Live-Konvergenzgraph Î(N) -> I_exakt
      const maxN = Math.max(200, state.mcTotal);
      const spanVal = exp.id === "pi" ? 0.65 : exp.id === "gauss" ? 0.35 : 1.1;
      const gVp = ML.createViewport(graphBox, 0, maxN, exp.exact - spanVal, exp.exact + spanVal);

      ML.drawCoordSystem(ctx, gVp, theme, {
        showGrid: true,
        card: true,
        title: `Konvergenz gegen ${exp.targetName} ≈ ${ML.fmt(exp.exact, 4)}`,
        xLabel: "N",
        yLabel: "Schätzwert"
      });

      ML.clipViewport(ctx, gVp, () => {
        // 1/√N-Trichter (Standardabweichung)
        const sigma = exp.boxArea * 0.42;
        ctx.save();
        ctx.fillStyle = ML.hexToRgba(theme.amber, 0.12);
        ctx.beginPath();
        const steps = 60;
        for (let i = 1; i <= steps; i++) {
          const n = Math.max(8, (i / steps) * maxN);
          const p = gVp.toPx(n, exp.exact + sigma / Math.sqrt(n));
          if (i === 1) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        for (let i = steps; i >= 1; i--) {
          const n = Math.max(8, (i / steps) * maxN);
          const p = gVp.toPx(n, exp.exact - sigma / Math.sqrt(n));
          ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Exakte Ziellinie
        const pyExact = gVp.toPxY(exp.exact);
        ctx.save();
        ctx.strokeStyle = theme.emerald;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(graphBox.x, pyExact);
        ctx.lineTo(graphBox.x + graphBox.w, pyExact);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Schätzverlauf
        if (state.mcHistory.length >= 2) {
          ctx.strokeStyle = theme.fn;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          state.mcHistory.forEach((pt, idx) => {
            const p = gVp.toPx(pt.n, pt.est);
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.stroke();
          const last = state.mcHistory[state.mcHistory.length - 1];
          const pl = gVp.toPx(last.n, last.est);
          ctx.fillStyle = theme.fn;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pl.x, pl.y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        ML.drawPillLabel(ctx, graphBox.x + graphBox.w - 92, pyExact - 16,
          `Exakt ≈ ${ML.fmt(exp.exact, 4)}`, theme, theme.emerald);
      });
    },

    getHudData() {
      if (state.modeIdx === 0) {
        const surf = getSurf();
        const vn = riemannVolume(surf, state.gridN);
        const errPct = (Math.abs(vn - surf.exactV) / Math.max(1e-6, surf.exactV)) * 100;
        const aSlice = sliceArea(surf, state.sliceX);
        return {
          topic: `Uni-Math 2 · ${state.fubiniView === "pillars" ? "3D-Doppelintegral" : "Satz von Fubini"}`,
          grade: "Über den Tellerrand II",
          formula: "V = ∬ f(x, y) dx dy = ∫ [ ∫ f(x, y) dy ] dx",
          metrics: state.fubiniView === "pillars"
            ? [
                { label: "Säulen-Raster", value: `${state.gridN} × ${state.gridN} = ${state.gridN * state.gridN}` },
                { label: "Quadersumme V_N", value: ML.fmt(vn, 3) },
                { label: "Exaktes Volumen V", value: ML.fmt(surf.exactV, 3) },
                { label: "Rel. Abweichung", value: `${ML.fmt(errPct, 2)} %` }
              ]
            : [
                { label: "Schnittstelle x₀", value: ML.fmt(state.sliceX, 2) },
                { label: "Scheibenfläche A(x₀)", value: ML.fmt(aSlice, 3) },
                { label: "Gesamtvolumen V", value: ML.fmt(surf.exactV, 3) },
                { label: "Fläche", value: surf.label }
              ],
          note: "Wie ein Brot in Scheiben: Erst die Querschnittsfläche A(x₀) integrieren, dann alle Scheiben aufsummieren!"
        };
      }
      const exp = getMc();
      const est = state.mcTotal > 0 ? exp.boxArea * (state.mcHits / state.mcTotal) : 0;
      const err = Math.abs(est - exp.exact);
      return {
        topic: "Uni-Math 2 · Monte-Carlo-Integration",
        grade: "Über den Tellerrand II",
        formula: exp.formula,
        metrics: [
          { label: "Tropfen N (Treffer k)", value: `${state.mcTotal} (${state.mcHits})` },
          { label: "Monte-Carlo-Schätzung", value: ML.fmt(est, 4) },
          { label: `Exakt (${exp.targetName})`, value: ML.fmt(exp.exact, 4) },
          { label: "Fehler |Δ| (~1/√N)", value: ML.fmt(err, 4) }
        ],
        note: "Stochastische Integration: Funktioniert selbst in 100 Dimensionen, wo klassische Gitter explodieren!"
      };
    },

    getLiveExplanation() {
      if (state.modeIdx === 0) {
        const surf = getSurf();
        if (state.fubiniView === "pillars") {
          const vn = riemannVolume(surf, state.gridN);
          return `Das ${state.gridN}×${state.gridN}-Säulengebirge approximiert das Volumen unter der ${surf.label} mit V_N = ${ML.fmt(vn, 3)} (exakt: ${ML.fmt(surf.exactV, 3)}). Erhöhe N oder schalte auf die Fubini-Schnittscheibe um!`;
        }
        return `Die gelbe Scheibe bei x₀ = ${ML.fmt(state.sliceX, 2)} hat den Flächeninhalt A(x₀) = ∫ f(x₀, y) dy ≈ ${ML.fmt(sliceArea(surf, state.sliceX), 3)}. Nach dem Satz von Fubini liefert das Integral aller Scheiben exakt V = ${ML.fmt(surf.exactV, 3)}.`;
      }
      const exp = getMc();
      const est = state.mcTotal > 0 ? exp.boxArea * (state.mcHits / state.mcTotal) : 0;
      return `Nach N = ${state.mcTotal} Zufallstropfen (${state.mcHits} Treffer im Zielgebiet) liegt die Schätzung bei ${ML.fmt(est, 4)} (exakt ≈ ${ML.fmt(exp.exact, 4)}). Für 10× höhere Genauigkeit braucht man 100× so viele Tropfen!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      if (state.modeIdx === 1) {
        if (x >= lay.targetBox.x && x <= lay.targetBox.x + lay.targetBox.w &&
            y >= lay.targetBox.y && y <= lay.targetBox.y + lay.targetBox.h) {
          addMcDrops(200);
          ML.audio.playTick(600, 0.04);
          return true;
        }
        return false;
      }
      if (ML.hitTestSlider({ x, y }, lay.slider, 24)) {
        state.pointerGrab = "slider";
        this.onPointerMove(x, y);
        return true;
      }
      state.pointerGrab = "orbit";
      state.lastMouse = { x, y };
      return true;
    },

    onPointerMove(x, y) {
      const lay = getLayout(state.width, state.height);
      if (state.modeIdx === 1) return;
      if (state.pointerGrab === "slider") {
        const val = ML.sliderValueFromX(x, lay.slider);
        if (state.fubiniView === "pillars") state.gridN = Math.round(val);
        else state.sliceX = val;
      } else if (state.pointerGrab === "orbit") {
        const dx = x - state.lastMouse.x;
        const dy = y - state.lastMouse.y;
        state.lastMouse = { x, y };
        const ry = ML.mat3AxisAngle(0, 1, 0, dx * 0.0085);
        const rx = ML.mat3AxisAngle(1, 0, 0, dy * 0.0085);
        state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
        state.angVelY = dx * 0.04;
        state.angVelX = dy * 0.04;
      } else {
        state.hoverSlider = ML.hitTestSlider({ x, y }, lay.slider, 24);
      }
    },

    onPointerUp() {
      state.pointerGrab = null;
    },

    onWheel(deltaY) {
      if (state.modeIdx === 0) {
        state.targetScale = ML.clamp(state.targetScale - Math.sign(deltaY) * 0.1, 0.62, 1.75);
      }
    }
  };

  ML.modules["uni2-integral3d"] = uni2Integral3DModule;
})(window);
