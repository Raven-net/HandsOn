/* ============================================================================
 * Fun-Modul 2: 3D Hologram (6 prozedurale Neon-3D-Objekte & Exploded View)
 * - Core, Torus, DNA Helix, Quantum Atom, Saturn Planet, Koffein-Molekül
 * - 1× Pinch: 3D-Trackball · 2× Pinch: Zoom & Kippen · 2× Offene Hände: Explode
 * - Schneller Hand-Wisch oder Schnipsen: Nächstes 3D-Objekt!
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});

  function buildGeodesicCore() {
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawV = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map(([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; });
    const faces = [
      [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
      [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
    ];
    const verts = [], edges = [], nodes = [], guides = [];
    faces.forEach(([ia, ib, ic], fIdx) => {
      const a = rawV[ia], b = rawV[ib], c = rawV[ic];
      const cx = (a[0]+b[0]+c[0])/3, cy = (a[1]+b[1]+c[1])/3, cz = (a[2]+b[2]+c[2])/3;
      const cl = Math.hypot(cx, cy, cz) || 1;
      const exp = [cx/cl*0.72, cy/cl*0.72, cz/cl*0.72];
      const base = verts.length, col = fIdx % 4 === 0 ? "#ff2bd6" : "#00f5ff";
      verts.push({ p: a, exp }, { p: b, exp }, { p: c, exp });
      edges.push({ a: base, b: base+1, color: col, width: 2.7 }, { a: base+1, b: base+2, color: col, width: 2.7 }, { a: base+2, b: base, color: col, width: 2.7 });
      guides.push({ from: [cx*0.55, cy*0.55, cz*0.55], to: [cx, cy, cz], exp });
    });
    const rIn = 0.48, coreBase = verts.length;
    [[rIn,0,0],[-rIn,0,0],[0,rIn,0],[0,-rIn,0],[0,0,rIn],[0,0,-rIn]].forEach((p) => {
      nodes.push({ v: verts.length, r: 5.6, color: "#ffbe00" });
      verts.push({ p, exp: [0,0,0] });
    });
    [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]].forEach(([i,j]) =>
      edges.push({ a: coreBase+i, b: coreBase+j, color: "#ffaa00", width: 3.0 })
    );
    return { id: "core", label: "Core", name: "GEODESIC CORE", accent: "#00f5ff", verts, edges, nodes, guides };
  }

  function buildTorus() {
    const verts = [], edges = [], nodes = [], guides = [];
    const sectors = 6, segs = 4, minorN = 10, R = 0.78, r = 0.28;
    for (let s = 0; s < sectors; s++) {
      const midAng = ((s + 0.5) / sectors) * Math.PI * 2;
      const exp = [Math.cos(midAng) * 0.55, 0, Math.sin(midAng) * 0.55];
      const start = verts.length;
      for (let uS = 0; uS <= segs; uS++) {
        const u = ((s * segs + uS) / (sectors * segs)) * Math.PI * 2;
        for (let vS = 0; vS < minorN; vS++) {
          const v = (vS / minorN) * Math.PI * 2;
          verts.push({ p: [(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)], exp });
        }
      }
      for (let uS = 0; uS <= segs; uS++) {
        for (let vS = 0; vS < minorN; vS++) {
          const idx = start + uS * minorN + vS;
          const nextV = start + uS * minorN + ((vS + 1) % minorN);
          const rim = uS === 0 || uS === segs;
          edges.push({ a: idx, b: nextV, color: rim ? "#ff2e97" : "#c026ff", width: rim ? 2.7 : 1.9 });
          if (uS < segs) edges.push({ a: idx, b: start + (uS + 1) * minorN + vS, color: "#00f5ff", width: 2.1 });
        }
      }
      guides.push({ from: [Math.cos(midAng)*0.35, 0, Math.sin(midAng)*0.35], to: [Math.cos(midAng)*R, 0, Math.sin(midAng)*R], exp });
    }
    return { id: "torus", label: "Torus", name: "ARC TORUS", accent: "#c026ff", verts, edges, nodes, guides };
  }

  function buildDna() {
    const verts = [], edges = [], nodes = [], guides = [], sA = [], sB = [];
    const steps = 26, turns = 1.9, radius = 0.44, height = 2.05;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1), y = (t - 0.5) * height, a = t * Math.PI * 2 * turns;
      const ca = Math.cos(a), sa = Math.sin(a);
      sA.push(verts.length); verts.push({ p: [ca*radius, y, sa*radius], exp: [-0.62, 0, 0] });
      sB.push(verts.length); verts.push({ p: [-ca*radius, y, -sa*radius], exp: [0.62, 0, 0] });
      if (i % 2 === 0) {
        nodes.push({ v: sA[i], r: 6, color: "#00f5ff" }, { v: sB[i], r: 6, color: "#ff2bd6" });
        const mA = verts.length; verts.push({ p: [ca*radius*0.92, y, sa*radius*0.92], exp: [0, (t-0.5)*0.16, 0] });
        const mB = verts.length; verts.push({ p: [-ca*radius*0.92, y, -sa*radius*0.92], exp: [0, (t-0.5)*0.16, 0] });
        edges.push({ a: mA, b: mB, color: i % 4 === 0 ? "#ffb800" : "#39ff14", width: 2.8 });
      }
    }
    for (let i = 0; i < steps - 1; i++) {
      edges.push({ a: sA[i], b: sA[i+1], color: "#00f5ff", width: 3.6 });
      edges.push({ a: sB[i], b: sB[i+1], color: "#ff2bd6", width: 3.6 });
    }
    return { id: "dna", label: "DNA", name: "DNA HELIX", accent: "#ff2bd6", verts, edges, nodes, guides };
  }

  function buildAtom() {
    const verts = [], edges = [], nodes = [], guides = [], orbitals = [];
    [[0,0,0],[0.16,0.08,0.05],[-0.15,0.09,-0.06],[0.06,-0.16,0.07],[-0.07,-0.14,-0.1],[0.08,0.06,-0.16],[-0.08,-0.05,0.17]].forEach((p, i) => {
      const l = Math.hypot(...p) || 1;
      nodes.push({ v: verts.length, r: i === 0 ? 7.5 : 6.0, color: i % 2 === 0 ? "#ff9900" : "#00f5ff" });
      verts.push({ p, exp: [p[0]/l*0.4, p[1]/l*0.4, p[2]/l*0.4] });
    });
    [
      { rx: 1.08, rz: 0.56, tx: 0.35, tz: 0, ey: 0, color: "#00f5ff" },
      { rx: 1.08, rz: 0.56, tx: 0.35, tz: Math.PI/3, ey: 0.42, color: "#ff2bd6" },
      { rx: 1.08, rz: 0.56, tx: -0.35, tz: -Math.PI/3, ey: -0.42, color: "#00ff88" }
    ].forEach((c) => {
      const mTilt = FL.mat3Mul(FL.mat3AxisAngle(0,0,1,c.tz), FL.mat3AxisAngle(1,0,0,c.tx));
      const base = verts.length, segs = 40;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const p = FL.mat3Vec(mTilt, Math.cos(a)*c.rx, 0, Math.sin(a)*c.rz);
        const l = Math.hypot(...p) || 1;
        verts.push({ p, exp: [p[0]/l*0.45, c.ey, p[2]/l*0.45] });
      }
      for (let i = 0; i < segs; i++) edges.push({ a: base+i, b: base+((i+1)%segs), color: c.color, width: 2.7 });
      orbitals.push({ mTilt, rx: c.rx, rz: c.rz, expY: c.ey, color: c.color });
    });
    return { id: "atom", label: "Atom", name: "QUANTUM ATOM", accent: "#00ff88", verts, edges, nodes, guides, orbitals };
  }

  function buildPlanet() {
    const verts = [], edges = [], nodes = [], guides = [];
    const sphereR = 0.68, lonN = 18, rows = [];
    [-60, -35, -12, 12, 35, 60].forEach((deg) => {
      const rad = (deg * Math.PI) / 180, y = Math.sin(rad)*sphereR, r = Math.cos(rad)*sphereR;
      const exp = [0, deg >= 0 ? 0.36 : -0.36, 0], row = [];
      for (let i = 0; i < lonN; i++) {
        const a = (i / lonN) * Math.PI * 2;
        row.push(verts.length);
        verts.push({ p: [Math.cos(a)*r, y, Math.sin(a)*r], exp });
      }
      for (let i = 0; i < lonN; i++) edges.push({ a: row[i], b: row[(i+1)%lonN], color: "#00eeff", width: 2.3 });
      rows.push(row);
    });
    nodes.push({ v: verts.length, r: 10, color: "#ffaa00" });
    verts.push({ p: [0,0,0], exp: [0,0,0] });
    const tilt = FL.mat3Mul(FL.mat3AxisAngle(0,0,1,0.38), FL.mat3AxisAngle(1,0,0,0.22));
    [{ r: 0.96, es: 0.32, col: "#ffb800" }, { r: 1.28, es: 0.62, col: "#ff2bd6" }].forEach((rc) => {
      const base = verts.length, n = 36;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const p = FL.mat3Vec(tilt, Math.cos(a)*rc.r, 0, Math.sin(a)*rc.r);
        const l = Math.hypot(...p) || 1;
        verts.push({ p, exp: [p[0]/l*rc.es, p[1]/l*rc.es, p[2]/l*rc.es] });
      }
      for (let i = 0; i < n; i++) edges.push({ a: base+i, b: base+((i+1)%n), color: rc.col, width: 3.0 });
    });
    return { id: "planet", label: "Saturn", name: "SATURN SPHERE", accent: "#ffb800", verts, edges, nodes, guides, planetTilt: tilt };
  }

  function buildMolecule() {
    const atoms = [
      { el:"N", p:[-0.42,0.34,0.04], g:[0,0,0] }, { el:"C", p:[-0.42,-0.14,0.02], g:[0,0,0] },
      { el:"N", p:[0,-0.38,-0.03], g:[0,0,0] }, { el:"C", p:[0.42,-0.14,-0.02], g:[0,0,0] },
      { el:"C", p:[0.42,0.34,0.02], g:[0,0,0] }, { el:"C", p:[0,0.58,0.05], g:[0,0,0] },
      { el:"N", p:[0.87,0.48,0.06], g:[0.45,0.18,0] }, { el:"C", p:[1.12,0.1,0], g:[0.55,0,0] },
      { el:"N", p:[0.85,-0.28,-0.05], g:[0.45,-0.18,0] }, { el:"O", p:[-0.82,-0.38,0.08], g:[-0.62,-0.35,0.14] },
      { el:"O", p:[0,1.04,0.1], g:[0,0.65,0.14] }, { el:"C", p:[-0.84,0.6,-0.14], g:[-0.65,0.42,-0.22] },
      { el:"C", p:[0,-0.86,-0.16], g:[0,-0.65,-0.24] }, { el:"C", p:[1.06,0.92,0.22], g:[0.68,0.58,0.28] }
    ];
    let cx=0, cy=0, cz=0;
    atoms.forEach((a) => { cx+=a.p[0]; cy+=a.p[1]; cz+=a.p[2]; });
    cx/=atoms.length; cy/=atoms.length; cz/=atoms.length;
    const col = { C:"#00ff9d", N:"#00e5ff", O:"#ff2e97" };
    const verts=[], edges=[], nodes=[], guides=[];
    atoms.forEach((a) => {
      nodes.push({ v: verts.length, r: 12, color: col[a.el], label: a.el });
      verts.push({ p: [(a.p[0]-cx)*0.96, (a.p[1]-cy)*0.96, (a.p[2]-cz)*0.96], exp: a.g });
    });
    [[0,1,1],[1,2,1],[2,3,1],[3,4,2],[4,5,1],[5,0,1],[4,6,1],[6,7,1],[7,8,2],[8,3,1],[1,9,2],[5,10,2],[0,11,1],[2,12,1],[6,13,1]]
      .forEach(([ia, ib, ord]) => {
        edges.push({ a: ia, b: ib, color: ord === 2 ? "#ffaa00" : "#00f5ff", width: ord === 2 ? 4.0 : 3.2 });
        if (ib >= 9) guides.push({ from: verts[ia].p, to: verts[ib].p, exp: verts[ib].exp });
      });
    return { id: "molecule", label: "Koffein", name: "CAFFEINE C₈H₁₀N₄O₂", accent: "#00ff9d", verts, edges, nodes, guides };
  }

  const MODELS = [buildGeodesicCore(), buildTorus(), buildDna(), buildAtom(), buildPlanet(), buildMolecule()];

  const st = {
    modelIdx: 0,
    rot: FL.mat3Mul(FL.mat3AxisAngle(1, 0, 0, 0.34), FL.mat3AxisAngle(0, 1, 0, 0.42)),
    angVelX: 0, angVelY: 0.30,
    scale: 1.0, targetScale: 1.0,
    explode: 0, targetExplode: 0,
    offsetX: 0, offsetY: 0, targetOffsetX: 0, targetOffsetY: 0,
    morphFlash: 0, orbitTime: 0,
    singlePinch: { active: false, slot: -1, lastPos: { x: 0, y: 0 } },
    twoPinch: { active: false, startDist: 1, startScale: 1, lastMid: { x: 0, y: 0 }, lastAngle: 0 },
    twoOpen: { active: false, startDist: 1, startExplode: 0 },
    lastTwoMs: -9999, lastSwipeMs: -9999,
    mouseDrag: false, lastMouse: { x: 0, y: 0 },
    w: 1280, h: 720
  };

  function selectModel(idx) {
    st.modelIdx = ((idx % MODELS.length) + MODELS.length) % MODELS.length;
    st.morphFlash = 1.0;
    const cx = st.w * 0.5 + st.offsetX, cy = st.h * 0.5 + st.offsetY;
    FL.fx.addFlash(cx, cy, 42, MODELS[st.modelIdx].accent, 0.7, 4.5);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, sp = 90 + Math.random() * 170;
      FL.fx.addParticle({
        x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, maxLife: 0.55,
        kind: "needle", length: 12, width: 1.4, hotColor: "#fff", midColor: MODELS[st.modelIdx].accent, tailColor: "#38bdf8", drag: 0.92, gravity: 0
      });
    }
    FL.sound.playHoloSwitch();
  }

  function resetHolo() {
    st.rot = FL.mat3Mul(FL.mat3AxisAngle(1, 0, 0, 0.34), FL.mat3AxisAngle(0, 1, 0, 0.42));
    st.angVelX = 0; st.angVelY = 0.30;
    st.targetScale = 1.0; st.targetExplode = 0;
    st.targetOffsetX = 0; st.targetOffsetY = 0;
    st.morphFlash = 0.8;
  }

  FL.registerModule({
    id: "hologram",
    name: "3D Hologram",
    short: "3D Hologram",
    tag: "3D-Modelle",
    accent: "#38bdf8",
    showPalmNormal: true,
    desc: "6 leuchtende 3D-Neon-Hologramme (Core, Torus, DNA, Atom, Saturn, Koffein) frei im Raum drehen, zoomen & explodieren lassen.",

    init(w, h) { st.w = w; st.h = h; resetHolo(); },
    resize(w, h) { st.w = w; st.h = h; },
    reset(w, h) { st.w = w; st.h = h; resetHolo(); },

    getGestures() {
      return [
        { key: "1× Pinch", val: "3D-Objekt frei im Raum drehen" },
        { key: "2× Pinch", val: "Zoomen, Z-Drehen & Verschieben" },
        { key: "2× Offen / Snap", val: "Exploded View spreizen · Nächstes Objekt" }
      ];
    },

    getDockItems() {
      return [
        ...MODELS.map((m, idx) => ({
          id: `holo-m-${m.id}`,
          label: m.label,
          active: st.modelIdx === idx,
          action: () => selectModel(idx)
        })),
        { sep: true },
        {
          id: "holo-exp",
          label: "Explode",
          active: st.targetExplode > 0.35,
          warn: st.targetExplode > 0.35,
          action: () => {
            st.targetExplode = st.targetExplode < 0.5 ? 1.0 : 0.0;
            FL.sound.playHoloExplode(st.targetExplode > 0.5);
          }
        },
        { id: "holo-reset", label: "Reset", active: false, action: () => { resetHolo(); FL.sound.playHoloSwitch(); } }
      ];
    },

    onSnap(origin) {
      selectModel(st.modelIdx + 1);
      if (origin) FL.fx.addRipple(origin.x, origin.y, Math.min(st.w, st.h) * 0.3, "#7dd3fc");
    },

    update(dt, nowMs, hands, w, h) {
      st.w = w; st.h = h;
      st.orbitTime += dt;
      st.morphFlash = Math.max(0, st.morphFlash - dt * 2.2);

      const h0 = hands[0], h1 = hands[1];
      const bothP = h0.present && h1.present;
      if (bothP) st.lastTwoMs = nowMs;
      const pHands = hands.filter((x) => x.present && x.activePinch);

      if (pHands.length >= 2) {
        st.singlePinch.active = false;
        st.twoOpen.active = false;
        const d = Math.max(24, FL.dist2D(pHands[0].pinchPos, pHands[1].pinchPos));
        const mid = { x: (pHands[0].pinchPos.x + pHands[1].pinchPos.x) * 0.5, y: (pHands[0].pinchPos.y + pHands[1].pinchPos.y) * 0.5 };
        const ang = Math.atan2(pHands[1].pinchPos.y - pHands[0].pinchPos.y, pHands[1].pinchPos.x - pHands[0].pinchPos.x);
        if (!st.twoPinch.active) {
          st.twoPinch = { active: true, startDist: d, startScale: st.targetScale, lastMid: mid, lastAngle: ang };
        } else {
          st.targetScale = FL.clamp(st.twoPinch.startScale * (d / Math.max(24, st.twoPinch.startDist)), 0.45, 2.2);
          let da = ang - st.twoPinch.lastAngle;
          if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
          st.rot = FL.mat3Orthonormalize(FL.mat3Mul(FL.mat3AxisAngle(0, 0, 1, da * 1.1), st.rot));
          st.targetOffsetX = FL.clamp(st.targetOffsetX + (mid.x - st.twoPinch.lastMid.x) * 0.8, -w * 0.3, w * 0.3);
          st.targetOffsetY = FL.clamp(st.targetOffsetY + (mid.y - st.twoPinch.lastMid.y) * 0.8, -h * 0.25, h * 0.25);
          st.twoPinch.lastMid = mid; st.twoPinch.lastAngle = ang;
        }
        pHands[0].roleTag = "Zoom"; pHands[1].roleTag = "Zoom";
      } else if (pHands.length === 1) {
        st.twoPinch.active = false;
        st.twoOpen.active = false;
        const ph = pHands[0];
        if (!st.singlePinch.active || st.singlePinch.slot !== ph.slotIndex) {
          st.singlePinch = { active: true, slot: ph.slotIndex, lastPos: { ...ph.pinchPos } };
        } else {
          const dx = ph.pinchPos.x - st.singlePinch.lastPos.x;
          const dy = ph.pinchPos.y - st.singlePinch.lastPos.y;
          const sens = 4.6 / Math.min(w, h);
          st.rot = FL.mat3Orthonormalize(FL.mat3Mul(FL.mat3AxisAngle(1, 0, 0, -dy * sens), FL.mat3Mul(FL.mat3AxisAngle(0, 1, 0, dx * sens), st.rot)));
          st.angVelY = FL.clamp(dx * sens / Math.max(dt, 0.014), -4.5, 4.5);
          st.angVelX = FL.clamp(-dy * sens / Math.max(dt, 0.014), -4.5, 4.5);
          st.singlePinch.lastPos = { ...ph.pinchPos };
        }
        ph.roleTag = "3D-Drehen";
      } else {
        st.singlePinch.active = false;
        st.twoPinch.active = false;
        // 2 offene Hände spreizen -> Explode
        if (bothP && h0.openness >= 0.75 && h1.openness >= 0.75) {
          const spanW = FL.dist2D(h0.palmCenter, h1.palmCenter) / w;
          if (!st.twoOpen.active) st.twoOpen = { active: true, startDist: spanW, startExplode: st.targetExplode };
          else if (Math.abs(spanW - st.twoOpen.startDist) > 0.025) {
            st.targetExplode = FL.clamp(st.twoOpen.startExplode + (spanW - st.twoOpen.startDist) * 3.0, 0, 1);
          }
        } else {
          st.twoOpen.active = false;
        }
        // Schneller Wisch mit 1 offener Hand -> nächstes Modell
        if (!bothP && nowMs - st.lastTwoMs > 380 && nowMs - st.lastSwipeMs > 900) {
          const ah = h0.present ? h0 : h1.present ? h1 : null;
          if (ah && ah.openness >= 0.75 && ah.prevWristX !== null) {
            const vx = (ah.wristPos.x - ah.prevWristX) / w;
            if (Math.abs(vx) > 0.088) { st.lastSwipeMs = nowMs; selectModel(st.modelIdx + (vx > 0 ? 1 : -1)); }
          }
        }
        if (!st.mouseDrag) {
          st.angVelX *= Math.pow(0.18, dt);
          st.angVelY = FL.lerp(st.angVelY, 0.28, dt * 1.3);
          st.rot = FL.mat3Orthonormalize(FL.mat3Mul(FL.mat3AxisAngle(1, 0, 0, st.angVelX * dt), FL.mat3Mul(FL.mat3AxisAngle(0, 1, 0, st.angVelY * dt), st.rot)));
        }
      }

      st.scale = FL.lerp(st.scale, st.targetScale, Math.min(1, dt * 9));
      st.explode = FL.lerp(st.explode, st.targetExplode, Math.min(1, dt * 7));
      st.offsetX = FL.lerp(st.offsetX, st.targetOffsetX, Math.min(1, dt * 9));
      st.offsetY = FL.lerp(st.offsetY, st.targetOffsetY, Math.min(1, dt * 9));
    },

    render(ctx) {
      const m = MODELS[st.modelIdx];
      const cx = st.w * 0.5 + st.offsetX, cy = st.h * 0.52 + st.offsetY;
      const baseR = Math.min(st.w, st.h) * 0.25 * st.scale, fov = 4.2;
      const proj = (x, y, z) => {
        const [rx, ry, rz] = FL.mat3Vec(st.rot, x, y, z);
        const p = fov / (fov - rz);
        return { x: cx + rx * baseR * p, y: cy - ry * baseR * p, z: rz };
      };

      ctx.save();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      // Jarvis-Ring
      const hudR = baseR * (1.36 + st.explode * 0.24);
      const rRot = (FL.mat3ToEulerDeg(st.rot).y * Math.PI) / 180;
      ctx.strokeStyle = FL.hexToRgba(m.accent, 0.45 + st.morphFlash * 0.3);
      ctx.lineWidth = 2.0;
      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.arc(cx, cy, hudR, rRot + s * Math.PI * 0.5 + 0.14, rRot + (s + 1) * Math.PI * 0.5 - 0.14);
        ctx.stroke();
      }

      const exp = st.explode;
      const pVerts = m.verts.map((v) => proj(v.p[0] + v.exp[0] * exp, v.p[1] + v.exp[1] * exp, v.p[2] + v.exp[2] * exp));

      if (exp > 0.04 && m.guides.length > 0) {
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = FL.hexToRgba(m.accent, 0.55 * exp);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const g of m.guides) {
          const p0 = proj(...g.from), p1 = proj(g.to[0] + g.exp[0]*exp, g.to[1] + g.exp[1]*exp, g.to[2] + g.exp[2]*exp);
          ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const drawList = m.edges.map((e) => ({ a: pVerts[e.a], b: pVerts[e.b], z: (pVerts[e.a].z + pVerts[e.b].z)*0.5, color: e.color, width: e.width || 2.5 })).sort((u, v) => u.z - v.z);
      const sf = FL.clamp(st.scale, 0.78, 1.38);
      for (const seg of drawList) {
        const dn = FL.clamp((seg.z + 1.45) / 2.9, 0, 1);
        const a = FL.clamp(0.44 + dn * 0.56 + st.morphFlash * 0.35, 0.36, 1.0);
        const lw = seg.width * (0.82 + dn * 0.4) * sf;
        ctx.beginPath(); ctx.moveTo(seg.a.x, seg.a.y); ctx.lineTo(seg.b.x, seg.b.y);
        ctx.strokeStyle = FL.hexToRgba(seg.color, a * 0.25); ctx.lineWidth = lw * 3.4; ctx.stroke();
        ctx.strokeStyle = FL.hexToRgba(seg.color, a); ctx.lineWidth = lw; ctx.stroke();
        if (dn > 0.3) { ctx.strokeStyle = `rgba(255,255,255,${(0.55 + dn * 0.35).toFixed(2)})`; ctx.lineWidth = Math.max(1, lw * 0.32); ctx.stroke(); }
      }

      const sNodes = m.nodes.map((n) => ({ ...n, pt: pVerts[n.v] })).sort((u, v) => u.pt.z - v.pt.z);
      for (const n of sNodes) {
        const dn = FL.clamp((n.pt.z + 1.45) / 2.9, 0, 1);
        const r = n.r * (0.82 + dn * 0.35) * sf;
        if (n.label) {
          ctx.fillStyle = "rgba(6,9,16,0.9)"; ctx.beginPath(); ctx.arc(n.pt.x, n.pt.y, r, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = n.color; ctx.lineWidth = 2.6 * sf; ctx.stroke();
          ctx.font = `700 ${Math.round(FL.clamp(r*1.1, 11, 16))}px ui-monospace, sans-serif`;
          ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(n.label, n.pt.x, n.pt.y + 0.5);
        } else {
          ctx.fillStyle = n.color; ctx.beginPath(); ctx.arc(n.pt.x, n.pt.y, r, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(n.pt.x, n.pt.y, r*0.48, 0, Math.PI*2); ctx.fill();
        }
      }

      if (m.orbitals) {
        m.orbitals.forEach((orb, idx) => {
          for (let eIdx = 0; eIdx < 2; eIdx++) {
            const ang = st.orbitTime * (1.7 + idx * 0.38) + eIdx * Math.PI + idx;
            const raw = FL.mat3Vec(orb.mTilt, Math.cos(ang)*orb.rx, 0, Math.sin(ang)*orb.rz);
            const l = Math.hypot(...raw) || 1;
            const pt = proj(raw[0] + raw[0]/l*0.45*exp, raw[1] + orb.expY*exp, raw[2] + raw[2]/l*0.45*exp);
            ctx.fillStyle = orb.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, 7.5*sf, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.8*sf, 0, Math.PI*2); ctx.fill();
          }
        });
      }
      if (m.planetTilt) {
        const ang = st.orbitTime * 0.95, mr = 1.48 + exp * 0.48;
        const mp = FL.mat3Vec(m.planetTilt, Math.cos(ang)*mr, 0.08, Math.sin(ang)*mr);
        const pt = proj(...mp);
        ctx.fillStyle = "#39ff14"; ctx.beginPath(); ctx.arc(pt.x, pt.y, 7*sf, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.2*sf, 0, Math.PI*2); ctx.fill();
      }

      FL.drawPillLabel(ctx, cx, Math.min(st.h - 32, cy + hudR + 24), `0${st.modelIdx + 1} / ${m.name}  ·  ${st.scale.toFixed(2)}×  ·  Explode ${Math.round(exp * 100)}%`, m.accent);
      ctx.restore();
    },

    onPointerDown(x, y) { FL.sound.init(); st.mouseDrag = true; st.lastMouse = { x, y }; return true; },
    onPointerMove(x, y) {
      if (!st.mouseDrag) return;
      const dx = x - st.lastMouse.x, dy = y - st.lastMouse.y;
      st.lastMouse = { x, y };
      const sens = 4.6 / Math.min(st.w, st.h);
      st.rot = FL.mat3Orthonormalize(FL.mat3Mul(FL.mat3AxisAngle(1, 0, 0, -dy * sens), FL.mat3Mul(FL.mat3AxisAngle(0, 1, 0, dx * sens), st.rot)));
      st.angVelY = dx * 0.04; st.angVelX = -dy * 0.04;
    },
    onPointerUp() { st.mouseDrag = false; },
    onWheel(deltaY) { st.targetScale = FL.clamp(st.targetScale - Math.sign(deltaY) * 0.1, 0.45, 2.2); },
    onKeyDown(k) {
      const i = parseInt(k, 10) - 1;
      if (i >= 0 && i < MODELS.length) selectModel(i);
      else if (k.toLowerCase() === "e") { st.targetExplode = st.targetExplode < 0.5 ? 1 : 0; FL.sound.playHoloExplode(st.targetExplode > 0.5); }
    }
  });
})(window);
