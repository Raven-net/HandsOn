/* ============================================================================
 * Modul 6.4 (Uni-Math): 3D-Chaos (Lorenz / Aizawa) & Hopf-Bifurkation
 * Quelle / Inspiration: Georg Wengler (Analysis — qshpjhpp, JT7RkfEw, gahxmdzc)
 *   & Andreas Lindner (Analysis II — GsxSTgrE, M9SEYXSy)
 * - 3D-Attraktoren (Lorenz-Schmetterling & Aizawa-Torus) mit 1×/2× Pinch drehen/zoomen
 * - Live-Schmetterlingseffekt: 2 Zwillingspunkte mit Abstand Δ₀ = 0,002 reißen auseinander!
 * - 2D-Vektorfeld & Hopf-Bifurkation: Parameter μ verwandelt Senke in Grenzzyklus
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  // RK4-Schritt für 3D-DGL-Systeme
  function rk4Step3(p, dt, deriv) {
    const k1 = deriv(p.x, p.y, p.z);
    const k2 = deriv(p.x + k1.x * dt * 0.5, p.y + k1.y * dt * 0.5, p.z + k1.z * dt * 0.5);
    const k3 = deriv(p.x + k2.x * dt * 0.5, p.y + k2.y * dt * 0.5, p.z + k2.z * dt * 0.5);
    const k4 = deriv(p.x + k3.x * dt, p.y + k3.y * dt, p.z + k3.z * dt);
    return {
      x: p.x + (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
      y: p.y + (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
      z: p.z + (dt / 6) * (k1.z + 2 * k2.z + 2 * k3.z + k4.z)
    };
  }

  function lorenzDeriv(x, y, z) {
    return { x: 10 * (y - x), y: x * (28 - z) - y, z: x * y - (8 / 3) * z };
  }

  function aizawaDeriv(x, y, z) {
    const a = 0.95, b = 0.7, c = 0.6, d = 3.5, e = 0.25, f = 0.1;
    return {
      x: (z - b) * x - d * y,
      y: d * x + (z - b) * y,
      z: c + a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x
    };
  }

  function buildAttractorSkeleton(modeId) {
    const pts = [];
    if (modeId === "lorenz") {
      let p = { x: 1.0, y: 1.0, z: 20.0 };
      for (let i = 0; i < 400; i++) p = rk4Step3(p, 0.008, lorenzDeriv);
      for (let i = 0; i < 1500; i++) {
        p = rk4Step3(p, 0.008, lorenzDeriv);
        pts.push({ x: p.x / 20, y: (p.z - 25) / 20, z: p.y / 20 });
      }
    } else {
      let p = { x: 0.1, y: 0.0, z: 0.0 };
      for (let i = 0; i < 300; i++) p = rk4Step3(p, 0.015, aizawaDeriv);
      for (let i = 0; i < 1700; i++) {
        p = rk4Step3(p, 0.014, aizawaDeriv);
        pts.push({ x: p.x * 0.92, y: (p.z - 0.65) * 0.95, z: p.y * 0.92 });
      }
    }
    return pts;
  }

  const SKELETON_LORENZ = buildAttractorSkeleton("lorenz");
  const SKELETON_AIZAWA = buildAttractorSkeleton("aizawa");

  const MODES = [
    {
      id: "lorenz",
      label: "Lorenz (3D-Chaos)",
      kind: "3d",
      formula: "x′ = 10(y−x),  y′ = x(28−z)−y,  z′ = xy − (8/3)z"
    },
    {
      id: "aizawa",
      label: "Aizawa (3D-Torus)",
      kind: "3d",
      formula: "Aizawa-System: Seltsamer 3D-Attraktor im Phasenraum"
    },
    {
      id: "hopf",
      label: "Hopf-Bifurkation (2D)",
      kind: "2d",
      formula: "x′ = μx − y − x(x²+y²),   y′ = x + μy − y(x²+y²)"
    }
  ];

  const state = {
    modeIdx: 0,
    rot: ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.28), ML.mat3AxisAngle(0, 1, 0, -0.45)),
    angVelX: 0,
    angVelY: 0.16,
    scale: 1.0,
    targetScale: 1.0,
    twinA: { x: 0, y: 0, z: 0, trail: [] },
    twinB: { x: 0, y: 0, z: 0, trail: [] },
    twinTime: 0,
    mu: 0.55,
    tracers: [],
    singlePinch: { active: false, slot: -1, lastPos: { x: 0, y: 0 } },
    twoPinch: { active: false, startDist: 1, startScale: 1 },
    handSliderSlot: -1,
    hoverSlider: false,
    pointerGrab: null,
    lastMouse: { x: 0, y: 0 },
    lastSpawnMs: 0,
    width: 1280,
    height: 720
  };

  function getMode() {
    return MODES[state.modeIdx];
  }

  function norm3D(modeId, p) {
    if (modeId === "lorenz") return { x: p.x / 20, y: (p.z - 25) / 20, z: p.y / 20 };
    return { x: p.x * 0.92, y: (p.z - 0.65) * 0.95, z: p.y * 0.92 };
  }

  function resetTwins() {
    const id = getMode().id;
    state.twinTime = 0;
    if (id === "lorenz") {
      state.twinA = { x: 1.0, y: 1.0, z: 20.0, trail: [] };
      state.twinB = { x: 1.002, y: 1.0, z: 20.0, trail: [] };
    } else {
      state.twinA = { x: 0.12, y: 0.02, z: 0.05, trail: [] };
      state.twinB = { x: 0.122, y: 0.02, z: 0.05, trail: [] };
    }
  }

  function seedTracers() {
    state.tracers = [
      { x: 0.18, y: 0.12, colorIdx: 0, trail: [] },
      { x: -1.45, y: 0.95, colorIdx: 1, trail: [] },
      { x: 1.35, y: -1.10, colorIdx: 2, trail: [] },
      { x: -0.22, y: -0.15, colorIdx: 3, trail: [] }
    ];
  }

  function spawnTracer(mx, my) {
    if (state.tracers.length >= 12) state.tracers.shift();
    state.tracers.push({
      x: ML.clamp(mx, -2.0, 2.0),
      y: ML.clamp(my, -1.7, 1.7),
      colorIdx: state.tracers.length % 4,
      trail: [{ x: mx, y: my }]
    });
  }

  function selectMode(idx) {
    state.modeIdx = ((idx % MODES.length) + MODES.length) % MODES.length;
    resetTwins();
    seedTracers();
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.rot = ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.28), ML.mat3AxisAngle(0, 1, 0, -0.45));
    state.angVelX = 0;
    state.angVelY = 0.16;
    state.scale = 1.0;
    state.targetScale = 1.0;
    state.mu = 0.55;
    state.singlePinch.active = false;
    state.twoPinch.active = false;
    state.handSliderSlot = -1;
    state.pointerGrab = null;
    resetTwins();
    seedTracers();
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(20, Math.min(44, w * 0.03));
    const topY = w <= 1220 ? 116 : 126;
    const stageW = Math.max(300, rightLimit - leftX);
    const stageH = Math.max(240, h - topY - (getMode().kind === "2d" ? 124 : 44));
    const box = { x: leftX, y: topY, w: stageW, h: stageH };

    const cx = leftX + stageW * 0.5;
    const cy = topY + stageH * 0.52;
    const baseR = Math.min(stageW, stageH) * 0.34;
    const vp2d = ML.createViewport(box, -2.2, 2.2, -1.75, 1.75);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const sw = Math.min(320, Math.max(170, (rightLimit - sliderStart - 20) * 0.72));
    const sliderY = Math.min(h - 52, topY + stageH + 68);
    const sliderMu = {
      id: "slMu",
      x: sliderStart,
      y: sliderY,
      w: sw,
      min: -0.8,
      max: 1.2,
      step: 0.05,
      value: state.mu,
      label: "Bifurkationsparameter μ",
      valueText: `μ = ${ML.fmt(state.mu, 2)}`,
      color: state.mu > 0 ? "#34d399" : "#38bdf8"
    };

    return { box, cx, cy, baseR, vp2d, sliderMu, mode: getMode() };
  }

  function project3D(nx, ny, nz, lay) {
    const v = ML.mat3Vec(state.rot, nx, ny, nz);
    const camZ = 5.4;
    const persp = camZ / Math.max(1.1, camZ - v.z);
    return {
      x: lay.cx + v.x * lay.baseR * state.scale * persp,
      y: lay.cy - v.y * lay.baseR * state.scale * persp,
      z: v.z
    };
  }

  function hopfField(x, y, mu) {
    const r2 = x * x + y * y;
    return { dx: mu * x - y - x * r2, dy: x + mu * y - y * r2 };
  }

  const uniChaosModule = {
    id: "uni-chaos",
    name: "3D-Chaos (Attraktoren) & Hopf-Bifurkation",
    short: "3D-Chaos",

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
      if (getMode().kind === "3d") {
        return [
          { key: "1× Pinch", val: "3D-Attraktor frei im Raum drehen" },
          { key: "2× Pinch", val: "Zoomen · Schmetterlingseffekt verfolgen" },
          { key: "Dock: Neu (Δ₀)", val: "Zwillingspunkte mit Δ₀ = 0,002 neu starten" }
        ];
      }
      return [
        { key: "Pinch auf μ-Regler", val: "Bifurkation bei μ = 0 live auslösen!" },
        { key: "Pinch ins Feld", val: "Neue Strömungs-Partikel im Phasenraum starten" },
        { key: "Dock oben", val: "Zwischen Lorenz, Aizawa & Hopf wechseln" }
      ];
    },

    getDockItems() {
      const m = getMode();
      return [
        ...MODES.map((it, idx) => ({
          id: `uc-m-${it.id}`,
          label: it.label,
          active: state.modeIdx === idx,
          action: () => selectMode(idx)
        })),
        { sep: true },
        m.kind === "3d"
          ? { id: "uc-twins", label: "Neu starten (Δ₀ = 0,002)", active: false, action: () => { resetTwins(); ML.audio.playTick(540, 0.05); } }
          : { id: "uc-seed", label: "Neue Partikel", active: false, action: () => { seedTracers(); ML.audio.playTick(540, 0.05); } },
        { id: "uc-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);
      const mode = lay.mode;

      if (mode.kind === "3d") {
        // 3D-Simulation der zwei Zwillingspunkte (Schmetterlingseffekt!)
        if (!frozen) {
          state.twinTime += dt;
          const deriv = mode.id === "lorenz" ? lorenzDeriv : aizawaDeriv;
          const subSteps = mode.id === "lorenz" ? 3 : 4;
          const hStep = mode.id === "lorenz" ? dt * 0.24 : dt * 0.72;
          for (let s = 0; s < subSteps; s++) {
            const na = rk4Step3(state.twinA, hStep, deriv);
            const nb = rk4Step3(state.twinB, hStep, deriv);
            state.twinA.x = na.x; state.twinA.y = na.y; state.twinA.z = na.z;
            state.twinB.x = nb.x; state.twinB.y = nb.y; state.twinB.z = nb.z;
          }
          state.twinA.trail.push(norm3D(mode.id, state.twinA));
          state.twinB.trail.push(norm3D(mode.id, state.twinB));
          if (state.twinA.trail.length > 260) state.twinA.trail.shift();
          if (state.twinB.trail.length > 260) state.twinB.trail.shift();
        }

        // 1×/2× Pinch für 3D-Orbit & Zoom
        const pHands = hands.filter((x) => x.present && !x.hoveringUI && x.activePinch);
        if (pHands.length >= 2) {
          state.singlePinch.active = false;
          const d = Math.max(24, ML.dist2D(pHands[0].pinchPos, pHands[1].pinchPos));
          if (!state.twoPinch.active) {
            state.twoPinch = { active: true, startDist: d, startScale: state.targetScale };
          } else {
            state.targetScale = ML.clamp(state.twoPinch.startScale * (d / Math.max(24, state.twoPinch.startDist)), 0.58, 1.9);
          }
          pHands[0].roleTag = "3D-Zoom";
          pHands[1].roleTag = "3D-Zoom";
        } else if (pHands.length === 1) {
          state.twoPinch.active = false;
          const h0 = pHands[0];
          if (!state.singlePinch.active || state.singlePinch.slot !== h0.slotIndex) {
            state.singlePinch = { active: true, slot: h0.slotIndex, lastPos: { ...h0.pinchPos } };
          } else {
            const dx = h0.pinchPos.x - state.singlePinch.lastPos.x;
            const dy = h0.pinchPos.y - state.singlePinch.lastPos.y;
            state.singlePinch.lastPos = { ...h0.pinchPos };
            const ry = ML.mat3AxisAngle(0, 1, 0, dx * 0.0085);
            const rx = ML.mat3AxisAngle(1, 0, 0, dy * 0.0085);
            state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
            state.angVelY = ML.clamp(dx * 0.05, -2.6, 2.6);
            state.angVelX = ML.clamp(dy * 0.05, -2.6, 2.6);
          }
          h0.roleTag = "3D-Drehen";
        } else {
          state.singlePinch.active = false;
          state.twoPinch.active = false;
          if (!frozen && state.pointerGrab !== "orbit") {
            state.angVelX *= Math.pow(0.16, dt);
            state.angVelY = ML.lerp(state.angVelY, 0.17, dt * 1.2);
            const ry = ML.mat3AxisAngle(0, 1, 0, state.angVelY * dt);
            const rx = ML.mat3AxisAngle(1, 0, 0, state.angVelX * dt);
            state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
          }
        }
        state.scale = ML.lerp(state.scale, state.targetScale, Math.min(1, dt * 9));
      } else {
        // 2D-Hopf-Vektorfeld & Partikel
        if (!frozen) {
          const step = dt * 0.65;
          for (const tr of state.tracers) {
            for (let k = 0; k < 2; k++) {
              const f1 = hopfField(tr.x, tr.y, state.mu);
              const f2 = hopfField(tr.x + f1.dx * step * 0.5, tr.y + f1.dy * step * 0.5, state.mu);
              tr.x = ML.clamp(tr.x + f2.dx * step, -2.6, 2.6);
              tr.y = ML.clamp(tr.y + f2.dy * step, -2.2, 2.2);
            }
            tr.trail.push({ x: tr.x, y: tr.y });
            if (tr.trail.length > 140) tr.trail.shift();
          }
        }

        state.hoverSlider = false;
        const nowMs = performance.now();
        for (const hand of hands) {
          const sIdx = hand.slotIndex;
          if (!hand.present || hand.hoveringUI) {
            if (state.handSliderSlot === sIdx) state.handSliderSlot = -1;
            continue;
          }
          const pt = hand.pinchPos;
          if (state.handSliderSlot === sIdx) {
            if (hand.activePinch) {
              state.mu = ML.sliderValueFromX(pt.x, lay.sliderMu);
              hand.roleTag = `μ = ${ML.fmt(state.mu, 2)}`;
              continue;
            } else {
              state.handSliderSlot = -1;
            }
          }
          if (ML.hitTestSlider(pt, lay.sliderMu, 26)) {
            state.hoverSlider = true;
            if (hand.activePinch) {
              state.handSliderSlot = sIdx;
              state.mu = ML.sliderValueFromX(pt.x, lay.sliderMu);
              hand.roleTag = `μ = ${ML.fmt(state.mu, 2)}`;
            }
            continue;
          }
          if (
            hand.activePinch &&
            pt.x >= lay.box.x && pt.x <= lay.box.x + lay.box.w &&
            pt.y >= lay.box.y && pt.y <= lay.box.y + lay.box.h &&
            nowMs - state.lastSpawnMs > 260
          ) {
            state.lastSpawnMs = nowMs;
            const mp = lay.vp2d.toMath(pt.x, pt.y);
            spawnTracer(mp.x, mp.y);
            hand.roleTag = "Partikel";
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const mode = lay.mode;
      const isLight = theme.id === "light";

      if (mode.kind === "3d") {
        // 1. Leuchtendes 3D-Attraktor-Skelett
        const skel = mode.id === "lorenz" ? SKELETON_LORENZ : SKELETON_AIZAWA;
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        let prev = project3D(skel[0].x, skel[0].y, skel[0].z, lay);
        for (let i = 1; i < skel.length; i += 2) {
          const cur = project3D(skel[i].x, skel[i].y, skel[i].z, lay);
          const dn = ML.clamp((cur.z + 1.6) / 3.2, 0, 1);
          const col = i / skel.length < 0.5 ? theme.fn : theme.violet;
          ctx.strokeStyle = ML.hexToRgba(col, (isLight ? 0.18 : 0.14) + dn * (isLight ? 0.34 : 0.32));
          ctx.lineWidth = 1.0 + dn * 1.1;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(cur.x, cur.y);
          ctx.stroke();
          prev = cur;
        }

        // 2. Zwei Zwillings-Trajektorien (Schmetterlingseffekt: Cyan A vs. Koralle/Amber B!)
        const drawTwin = (twin, col, tag) => {
          const tr = twin.trail;
          if (tr.length > 1) {
            for (let i = 1; i < tr.length; i++) {
              const p0 = project3D(tr[i - 1].x, tr[i - 1].y, tr[i - 1].z, lay);
              const p1 = project3D(tr[i].x, tr[i].y, tr[i].z, lay);
              const alpha = (i / tr.length) * 0.92;
              ctx.strokeStyle = ML.hexToRgba(col, alpha);
              ctx.lineWidth = 1.5 + (i / tr.length) * 2.2;
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }
            const head = project3D(tr[tr.length - 1].x, tr[tr.length - 1].y, tr[tr.length - 1].z, lay);
            ctx.fillStyle = col;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(head.x, head.y, 6.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ML.drawPillLabel(ctx, head.x + 18, head.y - 16, tag, theme, col);
          }
        };

        drawTwin(state.twinA, theme.emerald, "A");
        drawTwin(state.twinB, theme.rose, "B");

        // Verbindungs-Linie zwischen A und B, sobald sie auseinanderreißen
        if (state.twinA.trail.length > 0 && state.twinB.trail.length > 0) {
          const pa = state.twinA.trail[state.twinA.trail.length - 1];
          const pb = state.twinB.trail[state.twinB.trail.length - 1];
          const sa = project3D(pa.x, pa.y, pa.z, lay);
          const sb = project3D(pb.x, pb.y, pb.z, lay);
          if (ML.dist2D(sa, sb) > 12) {
            ctx.strokeStyle = ML.hexToRgba(theme.amber, 0.72);
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(sa.x, sa.y);
            ctx.lineTo(sb.x, sb.y);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
        ctx.restore();
      } else {
        // 2D-Hopf-Bifurkation & Vektorfeld
        const vp = lay.vp2d;
        ML.drawCoordSystem(ctx, vp, theme, {
          title: state.mu > 0
            ? `Hopf-Bifurkation (μ = ${ML.fmt(state.mu, 2)} > 0): Stabiler Grenzzyklus r = √μ ≈ ${ML.fmt(Math.sqrt(state.mu), 2)}`
            : `Hopf-Bifurkation (μ = ${ML.fmt(state.mu, 2)} ≤ 0): Stabile Spiralsenke im Ursprung`,
          xLabel: "x",
          yLabel: "y"
        });

        ML.clipViewport(ctx, vp, () => {
          // Vektorfeld-Pfeile
          const cols = 15, rows = 11;
          for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
              const mx = vp.xMin + ((i + 0.5) / cols) * (vp.xMax - vp.xMin);
              const my = vp.yMin + ((j + 0.5) / rows) * (vp.yMax - vp.yMin);
              const v = hopfField(mx, my, state.mu);
              const mag = Math.hypot(v.dx, v.dy);
              if (mag < 0.04) continue;
              const p0 = vp.toPx(mx, my);
              const len = ML.clamp(10 + mag * 4.5, 10, 22);
              ML.drawArrow(
                ctx,
                p0.x,
                p0.y,
                p0.x + (v.dx / mag) * len,
                p0.y - (v.dy / mag) * len,
                ML.hexToRgba(theme.text, isLight ? 0.28 : 0.25),
                { width: 1.25, headLen: 5 }
              );
            }
          }

          // Grenzzyklus (Kreis mit Radius √μ für μ > 0)
          const o = vp.toPx(0, 0);
          if (state.mu > 0.01) {
            const r = Math.sqrt(state.mu);
            ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.86);
            ctx.lineWidth = 2.6;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.ellipse(o.x, o.y, r * vp.scaleX, r * vp.scaleY, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Gleichgewichtspunkt (0|0): gefüllt = stabil (μ ≤ 0), hohl = instabil (μ > 0)
          ctx.beginPath();
          ctx.arc(o.x, o.y, 6, 0, Math.PI * 2);
          if (state.mu <= 0) {
            ctx.fillStyle = theme.fn;
            ctx.fill();
          } else {
            ctx.fillStyle = theme.bgInner;
            ctx.fill();
            ctx.strokeStyle = theme.rose;
            ctx.lineWidth = 2.4;
            ctx.stroke();
          }

          // Leuchtende Strömungs-Partikel
          const colsP = [theme.fn, theme.amber, theme.violet, theme.rose];
          for (const tr of state.tracers) {
            const col = colsP[tr.colorIdx % colsP.length];
            if (tr.trail.length > 1) {
              for (let i = 1; i < tr.trail.length; i++) {
                const a = vp.toPx(tr.trail[i - 1].x, tr.trail[i - 1].y);
                const b = vp.toPx(tr.trail[i].x, tr.trail[i].y);
                ctx.strokeStyle = ML.hexToRgba(col, 0.15 + 0.85 * (i / tr.trail.length));
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
            const head = vp.toPx(tr.x, tr.y);
            ctx.fillStyle = col;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(head.x, head.y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        });

        ML.drawCanvasSlider(ctx, lay.sliderMu, theme, {
          hovered: state.hoverSlider,
          grabbed: state.pointerGrab === "slMu" || state.handSliderSlot !== -1
        });
      }
    },

    getHudData() {
      const m = getMode();
      if (m.kind === "3d") {
        const dist = Math.hypot(
          state.twinA.x - state.twinB.x,
          state.twinA.y - state.twinB.y,
          state.twinA.z - state.twinB.z
        );
        return {
          topic: `Uni-Math · ${m.label}`,
          grade: "Über den Tellerrand",
          formula: m.formula,
          metrics: [
            { label: "Startabstand Δ₀", value: "0,002" },
            { label: "Aktueller Abstand Δ(t)", value: ML.fmt(dist, 3) },
            { label: "Verstärkung Δ / Δ₀", value: `${ML.fmt(dist / 0.002, 0)}×` },
            { label: "Status", value: dist > 0.6 ? "Chaos (entkoppelt!)" : "Noch gekoppelt" }
          ],
          note: "Deterministisches Chaos: 100 % eindeutige Gleichungen — trotzdem macht eine winzige Störung Vorhersagen unmöglich!"
        };
      }
      return {
        topic: "Uni-Math · Hopf-Bifurkation",
        grade: "Über den Tellerrand",
        formula: m.formula,
        metrics: [
          { label: "Parameter μ", value: ML.fmt(state.mu, 2) },
          { label: "Gleichgewicht (0|0)", value: state.mu <= 0 ? "Stabil (Senke)" : "Instabil (Quelle)" },
          { label: "Grenzzyklus-Radius", value: state.mu > 0 ? `r = ${ML.fmt(Math.sqrt(state.mu), 2)}` : "—" },
          { label: "Aktive Partikel", value: `${state.tracers.length}` }
        ],
        note: "Ziehe μ über 0: Wie ein Herzschlag oder schwingender Flügel entsteht schlagartig eine selbsterhaltene Schwingung!"
      };
    },

    getLiveExplanation() {
      const m = getMode();
      if (m.kind === "3d") {
        const dist = Math.hypot(
          state.twinA.x - state.twinB.x,
          state.twinA.y - state.twinB.y,
          state.twinA.z - state.twinB.z
        );
        if (dist > 0.8) {
          return `Schmetterlingseffekt eingetreten! Aus Δ₀ = 0,002 wurde ein Abstand von Δ = ${ML.fmt(dist, 2)} (${ML.fmt(dist / 0.002, 0)}-fach verstärkt) — A und B kreisen völlig unabhängig auf verschiedenen Bahnen!`;
        }
        return `Die Zwillingspunkte A und B starteten mit winzigem Abstand Δ₀ = 0,002 (aktuell Δ = ${ML.fmt(dist, 3)}). Beobachte einige Sekunden, wie sie sich plötzlich trennen!`;
      }
      if (state.mu > 0) {
        return `Für μ = ${ML.fmt(state.mu, 2)} > 0 hat die Hopf-Bifurkation stattgefunden: Alle Partikel (von innen und außen!) laufen auf den grünen Grenzzyklus mit Radius r = √μ ≈ ${ML.fmt(Math.sqrt(state.mu), 2)} zu.`;
      }
      return `Für μ = ${ML.fmt(state.mu, 2)} ≤ 0 dämpft das System jede Auslenkung ab — alle Partikel strudeln in den Ursprung. Ziehe den Regler μ ins Positive!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      if (lay.mode.kind === "3d") {
        state.pointerGrab = "orbit";
        state.lastMouse = { x, y };
        return true;
      }
      if (ML.hitTestSlider({ x, y }, lay.sliderMu, 22)) {
        state.pointerGrab = "slMu";
        this.onPointerMove(x, y);
        return true;
      }
      if (x >= lay.box.x && x <= lay.box.x + lay.box.w && y >= lay.box.y && y <= lay.box.y + lay.box.h) {
        const mp = lay.vp2d.toMath(x, y);
        spawnTracer(mp.x, mp.y);
        return true;
      }
      return false;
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
        state.angVelY = dx * 0.04;
        state.angVelX = dy * 0.04;
      } else if (state.pointerGrab === "slMu") {
        state.mu = ML.sliderValueFromX(x, lay.sliderMu);
      }
    },

    onPointerUp() {
      state.pointerGrab = null;
    },

    onWheel(deltaY) {
      if (getMode().kind === "3d") {
        state.targetScale = ML.clamp(state.targetScale - Math.sign(deltaY) * 0.1, 0.58, 1.9);
      } else {
        state.mu = ML.clamp(Math.round((state.mu - Math.sign(deltaY) * 0.05) * 20) / 20, -0.8, 1.2);
      }
    }
  };

  ML.modules["uni-chaos"] = uniChaosModule;
})(window);
