/* ============================================================================
 * Fun-Modul 4: Air Draw (3D-Luft-Kalligrafie auf Zeichenblatt)
 * - Blanko / Kariert / Liniert · 5 Tinten (inkl. Prism per Handneigung!)
 * - Hand-Entfernung steuert Strichbreite · Symmetrie-Spiegel · Undo · Clear
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});

  const PALETTES = [
    { id: "ink",   label: "Schwarz", mode: "fixed", color: "#111827" },
    { id: "blue",  label: "Blau",    mode: "fixed", color: "#1d4ed8" },
    { id: "red",   label: "Rot",     mode: "fixed", color: "#dc2626" },
    { id: "green", label: "Grün",    mode: "fixed", color: "#047857" },
    { id: "prism", label: "Prism",   mode: "prism", color: "#0284c7" }
  ];
  const PAPERS = [{ id: "blank", label: "Blanko" }, { id: "grid", label: "Kariert" }, { id: "lined", label: "Liniert" }];
  const BRUSHES = [{ id: "ribbon", label: "Füller" }, { id: "glow", label: "Marker" }, { id: "spark", label: "Stardust" }];

  const st = {
    palIdx: 0,
    paperIdx: 0,
    brushIdx: 0,
    mirror: false,
    strokes: [],
    activeBySource: { 0: null, 1: null, ptr: null },
    ptrWidth: 6.5,
    ptrPos: { x: 0, y: 0 },
    ptrVisible: false,
    w: 1280, h: 720
  };

  function getSheet() {
    const mx = FL.clamp(st.w * 0.032, 16, 48);
    const top = st.w <= 1180 ? 106 : 116;
    const bot = 22;
    return { x: mx, y: top, w: Math.max(240, st.w - mx * 2), h: Math.max(200, st.h - top - bot) };
  }

  function handBrush(hand) {
    const depth = FL.clamp((hand.handScale - 48) / 145, 0, 1);
    const width = 2.6 + depth * 13.5;
    const pal = PALETTES[st.palIdx];
    const color = pal.mode === "prism"
      ? FL.hslToHex(Math.round(285 - FL.clamp((hand.signedTiltDeg + 70) / 140, 0, 1) * 255), 84, 42)
      : pal.color;
    return { width, color };
  }

  function appendPoint(srcKey, x, y, width, color) {
    let s = st.activeBySource[srcKey];
    if (!s) {
      s = { brush: BRUSHES[st.brushIdx].id, mirror: st.mirror, points: [] };
      st.activeBySource[srcKey] = s;
      FL.sound.playBrushSoft(460 + width * 16);
    }
    const nx = x / Math.max(1, st.w), ny = y / Math.max(1, st.h);
    if (s.points.length > 0) {
      const last = s.points[s.points.length - 1];
      if (Math.hypot((nx - last.nx) * st.w, (ny - last.ny) * st.h) < 3.0) return;
      width = last.w * 0.65 + width * 0.35;
    }
    s.points.push({ nx, ny, w: width, color });
    if (s.brush === "spark") {
      FL.fx.addParticle({
        x, y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40 - 6,
        life: 0.45, maxLife: 0.7, kind: "ember", length: 3, width: 1.8,
        hotColor: "#fff", midColor: color, tailColor: color, drag: 0.94, gravity: 14
      });
    }
  }

  function finishStroke(srcKey) {
    const s = st.activeBySource[srcKey];
    if (!s) return;
    if (s.points.length >= 2) {
      st.strokes.push(s);
      if (st.strokes.length > 90) st.strokes.shift();
    }
    st.activeBySource[srcKey] = null;
  }

  function undo() {
    if (st.strokes.length === 0) return;
    st.strokes.pop();
    FL.sound.playThrowWhoosh();
  }

  function clearAll(origin = null) {
    finishStroke(0); finishStroke(1); finishStroke("ptr");
    st.strokes = [];
    if (origin) FL.fx.addRipple(origin.x, origin.y, Math.min(st.w, st.h) * 0.35, "#34d399");
    FL.sound.playSnapClear();
  }

  function drawStroke(ctx, stroke, mirrored) {
    const pts = stroke.points;
    if (pts.length < 2) return;
    const xOf = (p) => (mirrored ? (1 - p.nx) * st.w : p.nx * st.w);
    const yOf = (p) => p.ny * st.h;
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const x0 = xOf(p0), y0 = yOf(p0), x1 = xOf(p1), y1 = yOf(p1);
      const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
      const px = i === 1 ? x0 : (xOf(pts[i - 2]) + x0) * 0.5;
      const py = i === 1 ? y0 : (yOf(pts[i - 2]) + y0) * 0.5;
      const w = (p0.w + p1.w) * 0.5;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(x0, y0, mx, my);
      if (stroke.brush === "glow") {
        ctx.strokeStyle = FL.hexToRgba(p1.color, 0.24); ctx.lineWidth = w * 2.5; ctx.stroke();
      }
      ctx.strokeStyle = FL.hexToRgba(p1.color, 0.96); ctx.lineWidth = w; ctx.stroke();
    }
    ctx.restore();
  }

  FL.registerModule({
    id: "draw",
    name: "Air Draw",
    short: "Air Draw",
    tag: "Zeichenblatt",
    accent: "#34d399",
    prefersPaperBackdrop: true,
    hideHandCursor: true,
    desc: "Auf einem Zeichenblatt (Blanko, Kariert, Liniert) per Pinch oder iPad-Stift zeichnen — Handabstand regelt Strichstärke, inkl. Spiegel-Symmetrie.",

    init(w, h) { st.w = w; st.h = h; },
    onDeactivate() { finishStroke(0); finishStroke(1); finishStroke("ptr"); },
    resize(w, h) { st.w = w; st.h = h; },
    reset(w, h) { st.w = w; st.h = h; clearAll(); },

    getGestures() {
      return [
        { key: "Pinch & Ziehen", val: "Auf dem Blatt zeichnen (Abstand = Breite)" },
        { key: "Hand neigen", val: "Im Prism-Modus ändert Neigung die Farbe" },
        { key: "Schnipsen / Clear", val: "Blatt leeren · Mirror spiegelt symmetrisch" }
      ];
    },

    getDockItems() {
      return [
        ...PALETTES.map((p, idx) => ({
          id: `dr-c-${p.id}`,
          label: p.label,
          active: st.palIdx === idx,
          action: () => { st.palIdx = idx; FL.sound.playBrushSoft(480 + idx * 50); }
        })),
        { sep: true },
        { id: "dr-paper", label: PAPERS[st.paperIdx].label, active: false, action: () => { st.paperIdx = (st.paperIdx + 1) % PAPERS.length; } },
        { id: "dr-brush", label: BRUSHES[st.brushIdx].label, active: false, action: () => { st.brushIdx = (st.brushIdx + 1) % BRUSHES.length; } },
        { id: "dr-mirror", label: "Spiegel", active: st.mirror, warn: st.mirror, action: () => { st.mirror = !st.mirror; } },
        { id: "dr-undo", label: "Undo", active: false, action: () => undo() },
        { id: "dr-clear", label: "Leeren", active: false, action: () => clearAll({ x: st.w * 0.5, y: st.h * 0.5 }) }
      ];
    },

    onSnap(origin) { clearAll(origin); },

    update(dt, nowMs, hands, w, h) {
      st.w = w; st.h = h;
      for (const hand of hands) {
        if (!hand.present || !hand.activePinch) {
          finishStroke(hand.slotIndex);
          continue;
        }
        const { width, color } = handBrush(hand);
        appendPoint(hand.slotIndex, hand.pinchPos.x, hand.pinchPos.y, width, color);
      }
    },

    render(ctx, nowMs, hands) {
      const sheet = getSheet();
      const paper = PAPERS[st.paperIdx].id;

      ctx.save();
      // Stapelblatt + Hauptblatt
      ctx.fillStyle = "#e6e3da";
      ctx.beginPath(); ctx.roundRect(sheet.x + 5, sheet.y + 6, sheet.w, sheet.h, 8); ctx.fill();
      ctx.fillStyle = "#fcfbf7";
      ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(sheet.x, sheet.y, sheet.w, sheet.h, 8); ctx.fill(); ctx.stroke();

      // Clip auf Blattfläche
      ctx.save();
      ctx.beginPath(); ctx.roundRect(sheet.x, sheet.y, sheet.w, sheet.h, 8); ctx.clip();

      if (paper === "grid") {
        ctx.strokeStyle = "rgba(59, 130, 246, 0.14)"; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = sheet.x + 28; x < sheet.x + sheet.w; x += 28) { ctx.moveTo(x + 0.5, sheet.y); ctx.lineTo(x + 0.5, sheet.y + sheet.h); }
        for (let y = sheet.y + 28; y < sheet.y + sheet.h; y += 28) { ctx.moveTo(sheet.x, y + 0.5); ctx.lineTo(sheet.x + sheet.w, y + 0.5); }
        ctx.stroke();
      } else if (paper === "lined") {
        ctx.strokeStyle = "rgba(59, 130, 246, 0.18)"; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let y = sheet.y + 44; y < sheet.y + sheet.h - 14; y += 34) { ctx.moveTo(sheet.x, y + 0.5); ctx.lineTo(sheet.x + sheet.w, y + 0.5); }
        ctx.stroke();
      }

      if (st.mirror) {
        ctx.setLineDash([5, 7]); ctx.strokeStyle = "rgba(15, 23, 42, 0.24)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(st.w * 0.5, sheet.y + 8); ctx.lineTo(st.w * 0.5, sheet.y + sheet.h - 8); ctx.stroke();
        ctx.setLineDash([]);
      }

      const all = [...st.strokes];
      for (const k of [0, 1, "ptr"]) if (st.activeBySource[k]) all.push(st.activeBySource[k]);
      for (const s of all) {
        drawStroke(ctx, s, false);
        if (s.mirror) drawStroke(ctx, s, true);
      }
      ctx.restore();

      // Pinsel-Vorschau für Hände
      for (const hand of hands) {
        if (!hand.present) continue;
        const { width, color } = handBrush(hand);
        const r = Math.max(4, width * 0.72);
        ctx.beginPath(); ctx.arc(hand.pinchPos.x, hand.pinchPos.y, r, 0, Math.PI * 2);
        ctx.fillStyle = FL.hexToRgba(color, hand.activePinch ? 0.42 : 0.14); ctx.fill();
        ctx.strokeStyle = FL.hexToRgba(color, 0.94); ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.restore();
    },

    onPointerDown(x, y) {
      FL.sound.init();
      st.ptrVisible = true; st.ptrPos = { x, y };
      const pal = PALETTES[st.palIdx];
      const col = pal.mode === "prism" ? FL.hslToHex((x / Math.max(1, st.w)) * 280 + 40, 84, 42) : pal.color;
      appendPoint("ptr", x, y, st.ptrWidth, col);
      return true;
    },

    onPointerMove(x, y) {
      st.ptrPos = { x, y };
      if (!st.activeBySource.ptr) return;
      const pal = PALETTES[st.palIdx];
      const col = pal.mode === "prism" ? FL.hslToHex((x / Math.max(1, st.w)) * 280 + 40, 84, 42) : pal.color;
      appendPoint("ptr", x, y, st.ptrWidth, col);
    },

    onPointerUp() { finishStroke("ptr"); },
    onWheel(deltaY) { st.ptrWidth = FL.clamp(st.ptrWidth - Math.sign(deltaY) * 1.0, 2.5, 18); },
    onKeyDown(k) {
      const i = parseInt(k, 10) - 1;
      if (i >= 0 && i < PALETTES.length) st.palIdx = i;
      else if (k.toLowerCase() === "z") undo();
      else if (k.toLowerCase() === "c") clearAll();
      else if (k.toLowerCase() === "v") st.mirror = !st.mirror;
    }
  });
})(window);
