/* ============================================================================
 * Modul 1.3 (Jg. 10 · Sek I): Einheitskreis & Allgemeine Sinusfunktion
 * Kerncurriculum Mathematik Gymnasium Niedersachsen:
 * - Ansicht 1 (Einheitskreis ↔ Sinus): Links ziehbarer Punkt P(α) auf dem
 *   Einheitskreis (Gradmaß, Bogenmaß, sin α, cos α, sin²α + cos²α = 1),
 *   rechts synchron abgerollte Sinus- & Cosinuskurve!
 * - Ansicht 2 (Allgemeine Sinusfunktion): f(x) = a·sin(b·(x − c)) + d
 *   Alle 4 Parameter (Amplitude a, Frequenz b / Periode p = 2π/b, Phase c,
 *   Mittellinie d) live steuerbar + ziehbarer Startpunkt (c|d), Periodenklammer
 *   & cos(x) = sin(x + π/2)-Nachweis!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    view: "circle", // "circle" | "general"
    angle: Math.PI / 3,
    autoSpin: true,
    showCos: true,
    // Allgemeine Sinusfunktion: a * sin(b * (x - c)) + d
    ampA: 1.4,
    freqB: 1.5,
    phaseC: 0.5,
    shiftD: 0.4,
    showStdSin: true,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function evalGen(x) {
    return state.ampA * Math.sin(state.freqB * (x - state.phaseC)) + state.shiftD;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    if (state.view === "circle") {
      state.angle = Math.PI / 3;
      state.autoSpin = true;
    } else {
      state.ampA = 1.4;
      state.freqB = 1.5;
      state.phaseC = 0.5;
      state.shiftD = 0.4;
    }
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function formatGenFormula() {
    const aS = Math.abs(state.ampA - 1) < 0.02 ? "" : Math.abs(state.ampA + 1) < 0.02 ? "−" : `${ML.fmt(state.ampA, 1)}·`;
    const innerX = Math.abs(state.phaseC) < 0.03 ? "x" : `(x ${state.phaseC > 0 ? "− " + ML.fmt(state.phaseC, 2) : "+ " + ML.fmt(-state.phaseC, 2)})`;
    const bS = Math.abs(state.freqB - 1) < 0.02 ? innerX : `${ML.fmt(state.freqB, 2)}·${innerX}`;
    const dS = Math.abs(state.shiftD) < 0.03 ? "" : ` ${ML.fmtSigned(state.shiftD, 1)}`;
    return `f(x) = ${aS}sin(${bS})${dS}`;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(20, Math.min(44, w * 0.03));
    const topY = w <= 1220 ? 116 : 126;
    const totalW = Math.max(300, rightLimit - leftX);
    const stageH = Math.max(240, h - topY - 124);
    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const availW = Math.max(220, rightLimit - sliderStart - 16);
    const sliderY = Math.min(h - 52, topY + stageH + 68);

    if (state.view === "circle") {
      const circleW = Math.min(285, Math.max(180, totalW * 0.36));
      const gap = 14;
      const circleBox = { x: leftX, y: topY, w: circleW, h: stageH };
      const waveBox = { x: leftX + circleW + gap, y: topY, w: Math.max(180, totalW - circleW - gap), h: stageH };
      const vpWave = ML.createViewport(waveBox, 0, Math.PI * 2.15, -1.6, 1.6);
      const cCx = circleBox.x + circleBox.w * 0.5;
      const cCy = vpWave.toPxY(0);
      const cR = Math.min(circleBox.w * 0.38, Math.abs(vpWave.toPxY(1) - cCy));
      const pCircle = { x: cCx + Math.cos(state.angle) * cR, y: cCy - Math.sin(state.angle) * cR };

      const sw = Math.min(320, Math.max(170, availW * 0.65));
      const deg = Math.round((state.angle * 180) / Math.PI);
      const sliders = [
        { id: "slAng", x: sliderStart, y: sliderY, w: sw, min: 0, max: 360, step: 5, value: deg, label: "Winkel α (Grad → Bogenmaß)", valueText: `${deg}° (${ML.fmt(state.angle, 2)} rad)`, color: "#a78bfa" }
      ];
      return { circleBox, waveBox, vpWave, cCx, cCy, cR, pCircle, sliders };
    }

    // Ansicht 2: Allgemeine Sinusfunktion (4 Parameter!)
    const box = { x: leftX, y: topY, w: totalW, h: stageH };
    const vpGen = ML.createViewport(box, -Math.PI * 0.6, Math.PI * 2.6, -3.4, 3.6);
    const sGap = 20;
    const sw = Math.min(148, Math.max(78, (availW - sGap * 3) / 4));
    const sliders = [
      { id: "slA", x: sliderStart, y: sliderY, w: sw, min: -2.4, max: 2.4, step: 0.1, value: state.ampA, label: "Ampl. a", valueText: ML.fmt(state.ampA, 1), color: "#38bdf8" },
      { id: "slB", x: sliderStart + (sw + sGap), y: sliderY, w: sw, min: 0.5, max: 3.0, step: 0.25, value: state.freqB, label: "Freq. b", valueText: ML.fmt(state.freqB, 2), color: "#a78bfa" },
      { id: "slC", x: sliderStart + (sw + sGap) * 2, y: sliderY, w: sw, min: -Math.PI, max: Math.PI, step: 0.15, value: state.phaseC, label: "Phase c", valueText: ML.fmt(state.phaseC, 2), color: "#fbbf24" },
      { id: "slD", x: sliderStart + (sw + sGap) * 3, y: sliderY, w: sw, min: -1.6, max: 1.6, step: 0.1, value: state.shiftD, label: "Mitte d", valueText: ML.fmt(state.shiftD, 1), color: "#34d399" }
    ];
    const startPt = vpGen.toPx(state.phaseC, state.shiftD);
    return { box, vpGen, sliders, startPt };
  }

  const jg10TrigModule = {
    id: "jg10-trig",
    name: "Einheitskreis & Allgemeine Sinusfunktion",
    short: "Einheitskreis & Sinus",

    init(w, h) { resetMod(w, h); },
    resize(w, h) { state.width = w; state.height = h; },
    reset(w, h) { resetMod(w, h); },

    getGestures() {
      if (state.view === "circle") {
        return [
          { key: "Pinch auf Kreis-P", val: "Punkt P(α) frei um den Einheitskreis drehen" },
          { key: "Pinch auf α-Regler", val: "Gradmaß (0°–360°) ↔ Bogenmaß (0–2π) testen" },
          { key: "Dock: Allg. Sinus", val: "Alle 4 Parameter a, b, c, d einzeln steuern" }
        ];
      }
      return [
        { key: "Pinch auf Start (c|d)", val: "Sinuswelle direkt waagerecht & senkrecht schieben" },
        { key: "Pinch auf a / b / c / d", val: "Amplitude, Periode p = 2π/b, Phase & Mittellinie" },
        { key: "Dock: cos-Vergleich", val: "Entdecken: cos(x) = sin(x + π/2)!" }
      ];
    },

    getDockItems() {
      if (state.view === "circle") {
        return [
          { id: "jt-c", label: "Einheitskreis ↔ Sinus", active: true, action: () => { state.view = "circle"; } },
          { id: "jt-g", label: "Allgemeine Sinusfkt.", active: false, action: () => { state.view = "general"; } },
          { sep: true },
          { id: "jt-spin", label: state.autoSpin ? "Auto-Drehen: An" : "Auto-Drehen: Aus", active: state.autoSpin, action: () => { state.autoSpin = !state.autoSpin; } },
          { id: "jt-cos", label: "cos(α)", active: state.showCos, action: () => { state.showCos = !state.showCos; } },
          { id: "jt-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
        ];
      }
      return [
        { id: "jt-c", label: "Einheitskreis ↔ Sinus", active: false, action: () => { state.view = "circle"; } },
        { id: "jt-g", label: "Allgemeine Sinusfkt.", active: true, action: () => { state.view = "general"; } },
        { sep: true },
        { id: "jt-cos-eq", label: "cos(x) = sin(x+π/2)", active: false, action: () => { state.ampA = 1.0; state.freqB = 1.0; state.phaseC = -Math.PI * 0.5; state.shiftD = 0.0; state.showStdSin = true; } },
        { id: "jt-tide", label: "Gezeiten-Welle", active: false, action: () => { state.ampA = 1.6; state.freqB = 1.0; state.phaseC = 0.4; state.shiftD = 1.2; } },
        { id: "jt-std", label: "sin(x) Vergleich", active: state.showStdSin, action: () => { state.showStdSin = !state.showStdSin; } },
        { id: "jt-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);

      if (!frozen && state.view === "circle" && state.autoSpin && state.pointerGrab !== "circle" && state.handGrab[0] !== "circle" && state.handGrab[1] !== "circle") {
        state.angle = (state.angle + dt * 0.72) % (Math.PI * 2);
      }

      state.hoverKeys.clear();
      for (const hand of hands) {
        const sIdx = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) { state.handGrab[sIdx] = null; continue; }
        const pt = hand.pinchPos;

        if (state.handGrab[sIdx]) {
          if (hand.activePinch) {
            const gId = state.handGrab[sIdx];
            if (gId === "circle" && state.view === "circle") {
              state.autoSpin = false;
              let ang = Math.atan2(lay.cCy - pt.y, pt.x - lay.cCx);
              if (ang < 0) ang += Math.PI * 2;
              state.angle = ang;
              hand.roleTag = `${Math.round((ang * 180) / Math.PI)}°`;
            } else if (gId === "startPt" && state.view === "general") {
              const mp = lay.vpGen.toMath(pt.x, pt.y);
              state.phaseC = ML.clamp(Math.round(mp.x * 10) / 10, -Math.PI, Math.PI);
              state.shiftD = ML.clamp(Math.round(mp.y * 10) / 10, -1.6, 1.6);
              hand.roleTag = `Start (${ML.fmt(state.phaseC, 2)} | ${ML.fmt(state.shiftD, 1)})`;
            } else {
              const sl = lay.sliders.find((s) => s.id === gId);
              if (sl) {
                const v = ML.sliderValueFromX(pt.x, sl);
                if (gId === "slAng") { state.autoSpin = false; state.angle = (v * Math.PI) / 180; }
                else if (gId === "slA") state.ampA = Math.abs(v) < 0.08 ? 0.1 : v;
                else if (gId === "slB") state.freqB = v;
                else if (gId === "slC") state.phaseC = Math.abs(v) < 0.08 ? 0 : v;
                else if (gId === "slD") state.shiftD = Math.abs(v) < 0.06 ? 0 : v;
                hand.roleTag = sl.label;
              }
            }
            continue;
          } else {
            state.handGrab[sIdx] = null;
          }
        }

        let hit = null;
        for (const sl of lay.sliders) {
          if (ML.hitTestSlider(pt, sl, 24)) { hit = sl.id; break; }
        }
        if (!hit && state.view === "circle") {
          if (ML.dist2D(pt, lay.pCircle) < 38 || Math.abs(ML.dist2D(pt, { x: lay.cCx, y: lay.cCy }) - lay.cR) < 24) hit = "circle";
        } else if (!hit && state.view === "general") {
          if (ML.dist2D(pt, lay.startPt) < 38) hit = "startPt";
        }
        if (hit) {
          state.hoverKeys.add(hit);
          if (hand.activePinch) state.handGrab[sIdx] = hit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);

      if (state.view === "circle") {
        const { circleBox, vpWave, cCx, cCy, cR, pCircle, sliders } = lay;
        const deg = Math.round((state.angle * 180) / Math.PI);
        const sinV = Math.sin(state.angle);
        const cosV = Math.cos(state.angle);

        ctx.save();
        ctx.fillStyle = theme.cardBg;
        ctx.strokeStyle = theme.pillBorder;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(circleBox.x, circleBox.y, circleBox.w, circleBox.h, 16);
        ctx.fill();
        ctx.stroke();

        // Achsen & Einheitskreis
        ctx.strokeStyle = theme.gridAxis;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(cCx - cR - 20, cCy); ctx.lineTo(cCx + cR + 20, cCy);
        ctx.moveTo(cCx, cCy - cR - 20); ctx.lineTo(cCx, cCy + cR + 20);
        ctx.stroke();

        ctx.strokeStyle = ML.hexToRgba(theme.text, 0.36);
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.arc(cCx, cCy, cR, 0, Math.PI * 2);
        ctx.stroke();

        // Winkel-Sektor & Bogenmaß-Bogen
        ctx.fillStyle = ML.hexToRgba(theme.violet, 0.18);
        ctx.beginPath();
        ctx.moveTo(cCx, cCy);
        ctx.arc(cCx, cCy, cR * 0.36, 0, -state.angle, true);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = theme.violet;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cCx, cCy, cR, 0, -state.angle, true);
        ctx.stroke();

        // Rechtwinkliges Dreieck: Cosinus (horizontal) & Sinus (vertikal)
        if (state.showCos) {
          ctx.strokeStyle = theme.fn2;
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.moveTo(cCx, cCy); ctx.lineTo(pCircle.x, cCy);
          ctx.stroke();
        }
        ctx.strokeStyle = theme.emerald;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(pCircle.x, cCy); ctx.lineTo(pCircle.x, pCircle.y);
        ctx.stroke();

        // Radius r = 1
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(cCx, cCy); ctx.lineTo(pCircle.x, pCircle.y);
        ctx.stroke();

        ML.drawPillLabel(ctx, circleBox.x + circleBox.w * 0.5, circleBox.y + 20, `Einheitskreis (r = 1) · α = ${deg}°`, theme, theme.violet);
        ML.drawPillLabel(ctx, circleBox.x + circleBox.w * 0.5, circleBox.y + circleBox.h - 20, `sin = ${ML.fmt(sinV, 2)} · cos = ${ML.fmt(cosV, 2)}`, theme, theme.emerald);

        ML.drawHandle(ctx, pCircle.x, pCircle.y, theme.amber, theme, {
          radius: 8.8, hovered: state.hoverKeys.has("circle"),
          grabbed: state.pointerGrab === "circle" || state.handGrab[0] === "circle" || state.handGrab[1] === "circle"
        });
        ctx.restore();

        // Rechts: Abgerollte Sinus- & Cosinuswelle
        ML.drawCoordSystem(ctx, vpWave, theme, {
          title: `Abrollen am Einheitskreis: sin(x) (grün/blau)${state.showCos ? " & cos(x) (orange)" : ""}`,
          xLabel: "x (Bogenmaß)",
          yLabel: "y",
          piTicks: true
        });

        if (state.showCos) {
          ML.plotFunction(ctx, vpWave, (x) => Math.cos(x), theme.fn2, { width: 2.2, dashed: true });
        }
        ML.plotFunction(ctx, vpWave, (x) => Math.sin(x), theme.fn, { width: 3.2 });

        // Projektionsstrahl + synchroner Punkt
        const wPt = vpWave.toPx(state.angle, sinV);
        const wZeroY = vpWave.toPxY(0);
        ctx.save();
        ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.62);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pCircle.x, pCircle.y); ctx.lineTo(wPt.x, wPt.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = theme.emerald;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(wPt.x, wZeroY); ctx.lineTo(wPt.x, wPt.y);
        ctx.stroke();

        ctx.fillStyle = theme.amber;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(wPt.x, wPt.y, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ML.drawCanvasSlider(ctx, sliders[0], theme, {
          hovered: state.hoverKeys.has("slAng"),
          grabbed: state.pointerGrab === "slAng" || state.handGrab[0] === "slAng" || state.handGrab[1] === "slAng"
        });
        return;
      }

      // Ansicht 2: Allgemeine Sinusfunktion f(x) = a·sin(b·(x − c)) + d
      const { vpGen, sliders, startPt } = lay;
      const per = (2 * Math.PI) / state.freqB;
      ML.drawCoordSystem(ctx, vpGen, theme, {
        title: `${formatGenFormula()}   ·   Periode p = ${ML.fmt(per, 2)}`,
        xLabel: "x (rad)",
        yLabel: "f(x)",
        piTicks: true
      });

      ML.clipViewport(ctx, vpGen, () => {
        // Mittellinie y = d
        const midY = vpGen.toPxY(state.shiftD);
        ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.62);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(vpGen.box.x + 6, midY); ctx.lineTo(vpGen.box.x + vpGen.box.w - 6, midY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Amplituden-Band [d - |a|, d + |a|] zart einfärben
        const topY = vpGen.toPxY(state.shiftD + Math.abs(state.ampA));
        const botY = vpGen.toPxY(state.shiftD - Math.abs(state.ampA));
        ctx.fillStyle = ML.hexToRgba(theme.fn, theme.id === "light" ? 0.06 : 0.07);
        ctx.fillRect(vpGen.box.x, topY, vpGen.box.w, botY - topY);

        // Markierte Perioden-Klammer p = 2π / b ab Phase c!
        const pStartX = vpGen.toPxX(state.phaseC);
        const pEndX = vpGen.toPxX(state.phaseC + per);
        const pY = Math.max(vpGen.box.y + 42, topY - 18);
        ML.drawArrow(ctx, pStartX, pY, pEndX, pY, theme.violet, { width: 2.2, headLen: 8 });
        ML.drawArrow(ctx, pEndX, pY, pStartX, pY, theme.violet, { width: 2.2, headLen: 8 });
        ML.drawPillLabel(ctx, (pStartX + pEndX) * 0.5, pY - 14, `Periode p = ${ML.fmt(per, 2)}`, theme, theme.violet);

        // Amplituden-Pfeil am ersten Maximum (c + p/4)
        const peakX = state.phaseC + per * 0.25;
        const pkPx = vpGen.toPx(peakX, evalGen(peakX));
        const pkBase = vpGen.toPx(peakX, state.shiftD);
        ML.drawArrow(ctx, pkBase.x, pkBase.y, pkPx.x, pkPx.y, theme.amber, {
          width: 2.4, headLen: 8, label: `a = ${ML.fmt(state.ampA, 1)}`, theme
        });
      });

      if (state.showStdSin) {
        ML.plotFunction(ctx, vpGen, (x) => Math.sin(x), ML.hexToRgba(theme.textDim, 0.38), { width: 1.7, dashed: true });
      }
      ML.plotFunction(ctx, vpGen, evalGen, theme.fn, { width: 3.3 });

      // Ziehbares Start-Zentrum (c | d) direkt auf der Mittellinie
      ML.drawHandle(ctx, startPt.x, startPt.y, theme.emerald, theme, {
        radius: 8.8, hovered: state.hoverKeys.has("startPt"),
        grabbed: state.pointerGrab === "startPt" || state.handGrab[0] === "startPt" || state.handGrab[1] === "startPt",
        label: `Start (c=${ML.fmt(state.phaseC, 2)} | d=${ML.fmt(state.shiftD, 1)})`,
        labelDy: 24
      });

      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.pointerGrab === sl.id || state.handGrab[0] === sl.id || state.handGrab[1] === sl.id
        });
      }
    },

    getHudData() {
      if (state.view === "circle") {
        const deg = Math.round((state.angle * 180) / Math.PI);
        const s = Math.sin(state.angle), c = Math.cos(state.angle);
        return {
          topic: "Jg. 10 · Einheitskreis",
          grade: "Jahrgang 10 (Sek I)",
          formula: "sin²(α) + cos²(α) = 1   ·   x = (α / 180°) · π",
          metrics: [
            { label: "Winkel α (Grad)", value: `${deg}°` },
            { label: "Bogenmaß x", value: `${ML.fmt(state.angle, 2)} rad (${ML.fmt(state.angle / Math.PI, 2)}π)` },
            { label: "sin(α) (Höhe)", value: ML.fmt(s, 3) },
            { label: "cos(α) (Breite)", value: ML.fmt(c, 3) }
          ],
          note: "Der grüne Balken am Einheitskreis ist exakt der Funktionswert sin(x) rechts auf der Welle!"
        };
      }
      const per = (2 * Math.PI) / state.freqB;
      return {
        topic: "Jg. 10 · Allgemeine Sinusfunktion",
        grade: "Jahrgang 10 (Sek I)",
        formula: formatGenFormula(),
        metrics: [
          { label: "Amplitude |a|", value: ML.fmt(Math.abs(state.ampA), 2) },
          { label: "Periode p = 2π / b", value: `${ML.fmt(per, 2)} (${ML.fmt(2 / state.freqB, 2)}π)` },
          { label: "Phase c · Mitte d", value: `c = ${ML.fmt(state.phaseC, 2)} · d = ${ML.fmt(state.shiftD, 1)}` },
          { label: "Wertebereich", value: `[${ML.fmt(state.shiftD - Math.abs(state.ampA), 1)}; ${ML.fmt(state.shiftD + Math.abs(state.ampA), 1)}]` }
        ],
        note: "Ziehe (c|d) direkt auf dem Graphen oder stelle a, b, c, d ein · Teste „cos(x) = sin(x+π/2)“ im Dock!"
      };
    },

    getLiveExplanation() {
      if (state.view === "circle") {
        const deg = Math.round((state.angle * 180) / Math.PI);
        return `Bei α = ${deg}° (Bogenmaß ${ML.fmt(state.angle, 2)}) liegt P bei (cos = ${ML.fmt(Math.cos(state.angle), 2)} | sin = ${ML.fmt(Math.sin(state.angle), 2)}). Der Satz des Pythagoras im Einheitskreis ergibt stets sin² + cos² = 1!`;
      }
      const per = (2 * Math.PI) / state.freqB;
      return `Die Welle schwingt mit Amplitude |a| = ${ML.fmt(Math.abs(state.ampA), 1)} um die Mittellinie y = ${ML.fmt(state.shiftD, 1)}, beginnt verschoben bei c = ${ML.fmt(state.phaseC, 2)} und wiederholt sich nach jeder Periode p = ${ML.fmt(per, 2)}.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      if (state.view === "circle") {
        if (ML.dist2D(pt, lay.pCircle) < 36 || Math.abs(ML.dist2D(pt, { x: lay.cCx, y: lay.cCy }) - lay.cR) < 24) {
          state.pointerGrab = "circle"; state.autoSpin = false; this.onPointerMove(x, y); return true;
        }
      } else if (ML.dist2D(pt, lay.startPt) < 34) {
        state.pointerGrab = "startPt"; return true;
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "circle" && state.view === "circle") {
        let ang = Math.atan2(lay.cCy - y, x - lay.cCx);
        if (ang < 0) ang += Math.PI * 2;
        state.angle = ang;
      } else if (state.pointerGrab === "startPt" && state.view === "general") {
        const mp = lay.vpGen.toMath(x, y);
        state.phaseC = ML.clamp(Math.round(mp.x * 10) / 10, -Math.PI, Math.PI);
        state.shiftD = ML.clamp(Math.round(mp.y * 10) / 10, -1.6, 1.6);
      } else {
        const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
        if (!sl) return;
        const v = ML.sliderValueFromX(x, sl);
        if (sl.id === "slAng") { state.autoSpin = false; state.angle = (v * Math.PI) / 180; }
        else if (sl.id === "slA") state.ampA = Math.abs(v) < 0.08 ? 0.1 : v;
        else if (sl.id === "slB") state.freqB = v;
        else if (sl.id === "slC") state.phaseC = Math.abs(v) < 0.08 ? 0 : v;
        else if (sl.id === "slD") state.shiftD = Math.abs(v) < 0.06 ? 0 : v;
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      if (state.view === "circle") {
        state.autoSpin = false;
        state.angle = (state.angle - Math.sign(deltaY) * 0.12 + Math.PI * 2) % (Math.PI * 2);
      } else {
        state.ampA = ML.clamp(Math.round((state.ampA - Math.sign(deltaY) * 0.1) * 10) / 10, -2.4, 2.4);
      }
    }
  };

  ML.modules["jg10-trig"] = jg10TrigModule;
})(window);
