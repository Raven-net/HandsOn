/* ============================================================================
 * Analysis-Gestenlabor — Core Utilities, Themes, Koordinatensystem, 3D & Audio
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  // --------------------------------------------------------------------------
  // 1. Neutral Smartboard Themes (Dunkel & Hell) — abgestimmt für Mathematik
  // --------------------------------------------------------------------------
  ML.THEMES = {
    dark: {
      id: "dark",
      label: "Neutral Dunkel",
      bgInner: "#182030",
      bgOuter: "#0f141e",
      gridMinor: "rgba(255, 255, 255, 0.036)",
      gridMajor: "rgba(255, 255, 255, 0.082)",
      gridAxis: "rgba(226, 232, 240, 0.34)",
      text: "#f1f5f9",
      textMuted: "rgba(226, 232, 240, 0.74)",
      textDim: "rgba(226, 232, 240, 0.48)",
      pillBg: "rgba(15, 21, 32, 0.88)",
      pillBorder: "rgba(255, 255, 255, 0.15)",
      cardBg: "rgba(17, 23, 35, 0.72)",
      // Hand-Darstellung
      handPalmFill: "rgba(226, 232, 240, 0.11)",
      handPalmStroke: "rgba(226, 232, 240, 0.34)",
      handFingerFill: "rgba(226, 232, 240, 0.17)",
      handBone: "rgba(255, 255, 255, 0.50)",
      handBonePinch: "rgba(186, 230, 253, 0.86)",
      handJoint: "rgba(255, 255, 255, 0.94)",
      handJointStroke: "rgba(15, 23, 42, 0.72)",
      handTip: "#ffffff",
      handRing: "rgba(255, 255, 255, 0.90)",
      handRingFill: "rgba(56, 189, 248, 0.28)",
      // Funktions- & Analysis-Farben (hoher Kontrast auf Dunkel)
      fn: "#38bdf8",        // Hauptfunktion f(x) (Cyan)
      fn2: "#f97316",       // Zweite Funktion g(x) / Sekante (Orange)
      deriv1: "#34d399",    // 1. Ableitung f'(x) / Tangente (Smaragd)
      deriv2: "#a78bfa",    // 2. Ableitung f''(x) / Ortskurve (Violett)
      integral: "#fbbf24",  // Stamm-/Integralfunktion F(x) / Gold
      accent: "#38bdf8",
      amber: "#fbbf24",
      violet: "#a78bfa",
      emerald: "#34d399",
      orange: "#f97316",
      rose: "#fb7185",
      areaPos: "rgba(56, 189, 248, 0.26)",
      areaNeg: "rgba(251, 113, 133, 0.26)",
      areaGreen: "rgba(52, 211, 153, 0.24)",
      areaAmber: "rgba(251, 191, 36, 0.24)"
    },
    light: {
      id: "light",
      label: "Neutral Hell",
      bgInner: "#fafbfd",
      bgOuter: "#e8edf4",
      gridMinor: "rgba(15, 23, 42, 0.045)",
      gridMajor: "rgba(15, 23, 42, 0.10)",
      gridAxis: "rgba(15, 23, 42, 0.42)",
      text: "#0f172a",
      textMuted: "rgba(15, 23, 42, 0.74)",
      textDim: "rgba(15, 23, 42, 0.50)",
      pillBg: "rgba(255, 255, 255, 0.93)",
      pillBorder: "rgba(15, 23, 42, 0.16)",
      cardBg: "rgba(255, 255, 255, 0.78)",
      // Hand-Darstellung auf Hell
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
      // Funktions- & Analysis-Farben (kräftig auf Hell)
      fn: "#0284c7",
      fn2: "#ea580c",
      deriv1: "#059669",
      deriv2: "#7c3aed",
      integral: "#d97706",
      accent: "#0284c7",
      amber: "#d97706",
      violet: "#7c3aed",
      emerald: "#059669",
      orange: "#ea580c",
      rose: "#e11d48",
      areaPos: "rgba(2, 132, 199, 0.18)",
      areaNeg: "rgba(225, 29, 72, 0.18)",
      areaGreen: "rgba(5, 150, 105, 0.18)",
      areaAmber: "rgba(217, 119, 6, 0.18)"
    }
  };

  // --------------------------------------------------------------------------
  // 2. Mathe-, Formatier- & Numerik-Helfer (deutsches Dezimalkomma!)
  // --------------------------------------------------------------------------
  ML.clamp = function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  };

  ML.lerp = function lerp(a, b, t) {
    return a + (b - a) * t;
  };

  ML.dist2D = function dist2D(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  };

  ML.fmt = function fmt(value, decimals = 2) {
    if (!Number.isFinite(value)) return value > 0 ? "+∞" : value < 0 ? "−∞" : "n. def.";
    const cleaned = Math.abs(value) < Math.pow(10, -decimals - 1) ? 0 : value;
    const str = cleaned.toFixed(decimals).replace(".", ",");
    return cleaned < 0 ? str.replace("-", "−") : str;
  };

  ML.fmtSigned = function fmtSigned(value, decimals = 2) {
    if (!Number.isFinite(value)) return "∞";
    const cleaned = Math.abs(value) < Math.pow(10, -decimals - 1) ? 0 : value;
    const absStr = Math.abs(cleaned).toFixed(decimals).replace(".", ",");
    return cleaned < 0 ? `− ${absStr}` : `+ ${absStr}`;
  };

  ML.hexToRgba = function hexToRgba(hex, alpha) {
    const a = ML.clamp(alpha, 0, 1).toFixed(3);
    if (hex && hex.startsWith("#") && hex.length === 7) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
    return hex || `rgba(148, 163, 184, ${a})`;
  };

  ML.numDeriv = function numDeriv(fn, x, h = 1e-4) {
    return (fn(x + h) - fn(x - h)) / (2 * h);
  };

  ML.numDeriv2 = function numDeriv2(fn, x, h = 1e-3) {
    return (fn(x + h) - 2 * fn(x) + fn(x - h)) / (h * h);
  };

  ML.simpson = function simpson(fn, a, b, n = 120) {
    if (Math.abs(b - a) < 1e-12) return 0;
    const steps = n % 2 === 0 ? n : n + 1;
    const h = (b - a) / steps;
    let sum = fn(a) + fn(b);
    for (let i = 1; i < steps; i++) {
      const val = fn(a + i * h);
      if (!Number.isFinite(val)) continue;
      sum += (i % 2 === 0 ? 2 : 4) * val;
    }
    return (sum * h) / 3;
  };

  // Lineares Gleichungssystem (Gauß-Elimination mit Spaltenpivotisierung)
  ML.solveLinearSystem = function solveLinearSystem(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col++) {
      let maxRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
      }
      if (Math.abs(M[maxRow][col]) < 1e-12) return null;
      [M[col], M[maxRow]] = [M[maxRow], M[col]];
      const piv = M[col][col];
      for (let r = col + 1; r < n; r++) {
        const f = M[r][col] / piv;
        for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
      }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let s = M[r][n];
      for (let c = r + 1; c < n; c++) s -= M[r][c] * x[c];
      x[r] = s / M[r][r];
    }
    return x;
  };

  // --------------------------------------------------------------------------
  // 3. Hintergrund, Koordinatensystem & Funktionsplotter
  // --------------------------------------------------------------------------
  ML.drawNeutralBackdrop = function drawNeutralBackdrop(ctx, w, h, theme, showGrid) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    grad.addColorStop(0, theme.bgInner);
    grad.addColorStop(1, theme.bgOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (!showGrid) return;

    const minor = 36;
    const cx = Math.round(w * 0.5);
    const cy = Math.round(h * 0.5);
    ctx.save();
    ctx.strokeStyle = theme.gridMinor;
    ctx.lineWidth = 1;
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
    ctx.restore();
  };

  ML.createViewport = function createViewport(box, xMin, xMax, yMin, yMax) {
    const scaleX = box.w / Math.max(1e-6, xMax - xMin);
    const scaleY = box.h / Math.max(1e-6, yMax - yMin);
    return {
      box,
      xMin,
      xMax,
      yMin,
      yMax,
      scaleX,
      scaleY,
      toPxX(x) { return box.x + (x - xMin) * scaleX; },
      toPxY(y) { return box.y + box.h - (y - yMin) * scaleY; },
      toPx(x, y) { return { x: box.x + (x - xMin) * scaleX, y: box.y + box.h - (y - yMin) * scaleY }; },
      toMathX(px) { return xMin + (px - box.x) / scaleX; },
      toMathY(py) { return yMin + (box.y + box.h - py) / scaleY; },
      toMath(px, py) { return { x: xMin + (px - box.x) / scaleX, y: yMin + (box.y + box.h - py) / scaleY }; }
    };
  };

  function niceStep(range, targetTicks = 8) {
    const rough = range / Math.max(2, targetTicks);
    const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
    const norm = rough / pow10;
    if (norm < 1.5) return 1 * pow10;
    if (norm < 3.5) return 2 * pow10;
    if (norm < 7.5) return 5 * pow10;
    return 10 * pow10;
  }

  ML.drawCoordSystem = function drawCoordSystem(ctx, vp, theme, {
    showGrid = true,
    card = true,
    title = "",
    xLabel = "x",
    yLabel = "y",
    xStep = null,
    yStep = null,
    piTicks = false
  } = {}) {
    const { box, xMin, xMax, yMin, yMax } = vp;
    ctx.save();

    if (card) {
      ctx.fillStyle = theme.cardBg;
      ctx.strokeStyle = theme.pillBorder;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, 16);
      ctx.fill();
      ctx.stroke();
    }

    // Clip-Bereich im Koordinatenfeld
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2, card ? 15 : 0);
    ctx.clip();

    const stepX = xStep || (piTicks ? Math.PI / 2 : niceStep(xMax - xMin, Math.round(box.w / 72)));
    const stepY = yStep || niceStep(yMax - yMin, Math.round(box.h / 60));

    // Rasterlinien
    if (showGrid) {
      ctx.strokeStyle = theme.gridMajor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const firstX = Math.ceil(xMin / stepX) * stepX;
      for (let x = firstX; x <= xMax + 1e-6; x += stepX) {
        if (Math.abs(x) < 1e-6) continue;
        const px = Math.round(vp.toPxX(x)) + 0.5;
        ctx.moveTo(px, box.y);
        ctx.lineTo(px, box.y + box.h);
      }
      const firstY = Math.ceil(yMin / stepY) * stepY;
      for (let y = firstY; y <= yMax + 1e-6; y += stepY) {
        if (Math.abs(y) < 1e-6) continue;
        const py = Math.round(vp.toPxY(y)) + 0.5;
        ctx.moveTo(box.x, py);
        ctx.lineTo(box.x + box.w, py);
      }
      ctx.stroke();
    }

    // Achsenpositionen (klemmen an den Rand, falls 0 außerhalb)
    const axisY = ML.clamp(vp.toPxY(0), box.y + 18, box.y + box.h - 24);
    const axisX = ML.clamp(vp.toPxX(0), box.x + 34, box.x + box.w - 18);

    // Achsen zeichnen
    ctx.strokeStyle = theme.gridAxis;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(box.x + 8, axisY);
    ctx.lineTo(box.x + box.w - 10, axisY);
    ctx.moveTo(axisX, box.y + box.h - 8);
    ctx.lineTo(axisX, box.y + 12);
    ctx.stroke();

    // Pfeilspitzen
    ctx.fillStyle = theme.gridAxis;
    ctx.beginPath();
    ctx.moveTo(box.x + box.w - 6, axisY);
    ctx.lineTo(box.x + box.w - 14, axisY - 4.2);
    ctx.lineTo(box.x + box.w - 14, axisY + 4.2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(axisX, box.y + 7);
    ctx.lineTo(axisX - 4.2, box.y + 15);
    ctx.lineTo(axisX + 4.2, box.y + 15);
    ctx.closePath();
    ctx.fill();

    // Ticks & Beschriftungen
    ctx.font = "600 10.5px ui-monospace, 'SF Mono', Consolas, monospace";
    ctx.fillStyle = theme.textDim;

    const firstX = Math.ceil(xMin / stepX) * stepX;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let x = firstX; x <= xMax + 1e-6; x += stepX) {
      if (Math.abs(x) < 1e-6) continue;
      const px = vp.toPxX(x);
      if (px < box.x + 22 || px > box.x + box.w - 26) continue;
      ctx.strokeStyle = theme.gridAxis;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, axisY - 3.5);
      ctx.lineTo(px, axisY + 3.5);
      ctx.stroke();

      let txt;
      if (piTicks) {
        const k = Math.round(x / (Math.PI / 2));
        if (k === 1) txt = "π/2";
        else if (k === -1) txt = "−π/2";
        else if (k === 2) txt = "π";
        else if (k === -2) txt = "−π";
        else if (k % 2 === 0) txt = `${k / 2 < 0 ? "−" : ""}${Math.abs(k / 2)}π`;
        else txt = `${k < 0 ? "−" : ""}${Math.abs(k)}π/2`;
      } else {
        const dec = stepX < 0.9 ? 1 : 0;
        txt = ML.fmt(x, dec);
      }
      ctx.fillText(txt, px, axisY + 6);
    }

    const firstY = Math.ceil(yMin / stepY) * stepY;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let y = firstY; y <= yMax + 1e-6; y += stepY) {
      if (Math.abs(y) < 1e-6) continue;
      const py = vp.toPxY(y);
      if (py < box.y + 22 || py > box.y + box.h - 18) continue;
      ctx.strokeStyle = theme.gridAxis;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(axisX - 3.5, py);
      ctx.lineTo(axisX + 3.5, py);
      ctx.stroke();

      const dec = stepY < 0.9 ? 1 : 0;
      ctx.fillText(ML.fmt(y, dec), axisX - 7, py);
    }

    // Ursprung 0 (falls sichtbar)
    if (xMin < 0 && xMax > 0 && yMin < 0 && yMax > 0) {
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("0", axisX - 6, axisY + 5);
    }

    // Achsen-Namen
    ctx.font = "700 12px 'Cambria Math', Georgia, serif";
    ctx.fillStyle = theme.textMuted;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(xLabel, box.x + box.w - 10, axisY - 7);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(yLabel, axisX + 9, box.y + 10);

    // Optionaler Kartentitel links oben
    if (title) {
      ctx.font = "650 12px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
      ctx.fillStyle = theme.text;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(title, box.x + 14, box.y + 12);
    }

    ctx.restore();
    ctx.restore();
  };

  ML.clipViewport = function clipViewport(ctx, vp, fn) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(vp.box.x + 1, vp.box.y + 1, vp.box.w - 2, vp.box.h - 2, 15);
    ctx.clip();
    fn();
    ctx.restore();
  };

  ML.plotFunction = function plotFunction(ctx, vp, fn, color, {
    width = 2.6,
    dashed = false,
    xFrom = null,
    xTo = null,
    stepPx = 2
  } = {}) {
    const startX = xFrom !== null ? Math.max(vp.xMin, xFrom) : vp.xMin;
    const endX = xTo !== null ? Math.min(vp.xMax, xTo) : vp.xMax;
    if (endX <= startX) return;

    const pxStart = vp.toPxX(startX);
    const pxEnd = vp.toPxX(endX);
    const samples = Math.max(40, Math.ceil((pxEnd - pxStart) / stepPx));
    const yBoundLo = vp.box.y - vp.box.h * 2.5;
    const yBoundHi = vp.box.y + vp.box.h * 3.5;

    ML.clipViewport(ctx, vp, () => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (dashed) ctx.setLineDash([7, 5]);

      ctx.beginPath();
      let penDown = false;
      let prevPy = null;

      for (let i = 0; i <= samples; i++) {
        const x = startX + (i / samples) * (endX - startX);
        const y = fn(x);
        if (!Number.isFinite(y)) {
          penDown = false;
          prevPy = null;
          continue;
        }
        const px = vp.toPxX(x);
        const py = vp.toPxY(y);
        if (py < yBoundLo || py > yBoundHi) {
          penDown = false;
          prevPy = null;
          continue;
        }
        // Sprungstelle / Polstelle abfangen
        if (penDown && prevPy !== null && Math.abs(py - prevPy) > vp.box.h * 1.1) {
          penDown = false;
        }
        if (!penDown) {
          ctx.moveTo(px, py);
          penDown = true;
        } else {
          ctx.lineTo(px, py);
        }
        prevPy = py;
      }
      ctx.stroke();
      ctx.setLineDash([]);
    });
  };

  ML.fillAreaUnder = function fillAreaUnder(ctx, vp, fn, a, b, posColor, negColor) {
    if (Math.abs(b - a) < 1e-6) return;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const steps = Math.max(48, Math.round(Math.abs(vp.toPxX(hi) - vp.toPxX(lo)) / 2.5));
    const y0 = vp.toPxY(0);

    ML.clipViewport(ctx, vp, () => {
      for (let i = 0; i < steps; i++) {
        const x1 = lo + (i / steps) * (hi - lo);
        const x2 = lo + ((i + 1) / steps) * (hi - lo);
        const y1 = fn(x1);
        const y2 = fn(x2);
        if (!Number.isFinite(y1) || !Number.isFinite(y2)) continue;
        const mid = (y1 + y2) * 0.5;
        ctx.fillStyle = mid >= 0 ? posColor : negColor;
        const px1 = vp.toPxX(x1);
        const px2 = vp.toPxX(x2);
        const py1 = ML.clamp(vp.toPxY(y1), vp.box.y - 40, vp.box.y + vp.box.h + 40);
        const py2 = ML.clamp(vp.toPxY(y2), vp.box.y - 40, vp.box.y + vp.box.h + 40);
        ctx.beginPath();
        ctx.moveTo(px1, y0);
        ctx.lineTo(px1, py1);
        ctx.lineTo(px2 + 0.6, py2);
        ctx.lineTo(px2 + 0.6, y0);
        ctx.closePath();
        ctx.fill();
      }
    });
  };

  ML.fillAreaBetween = function fillAreaBetween(ctx, vp, fn1, fn2, a, b, col1, col2) {
    if (Math.abs(b - a) < 1e-6) return;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const steps = Math.max(48, Math.round(Math.abs(vp.toPxX(hi) - vp.toPxX(lo)) / 2.5));

    ML.clipViewport(ctx, vp, () => {
      for (let i = 0; i < steps; i++) {
        const x1 = lo + (i / steps) * (hi - lo);
        const x2 = lo + ((i + 1) / steps) * (hi - lo);
        const y1a = fn1(x1), y2a = fn1(x2);
        const y1b = fn2(x1), y2b = fn2(x2);
        if (!Number.isFinite(y1a) || !Number.isFinite(y2a) || !Number.isFinite(y1b) || !Number.isFinite(y2b)) continue;
        const diff = (y1a - y1b) + (y2a - y2b);
        ctx.fillStyle = diff >= 0 ? col1 : col2;
        const px1 = vp.toPxX(x1);
        const px2 = vp.toPxX(x2) + 0.6;
        ctx.beginPath();
        ctx.moveTo(px1, vp.toPxY(y1a));
        ctx.lineTo(px2, vp.toPxY(y2a));
        ctx.lineTo(px2, vp.toPxY(y2b));
        ctx.lineTo(px1, vp.toPxY(y1b));
        ctx.closePath();
        ctx.fill();
      }
    });
  };

  ML.drawArrow = function drawArrow(ctx, x1, y1, x2, y2, color, {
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
      const lx = x2 + ux * 13;
      const ly = y2 + uy * 13;
      ctx.font = "600 12.5px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (theme) {
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = theme.bgInner;
        ctx.strokeText(label, lx, ly);
      }
      ctx.fillStyle = labelColor || color;
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  };

  ML.drawPillLabel = function drawPillLabel(ctx, cx, cy, text, theme, accentColor = null) {
    ctx.save();
    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    const tw = ctx.measureText(text).width;
    const padX = 9;
    const w = tw + padX * 2;
    const h = 22;
    const x = cx - w * 0.5;
    const y = cy - h * 0.5;

    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = accentColor ? ML.hexToRgba(accentColor, 0.65) : theme.pillBorder;
    ctx.lineWidth = 1.15;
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

  ML.drawHandle = function drawHandle(ctx, px, py, color, theme, {
    radius = 8.5,
    hovered = false,
    grabbed = false,
    label = "",
    labelDy = -22,
    labelDx = 0
  } = {}) {
    ctx.save();
    if (hovered || grabbed) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.1;
      ctx.setLineDash(grabbed ? [] : [4, 3]);
      ctx.beginPath();
      ctx.arc(px, py, radius + 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(px, py, grabbed ? radius + 1.2 : radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (label) {
      ML.drawPillLabel(ctx, px + labelDx, py + labelDy, label, theme, color);
    }
    ctx.restore();
  };

  // Einheitlicher, Pinch- und Touch-optimierter Schieberegler auf dem Canvas
  ML.hitTestSlider = function hitTestSlider(pt, s, pad = 26) {
    return (
      pt.x >= s.x - pad &&
      pt.x <= s.x + s.w + pad &&
      pt.y >= s.y - pad &&
      pt.y <= s.y + pad
    );
  };

  ML.sliderValueFromX = function sliderValueFromX(x, s) {
    const t = ML.clamp((x - s.x) / Math.max(1, s.w), 0, 1);
    const raw = s.min + t * (s.max - s.min);
    if (s.step) return Math.round(raw / s.step) * s.step;
    return raw;
  };

  ML.drawCanvasSlider = function drawCanvasSlider(ctx, s, theme, { hovered = false, grabbed = false } = {}) {
    const t = ML.clamp((s.value - s.min) / Math.max(1e-6, s.max - s.min), 0, 1);
    const kx = s.x + t * s.w;
    const ky = s.y;
    const accent = s.color || theme.accent;

    ctx.save();
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = grabbed ? accent : hovered ? ML.hexToRgba(accent, 0.78) : theme.pillBorder;
    ctx.lineWidth = grabbed ? 1.85 : 1.15;
    ctx.beginPath();
    ctx.roundRect(s.x - 16, ky - 28, s.w + 32, 48, 12);
    ctx.fill();
    ctx.stroke();

    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    ctx.fillStyle = theme.textMuted;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(s.label, s.x - 6, ky - 14);

    ctx.font = "700 12px ui-monospace, Consolas, monospace";
    ctx.fillStyle = accent;
    ctx.textAlign = "right";
    ctx.fillText(s.valueText || ML.fmt(s.value, 2), s.x + s.w + 6, ky - 14);

    const railY = ky + 5;
    ctx.strokeStyle = ML.hexToRgba(theme.text, 0.16);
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

    if (hovered || grabbed) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.setLineDash(grabbed ? [] : [4, 3]);
      ctx.beginPath();
      ctx.arc(kx, railY, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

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
  // 4. 3D-Matrizen (für 3D-Rotationskörper)
  // --------------------------------------------------------------------------
  ML.mat3Identity = function () {
    return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  };

  ML.mat3Mul = function (a, b) {
    return [
      a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
      a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
      a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]
    ];
  };

  ML.mat3AxisAngle = function (ax, ay, az, theta) {
    const len = Math.hypot(ax, ay, az) || 1;
    const x = ax / len, y = ay / len, z = az / len;
    const c = Math.cos(theta), s = Math.sin(theta), t = 1 - c;
    return [
      t * x * x + c,     t * x * y - s * z, t * x * z + s * y,
      t * x * y + s * z, t * y * y + c,     t * y * z - s * x,
      t * x * z - s * y, t * y * z + s * x, t * z * z + c
    ];
  };

  ML.mat3Orthonormalize = function (m) {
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

  ML.mat3Vec = function (m, x, y, z) {
    return {
      x: m[0] * x + m[1] * y + m[2] * z,
      y: m[3] * x + m[4] * y + m[5] * z,
      z: m[6] * x + m[7] * y + m[8] * z
    };
  };

  // --------------------------------------------------------------------------
  // 5. One-Euro Adaptive Filter (Jitter-freie Hand-Positionen für Smartboards)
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

  ML.OneEuroFilter = OneEuroFilter;

  // --------------------------------------------------------------------------
  // 6. Dezente Didaktische Audio-Engine (Pinch-Klicks & Feedback)
  // --------------------------------------------------------------------------
  class MathAudio {
    constructor() {
      this.enabled = false;
      this.ctx = null;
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
        this.playTick(540, 0.05);
      }
    }
    playTick(freq = 500, dur = 0.06) {
      if (!this.enabled || !this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.05, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
  }

  ML.audio = new MathAudio();
})(window);
