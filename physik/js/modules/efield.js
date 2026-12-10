/* ============================================================================
 * Modul 1: Elektrische Felder (Elektrostatik — Sek I / EF / Q1)
 * - Echtzeit-RK4-Feldlinien mit Richtungspfeilen & Äquipotentiallinien
 * - Reine Pinch-Steuerung: Offene Hände bewegen nichts versehentlich;
 *   Pinch auf Ladung (+q / -q) oder Probeladung q₀ greift & bewegt sie präzise.
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const K_SCALE = 85000;
  const EQ_COLS = 54;
  const EQ_ROWS = 32;
  const eqGrid = new Float32Array((EQ_COLS + 1) * (EQ_ROWS + 1));

  const state = {
    preset: "dipole", // "dipole" | "same" | "quadrupole" | "capacitor"
    showFieldLines: true,
    showEquipotential: true,
    showVectors: false,
    showProbe: true,
    charges: [],
    probe: { x: 0, y: 0 },
    draggingTarget: null,
    selectedChargeIdx: 0,
    handGrabs: { 0: null, 1: null },   // { type: 'charge', index } | { type: 'probe' }
    hoverTargets: [],                  // für visuellen Hover-Ring bei offener Hand
    width: 1280,
    height: 720
  };

  function setupPreset(preset, w, h) {
    state.preset = preset;
    state.width = w;
    state.height = h;
    state.draggingTarget = null;
    state.handGrabs = { 0: null, 1: null };
    state.hoverTargets = [];

    const cx = w * 0.5;
    const cy = h * 0.55;
    const span = Math.min(w * 0.2, 210);

    state.charges = [];
    if (preset === "dipole") {
      state.charges.push(
        { id: 1, x: cx - span, y: cy, q: +1, fixed: false },
        { id: 2, x: cx + span, y: cy, q: -1, fixed: false }
      );
      state.probe = { x: cx, y: cy - Math.min(h * 0.17, 120) };
    } else if (preset === "same") {
      state.charges.push(
        { id: 1, x: cx - span, y: cy, q: +1, fixed: false },
        { id: 2, x: cx + span, y: cy, q: +1, fixed: false }
      );
      state.probe = { x: cx, y: cy - Math.min(h * 0.16, 110) };
    } else if (preset === "quadrupole") {
      const dx = Math.min(w * 0.14, 145);
      const dy = Math.min(h * 0.16, 115);
      state.charges.push(
        { id: 1, x: cx - dx, y: cy - dy, q: +1, fixed: false },
        { id: 2, x: cx + dx, y: cy - dy, q: -1, fixed: false },
        { id: 3, x: cx - dx, y: cy + dy, q: -1, fixed: false },
        { id: 4, x: cx + dx, y: cy + dy, q: +1, fixed: false }
      );
      state.probe = { x: cx, y: cy };
    } else if (preset === "capacitor") {
      const plateGap = Math.min(w * 0.26, 250);
      const plateH = Math.min(h * 0.44, 290);
      const n = 9;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1) - 0.5;
        const py = cy + t * plateH;
        state.charges.push({ id: 10 + i, x: cx - plateGap * 0.5, y: py, q: +0.34, fixed: true, plate: "pos" });
        state.charges.push({ id: 30 + i, x: cx + plateGap * 0.5, y: py, q: -0.34, fixed: true, plate: "neg" });
      }
      state.probe = { x: cx - plateGap * 0.12, y: cy };
    }
    state.selectedChargeIdx = 0;
  }

  function computeFieldAt(x, y) {
    let ex = 0, ey = 0, phi = 0;
    const softSq = 280;
    for (let i = 0; i < state.charges.length; i++) {
      const c = state.charges[i];
      const dx = x - c.x;
      const dy = y - c.y;
      const r2 = dx * dx + dy * dy + softSq;
      const r = Math.sqrt(r2);
      const invR3 = 1 / (r2 * r);
      ex += c.q * dx * invR3;
      ey += c.q * dy * invR3;
      phi += c.q / r;
    }
    return { ex: ex * K_SCALE, ey: ey * K_SCALE, phi: phi * 480 };
  }

  function traceFieldLine(startX, startY, dir, w, h) {
    const pts = [{ x: startX, y: startY }];
    let x = startX, y = startY;
    const step = 9;
    const maxSteps = 175;
    const stopR = state.preset === "capacitor" ? 13 : 20;

    function dirVec(px, py) {
      let ex = 0, ey = 0;
      for (let i = 0; i < state.charges.length; i++) {
        const c = state.charges[i];
        const dx = px - c.x;
        const dy = py - c.y;
        const r2 = dx * dx + dy * dy + 64;
        const invR3 = 1 / (r2 * Math.sqrt(r2));
        ex += c.q * dx * invR3;
        ey += c.q * dy * invR3;
      }
      const mag = Math.hypot(ex, ey);
      if (mag < 1e-9) return null;
      return { x: (ex / mag) * dir, y: (ey / mag) * dir };
    }

    for (let s = 0; s < maxSteps; s++) {
      const k1 = dirVec(x, y);
      if (!k1) break;
      const k2 = dirVec(x + k1.x * step * 0.5, y + k1.y * step * 0.5);
      if (!k2) break;
      const k3 = dirVec(x + k2.x * step * 0.5, y + k2.y * step * 0.5);
      if (!k3) break;
      const k4 = dirVec(x + k3.x * step, y + k3.y * step);
      if (!k4) break;

      x += (step / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x);
      y += (step / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y);
      pts.push({ x, y });

      if (x < -40 || x > w + 40 || y < -40 || y > h + 40) break;
      let hitTarget = false;
      for (let i = 0; i < state.charges.length; i++) {
        const c = state.charges[i];
        if ((dir > 0 && c.q < 0) || (dir < 0 && c.q > 0)) {
          if (Math.hypot(x - c.x, y - c.y) < stopR) {
            hitTarget = true;
            break;
          }
        }
      }
      if (hitTarget) break;
    }
    return pts;
  }

  function findNearestTarget(pt, maxRadius = 68) {
    let best = null;
    let bestDist = maxRadius;

    if (state.showProbe) {
      const dp = PL.dist2D(pt, state.probe);
      if (dp < bestDist) {
        bestDist = dp;
        best = { type: "probe", x: state.probe.x, y: state.probe.y };
      }
    }

    for (let i = 0; i < state.charges.length; i++) {
      const c = state.charges[i];
      if (c.fixed) continue;
      const dc = PL.dist2D(pt, c);
      if (dc < bestDist) {
        bestDist = dc;
        best = { type: "charge", index: i, x: c.x, y: c.y };
      }
    }

    return best;
  }

  function drawEquipotentials(ctx, w, h, theme) {
    const cols = EQ_COLS;
    const rows = EQ_ROWS;
    const dx = w / cols;
    const dy = h / rows;

    for (let j = 0; j <= rows; j++) {
      const py = j * dy;
      for (let i = 0; i <= cols; i++) {
        const px = i * dx;
        let phi = 0;
        for (let k = 0; k < state.charges.length; k++) {
          const c = state.charges[k];
          phi += c.q / (Math.hypot(px - c.x, py - c.y) + 14);
        }
        eqGrid[j * (cols + 1) + i] = phi * 480;
      }
    }

    const levels = [-11, -7.5, -5, -3.2, -1.8, -0.8, 0, 0.8, 1.8, 3.2, 5, 7.5, 11];
    ctx.save();
    ctx.lineWidth = 1.1;
    ctx.setLineDash([4, 5]);

    for (let li = 0; li < levels.length; li++) {
      const iso = levels[li];
      ctx.strokeStyle =
        iso === 0
          ? PL.hexToRgba(theme.amber, 0.42)
          : iso > 0
            ? PL.hexToRgba(theme.pos, 0.22)
            : PL.hexToRgba(theme.neg, 0.22);

      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        const y0 = j * dy, y1 = y0 + dy;
        const rowOff = j * (cols + 1);
        const nextOff = (j + 1) * (cols + 1);
        for (let i = 0; i < cols; i++) {
          const v00 = eqGrid[rowOff + i];
          const v10 = eqGrid[rowOff + i + 1];
          const v11 = eqGrid[nextOff + i + 1];
          const v01 = eqGrid[nextOff + i];
          const mask = (v00 >= iso ? 1 : 0) | (v10 >= iso ? 2 : 0) | (v11 >= iso ? 4 : 0) | (v01 >= iso ? 8 : 0);
          if (mask === 0 || mask === 15) continue;

          const x0 = i * dx, x1 = x0 + dx;
          const pts = [];
          if ((v00 >= iso) !== (v10 >= iso)) pts.push([x0 + ((iso - v00) / (v10 - v00)) * dx, y0]);
          if ((v10 >= iso) !== (v11 >= iso)) pts.push([x1, y0 + ((iso - v10) / (v11 - v10)) * dy]);
          if ((v01 >= iso) !== (v11 >= iso)) pts.push([x0 + ((iso - v01) / (v11 - v01)) * dx, y1]);
          if ((v00 >= iso) !== (v01 >= iso)) pts.push([x0, y0 + ((iso - v00) / (v01 - v00)) * dy]);

          if (pts.length >= 2) {
            ctx.moveTo(pts[0][0], pts[0][1]);
            ctx.lineTo(pts[1][0], pts[1][1]);
          }
          if (pts.length === 4) {
            ctx.moveTo(pts[2][0], pts[2][1]);
            ctx.lineTo(pts[3][0], pts[3][1]);
          }
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawVectorGrid(ctx, w, h, theme) {
    const step = 54;
    ctx.save();
    ctx.lineCap = "round";
    for (let y = 126; y < h - 46; y += step) {
      for (let x = 50; x < w - 50; x += step) {
        let tooClose = false;
        for (let k = 0; k < state.charges.length; k++) {
          if (Math.hypot(x - state.charges[k].x, y - state.charges[k].y) < 30) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;
        const { ex, ey } = computeFieldAt(x, y);
        const mag = Math.hypot(ex, ey);
        if (mag < 0.05) continue;
        const ux = ex / mag, uy = ey / mag;
        const len = PL.clamp(10 + Math.log1p(mag * 0.45) * 8, 10, 24);
        const alpha = PL.clamp(0.18 + Math.log1p(mag * 0.35) * 0.22, 0.2, 0.72);
        const x1 = x - ux * len * 0.45, y1 = y - uy * len * 0.45;
        const x2 = x + ux * len * 0.55, y2 = y + uy * len * 0.55;

        ctx.strokeStyle = PL.hexToRgba(theme.vector, alpha);
        ctx.fillStyle = PL.hexToRgba(theme.vector, alpha);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        const hl = 5.5;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - ux * hl - uy * 2.6, y2 - uy * hl + ux * 2.6);
        ctx.lineTo(x2 - ux * hl + uy * 2.6, y2 - uy * hl - ux * 2.6);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawFieldLines(ctx, w, h, theme) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = theme.fieldLine;
    ctx.fillStyle = theme.fieldArrow;
    ctx.lineWidth = 1.65;

    const lines = [];
    if (state.preset === "capacitor") {
      for (const c of state.charges) {
        if (c.q > 0) lines.push({ pts: traceFieldLine(c.x + 12, c.y, +1, w, h), dir: +1 });
      }
      const topPos = state.charges[0];
      const botPos = state.charges[state.charges.length - 2];
      if (topPos) {
        lines.push({ pts: traceFieldLine(topPos.x + 4, topPos.y - 12, +1, w, h), dir: +1 });
        lines.push({ pts: traceFieldLine(topPos.x - 10, topPos.y - 8, +1, w, h), dir: +1 });
      }
      if (botPos) {
        lines.push({ pts: traceFieldLine(botPos.x + 4, botPos.y + 12, +1, w, h), dir: +1 });
        lines.push({ pts: traceFieldLine(botPos.x - 10, botPos.y + 8, +1, w, h), dir: +1 });
      }
    } else {
      const raysPerCharge = state.charges.length > 2 ? 10 : 14;
      const hasPos = state.charges.some((c) => c.q > 0);
      for (const c of state.charges) {
        if (!(c.q > 0 || !hasPos)) continue;
        const dir = c.q > 0 ? +1 : -1;
        for (let k = 0; k < raysPerCharge; k++) {
          const ang = (k / raysPerCharge) * Math.PI * 2 + 0.11;
          lines.push({ pts: traceFieldLine(c.x + Math.cos(ang) * 20, c.y + Math.sin(ang) * 20, dir, w, h), dir });
        }
      }
    }

    ctx.beginPath();
    for (const line of lines) {
      const pts = line.pts;
      if (pts.length < 3) continue;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();

    for (const line of lines) {
      const pts = line.pts;
      if (pts.length < 10) continue;
      for (const idx of [Math.floor(pts.length * 0.34), Math.floor(pts.length * 0.68)]) {
        const p0 = pts[Math.max(0, idx - 1)];
        const p1 = pts[Math.min(pts.length - 1, idx + 1)];
        let dx = p1.x - p0.x, dy = p1.y - p0.y;
        if (line.dir < 0) { dx = -dx; dy = -dy; }
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) continue;
        const ux = dx / len, uy = dy / len;
        const cx = pts[idx].x, cy = pts[idx].y;
        const hl = 8.5, hw = 4.2;
        ctx.beginPath();
        ctx.moveTo(cx + ux * hl * 0.5, cy + uy * hl * 0.5);
        ctx.lineTo(cx - ux * hl * 0.5 - uy * hw, cy - uy * hl * 0.5 + ux * hw);
        ctx.lineTo(cx - ux * hl * 0.5 + uy * hw, cy - uy * hl * 0.5 - ux * hw);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawCharges(ctx, theme) {
    ctx.save();
    if (state.preset === "capacitor") {
      const posCharges = state.charges.filter((c) => c.plate === "pos");
      const negCharges = state.charges.filter((c) => c.plate === "neg");
      if (posCharges.length && negCharges.length) {
        const yTop = posCharges[0].y - 16;
        const yBot = posCharges[posCharges.length - 1].y + 16;
        const xPos = posCharges[0].x;
        const xNeg = negCharges[0].x;

        ctx.fillStyle = PL.hexToRgba(theme.pos, 0.25);
        ctx.strokeStyle = theme.pos;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(xPos - 10, yTop, 20, yBot - yTop, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = PL.hexToRgba(theme.neg, 0.25);
        ctx.strokeStyle = theme.neg;
        ctx.beginPath();
        ctx.roundRect(xNeg - 10, yTop, 20, yBot - yTop, 6);
        ctx.fill();
        ctx.stroke();

        ctx.font = "700 14px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const c of posCharges) { ctx.fillStyle = theme.pos; ctx.fillText("+", c.x, c.y + 0.5); }
        for (const c of negCharges) { ctx.fillStyle = theme.neg; ctx.fillText("−", c.x, c.y + 0.5); }

        PL.drawPillLabel(ctx, xPos, yTop - 20, "+ Platte (+U/2)", theme, theme.pos);
        PL.drawPillLabel(ctx, xNeg, yTop - 20, "− Platte (−U/2)", theme, theme.neg);
      }
      ctx.restore();
      return;
    }

    for (let i = 0; i < state.charges.length; i++) {
      const c = state.charges[i];
      const isPos = c.q > 0;
      const col = isPos ? theme.pos : theme.neg;
      const glow = isPos ? theme.posGlow : theme.negGlow;
      const isHovered = state.hoverTargets.some((t) => t.type === "charge" && t.index === i);
      const isGrabbed =
        (state.handGrabs[0] && state.handGrabs[0].type === "charge" && state.handGrabs[0].index === i) ||
        (state.handGrabs[1] && state.handGrabs[1].type === "charge" && state.handGrabs[1].index === i);

      const g = ctx.createRadialGradient(c.x, c.y, 6, c.x, c.y, 44);
      g.addColorStop(0, glow);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 44, 0, Math.PI * 2);
      ctx.fill();

      // Hover-/Greif-Ring zeigt sofort, dass per Pinch gegriffen werden kann
      if (isHovered || isGrabbed) {
        ctx.strokeStyle = isGrabbed ? theme.text : col;
        ctx.lineWidth = isGrabbed ? 2.4 : 1.8;
        ctx.setLineDash(isGrabbed ? [] : [5, 4]);
        ctx.beginPath();
        ctx.arc(c.x, c.y, 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = i === state.selectedChargeIdx ? "#ffffff" : (isPos ? theme.posCore : theme.negCore);
      ctx.lineWidth = i === state.selectedChargeIdx ? 2.8 : 1.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 22px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(isPos ? "+" : "−", c.x, c.y + 1);

      ctx.font = "600 11.5px ui-monospace, Consolas, monospace";
      ctx.fillStyle = theme.textMuted;
      ctx.fillText(isPos ? "+1,0 µC" : "−1,0 µC", c.x, c.y + 34);
    }
    ctx.restore();
  }

  function drawProbe(ctx, theme) {
    if (!state.showProbe) return;
    const p = state.probe;
    const { ex, ey } = computeFieldAt(p.x, p.y);
    const mag = Math.hypot(ex, ey);

    if (mag > 0.05) {
      const vecLen = PL.clamp(24 + Math.log1p(mag * 0.7) * 34, 24, 145);
      PL.drawArrow(ctx, p.x, p.y, p.x + (ex / mag) * vecLen, p.y + (ey / mag) * vecLen, theme.amber, {
        width: 3.0,
        headLen: 11,
        label: "F = q₀·E",
        theme
      });
    }

    const isHovered = state.hoverTargets.some((t) => t.type === "probe");
    const isGrabbed =
      (state.handGrabs[0] && state.handGrabs[0].type === "probe") ||
      (state.handGrabs[1] && state.handGrabs[1].type === "probe");

    ctx.save();
    if (isHovered || isGrabbed) {
      ctx.strokeStyle = theme.amber;
      ctx.lineWidth = 1.8;
      ctx.setLineDash(isGrabbed ? [] : [4, 4]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = theme.amber;
    ctx.strokeStyle = theme.bgInner;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 12px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("+", p.x, p.y + 0.5);

    PL.drawPillLabel(ctx, p.x, p.y + 24, "Probeladung q₀", theme, theme.amber);
    ctx.restore();
  }

  const efieldModule = {
    id: "efield",
    name: "Elektrische Felder",
    grade: "EF / Q1",

    init(w, h) {
      setupPreset("dipole", w, h);
    },

    resize(w, h) {
      const sx = state.width ? w / state.width : 1;
      const sy = state.height ? h / state.height : 1;
      state.width = w;
      state.height = h;
      for (const c of state.charges) { c.x *= sx; c.y *= sy; }
      state.probe.x *= sx;
      state.probe.y *= sy;
    },

    reset(w, h) {
      setupPreset(state.preset, w, h);
    },

    getGestures() {
      return [
        { key: "Offene Hand", val: "Frei zeigen (bewegt nichts)" },
        { key: "Pinch auf Objekt", val: "Ladung (+q/−q) oder q₀ greifen" },
        { key: "Pinch oben", val: "Presets, Polung ± & Ebenen klicken" }
      ];
    },

    getDockItems() {
      return [
        { id: "preset-dipole", label: "Dipol (+/−)", active: state.preset === "dipole", action: (w, h) => setupPreset("dipole", w, h) },
        { id: "preset-same", label: "Abstoßung (+/+)", active: state.preset === "same", action: (w, h) => setupPreset("same", w, h) },
        { id: "preset-quad", label: "Quadrupol", active: state.preset === "quadrupole", action: (w, h) => setupPreset("quadrupole", w, h) },
        { id: "preset-cap", label: "Kondensator", active: state.preset === "capacitor", action: (w, h) => setupPreset("capacitor", w, h) },
        { sep: true },
        { id: "tog-eq", label: "Äquipotentiale", active: state.showEquipotential, action: () => { state.showEquipotential = !state.showEquipotential; } },
        { id: "tog-vec", label: "Vektorraster", active: state.showVectors, action: () => { state.showVectors = !state.showVectors; } },
        { id: "tog-probe", label: "Probeladung", active: state.showProbe, action: () => { state.showProbe = !state.showProbe; } },
        {
          id: "flip-q",
          label: "Polung ±",
          active: false,
          action: () => {
            const c = state.charges[state.selectedChargeIdx];
            if (c && !c.fixed) c.q = -c.q;
          }
        },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => setupPreset(state.preset, w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverTargets = [];

      if (frozen) {
        state.handGrabs = { 0: null, 1: null };
        return;
      }

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || hand.hoveringUI || hand.consumedByUI) {
          if (!hand.present || !hand.activePinch) state.handGrabs[s] = null;
          continue;
        }

        if (!hand.activePinch) {
          // Offene Hand: nichts bewegen — nur greifbares Ziel markieren!
          state.handGrabs[s] = null;
          const hover = findNearestTarget(hand.pinchPos, 56);
          if (hover) {
            state.hoverTargets.push(hover);
            if (hover.type === "probe") {
              hand.roleTag = "Pinch · q₀ greifen";
              hand.roleColor = theme.amber;
            } else {
              const c = state.charges[hover.index];
              hand.roleTag = c.q > 0 ? "Pinch · +q greifen" : "Pinch · −q greifen";
              hand.roleColor = c.q > 0 ? theme.pos : theme.neg;
            }
          }
          continue;
        }

        // Aktiver Pinch: beim Start Ziel einrasten (Grab-Lock)
        if (!state.handGrabs[s]) {
          const hit = findNearestTarget(hand.pinchPos, state.preset === "capacitor" ? 160 : 76);
          if (hit) {
            state.handGrabs[s] = hit;
            if (hit.type === "charge") state.selectedChargeIdx = hit.index;
          } else if (state.preset === "capacitor" && state.showProbe) {
            state.handGrabs[s] = { type: "probe" };
          }
        }

        const grab = state.handGrabs[s];
        if (!grab) continue;

        const tx = PL.clamp(hand.pinchPos.x, 38, w - 38);
        const ty = PL.clamp(hand.pinchPos.y, 122, h - 38);

        if (grab.type === "probe") {
          state.probe.x = PL.lerp(state.probe.x, tx, 0.45);
          state.probe.y = PL.lerp(state.probe.y, ty, 0.45);
          hand.roleTag = "Probeladung q₀";
          hand.roleColor = theme.amber;
        } else if (grab.type === "charge") {
          const c = state.charges[grab.index];
          if (c && !c.fixed) {
            c.x = PL.lerp(c.x, tx, 0.45);
            c.y = PL.lerp(c.y, ty, 0.45);
            hand.roleTag = c.q > 0 ? "+q bewegen" : "−q bewegen";
            hand.roleColor = c.q > 0 ? theme.pos : theme.neg;
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      if (state.showEquipotential) drawEquipotentials(ctx, w, h, theme);
      if (state.showVectors) drawVectorGrid(ctx, w, h, theme);
      if (state.showFieldLines) drawFieldLines(ctx, w, h, theme);
      drawCharges(ctx, theme);
      drawProbe(ctx, theme);
    },

    getHudData() {
      const f = computeFieldAt(state.probe.x, state.probe.y);
      const eMag = Math.hypot(f.ex, f.ey);
      const distText =
        state.preset !== "capacitor" && state.charges.length >= 2
          ? PL.fmt(PL.dist2D(state.charges[0], state.charges[1]) / 32, 1) + " cm"
          : "d = 7,8 cm";

      return {
        topic: "Elektrisches Feld",
        grade: "EF / Q1",
        formula:
          state.preset === "capacitor"
            ? "E = U / d  = konst.   ·   F = q₀ · E"
            : "E = (1 / 4πε₀) · Q / r²   ·   F = q₀ · E",
        metrics: [
          { label: "Feldstärke |E|", value: `${PL.fmt(eMag, 1)} kV/m` },
          { label: "Potenzial φ", value: `${PL.fmt(f.phi, 1)} kV` },
          { label: "Kraft F (q₀=1µC)", value: `${PL.fmt(eMag, 1)} mN` },
          { label: state.preset === "capacitor" ? "Plattenabstand" : "Ladungsabstand", value: distText }
        ],
        note:
          state.preset === "capacitor"
            ? "Im Inneren des Plattenkondensators verlaufen die Feldlinien parallel — das elektrische Feld ist homogen."
            : "Per Pinch greifst du gezielt eine Ladung oder q₀; mit „Polung ±“ oben lässt sich das Vorzeichen umkehren."
      };
    },

    onPointerDown(x, y, button) {
      if (state.showProbe && Math.hypot(x - state.probe.x, y - state.probe.y) < 30) {
        state.draggingTarget = { type: "probe" };
        return true;
      }
      for (let i = 0; i < state.charges.length; i++) {
        const c = state.charges[i];
        if (!c.fixed && Math.hypot(x - c.x, y - c.y) < 34) {
          state.selectedChargeIdx = i;
          if (button === 2) { c.q = -c.q; return true; }
          state.draggingTarget = { type: "charge", index: i };
          return true;
        }
      }
      if (state.showProbe) {
        state.probe.x = x;
        state.probe.y = y;
        state.draggingTarget = { type: "probe" };
        return true;
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.draggingTarget) return;
      if (state.draggingTarget.type === "probe") {
        state.probe.x = PL.clamp(x, 30, state.width - 30);
        state.probe.y = PL.clamp(y, 120, state.height - 34);
      } else if (state.draggingTarget.type === "charge") {
        const c = state.charges[state.draggingTarget.index];
        if (c && !c.fixed) {
          c.x = PL.clamp(x, 40, state.width - 40);
          c.y = PL.clamp(y, 122, state.height - 38);
        }
      }
    },

    onPointerUp() {
      state.draggingTarget = null;
    }
  };

  PL.modules.efield = efieldModule;
})(window);
