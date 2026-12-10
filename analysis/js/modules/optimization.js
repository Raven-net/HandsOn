/* ============================================================================
 * Modul 4.2: Extremwertprobleme mit Nebenbedingungen (Q-Phase eA / LK)
 * - Live Split-Screen: Links geometrisches Problem (Pinch-ziehbar!),
 *   Rechts Zielfunktion Z(u) inkl. Z'(u), Optimum & Randwerte!
 * - 3 Abitur-Klassiker: Rechteck unter Parabel, Konservendose (V=1 L), Blechschachtel
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const PROBLEMS = [
    {
      id: "rect",
      label: "Rechteck unter Parabel",
      shortTitle: "Rechteck unter f(x) = 4 − x²",
      varName: "u",
      unit: "LE",
      zUnit: "FE",
      uMin: 0.08,
      uMax: 1.96,
      uDef: 0.65,
      uOpt: Math.sqrt(4 / 3),
      goal: "Max",
      Z: (u) => 2 * u * (4 - u * u),
      dZ: (u) => 8 - 6 * u * u,
      zBounds: [0, 2.1, -2.5, 7.5],
      formula: "HB: A = 2u·v  ·  NB: v = 4−u²  ⇒  Z(u) = 8u − 2u³"
    },
    {
      id: "can",
      label: "Dose (V = 1 L)",
      shortTitle: "Konservendose (V = 1000 cm³)",
      varName: "r",
      unit: "cm",
      zUnit: "cm²",
      uMin: 2.3,
      uMax: 10.5,
      uDef: 3.6,
      uOpt: Math.cbrt(500 / Math.PI), // ~5.419 cm -> h = 2r!
      goal: "Min",
      Z: (r) => 2 * Math.PI * r * r + 2000 / r,
      dZ: (r) => 4 * Math.PI * r - 2000 / (r * r),
      zBounds: [2.0, 11.0, 400, 1180],
      formula: "HB: O = 2πr²+2πrh  ·  NB: h = V/(πr²)  ⇒  Min bei h = 2r"
    },
    {
      id: "box",
      label: "Blechschachtel",
      shortTitle: "Offene Schachtel (Blech 24 × 24 cm)",
      varName: "x",
      unit: "cm",
      zUnit: "cm³",
      uMin: 0.3,
      uMax: 11.7,
      uDef: 2.0,
      uOpt: 4.0,
      goal: "Max",
      Z: (x) => x * (24 - 2 * x) * (24 - 2 * x),
      dZ: (x) => (24 - 2 * x) * (24 - 6 * x),
      zBounds: [0, 12.2, -120, 1200],
      formula: "V(x) = x · (24 − 2x)²  auf (0; 12)  ⇒  Max bei x = 4 cm"
    }
  ];

  const state = {
    probIdx: 0,
    u: 0.65,
    showDerivZ: true,
    showOptHint: true,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function getProb() {
    return PROBLEMS[state.probIdx];
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    const p = getProb();
    state.u = p.uDef;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 126;
    const totalH = Math.max(260, h - topY - 134);
    const totalW = Math.max(360, rightLimit - leftX);
    const splitGap = 14;
    const wLeft = Math.round((totalW - splitGap) * 0.50);
    const wRight = totalW - splitGap - wLeft;
    const p = getProb();

    const leftBox = { x: leftX, y: topY, w: wLeft, h: totalH };
    const vpZ = ML.createViewport(
      { x: leftX + wLeft + splitGap, y: topY, w: wRight, h: totalH },
      p.zBounds[0],
      p.zBounds[1],
      p.zBounds[2],
      p.zBounds[3]
    );

    const vpGeom = p.id === "rect"
      ? ML.createViewport(leftBox, -2.5, 2.5, -0.5, 4.7)
      : null;

    let geomHandle;
    if (p.id === "rect") {
      geomHandle = vpGeom.toPx(state.u, 4 - state.u * state.u);
    } else if (p.id === "can") {
      const cx = leftBox.x + leftBox.w * 0.5;
      const baseY = leftBox.y + leftBox.h - 46;
      const rPx = ML.clamp(state.u * 11.5, 24, leftBox.w * 0.36);
      geomHandle = { x: cx + rPx, y: baseY - 10 };
    } else {
      const sidePx = Math.min(leftBox.w - 64, leftBox.h - 90);
      const sx0 = leftBox.x + (leftBox.w - sidePx) * 0.5;
      const sy0 = leftBox.y + 46 + (leftBox.h - 60 - sidePx) * 0.5;
      const cutPx = (state.u / 24) * sidePx;
      geomHandle = { x: sx0 + cutPx, y: sy0 + cutPx };
    }

    const zPx = vpZ.toPx(state.u, p.Z(state.u));

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const sliderY = Math.min(h - 54, topY + totalH + 74);
    const sliderU = {
      id: "sliderU",
      x: sliderStart,
      y: sliderY,
      w: Math.min(430, availW),
      min: p.uMin,
      max: p.uMax,
      value: state.u,
      label: `Freie Variable ${p.varName} [${p.unit}]`,
      valueText: `${p.varName} = ${ML.fmt(state.u, 2)} ${p.unit}`,
      color: "#f97316"
    };

    return { leftBox, vpGeom, vpZ, geomHandle, zPx, sliderU, prob: p };
  }

  function setUFromGeom(pt, lay) {
    const p = lay.prob;
    if (p.id === "rect") {
      state.u = ML.clamp(Math.abs(lay.vpGeom.toMathX(pt.x)), p.uMin, p.uMax);
    } else if (p.id === "can") {
      const cx = lay.leftBox.x + lay.leftBox.w * 0.5;
      state.u = ML.clamp(Math.abs(pt.x - cx) / 11.5, p.uMin, p.uMax);
    } else {
      const sidePx = Math.min(lay.leftBox.w - 64, lay.leftBox.h - 90);
      const sx0 = lay.leftBox.x + (lay.leftBox.w - sidePx) * 0.5;
      state.u = ML.clamp(((pt.x - sx0) / sidePx) * 24, p.uMin, p.uMax);
    }
  }

  const optimizationModule = {
    id: "optimization",
    name: "Extremwertprobleme (HB/NB/ZF)",
    grade: "Q-Phase (eA / LK)",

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
        { key: "Pinch auf Figur", val: "Freie Größe (u, r oder x) direkt verformen" },
        { key: "Pinch auf Z(u)", val: "Punkt direkt auf der Zielfunktion ziehen" },
        { key: "Pinch oben", val: "Abitur-Aufgabe wählen & Optimum anspringen" }
      ];
    },

    getDockItems() {
      const p = getProb();
      return [
        ...PROBLEMS.map((pr, idx) => ({
          id: `opt-p-${pr.id}`,
          label: pr.label,
          active: state.probIdx === idx,
          action: (w, h) => {
            state.probIdx = idx;
            resetMod(w, h);
          }
        })),
        { sep: true },
        { id: "opt-jump", label: "Zum Optimum", active: Math.abs(state.u - p.uOpt) < 0.08, action: () => { state.u = p.uOpt; } },
        { id: "opt-dz", label: "Ableitung Z′", active: state.showDerivZ, action: () => { state.showDerivZ = !state.showDerivZ; } },
        { id: "opt-hint", label: "Optimum-Marker", active: state.showOptHint, action: () => { state.showOptHint = !state.showOptHint; } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const { vpZ, geomHandle, zPx, sliderU, prob } = lay;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (ML.dist2D(hand.pinchPos, geomHandle) < 46) {
              state.hoverKeys.add("geom");
              hand.roleTag = `Pinch · ${prob.varName} ändern`;
              hand.roleColor = theme.orange;
            } else if (ML.dist2D(hand.pinchPos, zPx) < 44) {
              state.hoverKeys.add("zpt");
              hand.roleTag = "Pinch · Zielfunktion";
              hand.roleColor = theme.fn;
            } else if (ML.hitTestSlider(hand.pinchPos, sliderU)) {
              state.hoverKeys.add("sliderU");
              hand.roleTag = sliderU.label;
              hand.roleColor = sliderU.color;
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          if (ML.dist2D(hand.pinchPos, geomHandle) < 58) state.handGrab[s] = "geom";
          else if (ML.dist2D(hand.pinchPos, zPx) < 54) state.handGrab[s] = "zpt";
          else if (ML.hitTestSlider(hand.pinchPos, sliderU, 30)) state.handGrab[s] = "sliderU";
        }

        const g = state.handGrab[s];
        if (g === "geom") {
          setUFromGeom(hand.pinchPos, lay);
          hand.roleTag = `${prob.varName} = ${ML.fmt(state.u, 2)}`;
          hand.roleColor = theme.orange;
        } else if (g === "zpt") {
          state.u = ML.clamp(vpZ.toMathX(hand.pinchPos.x), prob.uMin, prob.uMax);
          hand.roleTag = `${prob.varName} = ${ML.fmt(state.u, 2)}`;
          hand.roleColor = theme.fn;
        } else if (g === "sliderU") {
          state.u = ML.sliderValueFromX(hand.pinchPos.x, sliderU);
          hand.roleTag = sliderU.valueText;
          hand.roleColor = sliderU.color;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { leftBox, vpGeom, vpZ, geomHandle, zPx, sliderU, prob } = lay;
      const isOpt = Math.abs(state.u - prob.uOpt) < (prob.uMax - prob.uMin) * 0.025;

      // ---- LINKE SEITE: Geometrisches Modell ----
      if (prob.id === "rect") {
        ML.drawCoordSystem(ctx, vpGeom, theme, { title: "Geometrie: Rechteck unter f(x) = 4 − x²" });
        const v = 4 - state.u * state.u;
        const pTL = vpGeom.toPx(-state.u, v);
        const pBR = vpGeom.toPx(state.u, 0);

        ML.clipViewport(ctx, vpGeom, () => {
          ctx.fillStyle = isOpt ? theme.areaGreen : theme.areaAmber;
          ctx.strokeStyle = isOpt ? theme.emerald : theme.orange;
          ctx.lineWidth = 2.4;
          ctx.fillRect(pTL.x, pTL.y, pBR.x - pTL.x, pBR.y - pTL.y);
          ctx.strokeRect(pTL.x, pTL.y, pBR.x - pTL.x, pBR.y - pTL.y);

          ML.drawPillLabel(ctx, (pTL.x + pBR.x) * 0.5, (pTL.y + pBR.y) * 0.5, `A = ${ML.fmt(prob.Z(state.u), 2)} FE`, theme, isOpt ? theme.emerald : theme.orange);
        });
        ML.plotFunction(ctx, vpGeom, (x) => 4 - x * x, theme.fn, { width: 3.0 });
      } else {
        ctx.save();
        ctx.fillStyle = theme.cardBg;
        ctx.strokeStyle = theme.pillBorder;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(leftBox.x, leftBox.y, leftBox.w, leftBox.h, 16);
        ctx.fill();
        ctx.stroke();

        ctx.font = "650 12px -apple-system, sans-serif";
        ctx.fillStyle = theme.text;
        ctx.textAlign = "left";
        ctx.fillText(`Geometrie: ${prob.shortTitle}`, leftBox.x + 14, leftBox.y + 22);

        if (prob.id === "can") {
          const r = state.u;
          const heightCm = 1000 / (Math.PI * r * r);
          const cx = leftBox.x + leftBox.w * 0.5;
          const baseY = leftBox.y + leftBox.h - 46;
          const rPx = ML.clamp(r * 11.5, 24, leftBox.w * 0.36);
          const hPx = ML.clamp(heightCm * 10.5, 28, leftBox.h - 115);
          const ellRY = Math.min(20, rPx * 0.28);

          // Zylinder-Körper
          ctx.fillStyle = isOpt ? theme.areaGreen : theme.areaPos;
          ctx.strokeStyle = isOpt ? theme.emerald : theme.fn;
          ctx.lineWidth = 2.2;

          ctx.beginPath();
          ctx.moveTo(cx - rPx, baseY - hPx);
          ctx.lineTo(cx - rPx, baseY);
          ctx.ellipse(cx, baseY, rPx, ellRY, 0, Math.PI, 0, true);
          ctx.lineTo(cx + rPx, baseY - hPx);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Deckel-Ellipse
          ctx.fillStyle = ML.hexToRgba(isOpt ? theme.emerald : theme.fn, 0.25);
          ctx.beginPath();
          ctx.ellipse(cx, baseY - hPx, rPx, ellRY, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Maßlinien r und h
          ML.drawArrow(ctx, cx, baseY - hPx, cx + rPx, baseY - hPx, theme.orange, { width: 2.2, headLen: 8, label: `r = ${ML.fmt(r, 1)}`, theme });
          ML.drawArrow(ctx, cx - rPx - 20, baseY, cx - rPx - 20, baseY - hPx, theme.amber, { width: 2.0, headLen: 8 });
          ML.drawPillLabel(ctx, cx - rPx - 24, baseY - hPx * 0.5, `h = ${ML.fmt(heightCm, 1)} cm`, theme, theme.amber);
          ML.drawPillLabel(ctx, cx, leftBox.y + 48, `Verhältnis h / (2r) = ${ML.fmt(heightCm / (2 * r), 2)}${isOpt ? "  ✓ Optimal!" : ""}`, theme, isOpt ? theme.emerald : theme.textMuted);
        } else {
          // Schachtel aus 24x24 cm Blech
          const sidePx = Math.min(leftBox.w - 64, leftBox.h - 90);
          const sx0 = leftBox.x + (leftBox.w - sidePx) * 0.5;
          const sy0 = leftBox.y + 46 + (leftBox.h - 60 - sidePx) * 0.5;
          const cutPx = (state.u / 24) * sidePx;

          // Gesamtes Blech
          ctx.fillStyle = theme.areaPos;
          ctx.strokeStyle = theme.fn;
          ctx.lineWidth = 2;
          ctx.fillRect(sx0, sy0, sidePx, sidePx);
          ctx.strokeRect(sx0, sy0, sidePx, sidePx);

          // Ausgeschnittene 4 Ecken (rot schraffiert / getönt)
          ctx.fillStyle = theme.areaNeg;
          ctx.strokeStyle = theme.rose;
          ctx.lineWidth = 1.6;
          for (const [ex, ey] of [
            [sx0, sy0],
            [sx0 + sidePx - cutPx, sy0],
            [sx0, sy0 + sidePx - cutPx],
            [sx0 + sidePx - cutPx, sy0 + sidePx - cutPx]
          ]) {
            ctx.fillRect(ex, ey, cutPx, cutPx);
            ctx.strokeRect(ex, ey, cutPx, cutPx);
          }

          // Faltboden in der Mitte
          ctx.fillStyle = isOpt ? theme.areaGreen : theme.areaAmber;
          ctx.strokeStyle = isOpt ? theme.emerald : theme.amber;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([5, 4]);
          ctx.fillRect(sx0 + cutPx, sy0 + cutPx, sidePx - 2 * cutPx, sidePx - 2 * cutPx);
          ctx.strokeRect(sx0 + cutPx, sy0 + cutPx, sidePx - 2 * cutPx, sidePx - 2 * cutPx);
          ctx.setLineDash([]);

          ML.drawPillLabel(ctx, sx0 + sidePx * 0.5, sy0 + sidePx * 0.5, `Boden: ${ML.fmt(24 - 2 * state.u, 1)}² cm² · h = ${ML.fmt(state.u, 1)}`, theme, isOpt ? theme.emerald : theme.amber);
        }
        ctx.restore();
      }

      ML.drawHandle(ctx, geomHandle.x, geomHandle.y, theme.orange, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("geom"),
        grabbed: state.handGrab[0] === "geom" || state.handGrab[1] === "geom" || state.pointerGrab === "geom",
        label: `${prob.varName} = ${ML.fmt(state.u, 2)}`,
        labelDy: -22
      });

      // ---- RECHTE SEITE: Zielfunktion Z(u) ----
      ML.drawCoordSystem(ctx, vpZ, theme, {
        title: `Zielfunktion Z(${prob.varName})  [${prob.zUnit}]`,
        xLabel: prob.varName,
        yLabel: "Z"
      });

      // Ableitung Z'(u) (skaliert damit gut lesbar)
      if (state.showDerivZ) {
        const dScale = prob.id === "rect" ? 0.45 : prob.id === "can" ? 1.0 : 0.4;
        const yOff = prob.id === "can" ? 720 : 0;
        ML.plotFunction(ctx, vpZ, (u) => yOff + prob.dZ(u) * dScale, ML.hexToRgba(theme.deriv1, 0.65), {
          width: 1.9,
          dashed: true,
          xFrom: prob.uMin,
          xTo: prob.uMax
        });
      }

      ML.plotFunction(ctx, vpZ, prob.Z, theme.fn, { width: 3.1, xFrom: prob.uMin, xTo: prob.uMax });

      // Optimum-Marker
      if (state.showOptHint) {
        ML.clipViewport(ctx, vpZ, () => {
          const optP = vpZ.toPx(prob.uOpt, prob.Z(prob.uOpt));
          ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.55);
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(optP.x, vpZ.box.y);
          ctx.lineTo(optP.x, vpZ.box.y + vpZ.box.h);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = theme.emerald;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(optP.x, optP.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, optP.x, optP.y + (prob.goal === "Min" ? 24 : -22), `${prob.goal}: ${prob.varName}* = ${ML.fmt(prob.uOpt, 2)}`, theme, theme.emerald);
        });
      }

      // Aktueller Punkt auf Zielfunktion
      ML.drawHandle(ctx, zPx.x, ML.clamp(zPx.y, vpZ.box.y + 14, vpZ.box.y + vpZ.box.h - 14), theme.fn, theme, {
        radius: 8,
        hovered: state.hoverKeys.has("zpt"),
        grabbed: state.handGrab[0] === "zpt" || state.handGrab[1] === "zpt" || state.pointerGrab === "zpt",
        label: `Z = ${ML.fmt(prob.Z(state.u), 1)}`,
        labelDy: prob.goal === "Min" ? -24 : 24
      });

      ML.drawCanvasSlider(ctx, sliderU, theme, {
        hovered: state.hoverKeys.has("sliderU"),
        grabbed: state.handGrab[0] === "sliderU" || state.handGrab[1] === "sliderU" || state.pointerGrab === "sliderU"
      });
    },

    getHudData() {
      const p = getProb();
      const zCur = p.Z(state.u);
      const zOpt = p.Z(p.uOpt);
      const dz = p.dZ(state.u);
      return {
        topic: `Optimierung (${p.label})`,
        grade: "Q-Phase (eA / LK)",
        formula: p.formula,
        metrics: [
          { label: `Variable ${p.varName}`, value: `${ML.fmt(state.u, 2)} ${p.unit}` },
          { label: `Zielfunktion Z(${p.varName})`, value: `${ML.fmt(zCur, 1)} ${p.zUnit}` },
          { label: `Ableitung Z′(${p.varName})`, value: ML.fmt(dz, 2) },
          { label: `Optimum (${p.goal})`, value: `${ML.fmt(zOpt, 1)} ${p.zUnit}` }
        ],
        note: "Genau am globalen Extremum ist Z′ = 0 (waagerechte Tangente). Vergleiche im Abitur stets auch die Intervallränder!"
      };
    },

    getLiveExplanation() {
      const p = getProb();
      const dz = p.dZ(state.u);
      if (Math.abs(state.u - p.uOpt) < (p.uMax - p.uMin) * 0.03) {
        return `Optimum erreicht! Bei ${p.varName}* ≈ ${ML.fmt(p.uOpt, 2)} ${p.unit} ist Z′ ≈ 0 und Z erreicht das globale ${p.goal === "Max" ? "Maximum" : "Minimum"} von ${ML.fmt(p.Z(p.uOpt), 1)} ${p.zUnit}.`;
      }
      const dir = (p.goal === "Max" ? dz > 0 : dz < 0) ? "größer" : "kleiner";
      return `Aktuell ${p.varName} = ${ML.fmt(state.u, 2)} ${p.unit} mit Z = ${ML.fmt(p.Z(state.u), 1)} ${p.zUnit} und Z′ = ${ML.fmt(dz, 2)} ≠ 0 — wähle ${p.varName} etwas ${dir}, um zum Optimum (${ML.fmt(p.uOpt, 2)}) zu gelangen!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.dist2D(pt, lay.geomHandle) < 38) { state.pointerGrab = "geom"; this.onPointerMove(x, y); return true; }
      if (ML.dist2D(pt, lay.zPx) < 36) { state.pointerGrab = "zpt"; this.onPointerMove(x, y); return true; }
      if (ML.hitTestSlider(pt, lay.sliderU, 24)) { state.pointerGrab = "sliderU"; this.onPointerMove(x, y); return true; }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "geom") setUFromGeom({ x, y }, lay);
      else if (state.pointerGrab === "zpt") state.u = ML.clamp(lay.vpZ.toMathX(x), lay.prob.uMin, lay.prob.uMax);
      else if (state.pointerGrab === "sliderU") state.u = ML.sliderValueFromX(x, lay.sliderU);
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  ML.modules.optimization = optimizationModule;
})(window);
