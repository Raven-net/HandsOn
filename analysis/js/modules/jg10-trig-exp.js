/* ============================================================================
 * Modul 0.2 (Jg. 10 · Sek I): Einheitskreis, Sinusfunktion & Exponentielles Wachstum
 * Kerncurriculum Mathematik Gymnasium Niedersachsen — Jahrgang 10:
 * - Ansicht 1 (Einheitskreis & Sinus): Links ziehbarer Punkt P(α) auf dem
 *   Einheitskreis (Gradmaß & Bogenmaß), rechts abgerollte allgemeine Sinusfunktion
 *   f(x) = a·sin(b·x) + d mit Reglern für Amplitude a, Frequenz b & Mittellinie d!
 * - Ansicht 2 (Linear vs. Exponentiell): f(x) = c·a^x im Wettrennen gegen
 *   g(x) = c + m·x mit ziehbarem Startwert c, Zielhöhe (Logarithmus x = log_a(y/c))
 *   sowie Verdopplungszeit T₂ bzw. Halbwertszeit T_{1/2}!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    view: "trig", // "trig" | "exp"
    // Ansicht 1: Einheitskreis & Sinus
    angle: Math.PI / 3,
    autoSpin: true,
    ampA: 1.0,
    freqB: 1.0,
    shiftD: 0.0,
    showCos: false,
    // Ansicht 2: Exponentialfunktion f(x) = c * a^x vs. Linear g(x) = c + m * x
    startC: 1.0,
    factorA: 1.35,
    linM: 0.85,
    targetY: 4.5,
    showLinear: true,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    if (state.view === "trig") {
      state.angle = Math.PI / 3;
      state.ampA = 1.0;
      state.freqB = 1.0;
      state.shiftD = 0.0;
      state.autoSpin = true;
    } else {
      state.startC = 1.0;
      state.factorA = 1.35;
      state.linM = 0.85;
      state.targetY = 4.5;
      state.showLinear = true;
    }
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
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

    if (state.view === "trig") {
      const circleBoxW = Math.min(275, Math.max(175, totalW * 0.34));
      const gap = 14;
      const circleBox = { x: leftX, y: topY, w: circleBoxW, h: stageH };
      const waveBox = { x: leftX + circleBoxW + gap, y: topY, w: Math.max(180, totalW - circleBoxW - gap), h: stageH };

      const vpWave = ML.createViewport(waveBox, 0, Math.PI * 2.15, -2.7, 2.7);
      // Einheitskreis-Mittelpunkt so wählen, dass y = 0 exakt auf derselben Höhe liegt wie in vpWave!
      const cCx = circleBox.x + circleBox.w * 0.5;
      const cCy = vpWave.toPxY(0);
      const cR = Math.min(circleBox.w * 0.37, Math.abs(vpWave.toPxY(1) - cCy) * 1.0);

      const sGap = 28;
      const sw = Math.min(185, Math.max(92, (availW - sGap * 2) / 3));
      const sliders = [
        {
          id: "slAmp",
          x: sliderStart,
          y: sliderY,
          w: sw,
          min: -2.2,
          max: 2.2,
          step: 0.1,
          value: state.ampA,
          label: "Amplitude a",
          valueText: `a = ${ML.fmt(state.ampA, 1)}`,
          color: "#38bdf8"
        },
        {
          id: "slFreq",
          x: sliderStart + sw + sGap,
          y: sliderY,
          w: sw,
          min: 0.5,
          max: 3.0,
          step: 0.25,
          value: state.freqB,
          label: "Frequenz b",
          valueText: `b = ${ML.fmt(state.freqB, 2)}`,
          color: "#a78bfa"
        },
        {
          id: "slShift",
          x: sliderStart + (sw + sGap) * 2,
          y: sliderY,
          w: sw,
          min: -1.4,
          max: 1.4,
          step: 0.1,
          value: state.shiftD,
          label: "Mittellinie d",
          valueText: `d = ${ML.fmt(state.shiftD, 1)}`,
          color: "#34d399"
        }
      ];

      const pCircle = {
        x: cCx + Math.cos(state.angle) * cR,
        y: cCy - Math.sin(state.angle) * cR
      };
      return { circleBox, waveBox, vpWave, cCx, cCy, cR, pCircle, sliders };
    }

    // Ansicht 2: Exponentialfunktion vs. Linear
    const box = { x: leftX, y: topY, w: totalW, h: stageH };
    const vpExp = ML.createViewport(box, -1.2, 8.2, -0.8, 10.5);
    const sGap = 36;
    const sw = Math.min(230, Math.max(115, (availW - sGap) / 2));
    const pct = Math.round((state.factorA - 1) * 100);
    const sliders = [
      {
        id: "slFactor",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 0.55,
        max: 1.75,
        step: 0.05,
        value: state.factorA,
        label: `Faktor a (${pct >= 0 ? "+" : ""}${pct} %)`,
        valueText: `a = ${ML.fmt(state.factorA, 2)}`,
        color: "#38bdf8"
      },
      {
        id: "slLinM",
        x: sliderStart + sw + sGap,
        y: sliderY,
        w: sw,
        min: -0.8,
        max: 2.0,
        step: 0.05,
        value: state.linM,
        label: "Lineare Steigung m",
        valueText: `m = ${ML.fmt(state.linM, 2)}`,
        color: "#f97316"
      }
    ];

    const hStart = vpExp.toPx(0, state.startC);
    const hTarget = vpExp.toPx(6.8, state.targetY);
    return { box, vpExp, sliders, hStart, hTarget };
  }

  function evalSin(x) {
    return state.ampA * Math.sin(state.freqB * x) + state.shiftD;
  }

  function evalExp(x) {
    return state.startC * Math.pow(state.factorA, x);
  }

  function evalLin(x) {
    return state.startC + state.linM * x;
  }

  function solveLogX(yVal) {
    if (yVal <= 0 || state.startC <= 0 || Math.abs(state.factorA - 1) < 0.005) return NaN;
    return Math.log(yVal / state.startC) / Math.log(state.factorA);
  }

  const jg10TrigExpModule = {
    id: "jg10-trig-exp",
    name: "Einheitskreis, Sinus & Exponentielles Wachstum",
    short: "Sinus & Wachstum",

    init(w, h) { resetMod(w, h); },
    resize(w, h) { state.width = w; state.height = h; },
    reset(w, h) { resetMod(w, h); },

    getGestures() {
      if (state.view === "trig") {
        return [
          { key: "Pinch auf Kreis-P", val: "Winkel α am Einheitskreis selbst drehen" },
          { key: "Pinch auf a / b / d", val: "Amplitude, Periode & Mittellinie live ändern" },
          { key: "Dock: Wachstum", val: "Umschalten zu Exponential- vs. Linearwachstum" }
        ];
      }
      return [
        { key: "Pinch auf c / Ziel", val: "Anfangswert c oder Zielhöhe y (Logarithmus) ziehen" },
        { key: "Pinch auf Faktor a", val: "Prozentuale Zu- (> 1) oder Abnahme (< 1) steuern" },
        { key: "Dock: Zerfall / Zins", val: "Schnell-Presets für Wachstum & Halbwertszeit" }
      ];
    },

    getDockItems() {
      if (state.view === "trig") {
        return [
          { id: "j10-trig", label: "Einheitskreis & Sinus", active: true, action: () => { state.view = "trig"; } },
          { id: "j10-exp", label: "Linear vs. Exponentiell", active: false, action: () => { state.view = "exp"; } },
          { sep: true },
          { id: "j10-spin", label: state.autoSpin ? "Auto-Drehen: An" : "Auto-Drehen: Aus", active: state.autoSpin, action: () => { state.autoSpin = !state.autoSpin; } },
          { id: "j10-cos", label: "cos(x)", active: state.showCos, action: () => { state.showCos = !state.showCos; } },
          { id: "j10-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
        ];
      }
      return [
        { id: "j10-trig", label: "Einheitskreis & Sinus", active: false, action: () => { state.view = "trig"; } },
        { id: "j10-exp", label: "Linear vs. Exponentiell", active: true, action: () => { state.view = "exp"; } },
        { sep: true },
        { id: "j10-grow", label: "Wachstum (+35%)", active: state.factorA > 1.01, action: () => { state.startC = 1.0; state.factorA = 1.35; state.linM = 0.85; state.targetY = 4.5; } },
        { id: "j10-decay", label: "Zerfall (−25%)", active: state.factorA < 0.99, action: () => { state.startC = 8.0; state.factorA = 0.75; state.linM = -0.85; state.targetY = 2.0; } },
        { id: "j10-lin", label: "Linear-Vergleich", active: state.showLinear, action: () => { state.showLinear = !state.showLinear; } },
        { id: "j10-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);

      if (!frozen && state.view === "trig" && state.autoSpin && state.pointerGrab !== "circle" && state.handGrab[0] !== "circle" && state.handGrab[1] !== "circle") {
        state.angle = (state.angle + dt * 0.72) % (Math.PI * 2);
      }

      state.hoverKeys.clear();
      for (const hand of hands) {
        const sIdx = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) {
          state.handGrab[sIdx] = null;
          continue;
        }
        const pt = hand.pinchPos;

        if (state.handGrab[sIdx]) {
          if (hand.activePinch) {
            const gId = state.handGrab[sIdx];
            if (gId === "circle" && state.view === "trig") {
              state.autoSpin = false;
              let ang = Math.atan2(lay.cCy - pt.y, pt.x - lay.cCx);
              if (ang < 0) ang += Math.PI * 2;
              state.angle = ang;
              hand.roleTag = `${Math.round((ang * 180) / Math.PI)}°`;
            } else if (gId === "startC" && state.view === "exp") {
              state.startC = ML.clamp(Math.round(lay.vpExp.toMathY(pt.y) * 4) / 4, 0.5, 9.0);
              hand.roleTag = `c = ${ML.fmt(state.startC, 2)}`;
            } else if (gId === "targetY" && state.view === "exp") {
              state.targetY = ML.clamp(Math.round(lay.vpExp.toMathY(pt.y) * 4) / 4, 0.5, 9.5);
              hand.roleTag = `Ziel = ${ML.fmt(state.targetY, 1)}`;
            } else {
              const sl = lay.sliders.find((s) => s.id === gId);
              if (sl) {
                const v = ML.sliderValueFromX(pt.x, sl);
                if (gId === "slAmp") state.ampA = Math.abs(v) < 0.08 ? 0.1 : v;
                else if (gId === "slFreq") state.freqB = v;
                else if (gId === "slShift") state.shiftD = Math.abs(v) < 0.06 ? 0 : v;
                else if (gId === "slFactor") state.factorA = Math.abs(v - 1) < 0.03 ? 1.0 : v;
                else if (gId === "slLinM") state.linM = v;
                hand.roleTag = sl.label;
              }
            }
            continue;
          } else {
            state.handGrab[sIdx] = null;
          }
        }

        // Hit-Tests
        let hit = null;
        for (const sl of lay.sliders) {
          if (ML.hitTestSlider(pt, sl, 26)) { hit = sl.id; break; }
        }
        if (!hit && state.view === "trig") {
          const dP = ML.dist2D(pt, lay.pCircle);
          const dRing = Math.abs(ML.dist2D(pt, { x: lay.cCx, y: lay.cCy }) - lay.cR);
          if (dP < 38 || dRing < 24) hit = "circle";
        } else if (!hit && state.view === "exp") {
          if (ML.dist2D(pt, lay.hStart) < 38) hit = "startC";
          else if (ML.dist2D(pt, lay.hTarget) < 40) hit = "targetY";
        }

        if (hit) {
          state.hoverKeys.add(hit);
          if (hand.activePinch) state.handGrab[sIdx] = hit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);

      if (state.view === "trig") {
        const { circleBox, vpWave, cCx, cCy, cR, pCircle, sliders } = lay;
        const deg = Math.round((state.angle * 180) / Math.PI);
        const sinV = Math.sin(state.angle);
        const cosV = Math.cos(state.angle);

        // 1. Linke Karte: Einheitskreis
        ctx.save();
        ctx.fillStyle = theme.cardBg;
        ctx.strokeStyle = theme.pillBorder;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(circleBox.x, circleBox.y, circleBox.w, circleBox.h, 16);
        ctx.fill();
        ctx.stroke();

        // Achsen im Einheitskreis
        ctx.strokeStyle = theme.gridAxis;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(cCx - cR - 20, cCy); ctx.lineTo(cCx + cR + 20, cCy);
        ctx.moveTo(cCx, cCy - cR - 20); ctx.lineTo(cCx, cCy + cR + 20);
        ctx.stroke();

        // Einheitskreis-Ring
        ctx.strokeStyle = ML.hexToRgba(theme.text, 0.35);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cCx, cCy, cR, 0, Math.PI * 2);
        ctx.stroke();

        // Bogenmaß-Bogen (farbig!)
        ctx.fillStyle = ML.hexToRgba(theme.violet, 0.18);
        ctx.beginPath();
        ctx.moveTo(cCx, cCy);
        ctx.arc(cCx, cCy, cR * 0.34, 0, -state.angle, true);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = theme.violet;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cCx, cCy, cR, 0, -state.angle, true);
        ctx.stroke();

        // Rechtwinkliges Dreieck: Cosinus (horizontal) & Sinus (vertikal)
        ctx.strokeStyle = theme.fn2;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(cCx, cCy);
        ctx.lineTo(pCircle.x, cCy);
        ctx.stroke();

        ctx.strokeStyle = theme.emerald;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(pCircle.x, cCy);
        ctx.lineTo(pCircle.x, pCircle.y);
        ctx.stroke();

        // Radius-Zeiger
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(cCx, cCy);
        ctx.lineTo(pCircle.x, pCircle.y);
        ctx.stroke();

        ML.drawPillLabel(ctx, circleBox.x + circleBox.w * 0.5, circleBox.y + 20, `Einheitskreis · α = ${deg}°`, theme, theme.violet);
        ML.drawPillLabel(ctx, circleBox.x + circleBox.w * 0.5, circleBox.y + circleBox.h - 20, `sin = ${ML.fmt(sinV, 2)} · cos = ${ML.fmt(cosV, 2)}`, theme, theme.emerald);

        ML.drawHandle(ctx, pCircle.x, pCircle.y, theme.amber, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("circle"),
          grabbed: state.pointerGrab === "circle" || state.handGrab[0] === "circle" || state.handGrab[1] === "circle"
        });
        ctx.restore();

        // 2. Rechte Karte: Abgerollte allgemeine Sinusfunktion
        const aStr = Math.abs(state.ampA - 1) < 0.02 ? "" : `${ML.fmt(state.ampA, 1)}·`;
        const bStr = Math.abs(state.freqB - 1) < 0.02 ? "x" : `${ML.fmt(state.freqB, 2)}·x`;
        const dStr = Math.abs(state.shiftD) < 0.03 ? "" : ` ${ML.fmtSigned(state.shiftD, 1)}`;
        ML.drawCoordSystem(ctx, vpWave, theme, {
          title: `f(x) = ${aStr}sin(${bStr})${dStr}`,
          xLabel: "x (rad)",
          yLabel: "f(x)",
          piTicks: true
        });

        // Mittellinie y = d
        if (Math.abs(state.shiftD) > 0.04) {
          ML.clipViewport(ctx, vpWave, () => {
            const dy = vpWave.toPxY(state.shiftD);
            ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.55);
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(vpWave.box.x + 6, dy);
            ctx.lineTo(vpWave.box.x + vpWave.box.w - 6, dy);
            ctx.stroke();
            ctx.setLineDash([]);
          });
        }

        // Standard-Sinus als blasser Vergleich, wenn Parameter verstellt wurden
        if (Math.abs(state.ampA - 1) > 0.04 || Math.abs(state.freqB - 1) > 0.04 || Math.abs(state.shiftD) > 0.04) {
          ML.plotFunction(ctx, vpWave, (x) => Math.sin(x), ML.hexToRgba(theme.textDim, 0.36), { width: 1.6, dashed: true });
        }

        // Optional: Cosinus-Kurve
        if (state.showCos) {
          ML.plotFunction(ctx, vpWave, (x) => state.ampA * Math.cos(state.freqB * x) + state.shiftD, theme.fn2, { width: 2.2, dashed: true });
        }

        // Aktive Sinusfunktion
        ML.plotFunction(ctx, vpWave, evalSin, theme.fn, { width: 3.2 });

        // Synchroner Punkt auf der Sinuskurve + Projektionslinie vom Einheitskreis!
        const wPt = vpWave.toPx(state.angle, evalSin(state.angle));
        const baseWavePt = vpWave.toPx(state.angle, Math.sin(state.angle));
        ctx.save();
        ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.58);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pCircle.x, pCircle.y);
        ctx.lineTo(baseWavePt.x, baseWavePt.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Vertikale Sinus-Amplitude an Stelle x = angle
        const midY = vpWave.toPxY(state.shiftD);
        ctx.strokeStyle = theme.emerald;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(wPt.x, midY);
        ctx.lineTo(wPt.x, wPt.y);
        ctx.stroke();

        ctx.fillStyle = theme.amber;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(wPt.x, wPt.y, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        for (const sl of sliders) {
          ML.drawCanvasSlider(ctx, sl, theme, {
            hovered: state.hoverKeys.has(sl.id),
            grabbed: state.pointerGrab === sl.id || state.handGrab[0] === sl.id || state.handGrab[1] === sl.id
          });
        }
        return;
      }

      // Ansicht 2: Linear vs. Exponentiell (c * a^x)
      const { vpExp, sliders, hStart, hTarget } = lay;
      ML.drawCoordSystem(ctx, vpExp, theme, {
        title: `Exponentiell f(x) = ${ML.fmt(state.startC, 2)} · ${ML.fmt(state.factorA, 2)}ˣ   vs.   Linear g(x) = ${ML.fmt(state.startC, 2)} ${ML.fmtSigned(state.linM, 2)}·x`,
        xLabel: "Zeit x",
        yLabel: "Bestand y"
      });

      // Horizontale Ziel-Linie y = targetY
      ML.clipViewport(ctx, vpExp, () => {
        const tyPx = vpExp.toPxY(state.targetY);
        ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.65);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(vpExp.box.x + 6, tyPx);
        ctx.lineTo(vpExp.box.x + vpExp.box.w - 6, tyPx);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Lineare Vergleichsgerade
      if (state.showLinear) {
        ML.plotFunction(ctx, vpExp, evalLin, theme.fn2, { width: 2.3, dashed: true });
      }

      // Exponentialkurve
      ML.plotFunction(ctx, vpExp, evalExp, theme.fn, { width: 3.3 });

      // Markierte Schritte (x = 0, 1, 2, ...) auf der Exponentialkurve
      ML.clipViewport(ctx, vpExp, () => {
        for (let k = 1; k <= 7; k++) {
          const yk = evalExp(k);
          if (yk < vpExp.yMin || yk > vpExp.yMax) continue;
          const pt = vpExp.toPx(k, yk);
          ctx.fillStyle = theme.fn;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Schnittpunkt mit Zielhöhe (Lösung per Logarithmus!)
      const xSol = solveLogX(state.targetY);
      if (Number.isFinite(xSol) && xSol >= vpExp.xMin && xSol <= vpExp.xMax) {
        const sPx = vpExp.toPx(xSol, state.targetY);
        const x0Px = vpExp.toPx(xSol, 0);
        ML.clipViewport(ctx, vpExp, () => {
          ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.72);
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(sPx.x, sPx.y);
          ctx.lineTo(x0Px.x, x0Px.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = theme.emerald;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sPx.x, sPx.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ML.drawPillLabel(ctx, sPx.x, sPx.y - 22, `x = log_a = ${ML.fmt(xSol, 2)}`, theme, theme.emerald);
      }

      // Draggable Anfangswert c & Zielhöhe
      ML.drawHandle(ctx, hStart.x, hStart.y, theme.amber, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("startC"),
        grabbed: state.pointerGrab === "startC" || state.handGrab[0] === "startC" || state.handGrab[1] === "startC",
        label: `Start c = ${ML.fmt(state.startC, 2)}`,
        labelDx: 54,
        labelDy: 0
      });

      ML.drawHandle(ctx, hTarget.x, hTarget.y, theme.emerald, theme, {
        radius: 8,
        hovered: state.hoverKeys.has("targetY"),
        grabbed: state.pointerGrab === "targetY" || state.handGrab[0] === "targetY" || state.handGrab[1] === "targetY",
        label: `Ziel y = ${ML.fmt(state.targetY, 1)}`,
        labelDy: -22
      });

      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.pointerGrab === sl.id || state.handGrab[0] === sl.id || state.handGrab[1] === sl.id
        });
      }
    },

    getHudData() {
      if (state.view === "trig") {
        const deg = Math.round((state.angle * 180) / Math.PI);
        const per = (2 * Math.PI) / state.freqB;
        return {
          topic: "Jg. 10 · Einheitskreis & Sinus",
          grade: "Jahrgang 10 (Sek I)",
          formula: `f(x) = ${ML.fmt(state.ampA, 1)}·sin(${ML.fmt(state.freqB, 2)}·x) ${ML.fmtSigned(state.shiftD, 1)}`,
          metrics: [
            { label: "Winkel α (Grad / rad)", value: `${deg}° / ${ML.fmt(state.angle, 2)}` },
            { label: "Amplitude |a|", value: ML.fmt(Math.abs(state.ampA), 2) },
            { label: "Periode p = 2π / b", value: `${ML.fmt(per, 2)} (${ML.fmt(2 / state.freqB, 2)}π)` },
            { label: "Wertebereich", value: `[${ML.fmt(state.shiftD - Math.abs(state.ampA), 1)}; ${ML.fmt(state.shiftD + Math.abs(state.ampA), 1)}]` }
          ],
          note: "Der grüne Balken im Einheitskreis ist exakt die Höhe der Sinuskurve — eine volle Drehung (360°) entspricht 2π ≈ 6,28!"
        };
      }
      const pct = Math.round((state.factorA - 1) * 100);
      const xSol = solveLogX(state.targetY);
      const isGrow = state.factorA > 1.005;
      const isDecay = state.factorA < 0.995;
      const tHalfDbl = isGrow
        ? Math.log(2) / Math.log(state.factorA)
        : isDecay
          ? Math.log(0.5) / Math.log(state.factorA)
          : Infinity;
      return {
        topic: "Jg. 10 · Exponentialfunktion",
        grade: "Jahrgang 10 (Sek I)",
        formula: `f(x) = ${ML.fmt(state.startC, 2)} · ${ML.fmt(state.factorA, 2)}ˣ`,
        metrics: [
          { label: "Änderung je Schritt", value: `${pct >= 0 ? "+" : ""}${pct} %  (a = ${ML.fmt(state.factorA, 2)})` },
          { label: isDecay ? "Halbwertszeit T₁/₂" : "Verdopplungszeit T₂", value: Number.isFinite(tHalfDbl) ? ML.fmt(tHalfDbl, 2) : "∞" },
          { label: `Lösung f(x) = ${ML.fmt(state.targetY, 1)}`, value: Number.isFinite(xSol) ? `x = ${ML.fmt(xSol, 2)}` : "—" },
          { label: "Wert nach x = 5", value: `Exp: ${ML.fmt(evalExp(5), 2)} · Lin: ${ML.fmt(evalLin(5), 2)}` }
        ],
        note: "Exponentielles Wachstum multipliziert je Schritt mit a — es überholt jedes lineare Wachstum (fester Summand m)!"
      };
    },

    getLiveExplanation() {
      if (state.view === "trig") {
        const deg = Math.round((state.angle * 180) / Math.PI);
        return `Am Einheitskreis entspricht α = ${deg}° dem Bogenmaß x = ${ML.fmt(state.angle, 2)} rad (sin = ${ML.fmt(Math.sin(state.angle), 2)}). Die Kurve schwingt mit Amplitude |a| = ${ML.fmt(Math.abs(state.ampA), 1)} und Periode p = ${ML.fmt((2 * Math.PI) / state.freqB, 2)} um y = ${ML.fmt(state.shiftD, 1)}.`;
      }
      const pct = Math.round((state.factorA - 1) * 100);
      const xSol = solveLogX(state.targetY);
      if (state.factorA < 0.995) {
        const th = Math.log(0.5) / Math.log(state.factorA);
        return `Exponentielle Abnahme um ${Math.abs(pct)} % pro Schritt (a = ${ML.fmt(state.factorA, 2)} < 1): Nach jeweils T₁/₂ = ${ML.fmt(th, 2)} Schritten halbiert sich der Bestand. Die Kurve nähert sich 0 an, erreicht sie aber nie!`;
      }
      return `Exponentielles Wachstum um +${pct} % pro Schritt (a = ${ML.fmt(state.factorA, 2)}): Zielwert y = ${ML.fmt(state.targetY, 1)} wird laut Logarithmus bei x = log_a(${ML.fmt(state.targetY / state.startC, 2)}) ≈ ${ML.fmt(xSol, 2)} erreicht!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      if (state.view === "trig") {
        if (ML.dist2D(pt, lay.pCircle) < 36 || Math.abs(ML.dist2D(pt, { x: lay.cCx, y: lay.cCy }) - lay.cR) < 24) {
          state.pointerGrab = "circle";
          state.autoSpin = false;
          this.onPointerMove(x, y);
          return true;
        }
      } else {
        if (ML.dist2D(pt, lay.hStart) < 34) { state.pointerGrab = "startC"; return true; }
        if (ML.dist2D(pt, lay.hTarget) < 36) { state.pointerGrab = "targetY"; return true; }
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "circle" && state.view === "trig") {
        let ang = Math.atan2(lay.cCy - y, x - lay.cCx);
        if (ang < 0) ang += Math.PI * 2;
        state.angle = ang;
      } else if (state.pointerGrab === "startC" && state.view === "exp") {
        state.startC = ML.clamp(Math.round(lay.vpExp.toMathY(y) * 4) / 4, 0.5, 9.0);
      } else if (state.pointerGrab === "targetY" && state.view === "exp") {
        state.targetY = ML.clamp(Math.round(lay.vpExp.toMathY(y) * 4) / 4, 0.5, 9.5);
      } else {
        const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
        if (!sl) return;
        const v = ML.sliderValueFromX(x, sl);
        if (sl.id === "slAmp") state.ampA = Math.abs(v) < 0.08 ? 0.1 : v;
        else if (sl.id === "slFreq") state.freqB = v;
        else if (sl.id === "slShift") state.shiftD = Math.abs(v) < 0.06 ? 0 : v;
        else if (sl.id === "slFactor") state.factorA = Math.abs(v - 1) < 0.03 ? 1.0 : v;
        else if (sl.id === "slLinM") state.linM = v;
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      if (state.view === "trig") {
        state.ampA = ML.clamp(Math.round((state.ampA - Math.sign(deltaY) * 0.1) * 10) / 10, -2.2, 2.2);
      } else {
        state.factorA = ML.clamp(Math.round((state.factorA - Math.sign(deltaY) * 0.05) * 20) / 20, 0.55, 1.75);
      }
    }
  };

  ML.modules["jg10-trig-exp"] = jg10TrigExpModule;
})(window);
