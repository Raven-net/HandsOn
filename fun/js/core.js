/* ============================================================================
 * Fun — Spatial Hand Lab: Core, Modul-Registry, Mathe, 3D, One-Euro & Effekte
 * Erweiterbar: Neue Module rufen einfach FunLab.registerModule({ id, ... }) auf!
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});
  FL.modules = FL.modules || {};
  FL.moduleOrder = FL.moduleOrder || [];

  // Plug-in Modul-Registrierung (ermöglicht problemloses Hinzufügen neuer Fun-Module!)
  FL.registerModule = function registerModule(mod) {
    if (!mod || !mod.id) return;
    if (!FL.modules[mod.id]) {
      FL.moduleOrder.push(mod.id);
    }
    FL.modules[mod.id] = mod;
  };

  // --------------------------------------------------------------------------
  // 1. Mathe-, Farb- & Geometrie-Helfer
  // --------------------------------------------------------------------------
  FL.clamp = function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  };

  FL.lerp = function lerp(a, b, t) {
    return a + (b - a) * t;
  };

  FL.dist2D = function dist2D(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  };

  FL.hexToRgba = function hexToRgba(hex, alpha) {
    const a = FL.clamp(alpha, 0, 1).toFixed(3);
    if (hex && hex.startsWith("#") && hex.length === 7) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
    return hex || `rgba(255, 255, 255, ${a})`;
  };

  FL.hslToHex = function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  FL.segmentIntersection = function segmentIntersection(p1, p2, p3, p4) {
    const rX = p2.x - p1.x, rY = p2.y - p1.y;
    const sX = p4.x - p3.x, sY = p4.y - p3.y;
    const denom = rX * sY - rY * sX;
    if (Math.abs(denom) < 1e-6) return null;
    const qpx = p3.x - p1.x, qpy = p3.y - p1.y;
    const t = (qpx * sY - qpy * sX) / denom;
    const u = (qpx * rY - qpy * rX) / denom;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return { t, u, x: p3.x + u * sX, y: p3.y + u * sY };
    }
    return null;
  };

  FL.pointToSegmentDistance = function pointToSegmentDistance(p, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return { dist: FL.dist2D(p, a), t: 0 };
    const t = FL.clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq, 0, 1);
    return { dist: Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy)), t };
  };

  // --------------------------------------------------------------------------
  // 2. 3D-Matrizen (für 3D Hologram & künftige 3D-Fun-Module)
  // --------------------------------------------------------------------------
  FL.mat3Identity = () => [1, 0, 0, 0, 1, 0, 0, 0, 1];

  FL.mat3Mul = (a, b) => [
    a[0]*b[0] + a[1]*b[3] + a[2]*b[6], a[0]*b[1] + a[1]*b[4] + a[2]*b[7], a[0]*b[2] + a[1]*b[5] + a[2]*b[8],
    a[3]*b[0] + a[4]*b[3] + a[5]*b[6], a[3]*b[1] + a[4]*b[4] + a[5]*b[7], a[3]*b[2] + a[4]*b[5] + a[5]*b[8],
    a[6]*b[0] + a[7]*b[3] + a[8]*b[6], a[6]*b[1] + a[7]*b[4] + a[8]*b[7], a[6]*b[2] + a[7]*b[5] + a[8]*b[8]
  ];

  FL.mat3AxisAngle = (ax, ay, az, theta) => {
    const len = Math.hypot(ax, ay, az);
    if (len < 1e-6 || Math.abs(theta) < 1e-6) return FL.mat3Identity();
    const x = ax / len, y = ay / len, z = az / len;
    const c = Math.cos(theta), s = Math.sin(theta), t = 1 - c;
    return [
      t*x*x + c,   t*x*y - s*z, t*x*z + s*y,
      t*x*y + s*z, t*y*y + c,   t*y*z - s*x,
      t*x*z - s*y, t*y*z + s*x, t*z*z + c
    ];
  };

  FL.mat3Orthonormalize = (m) => {
    let c0x = m[0], c0y = m[3], c0z = m[6];
    const l0 = Math.hypot(c0x, c0y, c0z) || 1;
    c0x /= l0; c0y /= l0; c0z /= l0;
    let c1x = m[1], c1y = m[4], c1z = m[7];
    const dot = c0x*c1x + c0y*c1y + c0z*c1z;
    c1x -= dot*c0x; c1y -= dot*c0y; c1z -= dot*c0z;
    const l1 = Math.hypot(c1x, c1y, c1z) || 1;
    c1x /= l1; c1y /= l1; c1z /= l1;
    return [c0x, c1x, c0y*c1z - c0z*c1y, c0y, c1y, c0z*c1x - c0x*c1z, c0z, c1z, c0x*c1y - c0y*c1x];
  };

  FL.mat3Vec = (m, x, y, z) => [
    m[0]*x + m[1]*y + m[2]*z,
    m[3]*x + m[4]*y + m[5]*z,
    m[6]*x + m[7]*y + m[8]*z
  ];

  FL.mat3ToEulerDeg = (m) => ({
    x: Math.round(Math.asin(FL.clamp(-m[7], -1, 1)) * (180 / Math.PI)),
    y: Math.round(Math.atan2(m[6], m[8]) * (180 / Math.PI)),
    z: Math.round(Math.atan2(m[1], m[4]) * (180 / Math.PI))
  });

  // --------------------------------------------------------------------------
  // 3. One-Euro Adaptive Filter
  // --------------------------------------------------------------------------
  class LowPassFilter {
    constructor() { this.y = 0; this.s = 0; this.initialized = false; }
    filter(value, alpha) {
      if (!this.initialized) { this.initialized = true; this.s = value; }
      else { this.s = alpha * value + (1 - alpha) * this.s; }
      this.y = value;
      return this.s;
    }
  }

  class OneEuroFilter {
    constructor(minCutoff = 2.0, beta = 0.045, dCutoff = 1.0) {
      this.minCutoff = minCutoff;
      this.beta = beta;
      this.dCutoff = dCutoff;
      this.x = new LowPassFilter();
      this.dx = new LowPassFilter();
      this.lastTime = null;
    }
    alpha(cutoff, dt) {
      const tau = 1.0 / (2 * Math.PI * cutoff);
      return 1.0 / (1.0 + tau / Math.max(dt, 1e-4));
    }
    filter(value, timestampSec) {
      if (this.lastTime === null) {
        this.lastTime = timestampSec;
        this.dx.filter(0, 1);
        return this.x.filter(value, 1);
      }
      const dt = Math.max(timestampSec - this.lastTime, 1 / 240);
      this.lastTime = timestampSec;
      const dValue = (value - this.x.y) / dt;
      const edValue = this.dx.filter(dValue, this.alpha(this.dCutoff, dt));
      const cutoff = this.minCutoff + this.beta * Math.abs(edValue);
      return this.x.filter(value, this.alpha(cutoff, dt));
    }
    reset() {
      this.x.initialized = false;
      this.dx.initialized = false;
      this.lastTime = null;
    }
  }
  FL.OneEuroFilter = OneEuroFilter;

  // --------------------------------------------------------------------------
  // 4. Gemeinsames Effekt-System (Funken, Flashes, Ripples) für alle Fun-Module
  // --------------------------------------------------------------------------
  FL.fx = {
    particles: [],
    flashes: [],
    ripples: [],

    addParticle(p) {
      if (this.particles.length >= 260) this.particles.shift();
      this.particles.push(p);
    },

    addFlash(x, y, r, color, alpha = 0.8, decay = 5.0) {
      this.flashes.push({ x, y, r, alpha, color, decay });
    },

    addRipple(x, y, maxR, color, alpha = 0.78) {
      this.ripples.push({ x, y, r: 16, maxR, alpha, color });
    },

    clear() {
      this.particles.length = 0;
      this.flashes.length = 0;
      this.ripples.length = 0;
    },

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
        const dragPow = Math.pow(p.drag || 0.93, dt * 60);
        p.vx *= dragPow;
        p.vy = p.vy * dragPow + (p.gravity || 0) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        const f = this.flashes[i];
        f.alpha -= dt * (f.decay || 5);
        f.r += dt * 32;
        if (f.alpha <= 0.01) this.flashes.splice(i, 1);
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 6.5) + dt * 60;
        rp.alpha -= dt * 1.65;
        if (rp.alpha <= 0.01 || rp.r >= rp.maxR) this.ripples.splice(i, 1);
      }
    },

    render(ctx) {
      ctx.save();
      for (const rp of this.ripples) {
        ctx.strokeStyle = FL.hexToRgba(rp.color || "#38bdf8", rp.alpha);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const f of this.flashes) {
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(255, 255, 255, ${FL.clamp(f.alpha, 0, 1).toFixed(3)})`);
        grad.addColorStop(0.35, FL.hexToRgba(f.color, FL.clamp(f.alpha * 0.65, 0, 1)));
        grad.addColorStop(1, "rgba(255, 120, 20, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.lineCap = "round";
      for (const p of this.particles) {
        const lf = FL.clamp(p.life / p.maxLife, 0, 1);
        if (p.kind === "needle") {
          const sp = Math.hypot(p.vx, p.vy);
          const dx = sp > 1 ? p.vx / sp : 1;
          const dy = sp > 1 ? p.vy / sp : 0;
          const sl = p.length * (0.45 + 0.55 * lf) * FL.clamp(sp / 240, 0.4, 1.85);
          ctx.strokeStyle = FL.hexToRgba(p.tailColor, lf * 0.85);
          ctx.lineWidth = p.width * 1.45;
          ctx.beginPath();
          ctx.moveTo(p.x - dx * sl, p.y - dy * sl);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.strokeStyle = FL.hexToRgba(lf > 0.45 ? p.hotColor : p.midColor, lf);
          ctx.lineWidth = p.width * 0.85;
          ctx.beginPath();
          ctx.moveTo(p.x - dx * sl * 0.45, p.y - dy * sl * 0.45);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else {
          ctx.fillStyle = FL.hexToRgba(lf > 0.5 ? p.midColor : p.tailColor, lf * 0.9);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.width * (0.5 + 0.5 * lf), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  };

  FL.drawPillLabel = function drawPillLabel(ctx, cx, cy, text, accentColor = null) {
    ctx.save();
    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    const w = ctx.measureText(text).width + 18;
    const h = 22;
    ctx.fillStyle = "rgba(14, 18, 27, 0.86)";
    ctx.strokeStyle = accentColor ? FL.hexToRgba(accentColor, 0.65) : "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(cx - w * 0.5, cy - h * 0.5, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor || "#f1f5f9";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  };

  FL.drawStudioBackdrop = function drawStudioBackdrop(ctx, w, h, showGrid = true) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    grad.addColorStop(0, "#151c2c");
    grad.addColorStop(1, "#090c12");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (!showGrid) return;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.032)";
    ctx.lineWidth = 1;
    const step = 64;
    ctx.beginPath();
    for (let x = step; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = step; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
    ctx.restore();
  };
})(window);
