/* ============================================================================
 * Physik-Gestenlabor — Core Utilities, Themes, 3D Math, One-Euro Filter & Audio
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});

  // --------------------------------------------------------------------------
  // 1. Neutral Smartboard Themes (Dunkel & Hell)
  // --------------------------------------------------------------------------
  PL.THEMES = {
    dark: {
      id: "dark",
      label: "Neutral Dunkel",
      bgInner: "#191f2a",
      bgOuter: "#10141c",
      gridMinor: "rgba(255, 255, 255, 0.032)",
      gridMajor: "rgba(255, 255, 255, 0.072)",
      gridAxis: "rgba(255, 255, 255, 0.14)",
      text: "#f1f5f9",
      textMuted: "rgba(226, 232, 240, 0.72)",
      textDim: "rgba(226, 232, 240, 0.45)",
      pillBg: "rgba(15, 20, 29, 0.84)",
      pillBorder: "rgba(255, 255, 255, 0.16)",
      // Hand-Darstellung (transparente Hand-Silhouette + klare Glieder & Gelenke)
      handPalmFill: "rgba(226, 232, 240, 0.11)",
      handPalmStroke: "rgba(226, 232, 240, 0.34)",
      handFingerFill: "rgba(226, 232, 240, 0.17)",
      handBone: "rgba(255, 255, 255, 0.50)",
      handBonePinch: "rgba(186, 230, 253, 0.85)",
      handJoint: "rgba(255, 255, 255, 0.94)",
      handJointStroke: "rgba(15, 23, 42, 0.72)",
      handTip: "#ffffff",
      handRing: "rgba(255, 255, 255, 0.90)",
      handRingFill: "rgba(56, 189, 248, 0.28)",
      // Physik-Farben (hoher Kontrast auf Neutral-Dunkel)
      pos: "#fb7185",
      posCore: "#ffe4e6",
      posGlow: "rgba(251, 113, 133, 0.34)",
      neg: "#38bdf8",
      negCore: "#e0f2fe",
      negGlow: "rgba(56, 189, 248, 0.34)",
      fieldLine: "rgba(226, 232, 240, 0.62)",
      fieldArrow: "rgba(241, 245, 249, 0.82)",
      equip: "rgba(148, 163, 184, 0.28)",
      vector: "#34d399",
      force: "#f97316",
      accent: "#38bdf8",
      amber: "#fbbf24",
      violet: "#a78bfa",
      emerald: "#34d399",
      ray1: "#fbbf24",
      ray2: "#38bdf8",
      ray3: "#34d399",
      glassFill: "rgba(125, 211, 252, 0.15)",
      glassStroke: "rgba(186, 230, 253, 0.78)",
      wavePos: [56, 189, 248],   // Wellenberg (Cyan)
      waveNeg: [249, 115, 22],   // Wellental (Warm-Orange)
      waveBg: [18, 22, 30]
    },
    light: {
      id: "light",
      label: "Neutral Hell",
      bgInner: "#f8fafc",
      bgOuter: "#eaeef4",
      gridMinor: "rgba(15, 23, 42, 0.04)",
      gridMajor: "rgba(15, 23, 42, 0.09)",
      gridAxis: "rgba(15, 23, 42, 0.2)",
      text: "#0f172a",
      textMuted: "rgba(15, 23, 42, 0.72)",
      textDim: "rgba(15, 23, 42, 0.48)",
      pillBg: "rgba(255, 255, 255, 0.9)",
      pillBorder: "rgba(15, 23, 42, 0.16)",
      // Hand-Darstellung auf Neutral-Hell (edles halbtransparentes Schiefergrau)
      handPalmFill: "rgba(15, 23, 42, 0.08)",
      handPalmStroke: "rgba(15, 23, 42, 0.30)",
      handFingerFill: "rgba(15, 23, 42, 0.13)",
      handBone: "rgba(15, 23, 42, 0.50)",
      handBonePinch: "rgba(2, 132, 199, 0.88)",
      handJoint: "rgba(15, 23, 42, 0.90)",
      handJointStroke: "rgba(255, 255, 255, 0.88)",
      handTip: "#0f172a",
      handRing: "rgba(15, 23, 42, 0.88)",
      handRingFill: "rgba(2, 132, 199, 0.22)",
      // Physik-Farben (kräftig & kontrastreich auf Neutral-Hell)
      pos: "#dc2626",
      posCore: "#ffffff",
      posGlow: "rgba(220, 38, 38, 0.22)",
      neg: "#0284c7",
      negCore: "#ffffff",
      negGlow: "rgba(2, 132, 199, 0.22)",
      fieldLine: "rgba(30, 41, 59, 0.62)",
      fieldArrow: "rgba(15, 23, 42, 0.86)",
      equip: "rgba(71, 85, 105, 0.28)",
      vector: "#059669",
      force: "#ea580c",
      accent: "#0284c7",
      amber: "#d97706",
      violet: "#7c3aed",
      emerald: "#059669",
      ray1: "#d97706",
      ray2: "#0284c7",
      ray3: "#059669",
      glassFill: "rgba(2, 132, 199, 0.12)",
      glassStroke: "rgba(3, 105, 161, 0.78)",
      wavePos: [2, 132, 199],    // Wellenberg (Tiefblau)
      waveNeg: [234, 88, 12],    // Wellental (Kräftig-Orange)
      waveBg: [243, 245, 249]
    }
  };

  // --------------------------------------------------------------------------
  // 2. Mathe-, Formatier- & Zeichen-Helfer
  // --------------------------------------------------------------------------
  PL.clamp = function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  };

  PL.lerp = function lerp(a, b, t) {
    return a + (b - a) * t;
  };

  PL.dist2D = function dist2D(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  };

  PL.fmt = function fmt(value, decimals = 1) {
    if (!Number.isFinite(value)) return "∞";
    return value.toFixed(decimals).replace(".", ",");
  };

  PL.hexToRgba = function hexToRgba(hex, alpha) {
    const a = PL.clamp(alpha, 0, 1).toFixed(3);
    if (hex && hex.startsWith("#") && hex.length === 7) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
    return hex || `rgba(148, 163, 184, ${a})`;
  };

  PL.drawNeutralBackdrop = function drawNeutralBackdrop(ctx, w, h, theme, showGrid) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.46, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    grad.addColorStop(0, theme.bgInner);
    grad.addColorStop(1, theme.bgOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (!showGrid) return;

    const minor = 32;
    const major = minor * 5;
    const cx = Math.round(w * 0.5);
    const cy = Math.round(h * 0.5);

    ctx.save();
    ctx.lineWidth = 1;

    // Feines neutrales Messraster
    ctx.strokeStyle = theme.gridMinor;
    ctx.beginPath();
    for (let x = cx % minor; x < w; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = cy % minor; y < h; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Grobes Raster
    ctx.strokeStyle = theme.gridMajor;
    ctx.beginPath();
    for (let x = cx % major; x < w; x += major) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = cy % major; y < h; y += major) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Dezentes Mittelachsen-Kreuz
    ctx.strokeStyle = theme.gridAxis;
    ctx.beginPath();
    ctx.moveTo(cx + 0.5, 0);
    ctx.lineTo(cx + 0.5, h);
    ctx.moveTo(0, cy + 0.5);
    ctx.lineTo(w, cy + 0.5);
    ctx.stroke();

    ctx.restore();
  };

  PL.drawArrow = function drawArrow(ctx, x1, y1, x2, y2, color, {
    width = 2.4,
    headLen = 10,
    dashed = false,
    label = "",
    labelColor = null,
    theme = null
  } = {}) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;

    const ux = dx / len;
    const uy = dy / len;
    const hl = Math.min(headLen, len * 0.45);
    const hw = hl * 0.48;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dashed) ctx.setLineDash([6, 5]);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - ux * hl * 0.65, y2 - uy * hl * 0.65);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * hl - uy * hw, y2 - uy * hl + ux * hw);
    ctx.lineTo(x2 - ux * hl + uy * hw, y2 - uy * hl - ux * hw);
    ctx.closePath();
    ctx.fill();

    if (label) {
      const lx = x2 + ux * 12;
      const ly = y2 + uy * 12;
      ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (theme) {
        ctx.fillStyle = theme.bgInner;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = theme.bgInner;
        ctx.strokeText(label, lx, ly);
      }
      ctx.fillStyle = labelColor || color;
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  };

  PL.drawPillLabel = function drawPillLabel(ctx, cx, cy, text, theme, accentColor = null) {
    ctx.save();
    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    const tw = ctx.measureText(text).width;
    const padX = 9;
    const w = tw + padX * 2;
    const h = 22;
    const x = cx - w * 0.5;
    const y = cy - h * 0.5;

    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = accentColor ? PL.hexToRgba(accentColor, 0.62) : theme.pillBorder;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor || theme.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // 2b. Physikalische Spektralfarben (Wellenlänge nm -> RGB) & Pinch-Regler
  // --------------------------------------------------------------------------
  PL.wavelengthToHex = function wavelengthToHex(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 380) {
      // UV-Bereich: leuchtendes Ultraviolett
      r = 0.62; g = 0.34; b = 1.0;
    } else if (nm < 440) {
      r = -(nm - 440) / (440 - 380); g = 0; b = 1;
    } else if (nm < 490) {
      r = 0; g = (nm - 440) / (490 - 440); b = 1;
    } else if (nm < 510) {
      r = 0; g = 1; b = -(nm - 510) / (510 - 490);
    } else if (nm < 580) {
      r = (nm - 510) / (580 - 510); g = 1; b = 0;
    } else if (nm < 645) {
      r = 1; g = -(nm - 645) / (645 - 580); b = 0;
    } else if (nm <= 760) {
      r = 1; g = 0; b = 0;
    } else {
      r = 0.72; g = 0.14; b = 0.14;
    }
    const toHex = (c) => Math.round(PL.clamp(c, 0, 1) * 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  // Einheitlicher, Pinch- und Touch-optimierter Labor-Schieberegler auf dem Canvas
  PL.hitTestSlider = function hitTestSlider(pt, s, pad = 26) {
    return (
      pt.x >= s.x - pad &&
      pt.x <= s.x + s.w + pad &&
      pt.y >= s.y - pad &&
      pt.y <= s.y + pad
    );
  };

  PL.sliderValueFromX = function sliderValueFromX(x, s) {
    const t = PL.clamp((x - s.x) / Math.max(1, s.w), 0, 1);
    return s.min + t * (s.max - s.min);
  };

  PL.drawCanvasSlider = function drawCanvasSlider(ctx, s, theme, { hovered = false, grabbed = false } = {}) {
    const t = PL.clamp((s.value - s.min) / Math.max(1e-6, s.max - s.min), 0, 1);
    const kx = s.x + t * s.w;
    const ky = s.y;
    const accent = s.color || theme.accent;

    ctx.save();
    // Hintergrund-Karte für gute Lesbarkeit am Smartboard
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = grabbed ? accent : hovered ? PL.hexToRgba(accent, 0.75) : theme.pillBorder;
    ctx.lineWidth = grabbed ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.roundRect(s.x - 16, ky - 28, s.w + 32, 48, 12);
    ctx.fill();
    ctx.stroke();

    // Label links & Wert rechts
    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    ctx.fillStyle = theme.textMuted;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(s.label, s.x - 6, ky - 14);

    ctx.font = "700 12px ui-monospace, Consolas, monospace";
    ctx.fillStyle = accent;
    ctx.textAlign = "right";
    ctx.fillText(s.valueText || String(s.value), s.x + s.w + 6, ky - 14);

    // Schiene
    const railY = ky + 5;
    if (s.spectrum) {
      const grad = ctx.createLinearGradient(s.x, railY, s.x + s.w, railY);
      const stops = s.spectrumStops || [
        [0.0, "#7c3aed"],
        [0.2, "#3b82f6"],
        [0.42, "#06b6d4"],
        [0.58, "#22c55e"],
        [0.75, "#eab308"],
        [0.9, "#f97316"],
        [1.0, "#ef4444"]
      ];
      for (const [pos, col] of stops) grad.addColorStop(pos, col);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x, railY);
      ctx.lineTo(s.x + s.w, railY);
      ctx.stroke();
    } else {
      ctx.strokeStyle = PL.hexToRgba(theme.text, 0.16);
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x, railY);
      ctx.lineTo(s.x + s.w, railY);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(s.x, railY);
      ctx.lineTo(kx, railY);
      ctx.stroke();
    }

    // Hover-/Pinch-Halo am Reglerknopf
    if (hovered || grabbed) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.setLineDash(grabbed ? [] : [4, 3]);
      ctx.beginPath();
      ctx.arc(kx, railY, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Knopf
    ctx.fillStyle = accent;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(kx, railY, grabbed ? 9.5 : 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // 3. 3D-Matrizen (für das 3D-Lorentzkraft- & Physikmodell-Modul)
  // --------------------------------------------------------------------------
  PL.mat3Identity = function () {
    return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  };

  PL.mat3Mul = function (a, b) {
    return [
      a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
      a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
      a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]
    ];
  };

  PL.mat3AxisAngle = function (ax, ay, az, theta) {
    const len = Math.hypot(ax, ay, az) || 1;
    const x = ax / len, y = ay / len, z = az / len;
    const c = Math.cos(theta), s = Math.sin(theta), t = 1 - c;
    return [
      t * x * x + c,     t * x * y - s * z, t * x * z + s * y,
      t * x * y + s * z, t * y * y + c,     t * y * z - s * x,
      t * x * z - s * y, t * y * z + s * x, t * z * z + c
    ];
  };

  PL.mat3Orthonormalize = function (m) {
    let x0 = m[0], x1 = m[3], x2 = m[6];
    let xl = Math.hypot(x0, x1, x2) || 1;
    x0 /= xl; x1 /= xl; x2 /= xl;
    let y0 = m[1], y1 = m[4], y2 = m[7];
    const dot = x0 * y0 + x1 * y1 + x2 * y2;
    y0 -= dot * x0; y1 -= dot * x1; y2 -= dot * x2;
    let yl = Math.hypot(y0, y1, y2) || 1;
    y0 /= yl; y1 /= yl; y2 /= yl;
    const z0 = x1 * y2 - x2 * y1;
    const z1 = x2 * y0 - x0 * y2;
    const z2 = x0 * y1 - x1 * y0;
    return [x0, y0, z0, x1, y1, z1, x2, y2, z2];
  };

  PL.mat3Vec = function (m, x, y, z) {
    return {
      x: m[0] * x + m[1] * y + m[2] * z,
      y: m[3] * x + m[4] * y + m[5] * z,
      z: m[6] * x + m[7] * y + m[8] * z
    };
  };

  PL.mat3ToEulerDeg = function (m) {
    const sy = Math.hypot(m[0], m[3]);
    const rx = Math.atan2(m[7], m[8]) * (180 / Math.PI);
    const ry = Math.atan2(-m[6], sy) * (180 / Math.PI);
    const rz = Math.atan2(m[3], m[0]) * (180 / Math.PI);
    return { x: Math.round(rx), y: Math.round(ry), z: Math.round(rz) };
  };

  // --------------------------------------------------------------------------
  // 4. One-Euro Adaptive Filter (Jitter-freie Hand-Positionen für Smartboards)
  // --------------------------------------------------------------------------
  class LowPassFilter {
    constructor() {
      this.y = 0;
      this.s = 0;
      this.initialized = false;
    }
    filter(value, alpha) {
      if (!this.initialized) {
        this.initialized = true;
        this.s = value;
      } else {
        this.s = alpha * value + (1 - alpha) * this.s;
      }
      this.y = value;
      return this.s;
    }
  }

  class OneEuroFilter {
    constructor(minCutoff = 1.8, beta = 0.04, dCutoff = 1.0) {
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

  PL.OneEuroFilter = OneEuroFilter;

  // --------------------------------------------------------------------------
  // 5. Dezente Didaktische Audio-Engine (z.B. stehende Welle / Klicks)
  // --------------------------------------------------------------------------
  class PhysicsAudio {
    constructor() {
      this.enabled = false;
      this.ctx = null;
      this.waveOsc = null;
      this.waveGain = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (this.enabled) {
        this.ensureContext();
        this.playTick(520, 0.05);
      } else {
        this.stopWaveTone();
      }
    }

    playTick(freq = 480, dur = 0.07) {
      if (!this.enabled || !this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    updateWaveTone(freqHz, amplitude01) {
      if (!this.enabled || amplitude01 < 0.05) {
        this.stopWaveTone();
        return;
      }
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime;
      if (!this.waveOsc) {
        this.waveOsc = this.ctx.createOscillator();
        this.waveGain = this.ctx.createGain();
        this.waveOsc.type = "sine";
        this.waveOsc.frequency.setValueAtTime(PL.clamp(freqHz, 110, 1200), now);
        this.waveGain.gain.setValueAtTime(0.0001, now);
        this.waveOsc.connect(this.waveGain);
        this.waveGain.connect(this.ctx.destination);
        this.waveOsc.start(now);
      }
      this.waveOsc.frequency.setTargetAtTime(PL.clamp(freqHz, 110, 1200), now, 0.04);
      this.waveGain.gain.setTargetAtTime(PL.clamp(amplitude01, 0, 1) * 0.075, now, 0.05);
    }

    stopWaveTone() {
      if (this.waveGain && this.ctx) {
        const now = this.ctx.currentTime;
        try {
          this.waveGain.gain.setTargetAtTime(0.0001, now, 0.03);
        } catch (_) {}
      }
      if (this.waveOsc) {
        const osc = this.waveOsc;
        this.waveOsc = null;
        this.waveGain = null;
        setTimeout(() => {
          try { osc.stop(); osc.disconnect(); } catch (_) {}
        }, 90);
      }
    }
  }

  PL.audio = new PhysicsAudio();
})(window);
