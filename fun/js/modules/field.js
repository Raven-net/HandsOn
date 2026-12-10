/* ============================================================================
 * Fun-Modul 3: Force Field (1.400 Partikel, Gravitation, Wirbel & Plasma-Bogen)
 * - Offene Hand: Schutzschild · Faust: Schwarzes Loch · Pinch: Galaxie-Wirbel
 * - 2 Hände nah: Elektrischer Plasma-Lichtbogen · Snap / Pulse: Supernova!
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});

  const COUNT = 1400;
  const PALETTES = [
    { id: "cosmos", name: "Cosmos", buckets: ["#38bdf8", "#93c5fd", "#ffd296", "#ffffff"], arcOuter: "#7dd3fc", arcCore: "#ffffff", well: "#ffba66", shield: "#7dd3fc" },
    { id: "plasma", name: "Plasma", buckets: ["#a855f7", "#e879f9", "#67e8f9", "#ffffff"], arcOuter: "#c084fc", arcCore: "#ffffff", well: "#f0abfc", shield: "#67e8f9" },
    { id: "solar",  name: "Solar",  buckets: ["#ea580c", "#f59e0b", "#fde68a", "#ffffff"], arcOuter: "#fb923c", arcCore: "#fff7ed", well: "#f97316", shield: "#fde047" },
    { id: "matrix", name: "Matrix", buckets: ["#059669", "#34d399", "#99f6e4", "#ffffff"], arcOuter: "#34d399", arcCore: "#ecfdf5", well: "#2dd4bf", shield: "#6ee7b7" }
  ];

  const st = {
    initialized: false,
    palIdx: 0,
    px: new Float32Array(COUNT), py: new Float32Array(COUNT),
    vx: new Float32Array(COUNT), vy: new Float32Array(COUNT),
    ox: new Float32Array(COUNT), oy: new Float32Array(COUNT),
    en: new Float32Array(COUNT), seed: new Float32Array(COUNT),
    arcEnergy: 0,
    ptrActive: false, ptrDown: false, ptrKind: "gravity",
    ptrPos: { x: 0, y: 0 }, ptrVel: { x: 0, y: 0 },
    w: 1280, h: 720
  };

  function initParticles(w, h) {
    st.w = w; st.h = h;
    for (let i = 0; i < COUNT; i++) {
      let x, y;
      if (i < COUNT * 0.45) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.pow(Math.random(), 0.7) * Math.min(w, h) * 0.45;
        x = w * 0.5 + Math.cos(a) * r * (w / Math.max(1, h)) * 0.72;
        y = h * 0.5 + Math.sin(a) * r;
      } else {
        x = Math.random() * w;
        y = Math.random() * h;
      }
      st.px[i] = st.ox[i] = x;
      st.py[i] = st.oy[i] = y;
      st.vx[i] = (Math.random() - 0.5) * 18;
      st.vy[i] = (Math.random() - 0.5) * 18;
      st.en[i] = Math.random() * 0.25;
      st.seed[i] = Math.random();
    }
    st.initialized = true;
  }

  function triggerPulse(origin = null) {
    if (!st.initialized) initParticles(st.w, st.h);
    const ox = origin ? origin.x : st.w * 0.5;
    const oy = origin ? origin.y : st.h * 0.5;
    const pal = PALETTES[st.palIdx];
    for (let i = 0; i < COUNT; i++) {
      const dx = st.px[i] - ox, dy = st.py[i] - oy, d = Math.hypot(dx, dy) || 1;
      const fall = 1 / (1 + d / 320);
      const imp = (380 + 620 * fall) * (0.8 + Math.random() * 0.4);
      st.vx[i] += (dx / d) * imp;
      st.vy[i] += (dy / d) * imp;
      st.en[i] = Math.min(1, st.en[i] + 0.65 + 0.35 * fall);
    }
    FL.fx.addRipple(ox, oy, Math.max(st.w, st.h) * 0.58, pal.arcOuter, 0.85);
    FL.fx.addFlash(ox, oy, 50, pal.arcOuter, 0.88, 3.6);
    FL.sound.playShockwave();
  }

  FL.registerModule({
    id: "field",
    name: "Force Field",
    short: "Force Field",
    tag: "Partikel-Physik",
    accent: "#c084fc",
    desc: "1.400 leuchtende Partikel mit Handfeldern steuern: Offene Hand stößt ab, Faust = Schwarzes Loch, Pinch = Wirbel, 2 Hände = Plasma-Bogen.",

    init(w, h) { initParticles(w, h); },

    resize(w, h, prevW, prevH) {
      st.w = w; st.h = h;
      if (st.initialized && prevW > 0 && prevH > 0) {
        const sx = w / prevW, sy = h / prevH;
        for (let i = 0; i < COUNT; i++) { st.px[i] *= sx; st.py[i] *= sy; st.ox[i] *= sx; st.oy[i] *= sy; }
      }
    },

    reset(w, h) { initParticles(w, h); FL.sound.playHoloSwitch(); },

    getGestures() {
      return [
        { key: "Offene Hand", val: "Schutzschild (Partikel wegdrücken)" },
        { key: "Faust / Pinch", val: "Schwarzes Loch bzw. Galaxie-Wirbel" },
        { key: "2 Hände / Snap", val: "Plasma-Lichtbogen · Supernova-Pulse" }
      ];
    },

    getDockItems() {
      return [
        ...PALETTES.map((p, idx) => ({
          id: `fld-p-${p.id}`,
          label: p.name,
          active: st.palIdx === idx,
          action: () => { st.palIdx = idx; FL.sound.playHoloSwitch(); }
        })),
        { sep: true },
        {
          id: "fld-mode",
          label: `Touch: ${st.ptrKind === "gravity" ? "Schwarzes Loch" : "Wirbel"}`,
          active: true,
          action: () => { st.ptrKind = st.ptrKind === "gravity" ? "vortex" : "gravity"; }
        },
        { id: "fld-pulse", label: "Supernova Pulse", active: false, warn: true, action: () => triggerPulse() },
        { id: "fld-reset", label: "Reset", active: false, action: (w, h) => { initParticles(w, h); FL.sound.playHoloSwitch(); } }
      ];
    },

    onSnap(origin) { triggerPulse(origin); },

    update(dt, nowMs, hands, w, h) {
      st.w = w; st.h = h;
      if (!st.initialized) initParticles(w, h);
      const t = nowMs * 0.00055;

      const emitters = [];
      for (const hand of hands) {
        if (!hand.present || hand.hoveringUI) continue;
        const kind = hand.activePinch ? "vortex" : hand.openness <= 0.25 ? "gravity" : "repel";
        const pos = hand.activePinch ? hand.pinchPos : hand.palmCenter;
        emitters.push({ x: pos.x, y: pos.y, vx: hand.palmVel.x, vy: hand.palmVel.y, kind, radius: FL.clamp(hand.handScale * 2.1, 140, 290) });
      }
      if (emitters.length === 0 && st.ptrActive) {
        const k = st.ptrDown ? st.ptrKind : "repel";
        emitters.push({ x: st.ptrPos.x, y: st.ptrPos.y, vx: st.ptrVel.x, vy: st.ptrVel.y, kind: k, radius: k === "repel" ? 185 : 275 });
        st.ptrVel.x *= Math.exp(-10 * dt); st.ptrVel.y *= Math.exp(-10 * dt);
      }

      const h0 = hands[0], h1 = hands[1];
      let arcA = null, arcB = null, arcLenSq = 1;
      if (h0.present && h1.present) {
        const dA = FL.dist2D(h0.palmCenter, h1.palmCenter);
        if (dA < w * 0.42 && dA > 28) {
          arcA = h0.palmCenter; arcB = h1.palmCenter; arcLenSq = dA * dA;
          st.arcEnergy = Math.min(1, st.arcEnergy + dt * 4.5);
        } else st.arcEnergy = Math.max(0, st.arcEnergy - dt * 4);
      } else st.arcEnergy = Math.max(0, st.arcEnergy - dt * 4);

      const damp = Math.exp(-2.15 * dt), retK = 0.52 * dt, enDec = Math.exp(-2.4 * dt);
      for (let i = 0; i < COUNT; i++) {
        let x = st.px[i], y = st.py[i], vx = st.vx[i], vy = st.vy[i], e = st.en[i] * enDec;
        vx += (st.ox[i] - x) * retK + Math.sin(y * 0.008 + t) * 14 * dt;
        vy += (st.oy[i] - y) * retK + Math.cos(x * 0.008 - t * 1.1) * 14 * dt;

        for (const em of emitters) {
          const dx = x - em.x, dy = y - em.y, dSq = dx * dx + dy * dy;
          const maxR = em.kind === "gravity" ? em.radius * 1.9 : em.radius * 1.35;
          if (dSq > maxR * maxR || dSq < 1) continue;
          const d = Math.sqrt(dSq), nx = dx / d, ny = dy / d, norm = 1 - d / maxR;
          if (em.kind === "repel") {
            const push = norm * norm * 1650 * dt;
            vx += nx * push + em.vx * norm * 2.4 * dt;
            vy += ny * push + em.vy * norm * 2.4 * dt;
            e = Math.min(1, e + norm * 0.45);
          } else if (em.kind === "gravity") {
            const pull = (260 + norm * 1480) * dt, sw = norm * 680 * dt;
            if (d < 22) { vx += (-ny * 520 + nx * 180) * dt; vy += (nx * 520 + ny * 180) * dt; }
            else { vx += -nx * pull - ny * sw; vy += -ny * pull + nx * sw; }
            e = Math.min(1, e + norm * 0.55);
          } else {
            const rErr = (95 - d) * 4.2 * norm * dt, tang = (340 + norm * 1250) * dt;
            vx += nx * rErr - ny * tang; vy += ny * rErr + nx * tang;
            e = Math.min(1, e + norm * 0.52);
          }
        }

        if (arcA && arcB) {
          const abx = arcB.x - arcA.x, aby = arcB.y - arcA.y;
          const pr = FL.clamp(((x - arcA.x) * abx + (y - arcA.y) * aby) / arcLenSq, 0, 1);
          const adx = x - (arcA.x + abx * pr), ady = y - (arcA.y + aby * pr), adSq = adx * adx + ady * ady;
          if (adSq < 130 * 130 && adSq > 1) {
            const ad = Math.sqrt(adSq), af = 1 - ad / 130;
            vx += (-adx / ad * 320 + (Math.random() - 0.5) * 240) * af * dt;
            vy += (-ady / ad * 320 + (Math.random() - 0.5) * 240) * af * dt;
            e = Math.min(1, e + af * 0.72);
          }
        }

        vx *= damp; vy *= damp; x += vx * dt; y += vy * dt;
        if (x < 4) { x = 4; vx = Math.abs(vx) * 0.6; } else if (x > w - 4) { x = w - 4; vx = -Math.abs(vx) * 0.6; }
        if (y < 4) { y = 4; vy = Math.abs(vy) * 0.6; } else if (y > h - 4) { y = h - 4; vy = -Math.abs(vy) * 0.6; }
        st.px[i] = x; st.py[i] = y; st.vx[i] = vx; st.vy[i] = vy; st.en[i] = e;
      }
    },

    render(ctx, nowMs, hands) {
      const pal = PALETTES[st.palIdx];
      const buckets = [[], [], [], []];
      for (let i = 0; i < COUNT; i++) {
        if (st.en[i] > 0.85 && st.seed[i] > 0.45) buckets[3].push(i);
        else if (st.en[i] > 0.45 || st.seed[i] > 0.72) buckets[2].push(i);
        else if (st.seed[i] > 0.36) buckets[1].push(i);
        else buckets[0].push(i);
      }

      ctx.save();
      ctx.lineCap = "round";
      const alphas = [0.58, 0.74, 0.86, 0.96], widths = [1.5, 1.7, 1.9, 2.2];
      for (let b = 0; b < 4; b++) {
        if (buckets[b].length === 0) continue;
        ctx.strokeStyle = FL.hexToRgba(pal.buckets[b], alphas[b]);
        ctx.lineWidth = widths[b];
        ctx.beginPath();
        for (const i of buckets[b]) {
          const x = st.px[i], y = st.py[i], vx = st.vx[i], vy = st.vy[i];
          if (vx * vx + vy * vy > 900) { ctx.moveTo(x - vx * 0.032, y - vy * 0.032); ctx.lineTo(x, y); }
          else { ctx.moveTo(x, y); ctx.lineTo(x + 1, y + 1); }
        }
        ctx.stroke();
      }

      // Plasma-Lichtbogen zwischen 2 Händen
      if (st.arcEnergy > 0.05 && hands[0].present && hands[1].present) {
        const a = hands[0].palmCenter, b = hands[1].palmCenter;
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (let bolt = 0; bolt < 2; bolt++) {
          ctx.beginPath();
          for (let i = 0; i <= 20; i++) {
            const u = i / 20, jit = (Math.random() - 0.5) * (bolt === 0 ? 32 : 20) * Math.sin(u * Math.PI);
            const x = a.x + dx * u + nx * jit, y = a.y + dy * u + ny * jit;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = FL.hexToRgba(pal.arcOuter, 0.36 * st.arcEnergy); ctx.lineWidth = bolt === 0 ? 8 : 4.5; ctx.stroke();
          ctx.strokeStyle = FL.hexToRgba(pal.arcCore, 0.92 * st.arcEnergy); ctx.lineWidth = 1.6; ctx.stroke();
        }
      }
      ctx.restore();
    },

    onPointerDown(x, y) { FL.sound.init(); st.ptrActive = true; st.ptrDown = true; st.ptrPos = { x, y }; return true; },
    onPointerMove(x, y) {
      st.ptrActive = true;
      st.ptrVel = { x: (x - st.ptrPos.x) * 24, y: (y - st.ptrPos.y) * 24 };
      st.ptrPos = { x, y };
    },
    onPointerUp() { st.ptrDown = false; },
    onKeyDown(k) {
      const i = parseInt(k, 10) - 1;
      if (i >= 0 && i < PALETTES.length) st.palIdx = i;
      else if (k === " ") triggerPulse();
    }
  });
})(window);
