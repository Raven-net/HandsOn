/* ============================================================================
 * Modul 8.2 (Uni-Math 2): Weierstraß-Lupe, Schmiegkreis & Licht-Kaustik
 * Quellen / Inspiration:
 * - Georg Wengler (Weierstraß-Funktion kf7z4hyz, Schmiegkreise uhme4tj8,
 *   Die „Einhüllende“ / Envelope t2wdzyef)
 * - Andreas Lindner (Analysis I — Lupe & Tangente iierR9hp)
 * - Jürgen Roth (Didaktik der Analysis — Krümmung am Wendepunkt rjrej9ss)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const MODES = [
    { id: "weierstrass", label: "Lupe: Weierstraß" },
    { id: "osculating", label: "Schmiegkreis" },
    { id: "caustic", label: "Licht-Kaustik" }
  ];

  const OSC_CURVES = [
    {
      id: "sin",
      label: "Sinus-Welle",
      formula: "f(x) = 1,25 · sin(x)",
      f: (x) => 1.25 * Math.sin(x),
      df: (x) => 1.25 * Math.cos(x),
      d2f: (x) => -1.25 * Math.sin(x),
      xMin: -4.2, xMax: 4.2, yMin: -2.6, yMax: 2.6, defX: 1.15
    },
    {
      id: "cubic",
      label: "Kubisch (Wendepunkt)",
      formula: "f(x) = 0,25·x³ − 0,9·x",
      f: (x) => 0.25 * x * x * x - 0.9 * x,
      df: (x) => 0.75 * x * x - 0.9,
      d2f: (x) => 1.5 * x,
      xMin: -3.2, xMax: 3.2, yMin: -2.4, yMax: 2.4, defX: 1.05
    },
    {
      id: "parabola",
      label: "Parabel 0,45x²",
      formula: "f(x) = 0,45 · x² − 1,1",
      f: (x) => 0.45 * x * x - 1.1,
      df: (x) => 0.9 * x,
      d2f: () => 0.9,
      xMin: -3.2, xMax: 3.2, yMin: -2.0, yMax: 2.8, defX: 0.9
    }
  ];

  const CAUSTIC_TYPES = [
    { id: "cup", label: "Kaffeetasse (Nephroide)" },
    { id: "cardioid", label: "Punktlicht (Kardioide)" },
    { id: "parabola", label: "Parabel-Brennpunkt" }
  ];

  // Glatte Vergleichsfunktion vs. Weierstraß-Monster
  function smoothF(x) {
    return Math.sin(2.1 * x) + 0.35 * Math.cos(0.9 * x);
  }
  function smoothDF(x) {
    return 2.1 * Math.cos(2.1 * x) - 0.35 * 0.9 * Math.sin(0.9 * x);
  }
  function weierstrassF(x, a, b = 5) {
    let sum = 0;
    let aPow = 1;
    let bPow = 1;
    for (let n = 0; n < 14; n++) {
      sum += aPow * Math.cos(bPow * Math.PI * x);
      aPow *= a;
      bPow *= b;
      if (aPow < 1e-4) break;
    }
    return sum * 0.65;
  }

  const state = {
    modeIdx: 0,
    // Modus 1: Weierstraß-Lupe
    focusX: 0.32,
    zoomExp: 1.0, // Zoom = 10^zoomExp (1x .. 320x)
    roughA: 0.56,
    twoPinch: { active: false, startDist: 1, startExp: 1 },
    // Modus 2: Schmiegkreis
    curveIdx: 0,
    oscX: 1.15,
    autoDrive: false,
    showEvolute: true,
    // Modus 3: Licht-Kaustik
    causticIdx: 0,
    lightAngle: 0,
    rayCount: 72,
    // Interaktion
    width: 1280,
    height: 720,
    pointerGrab: null,
    handGrabs: { 0: null, 1: null },
    hoverId: null
  };

  function getCurve() {
    return OSC_CURVES[state.curveIdx];
  }

  function getZoom() {
    return Math.pow(10, state.zoomExp);
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(18, Math.min(40, w * 0.028));
    const topY = w <= 1220 ? 116 : 126;
    const stageW = Math.max(300, rightLimit - leftX);
    const boxH = Math.max(240, h - topY - 122);
    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const sliderSpan = Math.max(200, rightLimit - sliderStart - 16);
    const sliderY = Math.min(h - 52, topY + boxH + 66);

    if (state.modeIdx === 0) {
      const gap = 14;
      const halfW = Math.max(140, (stageW - gap) * 0.5);
      const leftBox = { x: leftX, y: topY, w: halfW, h: boxH };
      const rightBox = { x: leftX + halfW + gap, y: topY, w: halfW, h: boxH };
      const zoom = getZoom();
      const spanX = 2.6 / zoom;
      const spanY = 2.2 / zoom;
      const yS = smoothF(state.focusX);
      const yW = weierstrassF(state.focusX, state.roughA);
      const vpSmooth = ML.createViewport(leftBox, state.focusX - spanX, state.focusX + spanX, yS - spanY, yS + spanY);
      const vpWeier = ML.createViewport(rightBox, state.focusX - spanX, state.focusX + spanX, yW - spanY, yW + spanY);

      const sw = Math.min(230, Math.max(125, (sliderSpan - 44) * 0.52));
      const slZoom = {
        id: "slZoom",
        x: sliderStart,
        y: sliderY,
        w: sw,
        min: 0,
        max: 2.5,
        step: 0.02,
        value: state.zoomExp,
        label: "Lupen-Vergrößerung",
        valueText: `${zoom < 10 ? ML.fmt(zoom, 1) : Math.round(zoom)}×`,
        color: "#38bdf8"
      };
      const slRough = {
        id: "slRough",
        x: sliderStart + sw + 44,
        y: sliderY,
        w: Math.max(110, Math.min(200, sliderSpan - sw - 54)),
        min: 0.25,
        max: 0.72,
        step: 0.01,
        value: state.roughA,
        label: "Rauheit a (Weierstraß)",
        valueText: `a = ${ML.fmt(state.roughA, 2)}`,
        color: "#f472b6"
      };
      return { leftBox, rightBox, vpSmooth, vpWeier, slZoom, slRough };
    }

    if (state.modeIdx === 1) {
      const box = { x: leftX, y: topY, w: stageW, h: boxH };
      const c = getCurve();
      // Gleiche Achsenskalierung, damit Kreise echte Kreise bleiben!
      const ySpan = c.yMax - c.yMin;
      const xSpan = ySpan * (box.w / Math.max(1, box.h));
      const vp = ML.createViewport(box, -xSpan * 0.5, xSpan * 0.5, c.yMin, c.yMax);
      const slX = {
        id: "slOscX",
        x: sliderStart,
        y: sliderY,
        w: Math.min(320, Math.max(170, sliderSpan * 0.78)),
        min: Math.max(c.xMin, -xSpan * 0.45),
        max: Math.min(c.xMax, xSpan * 0.45),
        step: 0.01,
        value: state.oscX,
        label: "Berührstelle x₀",
        valueText: `x₀ = ${ML.fmt(state.oscX, 2)}`,
        color: "#34d399"
      };
      return { box, vp, slX };
    }

    // Modus 3: Licht-Kaustik
    const box = { x: leftX, y: topY, w: stageW, h: boxH };
    const cx = box.x + box.w * 0.5;
    const cy = box.y + box.h * 0.52;
    const radius = Math.min(box.w, box.h) * 0.4;
    const slRays = {
      id: "slRays",
      x: sliderStart,
      y: sliderY,
      w: Math.min(300, Math.max(165, sliderSpan * 0.72)),
      min: 14,
      max: 140,
      step: 2,
      value: state.rayCount,
      label: "Anzahl Lichtstrahlen N",
      valueText: `N = ${state.rayCount}`,
      color: "#fbbf24"
    };
    return { box, cx, cy, radius, slRays };
  }

  function applyDrag(grabId, pt, lay) {
    if (state.modeIdx === 0) {
      if (grabId === "slZoom") state.zoomExp = ML.sliderValueFromX(pt.x, lay.slZoom);
      else if (grabId === "slRough") state.roughA = ML.sliderValueFromX(pt.x, lay.slRough);
      else if (grabId === "panX") {
        // Focus leicht verschieben relativ zum aktuellen Zoom
        const activeVp = pt.x < lay.rightBox.x ? lay.vpSmooth : lay.vpWeier;
        const center = (activeVp.xMin + activeVp.xMax) * 0.5;
        const m = activeVp.toMathX(pt.x);
        state.focusX = ML.clamp(center + (m - center) * 0.25, -2.5, 2.5);
      }
    } else if (state.modeIdx === 1) {
      if (grabId === "slOscX") state.oscX = ML.sliderValueFromX(pt.x, lay.slX);
      else if (grabId === "oscP") {
        state.oscX = ML.clamp(lay.vp.toMathX(pt.x), lay.slX.min, lay.slX.max);
      }
    } else if (state.modeIdx === 2) {
      if (grabId === "slRays") state.rayCount = Math.round(ML.sliderValueFromX(pt.x, lay.slRays));
      else if (grabId === "light") {
        state.lightAngle = Math.atan2(pt.y - lay.cy, pt.x - lay.cx);
      }
    }
  }

  function hitTarget(pt, lay, pad = 34) {
    if (state.modeIdx === 0) {
      if (ML.hitTestSlider(pt, lay.slZoom, 24)) return "slZoom";
      if (ML.hitTestSlider(pt, lay.slRough, 24)) return "slRough";
      if (
        (pt.x >= lay.leftBox.x && pt.x <= lay.rightBox.x + lay.rightBox.w &&
         pt.y >= lay.leftBox.y && pt.y <= lay.leftBox.y + lay.leftBox.h)
      ) {
        return "panX";
      }
      return null;
    }
    if (state.modeIdx === 1) {
      if (ML.hitTestSlider(pt, lay.slX, 24)) return "slOscX";
      const c = getCurve();
      const p = lay.vp.toPx(state.oscX, c.f(state.oscX));
      if (ML.dist2D(pt, p) <= pad) return "oscP";
      if (pt.x >= lay.box.x && pt.x <= lay.box.x + lay.box.w && pt.y >= lay.box.y && pt.y <= lay.box.y + lay.box.h) {
        return "oscP";
      }
      return null;
    }
    if (ML.hitTestSlider(pt, lay.slRays, 24)) return "slRays";
    if (pt.x >= lay.box.x && pt.x <= lay.box.x + lay.box.w && pt.y >= lay.box.y && pt.y <= lay.box.y + lay.box.h) {
      return "light";
    }
    return null;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.focusX = 0.32;
    state.zoomExp = 1.0;
    state.roughA = 0.56;
    state.curveIdx = 0;
    state.oscX = OSC_CURVES[0].defX;
    state.autoDrive = false;
    state.showEvolute = true;
    state.causticIdx = 0;
    state.lightAngle = 0;
    state.rayCount = 72;
    state.pointerGrab = null;
    state.handGrabs = { 0: null, 1: null };
    state.twoPinch.active = false;
  }

  const uni2FractalModule = {
    id: "uni2-fractal",
    name: "Weierstraß-Lupe, Schmiegkreis & Licht-Kaustik",
    short: "Lupe & Kaustik",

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
      if (state.modeIdx === 0) {
        return [
          { key: "Zoom-Regler / 2× Pinch", val: "Bis 316× in beide Kurven hineinzoomen!" },
          { key: "Rauheit a", val: "Fraktale Zacken der Weierstraß-Kurve verstärken" },
          { key: "Vergleich", val: "Glatte Kurve wird gerade — Weierstraß bleibt zackig" }
        ];
      }
      if (state.modeIdx === 1) {
        return [
          { key: "Pinch auf P(x₀)", val: "Schmiegkreis über die Kurve schieben" },
          { key: "Wendepunkt", val: "Beobachte, wie R → ∞ wächst und der Kreis springt!" },
          { key: "Evolute", val: "Spur aller Kreismittelpunkte als Einhüllende sehen" }
        ];
      }
      return [
        { key: "Pinch im Kreis", val: "Lichtrichtung / Punktquelle frei drehen" },
        { key: "Strahlen-Regler N", val: "Von 14 zu 140 Lichtstrahlen → Kaustik erstrahlt!" },
        { key: "Spiegel-Typ", val: "Kaffeetasse (Nephroide), Kardioide & Parabel" }
      ];
    },

    getDockItems() {
      const items = MODES.map((m, idx) => ({
        id: `u2f-m-${m.id}`,
        label: m.label,
        active: state.modeIdx === idx,
        action: () => {
          state.modeIdx = idx;
          state.pointerGrab = null;
          state.handGrabs = { 0: null, 1: null };
        }
      }));
      items.push({ sep: true });

      if (state.modeIdx === 0) {
        items.push({
          id: "u2f-z1",
          label: "1×",
          active: state.zoomExp < 0.15,
          action: () => { state.zoomExp = 0; }
        });
        items.push({
          id: "u2f-z30",
          label: "30×",
          active: Math.abs(state.zoomExp - 1.48) < 0.2,
          action: () => { state.zoomExp = 1.48; }
        });
        items.push({
          id: "u2f-z250",
          label: "250×",
          active: state.zoomExp > 2.2,
          action: () => { state.zoomExp = 2.4; }
        });
      } else if (state.modeIdx === 1) {
        items.push({
          id: "u2f-curve",
          label: `Kurve: ${getCurve().label.split(" ")[0]}`,
          active: false,
          action: () => {
            state.curveIdx = (state.curveIdx + 1) % OSC_CURVES.length;
            state.oscX = getCurve().defX;
          }
        });
        items.push({
          id: "u2f-evolute",
          label: "Evolute",
          active: state.showEvolute,
          action: () => { state.showEvolute = !state.showEvolute; }
        });
        items.push({
          id: "u2f-drive",
          label: state.autoDrive ? "Stopp" : "Fahren",
          active: state.autoDrive,
          action: () => { state.autoDrive = !state.autoDrive; }
        });
      } else {
        items.push({
          id: "u2f-ctype",
          label: CAUSTIC_TYPES[state.causticIdx].label.split(" ")[0],
          active: false,
          action: () => {
            state.causticIdx = (state.causticIdx + 1) % CAUSTIC_TYPES.length;
          }
        });
      }
      return items;
    },

    update(dt, hands, w, h, frozen) {
      state.width = w;
      state.height = h;
      const lay = getLayout(w, h);
      state.hoverId = null;

      if (!frozen && state.modeIdx === 1 && state.autoDrive && !state.pointerGrab && !state.handGrabs[0] && !state.handGrabs[1]) {
        const range = lay.slX.max - lay.slX.min;
        state.oscX += dt * 0.65;
        if (state.oscX > lay.slX.max) state.oscX = lay.slX.min + 0.05 * range;
      }

      if (frozen) return;

      // 2-Hand-Pinch-Zoom im Weierstraß-Modus!
      const activeHands = hands.filter((hh) => hh.present && hh.activePinch && !hh.hoveringUI);
      if (state.modeIdx === 0 && activeHands.length === 2) {
        const d = ML.dist2D(activeHands[0].pinchPos, activeHands[1].pinchPos);
        if (!state.twoPinch.active) {
          state.twoPinch = { active: true, startDist: Math.max(30, d), startExp: state.zoomExp };
        } else {
          const ratio = Math.max(0.25, d / state.twoPinch.startDist);
          state.zoomExp = ML.clamp(state.twoPinch.startExp + Math.log10(ratio) * 1.4, 0, 2.5);
        }
        activeHands[0].roleTag = "Zoom";
        activeHands[1].roleTag = "Zoom";
        activeHands[0].roleColor = "#38bdf8";
        activeHands[1].roleColor = "#38bdf8";
        return;
      }
      state.twoPinch.active = false;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || hand.hoveringUI) {
          state.handGrabs[s] = null;
          continue;
        }
        if (hand.activePinch) {
          if (!state.handGrabs[s]) {
            const hit = hitTarget(hand.pinchPos, lay, 40);
            if (hit) {
              state.handGrabs[s] = hit;
              ML.audio.playTick(540, 0.05);
            }
          }
          if (state.handGrabs[s]) {
            applyDrag(state.handGrabs[s], hand.pinchPos, lay);
            hand.roleTag = "Steuern";
            hand.roleColor = "#34d399";
          }
        } else {
          state.handGrabs[s] = null;
          const hHit = hitTarget(hand.pinchPos, lay, 36);
          if (hHit) state.hoverId = hHit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const dark = theme.id === "dark";

      // ----------------------------------------------------------------------
      // Modus 1: Zoom-Lupe Glatt vs. Weierstraß-Monster
      // ----------------------------------------------------------------------
      if (state.modeIdx === 0) {
        const zoom = getZoom();
        const zoomTxt = `${zoom < 10 ? ML.fmt(zoom, 1) : Math.round(zoom)}×`;
        ML.drawCoordSystem(ctx, lay.vpSmooth, theme, {
          showGrid: true,
          card: true,
          title: `Glatt & differenzierbar (${zoomTxt} Lupe)`
        });
        ML.drawCoordSystem(ctx, lay.vpWeier, theme, {
          showGrid: true,
          card: true,
          title: `Weierstraß-Monster (${zoomTxt} Lupe)`
        });

        // Links: glatte Kurve + Tangente
        const y0 = smoothF(state.focusX);
        const m0 = smoothDF(state.focusX);
        ML.plotFunction(ctx, lay.vpSmooth, (x) => y0 + m0 * (x - state.focusX), theme.emerald, {
          width: 2.0,
          dashed: true
        });
        ML.plotFunction(ctx, lay.vpSmooth, smoothF, theme.fn, { width: 3.0 });
        ML.clipViewport(ctx, lay.vpSmooth, () => {
          const p = lay.vpSmooth.toPx(state.focusX, y0);
          ctx.fillStyle = theme.emerald;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (zoom >= 12) {
            ML.drawPillLabel(ctx, lay.leftBox.x + lay.leftBox.w * 0.5, lay.leftBox.y + lay.leftBox.h - 22,
              "Mikroskopisch gerade → Tangente existiert!", theme, theme.emerald);
          }
        });

        // Rechts: Weierstraß-Kurve (fein abgetastet!)
        ML.plotFunction(ctx, lay.vpWeier, (x) => weierstrassF(x, state.roughA), "#f472b6", {
          width: 2.3,
          stepPx: 1
        });
        ML.clipViewport(ctx, lay.vpWeier, () => {
          const pw = lay.vpWeier.toPx(state.focusX, weierstrassF(state.focusX, state.roughA));
          ctx.fillStyle = "#f472b6";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pw.x, pw.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (zoom >= 12) {
            ML.drawPillLabel(ctx, lay.rightBox.x + lay.rightBox.w * 0.5, lay.rightBox.y + lay.rightBox.h - 22,
              "Selbstähnlich zackig → KEINE Tangente!", theme, "#f472b6");
          }
        });

        ML.drawCanvasSlider(ctx, lay.slZoom, theme, {
          hovered: state.hoverId === "slZoom",
          grabbed: state.pointerGrab === "slZoom" || state.handGrabs[0] === "slZoom" || state.handGrabs[1] === "slZoom"
        });
        ML.drawCanvasSlider(ctx, lay.slRough, theme, {
          hovered: state.hoverId === "slRough",
          grabbed: state.pointerGrab === "slRough" || state.handGrabs[0] === "slRough" || state.handGrabs[1] === "slRough"
        });
        return;
      }

      // ----------------------------------------------------------------------
      // Modus 2: Schmiegkreis & Evolute
      // ----------------------------------------------------------------------
      if (state.modeIdx === 1) {
        const c = getCurve();
        const vp = lay.vp;
        ML.drawCoordSystem(ctx, vp, theme, {
          showGrid: true,
          card: true,
          title: `Krümmung, Schmiegkreis & Evolute — ${c.formula}`
        });

        const x0 = state.oscX;
        const y0 = c.f(x0);
        const dy = c.df(x0);
        const d2y = c.d2f(x0);
        const denom = Math.pow(1 + dy * dy, 1.5);
        const kappa = d2y / denom;
        const isInflection = Math.abs(kappa) < 0.045;
        const R = isInflection ? Infinity : Math.abs(1 / kappa);

        ML.clipViewport(ctx, vp, () => {
          // Optionale Evolute (Spur aller Krümmungsmittelpunkte)
          if (state.showEvolute) {
            ctx.save();
            ctx.strokeStyle = ML.hexToRgba(theme.amber, 0.78);
            ctx.lineWidth = 1.9;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            let pen = false;
            const steps = 260;
            for (let i = 0; i <= steps; i++) {
              const x = vp.xMin + (i / steps) * (vp.xMax - vp.xMin);
              const d1 = c.df(x);
              const d2 = c.d2f(x);
              if (Math.abs(d2) < 0.14) {
                pen = false;
                continue;
              }
              const s = 1 + d1 * d1;
              const cx = x - (d1 * s) / d2;
              const cy = c.f(x) + s / d2;
              if (Math.abs(cx) > 12 || Math.abs(cy) > 12) {
                pen = false;
                continue;
              }
              const p = vp.toPx(cx, cy);
              if (!pen) { ctx.moveTo(p.x, p.y); pen = true; }
              else ctx.lineTo(p.x, p.y);
            }
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }

          // Tangente in P
          ML.plotFunction(ctx, vp, (x) => y0 + dy * (x - x0), ML.hexToRgba(theme.textMuted, 0.65), {
            width: 1.8,
            dashed: true
          });

          // Hauptkurve f(x)
          ML.plotFunction(ctx, vp, c.f, theme.fn, { width: 3.0 });

          // Schmiegkreis zeichnen (falls nicht direkt im Wendepunkt)
          const p0 = vp.toPx(x0, y0);
          if (!isInflection && R < 40) {
            const s = 1 + dy * dy;
            const mx = x0 - (dy * s) / d2y;
            const my = y0 + s / d2y;
            const pm = vp.toPx(mx, my);
            const rPx = Math.hypot(pm.x - p0.x, pm.y - p0.y);
            const circleCol = kappa > 0 ? theme.emerald : "#f472b6";

            ctx.save();
            ctx.fillStyle = ML.hexToRgba(circleCol, 0.13);
            ctx.strokeStyle = circleCol;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, rPx, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Radius-Linie M -> P
            ctx.strokeStyle = theme.amber;
            ctx.lineWidth = 2.0;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(pm.x, pm.y);
            ctx.lineTo(p0.x, p0.y);
            ctx.stroke();
            ctx.setLineDash([]);

            // Krümmungsmittelpunkt M
            ctx.fillStyle = theme.amber;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (pm.x > lay.box.x + 14 && pm.x < lay.box.x + lay.box.w - 14 &&
                pm.y > lay.box.y + 14 && pm.y < lay.box.y + lay.box.h - 14) {
              ML.drawPillLabel(ctx, pm.x, pm.y - 18, `M (R = ${ML.fmt(R, 2)})`, theme, theme.amber);
            }
            ctx.restore();
          } else {
            ML.drawPillLabel(ctx, p0.x, p0.y - 38, "★ Wendepunkt! κ = 0, R → ∞ (Kreis springt!)", theme, theme.amber);
          }

          // Ziehbarer Kurvenpunkt P
          ML.drawHandle(ctx, p0.x, p0.y, theme.fn, theme, {
            hovered: state.hoverId === "oscP",
            grabbed: state.pointerGrab === "oscP" || state.handGrabs[0] === "oscP" || state.handGrabs[1] === "oscP",
            label: `P(${ML.fmt(x0, 2)} | ${ML.fmt(y0, 2)})`,
            labelDy: 24
          });
        });

        ML.drawCanvasSlider(ctx, lay.slX, theme, {
          hovered: state.hoverId === "slOscX",
          grabbed: state.pointerGrab === "slOscX" || state.handGrabs[0] === "slOscX" || state.handGrabs[1] === "slOscX"
        });
        return;
      }

      // ----------------------------------------------------------------------
      // Modus 3: Licht-Kaustik (Einhüllende / Envelope in der Kaffeetasse!)
      // ----------------------------------------------------------------------
      const { box, cx, cy, radius } = lay;
      const cType = CAUSTIC_TYPES[state.causticIdx];
      ctx.save();
      ctx.fillStyle = theme.cardBg;
      ctx.strokeStyle = theme.pillBorder;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, 16);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2, 15);
      ctx.clip();

      const N = state.rayCount;
      const alphaRay = ML.clamp(19 / Math.max(12, N), 0.14, 0.55);

      if (cType.id === "cup" || cType.id === "cardioid") {
        // Kaffeetassen-Rand (Spiegelkreis)
        ctx.save();
        ctx.fillStyle = dark ? "rgba(8, 12, 22, 0.72)" : "rgba(15, 23, 42, 0.06)";
        ctx.strokeStyle = ML.hexToRgba(theme.text, 0.52);
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Reflektierte Geraden im Kreis (Einhüllende = Nephroide oder Kardioide!)
        ctx.save();
        if (dark) ctx.globalCompositeOperation = "lighter";
        const rayCol = dark
          ? `rgba(251, 191, 36, ${alphaRay.toFixed(3)})`
          : `rgba(217, 119, 6, ${Math.min(0.62, alphaRay * 1.35).toFixed(3)})`;
        ctx.strokeStyle = rayCol;
        ctx.lineWidth = dark ? 1.45 : 1.3;

        if (cType.id === "cup") {
          // Paralleles Licht aus Richtung lightAngle (einfallend -> reflektiert am Kreis -> Nephroide!)
          const dirX = Math.cos(state.lightAngle);
          const dirY = Math.sin(state.lightAngle);
          const perpX = -dirY;
          const perpY = dirX;
          for (let i = 1; i < N; i++) {
            const u = (i / N) * 2 - 1; // -1..1 quer zum Strahl
            const s = u * 0.985;
            const hitAngle = state.lightAngle + Math.asin(s);
            // Treffpunkt auf dem spiegelnden Halbkreis (gegenüber der Lichtquelle)
            const px = cx + Math.cos(hitAngle) * radius;
            const py = cy + Math.sin(hitAngle) * radius;
            // Einfallender Strahl (dezent)
            const inX = cx - dirX * radius * 1.15 + perpX * s * radius;
            const inY = cy - dirY * radius * 1.15 + perpY * s * radius;
            ctx.save();
            ctx.strokeStyle = dark ? "rgba(56, 189, 248, 0.14)" : "rgba(2, 132, 199, 0.16)";
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(inX, inY);
            ctx.lineTo(px, py);
            ctx.stroke();
            ctx.restore();

            // Reflektierter Strahl im Inneren bis zum 2. Kreispunkt (Sehne: Winkel alpha -> 3*alpha - pi)
            const outAngle = state.lightAngle + Math.PI - 3 * Math.asin(s);
            const qx = cx + Math.cos(outAngle) * radius;
            const qy = cy + Math.sin(outAngle) * radius;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
            ctx.stroke();
          }
        } else {
          // Punktquelle am Kreisrand (Kardioide: Sehne von theta nach 2*theta)
          const srcX = cx + Math.cos(state.lightAngle + Math.PI) * radius;
          const srcY = cy + Math.sin(state.lightAngle + Math.PI) * radius;
          for (let i = 1; i < N; i++) {
            const theta = (i / N) * Math.PI * 2;
            const a1 = state.lightAngle + Math.PI + theta;
            const a2 = state.lightAngle + Math.PI + 2 * theta;
            const p1x = cx + Math.cos(a1) * radius;
            const p1y = cy + Math.sin(a1) * radius;
            const p2x = cx + Math.cos(a2) * radius;
            const p2y = cy + Math.sin(a2) * radius;
            ctx.beginPath();
            ctx.moveTo(p1x, p1y);
            ctx.lineTo(p2x, p2y);
            ctx.stroke();
          }
          ctx.restore();
          ctx.save();
          ML.drawHandle(ctx, srcX, srcY, "#fbbf24", theme, {
            radius: 8,
            hovered: state.hoverId === "light",
            grabbed: state.pointerGrab === "light" || state.handGrabs[0] === "light",
            label: "Lichtquelle",
            labelDy: -22
          });
        }
        ctx.restore();

        // Exakte theoretische Kaustik-Kurve dezent als Beweis überlagern
        ctx.save();
        ctx.strokeStyle = ML.hexToRgba(theme.rose, 0.55);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        const steps = 140;
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * Math.PI * 2;
          let ex, ey;
          if (cType.id === "cup") {
            // Nephroide-Parametrisierung
            const rx = (radius / 4) * (3 * Math.cos(t) - Math.cos(3 * t));
            const ry = (radius / 4) * (3 * Math.sin(t) - Math.sin(3 * t));
            const ca = Math.cos(state.lightAngle), sa = Math.sin(state.lightAngle);
            ex = cx + rx * ca - ry * sa;
            ey = cy + rx * sa + ry * ca;
          } else {
            // Kardioide-Parametrisierung
            const rx = (radius / 3) * (2 * Math.cos(t) - Math.cos(2 * t));
            const ry = (radius / 3) * (2 * Math.sin(t) - Math.sin(2 * t));
            const ca = Math.cos(state.lightAngle + Math.PI), sa = Math.sin(state.lightAngle + Math.PI);
            ex = cx + rx * ca - ry * sa;
            ey = cy + rx * sa + ry * ca;
          }
          if (i === 0) ctx.moveTo(ex, ey);
          else ctx.lineTo(ex, ey);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        if (cType.id === "cup") {
          const lx = cx - Math.cos(state.lightAngle) * (radius + 26);
          const ly = cy - Math.sin(state.lightAngle) * (radius + 26);
          ML.drawHandle(ctx, lx, ly, "#fbbf24", theme, {
            radius: 8,
            hovered: state.hoverId === "light",
            grabbed: state.pointerGrab === "light" || state.handGrabs[0] === "light",
            label: "Licht",
            labelDy: -20
          });
        }
      } else {
        // Parabel-Brennspiegel: Alle parallelen Strahlen treffen exakt den Brennpunkt F(0 | p)!
        const pScale = radius * 0.45;
        const baseY = cy + radius * 0.65;
        const focusPx = { x: cx, y: baseY - pScale };

        // Parabelspiegel y = x^2 / (4p)
        ctx.strokeStyle = theme.fn;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let i = -80; i <= 80; i++) {
          const u = (i / 80) * radius * 1.1;
          const py = baseY - (u * u) / (4 * pScale);
          if (i === -80) ctx.moveTo(cx + u, py);
          else ctx.lineTo(cx + u, py);
        }
        ctx.stroke();

        // Parallele Strahlen unter leichtem Kippwinkel (bei 0° perfekter Brennpunkt, schräg → Kaustik!)
        const tilt = Math.sin(state.lightAngle) * 0.42;
        ctx.save();
        if (dark) ctx.globalCompositeOperation = "lighter";
        for (let i = 1; i < N; i++) {
          const u = ((i / N) * 2 - 1) * radius * 0.98;
          const px = cx + u;
          const py = baseY - (u * u) / (4 * pScale);
          // Einfallender Strahl (Richtung sin(tilt), cos(tilt) nach unten)
          const dxIn = Math.sin(tilt);
          const dyIn = Math.cos(tilt);
          ctx.strokeStyle = dark ? "rgba(56, 189, 248, 0.18)" : "rgba(2, 132, 199, 0.2)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(px - dxIn * radius * 1.8, py - dyIn * radius * 1.8);
          ctx.lineTo(px, py);
          ctx.stroke();

          // Normale der Parabel y_math = x^2/(4p) → Steigung m = u/(2p), Normale nach oben: (-u/(2p), -1) im Canvas-Y!
          const nxRaw = -u / (2 * pScale);
          const nyRaw = -1;
          const nLen = Math.hypot(nxRaw, nyRaw);
          const nx = nxRaw / nLen, ny = nyRaw / nLen;
          const dot = dxIn * nx + dyIn * ny;
          const rx = dxIn - 2 * dot * nx;
          const ry = dyIn - 2 * dot * ny;

          ctx.strokeStyle = dark
            ? `rgba(251, 191, 36, ${alphaRay.toFixed(3)})`
            : `rgba(217, 119, 6, ${Math.min(0.62, alphaRay * 1.35).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + rx * radius * 2.1, py + ry * radius * 2.1);
          ctx.stroke();
        }
        ctx.restore();

        // Brennpunkt F
        ctx.fillStyle = theme.rose;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(focusPx.x, focusPx.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ML.drawPillLabel(ctx, focusPx.x, focusPx.y - 22, "Brennpunkt F(0 | p)", theme, theme.rose);
      }

      ML.drawPillLabel(ctx, box.x + box.w * 0.5, box.y + 22,
        `Einhüllende (Envelope): ${cType.label} — ${N} gerade Strahlen`, theme, theme.amber);
      ctx.restore();

      ML.drawCanvasSlider(ctx, lay.slRays, theme, {
        hovered: state.hoverId === "slRays",
        grabbed: state.pointerGrab === "slRays" || state.handGrabs[0] === "slRays" || state.handGrabs[1] === "slRays"
      });
    },

    getHudData() {
      if (state.modeIdx === 0) {
        const zoom = getZoom();
        return {
          topic: "Uni-Math 2 · Weierstraß-Lupe",
          grade: "Über den Tellerrand II",
          formula: "W(x) = Σ aⁿ · cos(5ⁿ·π·x)   (überall stetig, nirgends diff'bar!)",
          metrics: [
            { label: "Vergrößerung", value: `${zoom < 10 ? ML.fmt(zoom, 1) : Math.round(zoom)}×` },
            { label: "Rauheit a", value: ML.fmt(state.roughA, 2) },
            { label: "Produkt a·b (b=5)", value: `${ML.fmt(state.roughA * 5, 2)} ${state.roughA * 5 > 1 ? "> 1 (Fraktal!)" : "≤ 1"}` },
            { label: "Glatte Kurve", value: zoom > 20 ? "Lokale Gerade (diff'bar)" : "Gekrümmt" }
          ],
          note: "1872 schockierte Karl Weierstraß die Mathematikwelt: Stetigkeit garantiert keine Tangente!"
        };
      }
      if (state.modeIdx === 1) {
        const c = getCurve();
        const dy = c.df(state.oscX);
        const d2y = c.d2f(state.oscX);
        const kappa = d2y / Math.pow(1 + dy * dy, 1.5);
        const R = Math.abs(kappa) < 0.045 ? Infinity : Math.abs(1 / kappa);
        return {
          topic: "Uni-Math 2 · Schmiegkreis",
          grade: "Über den Tellerrand II",
          formula: "κ(x) = f″(x) / (1 + (f′(x))²)^(3/2),   R = 1 / |κ|",
          metrics: [
            { label: "Stelle x₀", value: ML.fmt(state.oscX, 2) },
            { label: "2. Ableitung f″(x₀)", value: ML.fmt(d2y, 2) },
            { label: "Krümmung κ", value: ML.fmt(kappa, 3) },
            { label: "Krümmungsradius R", value: Number.isFinite(R) ? ML.fmt(R, 2) : "∞ (Wendepunkt!)" }
          ],
          note: "Die Evolute (gelb gestrichelt) ist der geometrische Ort aller Schmiegkreis-Mittelpunkte!"
        };
      }
      const cType = CAUSTIC_TYPES[state.causticIdx];
      return {
        topic: "Uni-Math 2 · Licht-Kaustik",
        grade: "Über den Tellerrand II",
        formula: "Einhüllende (Envelope): F(x, y, t) = 0  ∧  ∂F/∂t = 0",
        metrics: [
          { label: "Spiegel-Typ", value: cType.label },
          { label: "Lichtstrahlen N", value: `${state.rayCount} Geraden` },
          { label: "Einfallswinkel", value: `${ML.fmt((state.lightAngle * 180) / Math.PI, 0)}°` },
          { label: "Optischer Effekt", value: cType.id === "parabola" ? "Brennpunkt / Koma" : "Helle Lichtspitze (Cusp)" }
        ],
        note: "Kein einziger Strahl ist gekrümmt — erst die Überlagerung der Geraden-Schar formt das leuchtende Herz!"
      };
    },

    getLiveExplanation() {
      if (state.modeIdx === 0) {
        const zoom = getZoom();
        return zoom > 25
          ? `Bei ${Math.round(zoom)}-facher Vergrößerung ist die linke Kurve kaum noch von ihrer grünen Tangente zu unterscheiden. Rechts dagegen offenbart die Weierstraß-Funktion immer neue Zacken — sie hat nirgends eine eindeutige Steigung!`
          : `Ziehe die Lupe (Regler oder 2-Hand-Pinch) auf über 30× hoch und vergleiche beide Fenster: Glatte Funktionen werden lokal gerade, die Weierstraß-Funktion bleibt auf jeder Skala rau.`;
      }
      if (state.modeIdx === 1) {
        const c = getCurve();
        const d2y = c.d2f(state.oscX);
        if (Math.abs(d2y) < 0.08) {
          return `Direkt am Wendepunkt (f″(${ML.fmt(state.oscX, 2)}) ≈ 0): Die Krümmung verschwindet (κ = 0), der Schmiegkreis wird unendlich groß und wechselt abrupt die Kurvenseite!`;
        }
        return `An x₀ = ${ML.fmt(state.oscX, 2)} gilt f″(x₀) = ${ML.fmt(d2y, 2)} (${d2y > 0 ? "Linkskurve → Kreis liegt oberhalb" : "Rechtskurve → Kreis liegt unterhalb"}). Der gelbe Mittelpunkt liegt genau auf der Evolute.`;
      }
      return `Jeder der ${state.rayCount} gelben Strahlen ist eine reine Gerade. Ihre gemeinsame Tangentenkurve (Einhüllende) bündelt das Licht zur berühmten Kaffeetassen-Kaustik!`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const hit = hitTarget({ x, y }, lay, 34);
      if (hit) {
        state.pointerGrab = hit;
        applyDrag(hit, { x, y }, lay);
        ML.audio.playTick(540, 0.05);
        return true;
      }
      return false;
    },

    onPointerMove(x, y) {
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab) applyDrag(state.pointerGrab, { x, y }, lay);
      else state.hoverId = hitTarget({ x, y }, lay, 30);
    },

    onPointerUp() {
      state.pointerGrab = null;
    },

    onWheel(deltaY) {
      if (state.modeIdx === 0) {
        state.zoomExp = ML.clamp(state.zoomExp - Math.sign(deltaY) * 0.12, 0, 2.5);
      } else if (state.modeIdx === 2) {
        state.rayCount = ML.clamp(state.rayCount - Math.sign(deltaY) * 6, 14, 140);
      }
    }
  };

  ML.modules["uni2-fractal"] = uni2FractalModule;
})(window);
