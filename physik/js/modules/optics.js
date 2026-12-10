/* ============================================================================
 * Modul 3: Geometrische Optik & Brechung (Sek I / Sek II)
 * - Sammellinse (inkl. Lupe), Zerstreuungslinse, Hohlspiegel & Snellius-Brechung
 * - Reine Pinch-Steuerung: Offene Hände verändern nichts versehentlich;
 *   Pinch greift Gegenstand G, Brennpunkt F/F' oder Laser-Einfallswinkel α.
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const PX_PER_CM = 14;

  const MATERIALS = [
    { id: "air-glass", label: "Luft → Glas", n1: 1.00, n2: 1.50, name1: "Luft (n₁ = 1,00)", name2: "Glas (n₂ = 1,50)" },
    { id: "glass-air", label: "Glas → Luft", n1: 1.50, n2: 1.00, name1: "Glas (n₁ = 1,50)", name2: "Luft (n₂ = 1,00)" },
    { id: "water-air", label: "Wasser → Luft", n1: 1.33, n2: 1.00, name1: "Wasser (n₁ = 1,33)", name2: "Luft (n₂ = 1,00)" }
  ];

  const state = {
    mode: "convex",
    width: 1280,
    height: 720,
    gPx: 260,
    Gpx: 92,
    fPx: 145,
    showBundle: false,
    matIdx: 1,
    alphaDeg: 34,
    dragTarget: null,
    handGrabs: { 0: null, 1: null }, // 'object' | 'focus' | 'refraction'
    hoverKeys: new Set(),
    twoPinchStartDist: null,
    twoPinchStartF: 145
  };

  function resetModule(w, h) {
    state.width = w;
    state.height = h;
    state.gPx = Math.min(w * 0.23, 270);
    state.Gpx = Math.min(h * 0.13, 94);
    state.fPx = Math.min(w * 0.125, 145);
    state.alphaDeg = 34;
    state.dragTarget = null;
    state.handGrabs = { 0: null, 1: null };
    state.hoverKeys.clear();
  }

  function getAxisOrigin() {
    const xL = state.mode === "mirror" ? state.width * 0.62 : state.width * 0.5;
    const y0 = state.height * 0.56;
    return { xL, y0 };
  }

  function drawFocalMarkers(ctx, xL, y0, fAbs, theme, bothSides = true) {
    ctx.save();
    ctx.font = "600 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";

    const focusHover = state.hoverKeys.has("focus") || state.handGrabs[0] === "focus" || state.handGrabs[1] === "focus";

    const pts = bothSides
      ? [
          { x: xL - fAbs, lbl: "F", isF: true },
          { x: xL - 2 * fAbs, lbl: "2F", isF: false },
          { x: xL + fAbs, lbl: "F'", isF: true },
          { x: xL + 2 * fAbs, lbl: "2F'", isF: false }
        ]
      : [
          { x: xL - fAbs, lbl: "F", isF: true },
          { x: xL - 2 * fAbs, lbl: "M (2F)", isF: false }
        ];

    for (const p of pts) {
      if (p.x < 24 || p.x > state.width - 24) continue;
      if (p.isF && focusHover) {
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(p.x, y0, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.strokeStyle = p.isF ? theme.accent : theme.textMuted;
      ctx.lineWidth = p.isF ? 2.1 : 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x, y0 - 7);
      ctx.lineTo(p.x, y0 + 7);
      ctx.stroke();

      ctx.fillStyle = p.isF ? theme.accent : theme.text;
      ctx.beginPath();
      ctx.arc(p.x, y0, p.isF ? 4.5 : 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.textMuted;
      ctx.fillText(p.lbl, p.x, y0 + 23);
    }
    ctx.restore();
  }

  function drawLensShape(ctx, xL, y0, lensH, isConvex, theme) {
    const bulge = PL.clamp(3800 / state.fPx, 12, 34);
    ctx.save();
    ctx.fillStyle = theme.glassFill;
    ctx.strokeStyle = theme.glassStroke;
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    if (isConvex) {
      ctx.moveTo(xL, y0 - lensH);
      ctx.quadraticCurveTo(xL + bulge, y0, xL, y0 + lensH);
      ctx.quadraticCurveTo(xL - bulge, y0, xL, y0 - lensH);
    } else {
      const edgeW = 14 + bulge * 0.45;
      const waist = 5;
      ctx.moveTo(xL - edgeW, y0 - lensH);
      ctx.lineTo(xL + edgeW, y0 - lensH);
      ctx.quadraticCurveTo(xL + waist, y0, xL + edgeW, y0 + lensH);
      ctx.lineTo(xL - edgeW, y0 + lensH);
      ctx.quadraticCurveTo(xL - waist, y0, xL - edgeW, y0 - lensH);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = PL.hexToRgba(theme.glassStroke, 0.35);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(xL, y0 - lensH - 18);
    ctx.lineTo(xL, y0 + lensH + 18);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawMirrorShape(ctx, xM, y0, mirrorH, theme) {
    const curve = PL.clamp(3200 / state.fPx, 14, 34);
    ctx.save();
    ctx.strokeStyle = PL.hexToRgba(theme.textMuted, 0.45);
    ctx.lineWidth = 1.4;
    for (let i = -8; i <= 8; i++) {
      const t = i / 8;
      const y = y0 + t * mirrorH;
      const x = xM - (1 - t * t) * curve * 0.35 + curve * 0.35;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 11, y - 6);
      ctx.stroke();
    }

    ctx.strokeStyle = theme.glassStroke;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(xM + curve * 0.35, y0 - mirrorH);
    ctx.quadraticCurveTo(xM - curve * 0.35, y0, xM + curve * 0.35, y0 + mirrorH);
    ctx.stroke();

    ctx.strokeStyle = PL.hexToRgba(theme.glassStroke, 0.3);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(xM, y0 - mirrorH - 14);
    ctx.lineTo(xM, y0 + mirrorH + 14);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawRaySeg(ctx, x1, y1, x2, y2, color, { dashed = false, width = 2.1, arrowAt = null } = {}) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (arrowAt !== null && !dashed) {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len > 30) {
        const ux = dx / len, uy = dy / len;
        const ax = x1 + dx * arrowAt, ay = y1 + dy * arrowAt;
        const hl = 8;
        ctx.beginPath();
        ctx.moveTo(ax + ux * hl * 0.5, ay + uy * hl * 0.5);
        ctx.lineTo(ax - ux * hl * 0.5 - uy * 3.8, ay - uy * hl * 0.5 + ux * 3.8);
        ctx.lineTo(ax - ux * hl * 0.5 + uy * 3.8, ay - uy * hl * 0.5 - ux * 3.8);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function renderLensOrMirror(ctx, w, h, theme) {
    const { xL, y0 } = getAxisOrigin();
    const lensH = Math.min(h * 0.32, 200);
    const isMirror = state.mode === "mirror";
    const isConvex = state.mode === "convex";
    const fSigned = state.mode === "concave" ? -state.fPx : state.fPx;

    const g = state.gPx;
    const G = state.Gpx;
    const xObj = xL - g;
    const yObjTip = y0 - G;

    ctx.save();
    ctx.strokeStyle = theme.gridAxis;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, y0);
    ctx.lineTo(w - 16, y0);
    ctx.stroke();
    ctx.restore();

    if (isMirror) {
      drawMirrorShape(ctx, xL, y0, lensH, theme);
      drawFocalMarkers(ctx, xL, y0, state.fPx, theme, false);
    } else {
      drawLensShape(ctx, xL, y0, lensH, isConvex, theme);
      drawFocalMarkers(ctx, xL, y0, state.fPx, theme, true);
    }

    const denom = g - fSigned;
    const atInfinity = Math.abs(denom) < 4;
    const b = atInfinity ? Infinity : (g * fSigned) / denom;
    const B = atInfinity ? Infinity : -G * (b / g);
    const isVirtual = !atInfinity && b < 0;

    const xImg = isMirror ? xL - b : xL + b;
    const yImgTip = y0 - B;
    const rightEdge = w - 20;
    const leftEdge = 20;

    if (state.showBundle && !atInfinity) {
      for (let i = -3; i <= 3; i++) {
        const ly = y0 + (i / 3.5) * (lensH * 0.85);
        drawRaySeg(ctx, xObj, yObjTip, xL, ly, PL.hexToRgba(theme.ray1, 0.22), { width: 1.2 });
        if (!isMirror) {
          const dx = isVirtual ? xL - xImg : xImg - xL;
          const dy = isVirtual ? ly - yImgTip : yImgTip - ly;
          const tEnd = dx > 1 ? (rightEdge - xL) / dx : 0;
          if (tEnd > 0) drawRaySeg(ctx, xL, ly, xL + dx * tEnd, ly + dy * tEnd, PL.hexToRgba(theme.ray1, 0.22), { width: 1.2 });
        }
      }
    }

    if (!isMirror) {
      drawRaySeg(ctx, xObj, yObjTip, xL, yObjTip, theme.ray1, { arrowAt: 0.5 });
      if (isConvex) {
        const dx = state.fPx, dy = y0 - yObjTip;
        const tMax = (rightEdge - xL) / dx;
        drawRaySeg(ctx, xL, yObjTip, xL + dx * tMax, yObjTip + dy * tMax, theme.ray1, { arrowAt: 0.35 });
        if (isVirtual && Number.isFinite(xImg)) {
          drawRaySeg(ctx, xL, yObjTip, xImg, yImgTip, PL.hexToRgba(theme.ray1, 0.65), { dashed: true, width: 1.6 });
        }
      } else {
        const dx = state.fPx, dy = yObjTip - y0;
        const tMax = (rightEdge - xL) / dx;
        drawRaySeg(ctx, xL, yObjTip, xL + dx * tMax, yObjTip + dy * tMax, theme.ray1, { arrowAt: 0.35 });
        drawRaySeg(ctx, xL, yObjTip, xL - state.fPx, y0, PL.hexToRgba(theme.ray1, 0.65), { dashed: true, width: 1.6 });
      }

      const mdx = xL - xObj, mdy = y0 - yObjTip;
      const tRight = (rightEdge - xObj) / Math.max(1, mdx);
      drawRaySeg(ctx, xObj, yObjTip, xObj + mdx * tRight, yObjTip + mdy * tRight, theme.ray2, { arrowAt: 0.32 });
      if (isVirtual && isConvex && Number.isFinite(xImg)) {
        drawRaySeg(ctx, xObj, yObjTip, xImg, yImgTip, PL.hexToRgba(theme.ray2, 0.65), { dashed: true, width: 1.6 });
      }

      if (!atInfinity && Number.isFinite(yImgTip) && Math.abs(yImgTip - y0) <= lensH * 1.45) {
        drawRaySeg(ctx, xObj, yObjTip, xL, yImgTip, theme.ray3, { arrowAt: 0.5 });
        drawRaySeg(ctx, xL, yImgTip, rightEdge, yImgTip, theme.ray3, { arrowAt: 0.38 });
        if (isVirtual) drawRaySeg(ctx, xL, yImgTip, xImg, yImgTip, PL.hexToRgba(theme.ray3, 0.65), { dashed: true, width: 1.6 });
        if (!isConvex) drawRaySeg(ctx, xL, yImgTip, xL + state.fPx, y0, PL.hexToRgba(theme.ray3, 0.45), { dashed: true, width: 1.4 });
      }
    } else {
      drawRaySeg(ctx, xObj, yObjTip, xL, yObjTip, theme.ray1, { arrowAt: 0.5 });
      const r1dx = -state.fPx, r1dy = y0 - yObjTip;
      const t1 = (leftEdge - xL) / r1dx;
      drawRaySeg(ctx, xL, yObjTip, xL + r1dx * t1, yObjTip + r1dy * t1, theme.ray1, { arrowAt: 0.35 });
      if (isVirtual && Number.isFinite(xImg)) drawRaySeg(ctx, xL, yObjTip, xImg, yImgTip, PL.hexToRgba(theme.ray1, 0.65), { dashed: true, width: 1.6 });

      drawRaySeg(ctx, xObj, yObjTip, xL, y0, theme.ray2, { arrowAt: 0.5 });
      const r2dx = xObj - xL, r2dy = y0 - yObjTip;
      const t2 = (leftEdge - xL) / Math.min(-1, r2dx);
      drawRaySeg(ctx, xL, y0, xL + r2dx * t2, y0 + r2dy * t2, theme.ray2, { arrowAt: 0.35 });
      if (isVirtual && Number.isFinite(xImg)) drawRaySeg(ctx, xL, y0, xImg, yImgTip, PL.hexToRgba(theme.ray2, 0.65), { dashed: true, width: 1.6 });

      if (!atInfinity && Number.isFinite(yImgTip) && Math.abs(yImgTip - y0) <= lensH * 1.4) {
        drawRaySeg(ctx, xObj, yObjTip, xL, yImgTip, theme.ray3, { arrowAt: 0.5 });
        drawRaySeg(ctx, xL, yImgTip, leftEdge, yImgTip, theme.ray3, { arrowAt: 0.35 });
        if (isVirtual) drawRaySeg(ctx, xL, yImgTip, xImg, yImgTip, PL.hexToRgba(theme.ray3, 0.65), { dashed: true, width: 1.6 });
      }
    }

    // GEGENSTAND (G) + Griffpunkt mit Hover-Halo
    const objHover = state.hoverKeys.has("object") || state.handGrabs[0] === "object" || state.handGrabs[1] === "object";
    PL.drawArrow(ctx, xObj, y0, xObj, yObjTip, theme.text, { width: 4.0, headLen: 13, theme });
    ctx.save();
    if (objHover) {
      ctx.strokeStyle = theme.ray1;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(xObj, yObjTip, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = theme.accent;
    ctx.strokeStyle = theme.bgInner;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(xObj, yObjTip, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    PL.drawPillLabel(ctx, xObj, y0 + 24, `Gegenstand G (${PL.fmt(g / PX_PER_CM, 1)} cm)`, theme);
    ctx.restore();

    if (atInfinity) {
      PL.drawPillLabel(ctx, xL + (isMirror ? -150 : 150), y0 - 50, "Bild im Unendlichen (g = f)", theme, theme.amber);
    } else if (xImg > 12 && xImg < w - 12 && Math.abs(B) < h * 0.45) {
      const imgCol = isVirtual ? theme.violet : theme.force;
      PL.drawArrow(ctx, xImg, y0, xImg, yImgTip, imgCol, { width: 3.8, headLen: 13, dashed: isVirtual, theme });
      PL.drawPillLabel(ctx, xImg, B < 0 ? y0 - 24 : y0 + 24, isVirtual ? "Virtuelles Bild B" : "Reelles Bild B", theme, imgCol);
    } else {
      PL.drawPillLabel(
        ctx,
        PL.clamp(xImg, 130, w - 130),
        y0 - 45,
        isVirtual ? "Stark vergrößertes virtuelles Bild" : "Stark vergrößertes reelles Bild",
        theme,
        theme.amber
      );
    }
  }

  function renderRefraction(ctx, w, h, theme) {
    const mat = MATERIALS[state.matIdx];
    const cx = w * 0.5;
    const cy = h * 0.56;
    const rayLen = Math.min(w, h) * 0.36;

    ctx.save();
    ctx.fillStyle = mat.n2 > mat.n1 ? theme.glassFill : PL.hexToRgba(theme.text, 0.03);
    ctx.fillRect(0, cy, w, h - cy);
    ctx.fillStyle = mat.n1 > mat.n2 ? theme.glassFill : "transparent";
    ctx.fillRect(0, 0, w, cy);

    ctx.strokeStyle = theme.glassStroke;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.stroke();

    ctx.strokeStyle = theme.gridAxis;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - rayLen - 16);
    ctx.lineTo(cx, cy + rayLen + 16);
    ctx.stroke();
    ctx.setLineDash([]);

    PL.drawPillLabel(ctx, Math.max(130, w * 0.16), cy - 30, mat.name1, theme);
    PL.drawPillLabel(ctx, Math.max(130, w * 0.16), cy + 30, mat.name2, theme);

    const alphaRad = (state.alphaDeg * Math.PI) / 180;
    const sinBeta = (mat.n1 / mat.n2) * Math.sin(alphaRad);
    const totalRefl = sinBeta >= 1.0;
    const betaRad = totalRefl ? Math.PI * 0.5 : Math.asin(sinBeta);

    if (mat.n1 > mat.n2) {
      const critRad = Math.asin(mat.n2 / mat.n1);
      const gx = cx - Math.sin(critRad) * (rayLen * 0.85);
      const gy = cy - Math.cos(critRad) * (rayLen * 0.85);
      ctx.strokeStyle = PL.hexToRgba(theme.force, 0.35);
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = PL.hexToRgba(theme.force, 0.8);
      ctx.font = "600 11.5px ui-monospace, Consolas, monospace";
      ctx.fillText(`αG = ${PL.fmt((critRad * 180) / Math.PI, 1)}°`, gx - 34, gy - 8);
    }

    const sx = cx - Math.sin(alphaRad) * rayLen;
    const sy = cy - Math.cos(alphaRad) * rayLen;
    drawRaySeg(ctx, sx, sy, cx, cy, theme.ray1, { width: 3.2, arrowAt: 0.5 });

    const laserHover = state.hoverKeys.has("refraction") || state.handGrabs[0] === "refraction" || state.handGrabs[1] === "refraction";
    if (laserHover) {
      ctx.strokeStyle = theme.ray1;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(sx, sy, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = theme.ray1;
    ctx.strokeStyle = theme.bgInner;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx, sy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const rx = cx + Math.sin(alphaRad) * rayLen;
    const ry = cy - Math.cos(alphaRad) * rayLen;
    const reflAlpha = totalRefl ? 1.0 : PL.clamp(0.22 + 0.65 * Math.pow(Math.sin(alphaRad), 3), 0.25, 0.85);
    drawRaySeg(ctx, cx, cy, rx, ry, totalRefl ? theme.force : PL.hexToRgba(theme.ray1, reflAlpha), {
      width: totalRefl ? 3.4 : 2.0,
      arrowAt: 0.52
    });

    if (!totalRefl) {
      const bx = cx + Math.sin(betaRad) * rayLen;
      const by = cy + Math.cos(betaRad) * rayLen;
      drawRaySeg(ctx, cx, cy, bx, by, theme.ray2, { width: 3.2, arrowAt: 0.52 });

      ctx.strokeStyle = theme.ray2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 56, Math.PI * 0.5 - betaRad, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = theme.ray2;
      ctx.font = "650 13px -apple-system, sans-serif";
      ctx.fillText(`β = ${PL.fmt((betaRad * 180) / Math.PI, 1)}°`, cx + 18, cy + 74);
    } else {
      PL.drawPillLabel(ctx, cx, cy + 56, "TOTALREFLEXION (α > αG)", theme, theme.force);
    }

    ctx.strokeStyle = theme.ray1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, -Math.PI * 0.5 - alphaRad, -Math.PI * 0.5);
    ctx.stroke();
    ctx.fillStyle = theme.ray1;
    ctx.font = "650 13px -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`α = ${PL.fmt(state.alphaDeg, 1)}°`, cx - 14, cy - 66);
    ctx.restore();
  }

  const opticsModule = {
    id: "optics",
    name: "Geometrische Optik",
    grade: "Sek I / II",

    init(w, h) {
      resetModule(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
      state.gPx = PL.clamp(state.gPx, 36, w * 0.44);
      state.fPx = PL.clamp(state.fPx, 65, w * 0.24);
    },

    reset(w, h) {
      resetModule(w, h);
    },

    getGestures() {
      if (state.mode === "refraction") {
        return [
          { key: "Pinch & Ziehen", val: "Einfallswinkel α stufenlos drehen" },
          { key: "Offene Hand", val: "Frei zeigen (Winkel bleibt fest)" },
          { key: "Pinch oben", val: "Medium & Modus direkt wählen" }
        ];
      }
      return [
        { key: "Pinch auf G", val: "Gegenstandsweite g & Höhe G ziehen" },
        { key: "Pinch auf F / 2×", val: "Brennweite f verstellen" },
        { key: "Offene Hand", val: "Frei zeigen (verstellt nichts)" }
      ];
    },

    getDockItems() {
      const base = [
        { id: "opt-conv", label: "Sammellinse", active: state.mode === "convex", action: () => { state.mode = "convex"; } },
        { id: "opt-conc", label: "Zerstreuungslinse", active: state.mode === "concave", action: () => { state.mode = "concave"; } },
        { id: "opt-mir", label: "Hohlspiegel", active: state.mode === "mirror", action: () => { state.mode = "mirror"; } },
        { id: "opt-ref", label: "Brechung (Snellius)", active: state.mode === "refraction", action: () => { state.mode = "refraction"; } },
        { sep: true }
      ];

      if (state.mode === "refraction") {
        MATERIALS.forEach((m, idx) => {
          base.push({ id: `mat-${idx}`, label: m.label, active: state.matIdx === idx, action: () => { state.matIdx = idx; } });
        });
      } else {
        base.push(
          { id: "f-down", label: "f −", active: false, action: () => { state.fPx = PL.clamp(state.fPx - 16, 65, 250); } },
          { id: "f-up", label: "f +", active: false, action: () => { state.fPx = PL.clamp(state.fPx + 16, 65, 250); } },
          { id: "lupe", label: "Lupe (g < f)", active: state.mode === "convex" && state.gPx < state.fPx, action: () => { state.mode = "convex"; state.gPx = Math.max(48, state.fPx * 0.62); } },
          { id: "bundle", label: "Strahlenbündel", active: state.showBundle, action: () => { state.showBundle = !state.showBundle; } }
        );
      }

      base.push({ sep: true }, { id: "reset", label: "Reset", active: false, action: (w, h) => resetModule(w, h) });
      return base;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();

      if (frozen) {
        state.handGrabs = { 0: null, 1: null };
        state.twoPinchStartDist = null;
        return;
      }

      const activePinchers = hands.filter((hh) => hh.present && hh.activePinch);

      // Freie Grabs bei Loslassen beenden
      for (const hand of hands) {
        if (!hand.present || !hand.activePinch) {
          state.handGrabs[hand.slotIndex] = null;
        }
      }

      if (state.mode === "refraction") {
        const cx = w * 0.5, cy = h * 0.56;
        const rayLen = Math.min(w, h) * 0.36;
        const aRad = (state.alphaDeg * Math.PI) / 180;
        const laserPt = { x: cx - Math.sin(aRad) * rayLen, y: cy - Math.cos(aRad) * rayLen };

        for (const hand of hands) {
          if (hand.present && !hand.activePinch && !hand.hoveringUI) {
            if (PL.dist2D(hand.pinchPos, laserPt) < 70) {
              state.hoverKeys.add("refraction");
              hand.roleTag = "Pinch · Winkel α";
              hand.roleColor = theme.ray1;
            }
          }
        }

        if (activePinchers.length > 0) {
          const h0 = activePinchers[0];
          state.handGrabs[h0.slotIndex] = "refraction";
          const dx = Math.max(8, cx - h0.pinchPos.x);
          const dy = Math.max(12, cy - h0.pinchPos.y);
          const targetDeg = PL.clamp((Math.atan2(dx, dy) * 180) / Math.PI, 4, 84);
          state.alphaDeg = PL.lerp(state.alphaDeg, targetDeg, 0.32);
          h0.roleTag = `α = ${PL.fmt(state.alphaDeg, 0)}°`;
          h0.roleColor = theme.ray1;
        }
        return;
      }

      const { xL, y0 } = getAxisOrigin();
      const xObj = xL - state.gPx;
      const yObjTip = y0 - state.Gpx;

      // Hover-Hinweise für offene Hände
      for (const hand of hands) {
        if (!hand.present || hand.activePinch || hand.hoveringUI) continue;
        const p = hand.pinchPos;
        const nearObj = Math.abs(p.x - xObj) < 50 && p.y > yObjTip - 45 && p.y < y0 + 35;
        const nearF =
          PL.dist2D(p, { x: xL - state.fPx, y: y0 }) < 44 ||
          (state.mode !== "mirror" && PL.dist2D(p, { x: xL + state.fPx, y: y0 }) < 44);
        if (nearObj) {
          state.hoverKeys.add("object");
          hand.roleTag = "Pinch · Gegenstand G";
          hand.roleColor = theme.ray1;
        } else if (nearF) {
          state.hoverKeys.add("focus");
          hand.roleTag = "Pinch · Brennweite f";
          hand.roleColor = theme.accent;
        }
      }

      // 2× Pinch skaliert Brennweite f direkt
      if (activePinchers.length === 2 && !state.handGrabs[activePinchers[0].slotIndex] && !state.handGrabs[activePinchers[1].slotIndex]) {
        const d = Math.max(40, PL.dist2D(activePinchers[0].pinchPos, activePinchers[1].pinchPos));
        if (state.twoPinchStartDist === null) {
          state.twoPinchStartDist = d;
          state.twoPinchStartF = state.fPx;
        } else {
          state.fPx = PL.clamp(state.twoPinchStartF * (d / state.twoPinchStartDist), 65, 250);
        }
        activePinchers[0].roleTag = `f = ${PL.fmt(state.fPx / PX_PER_CM, 1)} cm`;
        activePinchers[1].roleTag = "Brennweite f";
        activePinchers[0].roleColor = theme.accent;
        activePinchers[1].roleColor = theme.accent;
        return;
      }
      state.twoPinchStartDist = null;

      // 1× Pinch auf Gegenstand G oder Brennpunkt F/F'
      for (const hand of activePinchers) {
        const s = hand.slotIndex;
        const p = hand.pinchPos;

        if (!state.handGrabs[s]) {
          const dObj = Math.hypot(p.x - xObj, p.y - (y0 - state.Gpx * 0.5));
          const dFL = PL.dist2D(p, { x: xL - state.fPx, y: y0 });
          const dFR = state.mode !== "mirror" ? PL.dist2D(p, { x: xL + state.fPx, y: y0 }) : Infinity;
          if (dObj < 85 && dObj <= Math.min(dFL, dFR)) {
            state.handGrabs[s] = "object";
          } else if (Math.min(dFL, dFR) < 62 || p.x > xL + 15) {
            state.handGrabs[s] = "focus";
          } else if (p.x < xL - 15) {
            state.handGrabs[s] = "object";
          }
        }

        if (state.handGrabs[s] === "object") {
          state.gPx = PL.lerp(state.gPx, PL.clamp(xL - p.x, 38, xL - 42), 0.38);
          state.Gpx = PL.lerp(state.Gpx, PL.clamp(y0 - p.y, 34, Math.min(h * 0.28, 175)), 0.3);
          hand.roleTag = `g = ${PL.fmt(state.gPx / PX_PER_CM, 1)} cm`;
          hand.roleColor = theme.ray1;
        } else if (state.handGrabs[s] === "focus") {
          state.fPx = PL.lerp(state.fPx, PL.clamp(Math.abs(p.x - xL), 65, 245), 0.32);
          hand.roleTag = `f = ${PL.fmt(state.fPx / PX_PER_CM, 1)} cm`;
          hand.roleColor = theme.accent;
        }
      }
    },

    render(ctx, w, h, theme) {
      if (state.mode === "refraction") renderRefraction(ctx, w, h, theme);
      else renderLensOrMirror(ctx, w, h, theme);
    },

    getHudData() {
      if (state.mode === "refraction") {
        const mat = MATERIALS[state.matIdx];
        const aRad = (state.alphaDeg * Math.PI) / 180;
        const sinB = (mat.n1 / mat.n2) * Math.sin(aRad);
        const tr = sinB >= 1;
        const bDeg = tr ? NaN : (Math.asin(sinB) * 180) / Math.PI;
        const critDeg = mat.n1 > mat.n2 ? (Math.asin(mat.n2 / mat.n1) * 180) / Math.PI : NaN;

        return {
          topic: "Brechung & Totalreflexion",
          grade: "Sek I / II",
          formula: "n₁ · sin(α) = n₂ · sin(β)",
          metrics: [
            { label: "Einfallswinkel α", value: `${PL.fmt(state.alphaDeg, 1)}°` },
            { label: "Brechungswinkel β", value: tr ? "Totalreflexion" : `${PL.fmt(bDeg, 1)}°` },
            { label: "Brechzahl n₁ / n₂", value: `${PL.fmt(mat.n1, 2)} / ${PL.fmt(mat.n2, 2)}` },
            { label: "Grenzwinkel αG", value: Number.isFinite(critDeg) ? `${PL.fmt(critDeg, 1)}°` : "keiner (n₁ < n₂)" }
          ],
          note: tr
            ? "α überschreitet αG: Der Lichtstrahl wird zu 100 % an der Grenzfläche reflektiert."
            : "Per Pinch auf den Lichtstrahl lässt sich der Einfallswinkel α stufenlos drehen."
        };
      }

      const fCm = (state.mode === "concave" ? -state.fPx : state.fPx) / PX_PER_CM;
      const gCm = state.gPx / PX_PER_CM;
      const denom = gCm - fCm;
      const bCm = Math.abs(denom) < 0.2 ? Infinity : (gCm * fCm) / denom;
      const mag = Number.isFinite(bCm) ? Math.abs(bCm / gCm) : Infinity;
      const art = !Number.isFinite(bCm) ? "Im Unendlichen" : bCm < 0 ? "Virtuell, aufrecht" : "Reell, umgekehrt";

      return {
        topic: state.mode === "mirror" ? "Hohlspiegel" : state.mode === "concave" ? "Zerstreuungslinse" : "Sammellinse",
        grade: "Sek I / II",
        formula: "1 / f = 1 / g + 1 / b   ·   A = B / G = |b / g|",
        metrics: [
          { label: "Brennweite f", value: `${PL.fmt(fCm, 1)} cm` },
          { label: "Gegenstandsweite g", value: `${PL.fmt(gCm, 1)} cm` },
          { label: "Bildweite b", value: Number.isFinite(bCm) ? `${PL.fmt(bCm, 1)} cm` : "∞" },
          { label: "Maßstab · Art", value: Number.isFinite(mag) ? `${PL.fmt(mag, 2)}× · ${art.split(",")[0]}` : "∞" }
        ],
        note: `${art}. Greife Gegenstand G oder Brennpunkt F gezielt per Pinch.`
      };
    },

    onPointerDown(x, y) {
      if (state.mode === "refraction") {
        state.dragTarget = "refraction";
        this.onPointerMove(x, y);
        return true;
      }
      const { xL } = getAxisOrigin();
      if (Math.abs(x - (xL - state.gPx)) < 48) { state.dragTarget = "object"; return true; }
      if (Math.abs(x - (xL + state.fPx)) < 36 || Math.abs(x - (xL - state.fPx)) < 36 || x > xL) { state.dragTarget = "focus"; return true; }
      state.dragTarget = "object";
      this.onPointerMove(x, y);
      return true;
    },

    onPointerMove(x, y) {
      if (!state.dragTarget) return;
      if (state.dragTarget === "refraction") {
        const cx = state.width * 0.5, cy = state.height * 0.56;
        state.alphaDeg = PL.clamp((Math.atan2(Math.max(8, cx - x), Math.max(12, cy - y)) * 180) / Math.PI, 4, 84);
        return;
      }
      const { xL, y0 } = getAxisOrigin();
      if (state.dragTarget === "object") {
        state.gPx = PL.clamp(xL - x, 34, xL - 36);
        state.Gpx = PL.clamp(y0 - y, 30, Math.min(state.height * 0.28, 175));
      } else if (state.dragTarget === "focus") {
        state.fPx = PL.clamp(Math.abs(x - xL), 65, 250);
      }
    },

    onPointerUp() { state.dragTarget = null; },

    onWheel(deltaY) {
      if (state.mode === "refraction") state.alphaDeg = PL.clamp(state.alphaDeg - Math.sign(deltaY) * 2.5, 4, 84);
      else state.fPx = PL.clamp(state.fPx - Math.sign(deltaY) * 8, 65, 250);
    }
  };

  PL.modules.optics = opticsModule;
})(window);
