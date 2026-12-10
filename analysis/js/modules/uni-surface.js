/* ============================================================================
 * Modul 6.1 (Uni-Math): 3D-Funktionsgebirge, Tangentialebene & Gradient
 * Quelle / Inspiration: Andreas Lindner (Analysis II — ptfcypHB, XyBKr28X,
 *   MDnFaDdT, EhxYnn5B, rVmxKNSE)
 * - 4 3D-Flächen z = f(x, y): Gipfel & Täler, Sattelpunkt, Gauß-Glocke, Krater
 * - 1× Pinch auf 3D-Fläche: frei drehen · 2× Pinch: zoomen
 * - Interaktive 2D-Höhenlinien-Karte links: Punkt P(x₀|y₀) verschieben
 * - Live-Tangentialebene, Gradientenpfeil ∇f & „Murmel (KI)“ (Gradient Descent)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const SURFACES = [
    {
      id: "peaks",
      label: "Gipfel & Täler",
      formula: "f(x, y) = 1,15 · sin(1,15x) · cos(1,15y)",
      domain: 2.6,
      zRange: 1.3,
      defP: { x: 0.72, y: 0.52 },
      f: (x, y) => 1.15 * Math.sin(1.15 * x) * Math.cos(1.15 * y),
      fx: (x, y) => 1.15 * 1.15 * Math.cos(1.15 * x) * Math.cos(1.15 * y),
      fy: (x, y) => -1.15 * 1.15 * Math.sin(1.15 * x) * Math.sin(1.15 * y)
    },
    {
      id: "saddle",
      label: "Sattelpunkt",
      formula: "f(x, y) = 0,42 · (x² − y²)",
      domain: 2.2,
      zRange: 1.9,
      defP: { x: 0.85, y: 0.55 },
      f: (x, y) => 0.42 * (x * x - y * y),
      fx: (x) => 0.84 * x,
      fy: (_, y) => -0.84 * y
    },
    {
      id: "gauss",
      label: "Gauß-Glocke",
      formula: "f(x, y) = 1,65 · e^(−0,48·(x² + y²))",
      domain: 2.5,
      zRange: 1.7,
      defP: { x: 0.95, y: 0.62 },
      f: (x, y) => 1.65 * Math.exp(-0.48 * (x * x + y * y)),
      fx: (x, y) => 1.65 * (-0.96 * x) * Math.exp(-0.48 * (x * x + y * y)),
      fy: (x, y) => 1.65 * (-0.96 * y) * Math.exp(-0.48 * (x * x + y * y))
    },
    {
      id: "crater",
      label: "Vulkan / Krater",
      formula: "f(x, y) = (x² + y² − 1,15) · e^(−0,42·(x² + y²))",
      domain: 2.6,
      zRange: 1.25,
      defP: { x: 1.15, y: 0.45 },
      f: (x, y) => {
        const r2 = x * x + y * y;
        return (r2 - 1.15) * Math.exp(-0.42 * r2);
      },
      fx: (x, y) => {
        const r2 = x * x + y * y;
        return 2 * x * (1 - 0.42 * (r2 - 1.15)) * Math.exp(-0.42 * r2);
      },
      fy: (x, y) => {
        const r2 = x * x + y * y;
        return 2 * y * (1 - 0.42 * (r2 - 1.15)) * Math.exp(-0.42 * r2);
      }
    }
  ];

  const state = {
    surfIdx: 0,
    px: 0.72,
    py: 0.52,
    showPlane: true,
    showGradField: true,
    rot: ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.56), ML.mat3AxisAngle(0, 1, 0, -0.58)),
    angVelX: 0,
    angVelY: 0.05,
    scale: 1.0,
    targetScale: 1.0,
    marble: { active: false, x: 0, y: 0, vx: 0, vy: 0, trail: [] },
    singlePinch: { active: false, slot: -1, lastPos: { x: 0, y: 0 } },
    twoPinch: { active: false, startDist: 1, startScale: 1 },
    handMapSlot: -1,
    hoverMap: false,
    pointerGrab: null,
    lastMouse: { x: 0, y: 0 },
    width: 1280,
    height: 720
  };

  function getSurf() {
    return SURFACES[state.surfIdx];
  }

  function resetMarble() {
    state.marble = { active: false, x: state.px, y: state.py, vx: 0, vy: 0, trail: [] };
  }

  function launchMarble() {
    state.marble = {
      active: true,
      x: state.px,
      y: state.py,
      vx: 0,
      vy: 0,
      trail: [{ x: state.px, y: state.py }]
    };
    ML.audio.playTick(560, 0.06);
  }

  function selectSurface(idx) {
    state.surfIdx = ((idx % SURFACES.length) + SURFACES.length) % SURFACES.length;
    const s = getSurf();
    state.px = s.defP.x;
    state.py = s.defP.y;
    resetMarble();
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    const s = getSurf();
    state.px = s.defP.x;
    state.py = s.defP.y;
    state.rot = ML.mat3Mul(ML.mat3AxisAngle(1, 0, 0, 0.56), ML.mat3AxisAngle(0, 1, 0, -0.58));
    state.angVelX = 0;
    state.angVelY = 0.05;
    state.scale = 1.0;
    state.targetScale = 1.0;
    state.singlePinch.active = false;
    state.twoPinch.active = false;
    state.handMapSlot = -1;
    state.pointerGrab = null;
    resetMarble();
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(16, Math.min(34, w * 0.026));
    const topY = w <= 1220 ? 116 : 126;
    const bottomPad = 24;
    const availH = Math.max(260, h - topY - bottomPad);

    // Interaktive 2D-Höhenlinien-Minikarte oben links (überlappt weder HUD noch Gesten-Legende!)
    const mapSize = ML.clamp(Math.min(w * 0.21, availH * 0.44), 165, 224);
    const mapBox = { x: leftX, y: topY, w: mapSize, h: mapSize };

    const stageLeft = mapBox.x + mapBox.w + 18;
    const stageW = Math.max(260, rightLimit - stageLeft);
    const cx = stageLeft + stageW * 0.5;
    const cy = topY + availH * 0.52;
    const baseR = Math.min(stageW, availH) * 0.31;

    return { mapBox, cx, cy, baseR, surf: getSurf() };
  }

  // Farbverlauf für Gebirgshöhe (tief = kühles Blau/Indigo, mittel = Türkis/Smaragd, hoch = Gold/Koralle)
  function heightColor(zNorm, isLight) {
    const t = ML.clamp((zNorm + 1) * 0.5, 0, 1);
    let r, g, b;
    if (t < 0.35) {
      const u = t / 0.35;
      r = ML.lerp(isLight ? 45 : 30, isLight ? 14 : 20, u);
      g = ML.lerp(isLight ? 78 : 64, isLight ? 145 : 170, u);
      b = ML.lerp(isLight ? 185 : 195, isLight ? 195 : 230, u);
    } else if (t < 0.68) {
      const u = (t - 0.35) / 0.33;
      r = ML.lerp(isLight ? 14 : 20, isLight ? 36 : 52, u);
      g = ML.lerp(isLight ? 145 : 170, isLight ? 175 : 215, u);
      b = ML.lerp(isLight ? 195 : 230, isLight ? 120 : 155, u);
    } else {
      const u = (t - 0.68) / 0.32;
      r = ML.lerp(isLight ? 36 : 52, isLight ? 235 : 251, u);
      g = ML.lerp(isLight ? 175 : 215, isLight ? 122 : 168, u);
      b = ML.lerp(isLight ? 120 : 155, isLight ? 36 : 56, u);
    }
    return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  }

  // Konvertiert Mathematik-Koordinaten (x, y, z) in das 3D-Ansichts-System (y_screen = z_math!)
  function project3D(mx, my, mz, lay) {
    const d = lay.surf.domain;
    const nx = (mx / d) * 1.45;
    const ny = (mz / Math.max(0.5, lay.surf.zRange)) * 0.95;
    const nz = (my / d) * 1.45;
    const v = ML.mat3Vec(state.rot, nx, ny, nz);
    const camZ = 6.2;
    const persp = camZ / Math.max(1.2, camZ - v.z);
    return {
      x: lay.cx + v.x * lay.baseR * state.scale * persp,
      y: lay.cy - v.y * lay.baseR * state.scale * persp,
      z: v.z
    };
  }

  function mapToMath(px, py, lay) {
    const { mapBox, surf } = lay;
    const nx = ((px - mapBox.x) / mapBox.w) * 2 - 1;
    const ny = 1 - ((py - mapBox.y) / mapBox.h) * 2;
    return {
      x: ML.clamp(nx * surf.domain, -surf.domain * 0.92, surf.domain * 0.92),
      y: ML.clamp(ny * surf.domain, -surf.domain * 0.92, surf.domain * 0.92)
    };
  }

  function mathToMap(mx, my, lay) {
    const { mapBox, surf } = lay;
    return {
      x: mapBox.x + ((mx / surf.domain + 1) * 0.5) * mapBox.w,
      y: mapBox.y + ((1 - my / surf.domain) * 0.5) * mapBox.h
    };
  }

  function inMap(pt, mapBox, pad = 10) {
    return (
      pt.x >= mapBox.x - pad &&
      pt.x <= mapBox.x + mapBox.w + pad &&
      pt.y >= mapBox.y - pad &&
      pt.y <= mapBox.y + mapBox.h + pad
    );
  }

  function drawContourMap(ctx, lay, theme) {
    const { mapBox, surf } = lay;
    const isLight = theme.id === "light";
    ctx.save();

    // Karte
    ctx.fillStyle = theme.cardBg;
    ctx.strokeStyle = state.hoverMap || state.handMapSlot !== -1 || state.pointerGrab === "map"
      ? theme.accent
      : theme.pillBorder;
    ctx.lineWidth = state.hoverMap || state.handMapSlot !== -1 ? 1.8 : 1.25;
    ctx.beginPath();
    ctx.roundRect(mapBox.x, mapBox.y, mapBox.w, mapBox.h, 14);
    ctx.fill();
    ctx.stroke();

    // Clip in Karte
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mapBox.x + 1, mapBox.y + 1, mapBox.w - 2, mapBox.h - 2, 13);
    ctx.clip();

    // Farbige Höhenzellen + Höhenlinien (Marching-Squares-ähnliche schnelle Kontur-Abtastung)
    const cols = 28;
    const cw = mapBox.w / cols;
    const ch = mapBox.h / cols;
    const vals = [];
    for (let j = 0; j <= cols; j++) {
      vals[j] = [];
      const y = surf.domain * (1 - (j / cols) * 2);
      for (let i = 0; i <= cols; i++) {
        const x = surf.domain * ((i / cols) * 2 - 1);
        vals[j][i] = surf.f(x, y);
      }
    }

    const levelStep = surf.zRange * 0.28;
    for (let j = 0; j < cols; j++) {
      for (let i = 0; i < cols; i++) {
        const v00 = vals[j][i];
        const v10 = vals[j][i + 1];
        const v01 = vals[j + 1][i];
        const v11 = vals[j + 1][i + 1];
        const vAvg = (v00 + v10 + v01 + v11) * 0.25;
        ctx.fillStyle = heightColor(vAvg / surf.zRange, isLight);
        ctx.globalAlpha = isLight ? 0.28 : 0.34;
        ctx.fillRect(mapBox.x + i * cw, mapBox.y + j * ch, cw + 0.7, ch + 0.7);

        // Höhenlinien-Check: schneidet eine Niveaulinie diese Zelle?
        const kMin = Math.floor(Math.min(v00, v10, v01, v11) / levelStep);
        const kMax = Math.floor(Math.max(v00, v10, v01, v11) / levelStep);
        if (kMax > kMin) {
          ctx.globalAlpha = isLight ? 0.55 : 0.48;
          ctx.fillStyle = isLight ? "#0f172a" : "#ffffff";
          ctx.fillRect(mapBox.x + (i + 0.3) * cw, mapBox.y + (j + 0.3) * ch, cw * 0.45, ch * 0.45);
        }
      }
    }
    ctx.globalAlpha = 1;

    // Koordinatenkreuz in der Höhenlinien-Karte
    ctx.strokeStyle = ML.hexToRgba(theme.text, 0.22);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mapBox.x, mapBox.y + mapBox.h * 0.5);
    ctx.lineTo(mapBox.x + mapBox.w, mapBox.y + mapBox.h * 0.5);
    ctx.moveTo(mapBox.x + mapBox.w * 0.5, mapBox.y);
    ctx.lineTo(mapBox.x + mapBox.w * 0.5, mapBox.y + mapBox.h);
    ctx.stroke();

    // 2D-Gradientenfeld-Pfeile (zeigen immer senkrecht zu den Höhenlinien!)
    if (state.showGradField) {
      const gn = 6;
      for (let j = 0; j < gn; j++) {
        for (let i = 0; i < gn; i++) {
          const x = surf.domain * (((i + 0.5) / gn) * 2 - 1);
          const y = surf.domain * (1 - ((j + 0.5) / gn) * 2);
          const gx = surf.fx(x, y);
          const gy = surf.fy(x, y);
          const gLen = Math.hypot(gx, gy);
          if (gLen < 0.06) continue;
          const p0 = mathToMap(x, y, lay);
          const stepPx = ML.clamp(gLen * 7.5, 5, 14);
          ML.drawArrow(
            ctx,
            p0.x,
            p0.y,
            p0.x + (gx / gLen) * stepPx,
            p0.y - (gy / gLen) * stepPx,
            ML.hexToRgba(theme.text, isLight ? 0.46 : 0.42),
            { width: 1.25, headLen: 4.5 }
          );
        }
      }
    }

    // Murmel-Spur in 2D
    if (state.marble.trail.length > 1) {
      ctx.strokeStyle = theme.amber;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      state.marble.trail.forEach((pt, idx) => {
        const mp = mathToMap(pt.x, pt.y, lay);
        if (idx === 0) ctx.moveTo(mp.x, mp.y);
        else ctx.lineTo(mp.x, mp.y);
      });
      ctx.stroke();
      const last = state.marble.trail[state.marble.trail.length - 1];
      const lp = mathToMap(last.x, last.y, lay);
      ctx.fillStyle = theme.amber;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gradientenpfeil in P(x₀, y₀) auf der Karte
    const pMap = mathToMap(state.px, state.py, lay);
    const gx = surf.fx(state.px, state.py);
    const gy = surf.fy(state.px, state.py);
    const gMag = Math.hypot(gx, gy);
    if (gMag > 0.04) {
      const len = ML.clamp(gMag * 18, 14, 38);
      ML.drawArrow(ctx, pMap.x, pMap.y, pMap.x + (gx / gMag) * len, pMap.y - (gy / gMag) * len, theme.amber, {
        width: 2.5,
        headLen: 8
      });
    }

    // Ziehbarer Griff P auf der 2D-Höhenlinienkarte
    ML.drawHandle(ctx, pMap.x, pMap.y, theme.emerald, theme, {
      radius: 7,
      hovered: state.hoverMap,
      grabbed: state.handMapSlot !== -1 || state.pointerGrab === "map"
    });

    ctx.restore();

    // Titel-Badge auf der Karte
    ML.drawPillLabel(ctx, mapBox.x + mapBox.w * 0.5, mapBox.y + mapBox.h + 15, "Höhenlinien (Pinch: P ziehen)", theme, theme.emerald);
    ctx.restore();
  }

  const uniSurfaceModule = {
    id: "uni-surface",
    name: "3D-Gebirge, Tangentialebene & Gradient",
    short: "3D-Gebirge",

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
        { key: "1× Pinch (3D)", val: "Funktionsgebirge frei im Raum drehen" },
        { key: "2× Pinch (3D)", val: "3D-Ansicht stufenlos zoomen" },
        { key: "Pinch auf Karte", val: "Punkt P(x₀|y₀) über Höhenlinien ziehen" }
      ];
    },

    getDockItems() {
      return [
        ...SURFACES.map((s, idx) => ({
          id: `us-s-${s.id}`,
          label: s.label,
          active: state.surfIdx === idx,
          action: () => selectSurface(idx)
        })),
        { sep: true },
        {
          id: "us-plane",
          label: "Tangentialebene",
          active: state.showPlane,
          action: () => { state.showPlane = !state.showPlane; }
        },
        {
          id: "us-marble",
          label: state.marble.active ? "Murmel rollt…" : "Murmel (KI −∇f)",
          active: state.marble.active,
          action: () => launchMarble()
        },
        {
          id: "us-reset",
          label: "Reset",
          active: false,
          action: (w, h) => resetMod(w, h)
        }
      ];
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);
      const surf = lay.surf;

      // 1. Murmel-Physik (Gradientenabstieg entlang -∇f, wie beim KI-Training!)
      if (!frozen && state.marble.active) {
        const m = state.marble;
        const gx = surf.fx(m.x, m.y);
        const gy = surf.fy(m.x, m.y);
        // Gedämpfte Bewegung bergab entlang -∇f
        const damp = Math.exp(-3.4 * dt);
        m.vx = (m.vx - gx * 4.2 * dt) * damp;
        m.vy = (m.vy - gy * 4.2 * dt) * damp;
        m.x += m.vx * dt;
        m.y += m.vy * dt;

        const lim = surf.domain * 0.96;
        if (Math.abs(m.x) > lim || Math.abs(m.y) > lim) {
          m.x = ML.clamp(m.x, -lim, lim);
          m.y = ML.clamp(m.y, -lim, lim);
          m.active = false;
        }
        const last = m.trail[m.trail.length - 1];
        if (!last || Math.hypot(m.x - last.x, m.y - last.y) > 0.03) {
          m.trail.push({ x: m.x, y: m.y });
          if (m.trail.length > 180) m.trail.shift();
        }
        if (Math.hypot(m.vx, m.vy) < 0.015 && Math.hypot(gx, gy) < 0.06 && m.trail.length > 10) {
          m.active = false;
        }
      }

      // 2. Hand-Tracking (Karte vs. 3D-Orbit/Zoom)
      state.hoverMap = false;
      const mapHand = state.handMapSlot !== -1 ? hands[state.handMapSlot] : null;
      if (mapHand && mapHand.present && mapHand.activePinch) {
        const mp = mapToMath(mapHand.pinchPos.x, mapHand.pinchPos.y, lay);
        state.px = mp.x;
        state.py = mp.y;
        mapHand.roleTag = "P(x₀|y₀)";
      } else {
        state.handMapSlot = -1;
      }

      const orbitHands = [];
      for (const hand of hands) {
        if (!hand.present || hand.hoveringUI) continue;
        if (hand.slotIndex === state.handMapSlot) continue;
        if (inMap(hand.pinchPos, lay.mapBox, 12)) {
          state.hoverMap = true;
          if (hand.activePinch && state.handMapSlot === -1) {
            state.handMapSlot = hand.slotIndex;
            const mp = mapToMath(hand.pinchPos.x, hand.pinchPos.y, lay);
            state.px = mp.x;
            state.py = mp.y;
            hand.roleTag = "P(x₀|y₀)";
            continue;
          }
        }
        if (hand.activePinch) orbitHands.push(hand);
      }

      if (orbitHands.length >= 2) {
        state.singlePinch.active = false;
        const d = Math.max(24, ML.dist2D(orbitHands[0].pinchPos, orbitHands[1].pinchPos));
        if (!state.twoPinch.active) {
          state.twoPinch = { active: true, startDist: d, startScale: state.targetScale };
        } else {
          state.targetScale = ML.clamp(state.twoPinch.startScale * (d / Math.max(24, state.twoPinch.startDist)), 0.62, 1.85);
        }
        orbitHands[0].roleTag = "3D-Zoom";
        orbitHands[1].roleTag = "3D-Zoom";
      } else if (orbitHands.length === 1) {
        state.twoPinch.active = false;
        const h0 = orbitHands[0];
        if (!state.singlePinch.active || state.singlePinch.slot !== h0.slotIndex) {
          state.singlePinch = { active: true, slot: h0.slotIndex, lastPos: { ...h0.pinchPos } };
        } else {
          const dx = h0.pinchPos.x - state.singlePinch.lastPos.x;
          const dy = h0.pinchPos.y - state.singlePinch.lastPos.y;
          state.singlePinch.lastPos = { ...h0.pinchPos };
          const ry = ML.mat3AxisAngle(0, 1, 0, dx * 0.0085);
          const rx = ML.mat3AxisAngle(1, 0, 0, dy * 0.0085);
          state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
          state.angVelY = ML.clamp(dx * 0.05, -2.5, 2.5);
          state.angVelX = ML.clamp(dy * 0.05, -2.5, 2.5);
        }
        h0.roleTag = "3D-Drehen";
      } else {
        state.singlePinch.active = false;
        state.twoPinch.active = false;
        if (!frozen && state.pointerGrab !== "orbit") {
          state.angVelX *= Math.pow(0.15, dt);
          state.angVelY = ML.lerp(state.angVelY, 0.06, dt * 1.4);
          const ry = ML.mat3AxisAngle(0, 1, 0, state.angVelY * dt);
          const rx = ML.mat3AxisAngle(1, 0, 0, state.angVelX * dt);
          state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
        }
      }

      state.scale = ML.lerp(state.scale, state.targetScale, Math.min(1, dt * 9));
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const surf = lay.surf;
      const isLight = theme.id === "light";
      const d = surf.domain;

      // 1. 3D-Koordinatenachsen (x, y, z)
      ctx.save();
      const o = project3D(0, 0, 0, lay);
      const axX = project3D(d * 1.12, 0, 0, lay);
      const axY = project3D(0, d * 1.12, 0, lay);
      const axZ = project3D(0, 0, surf.zRange * 1.18, lay);
      const axisCol = ML.hexToRgba(theme.text, 0.34);
      ML.drawArrow(ctx, o.x, o.y, axX.x, axX.y, axisCol, { width: 1.5, headLen: 7, label: "x", labelColor: theme.textMuted, theme });
      ML.drawArrow(ctx, o.x, o.y, axY.x, axY.y, axisCol, { width: 1.5, headLen: 7, label: "y", labelColor: theme.textMuted, theme });
      ML.drawArrow(ctx, o.x, o.y, axZ.x, axZ.y, axisCol, { width: 1.5, headLen: 7, label: "z", labelColor: theme.textMuted, theme });

      // 2. 3D-Flächennetz z = f(x, y) — nach Tiefe sortierte Quads (Painter's Algorithm)
      const N = 22;
      const pts = [];
      for (let j = 0; j <= N; j++) {
        pts[j] = [];
        const y = -d + (j / N) * 2 * d;
        for (let i = 0; i <= N; i++) {
          const x = -d + (i / N) * 2 * d;
          const z = surf.f(x, y);
          const p = project3D(x, y, z, lay);
          pts[j][i] = { x: p.x, y: p.y, depth: p.z, mz: z };
        }
      }

      const quads = [];
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const p00 = pts[j][i];
          const p10 = pts[j][i + 1];
          const p11 = pts[j + 1][i + 1];
          const p01 = pts[j + 1][i];
          quads.push({
            p00, p10, p11, p01,
            depth: (p00.depth + p10.depth + p11.depth + p01.depth) * 0.25,
            mz: (p00.mz + p10.mz + p11.mz + p01.mz) * 0.25
          });
        }
      }
      quads.sort((a, b) => a.depth - b.depth);

      for (const q of quads) {
        const col = heightColor(q.mz / surf.zRange, isLight);
        ctx.fillStyle = col;
        ctx.globalAlpha = isLight ? 0.54 : 0.44;
        ctx.beginPath();
        ctx.moveTo(q.p00.x, q.p00.y);
        ctx.lineTo(q.p10.x, q.p10.y);
        ctx.lineTo(q.p11.x, q.p11.y);
        ctx.lineTo(q.p01.x, q.p01.y);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = isLight ? 0.30 : 0.26;
        ctx.strokeStyle = isLight ? "#0f172a" : "#e2e8f0";
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 3. Murmel-Spur auf dem 3D-Gebirge (Gradient Descent)
      if (state.marble.trail.length > 1) {
        ctx.strokeStyle = theme.amber;
        ctx.lineWidth = 3.0;
        ctx.lineCap = "round";
        ctx.beginPath();
        state.marble.trail.forEach((pt, idx) => {
          const p3 = project3D(pt.x, pt.y, surf.f(pt.x, pt.y) + 0.04, lay);
          if (idx === 0) ctx.moveTo(p3.x, p3.y);
          else ctx.lineTo(p3.x, p3.y);
        });
        ctx.stroke();

        const last = state.marble.trail[state.marble.trail.length - 1];
        const mp3 = project3D(last.x, last.y, surf.f(last.x, last.y) + 0.08, lay);
        ctx.fillStyle = theme.amber;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mp3.x, mp3.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 4. Tangentialebene & Gradientenpfeil im Punkt P(x₀, y₀, z₀)
      const z0 = surf.f(state.px, state.py);
      const fx0 = surf.fx(state.px, state.py);
      const fy0 = surf.fy(state.px, state.py);
      const p3 = project3D(state.px, state.py, z0, lay);

      if (state.showPlane) {
        const hs = d * 0.24;
        const corners = [
          [-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]
        ].map(([dx, dy]) => project3D(state.px + dx, state.py + dy, z0 + fx0 * dx + fy0 * dy, lay));

        ctx.fillStyle = ML.hexToRgba(theme.emerald, isLight ? 0.28 : 0.24);
        ctx.strokeStyle = theme.emerald;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        corners.forEach((c, idx) => (idx === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Partielle Tangentenvektoren (x-Richtung & y-Richtung)
        const txEnd = project3D(state.px + hs * 0.9, state.py, z0 + fx0 * hs * 0.9, lay);
        const tyEnd = project3D(state.px, state.py + hs * 0.9, z0 + fy0 * hs * 0.9, lay);
        ML.drawArrow(ctx, p3.x, p3.y, txEnd.x, txEnd.y, theme.fn, { width: 2.2, headLen: 7, label: "f_x", theme });
        ML.drawArrow(ctx, p3.x, p3.y, tyEnd.x, tyEnd.y, theme.violet, { width: 2.2, headLen: 7, label: "f_y", theme });
      }

      // Gradientenpfeil ∇f (Richtung des steilsten Anstiegs)
      const gMag = Math.hypot(fx0, fy0);
      if (gMag > 0.04) {
        const gScale = ML.clamp(0.45 + gMag * 0.22, 0.45, 0.95);
        const gxU = (fx0 / gMag) * gScale;
        const gyU = (fy0 / gMag) * gScale;
        const gEnd = project3D(state.px + gxU, state.py + gyU, z0 + (fx0 * gxU + fy0 * gyU) * 0.65, lay);
        ML.drawArrow(ctx, p3.x, p3.y, gEnd.x, gEnd.y, theme.amber, {
          width: 3.1,
          headLen: 10,
          label: "∇f",
          theme
        });
      }

      // Punkt P auf der 3D-Fläche
      ctx.fillStyle = theme.emerald;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(p3.x, p3.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 5. Interaktive 2D-Höhenlinien-Minikarte oben links
      drawContourMap(ctx, lay, theme);
    },

    getHudData() {
      const s = getSurf();
      const z0 = s.f(state.px, state.py);
      const fx0 = s.fx(state.px, state.py);
      const fy0 = s.fy(state.px, state.py);
      const gMag = Math.hypot(fx0, fy0);
      return {
        topic: `Uni-Math · ${s.label}`,
        grade: "Über den Tellerrand",
        formula: s.formula,
        metrics: [
          { label: "Punkt (x₀ | y₀)", value: `(${ML.fmt(state.px, 2)} | ${ML.fmt(state.py, 2)})` },
          { label: "Höhe z = f(x₀, y₀)", value: ML.fmt(z0, 2) },
          { label: "Gradient ∇f = (f_x, f_y)", value: `(${ML.fmt(fx0, 2)} | ${ML.fmt(fy0, 2)})` },
          { label: "Steilheit |∇f|", value: ML.fmt(gMag, 2) }
        ],
        note: "∇f zeigt immer senkrecht zu den Höhenlinien in Richtung des steilsten Anstiegs — −∇f ist der Weg bergab (KI-Training)!"
      };
    },

    getLiveExplanation() {
      const s = getSurf();
      const fx0 = s.fx(state.px, state.py);
      const fy0 = s.fy(state.px, state.py);
      const gMag = Math.hypot(fx0, fy0);
      if (gMag < 0.14) {
        return `Nahezu waagerechte Tangentialebene (|∇f| = ${ML.fmt(gMag, 2)}): Hier liegt ein stationärer Punkt — je nach Krümmung ein Gipfel, ein Tal oder ein Sattelpunkt!`;
      }
      return `In (${ML.fmt(state.px, 2)} | ${ML.fmt(state.py, 2)}) zeigt der Gradient ∇f = (${ML.fmt(fx0, 2)}; ${ML.fmt(fy0, 2)}) mit Steilheit ${ML.fmt(gMag, 2)} exakt senkrecht zu den Höhenlinien bergauf. Lass die Murmel rollen, um −∇f live zu sehen!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      if (inMap({ x, y }, lay.mapBox, 10)) {
        state.pointerGrab = "map";
        const mp = mapToMath(x, y, lay);
        state.px = mp.x;
        state.py = mp.y;
        return true;
      }
      state.pointerGrab = "orbit";
      state.lastMouse = { x, y };
      return true;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "map") {
        const mp = mapToMath(x, y, lay);
        state.px = mp.x;
        state.py = mp.y;
      } else if (state.pointerGrab === "orbit") {
        const dx = x - state.lastMouse.x;
        const dy = y - state.lastMouse.y;
        state.lastMouse = { x, y };
        const ry = ML.mat3AxisAngle(0, 1, 0, dx * 0.0085);
        const rx = ML.mat3AxisAngle(1, 0, 0, dy * 0.0085);
        state.rot = ML.mat3Orthonormalize(ML.mat3Mul(ML.mat3Mul(rx, ry), state.rot));
        state.angVelY = dx * 0.04;
        state.angVelX = dy * 0.04;
      }
    },

    onPointerUp() {
      state.pointerGrab = null;
    },

    onWheel(deltaY) {
      state.targetScale = ML.clamp(state.targetScale - Math.sign(deltaY) * 0.1, 0.62, 1.85);
    }
  };

  ML.modules["uni-surface"] = uniSurfaceModule;
})(window);
