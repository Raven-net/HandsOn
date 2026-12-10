/* ============================================================================
 * Modul: Doppelspalt, Einzelspalt & Optisches Gitter (Wellenoptik — Q-Phase)
 * - Exakte Fraunhofer-Intensitätsverteilung I(α) für N = 1, 2, 4, 12 Spalte
 * - Laser-Spektralfarben 380..740 nm + Echtfarben-Interferenzschirm
 * - Pinch-Regler für Wellenlänge λ & Spaltabstand g + Pinch-Mess-Fadenkreuz
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const SCREEN_DIST_M = 1.5; // Schirmabstand e = 1,50 m
  const MAX_X_CM = 12.0;     // Sichtbare Schirmhälfte ±12 cm

  const state = {
    slitCount: 2,        // 1 = Einzelspalt, 2 = Doppelspalt, 4 = 4-fach, 12 = Gitter
    lambdaNm: 532,       // Laser-Wellenlänge 380..740 nm (Default: grüner Laser!)
    gapUm: 40,           // Spaltabstand g in µm (bei N=1: Spaltbreite b)
    showEnvelope: true,
    cursorXCm: 2.0,      // Mess-Fadenkreuz auf dem Schirm (-12..+12 cm)
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function resetSlit(w, h) {
    state.width = w;
    state.height = h;
    state.lambdaNm = 532;
    state.gapUm = 40;
    state.cursorXCm = 2.0;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function sinc(x) {
    return Math.abs(x) < 1e-6 ? 1 : Math.sin(x) / x;
  }

  // Exakte Fraunhofer-Intensität an Schirmposition xCm
  function computeIntensity(xCm) {
    const xM = xCm * 0.01;
    const sinA = xM / Math.hypot(SCREEN_DIST_M, xM);
    const lamM = state.lambdaNm * 1e-9;
    const gM = state.gapUm * 1e-6;

    if (state.slitCount === 1) {
      const beta = (Math.PI * gM * sinA) / lamM;
      const env = sinc(beta) * sinc(beta);
      return { total: env, envelope: env, sinA };
    }

    const bM = gM * 0.24; // Spaltbreite b < g -> typische Doppelspalt-/Gitter-Einhüllende
    const beta = (Math.PI * bM * sinA) / lamM;
    const env = sinc(beta) * sinc(beta);

    const delta = (Math.PI * gM * sinA) / lamM;
    const N = state.slitCount;
    let multi;
    if (Math.abs(Math.sin(delta)) < 1e-6) {
      multi = 1;
    } else {
      const r = Math.sin(N * delta) / (N * Math.sin(delta));
      multi = r * r;
    }
    return { total: multi * env, envelope: env, sinA };
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 315, w * 0.75);
    const leftX = Math.max(76, w * 0.07);
    const panelW = Math.max(420, rightLimit - leftX);

    // 1. Oben: Schirm-Streifenmuster (Echtfarben-Leuchtschirm)
    const screenX = leftX;
    const screenY = 148;
    const screenW = panelW;
    const screenH = Math.min(92, h * 0.13);

    // 2. Mitte: Intensitätsgraph I(x)
    const graphX = leftX;
    const graphY = screenY + screenH + 22;
    const graphW = panelW;
    const graphH = Math.min(230, h * 0.33);

    // 3. Unten: 2 Pinch-Regler (Wellenlänge λ mit Regenbogenspektrum + Spaltabstand g)
    const sliderY = Math.min(h - 56, graphY + graphH + 74);
    const sw = Math.min(270, Math.max(150, (panelW - 84) * 0.48));
    const laserHex = PL.wavelengthToHex(state.lambdaNm);

    const sliderLam = {
      id: "sliderLam",
      x: leftX + 16,
      y: sliderY,
      w: sw,
      min: 380,
      max: 740,
      value: state.lambdaNm,
      label: "Wellenlänge λ (Laser)",
      valueText: `${Math.round(state.lambdaNm)} nm`,
      color: laserHex,
      spectrum: true
    };
    const sliderGap = {
      id: "sliderGap",
      x: leftX + 16 + sw + 52,
      y: sliderY,
      w: sw,
      min: 14,
      max: 110,
      value: state.gapUm,
      label: state.slitCount === 1 ? "Spaltbreite b" : "Spaltabstand g",
      valueText: `${PL.fmt(state.gapUm, 0)} µm`,
      color: "#38bdf8"
    };

    const cursorPx = graphX + ((state.cursorXCm + MAX_X_CM) / (2 * MAX_X_CM)) * graphW;

    return { screenX, screenY, screenW, screenH, graphX, graphY, graphW, graphH, sliderLam, sliderGap, cursorPx, laserHex };
  }

  const slitModule = {
    id: "slit",
    name: "Doppelspalt & Gitter",
    grade: "Q-Phase (gA/eA)",

    init(w, h) {
      resetSlit(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
    },

    reset(w, h) {
      resetSlit(w, h);
    },

    getGestures() {
      return [
        { key: "Pinch auf λ / g", val: "Laserfarbe & Spaltabstand ändern" },
        { key: "Pinch am Schirm", val: "Mess-Fadenkreuz auf Maximum ziehen" },
        { key: "Pinch oben", val: "Einzelspalt, Doppelspalt & Gitter wählen" }
      ];
    },

    getDockItems() {
      return [
        { id: "sl-1", label: "Einzelspalt", active: state.slitCount === 1, action: () => { state.slitCount = 1; } },
        { id: "sl-2", label: "Doppelspalt", active: state.slitCount === 2, action: () => { state.slitCount = 2; } },
        { id: "sl-4", label: "4-fach-Spalt", active: state.slitCount === 4, action: () => { state.slitCount = 4; } },
        { id: "sl-12", label: "Opt. Gitter (N=12)", active: state.slitCount === 12, action: () => { state.slitCount = 12; } },
        { sep: true },
        { id: "sl-env", label: "Einhüllende", active: state.showEnvelope, action: () => { state.showEnvelope = !state.showEnvelope; } },
        { id: "sl-red", label: "He-Ne (633 nm)", active: Math.abs(state.lambdaNm - 633) < 4, action: () => { state.lambdaNm = 633; } },
        { id: "sl-grn", label: "Grün (532 nm)", active: Math.abs(state.lambdaNm - 532) < 4, action: () => { state.lambdaNm = 532; } },
        { id: "sl-vio", label: "Violett (405 nm)", active: Math.abs(state.lambdaNm - 405) < 4, action: () => { state.lambdaNm = 405; } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetSlit(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const sliders = [lay.sliderLam, lay.sliderGap];

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            const p = hand.pinchPos;
            if (PL.hitTestSlider(p, lay.sliderLam)) {
              state.hoverKeys.add("sliderLam");
              hand.roleTag = `λ = ${Math.round(state.lambdaNm)} nm`;
              hand.roleColor = lay.laserHex;
            } else if (PL.hitTestSlider(p, lay.sliderGap)) {
              state.hoverKeys.add("sliderGap");
              hand.roleTag = lay.sliderGap.label;
              hand.roleColor = lay.sliderGap.color;
            } else if (
              p.x >= lay.graphX &&
              p.x <= lay.graphX + lay.graphW &&
              p.y >= lay.screenY &&
              p.y <= lay.graphY + lay.graphH
            ) {
              state.hoverKeys.add("cursor");
              hand.roleTag = "Pinch · Mess-Cursor";
              hand.roleColor = theme.amber;
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          const p = hand.pinchPos;
          if (PL.hitTestSlider(p, lay.sliderLam, 32)) state.handGrab[s] = "sliderLam";
          else if (PL.hitTestSlider(p, lay.sliderGap, 32)) state.handGrab[s] = "sliderGap";
          else if (p.x >= lay.graphX && p.x <= lay.graphX + lay.graphW && p.y >= lay.screenY && p.y <= lay.graphY + lay.graphH) {
            state.handGrab[s] = "cursor";
          }
        }

        const g = state.handGrab[s];
        if (g === "sliderLam") {
          state.lambdaNm = PL.sliderValueFromX(hand.pinchPos.x, lay.sliderLam);
          hand.roleTag = `λ = ${Math.round(state.lambdaNm)} nm`;
          hand.roleColor = PL.wavelengthToHex(state.lambdaNm);
        } else if (g === "sliderGap") {
          state.gapUm = PL.sliderValueFromX(hand.pinchPos.x, lay.sliderGap);
          hand.roleTag = `${state.slitCount === 1 ? "b" : "g"} = ${Math.round(state.gapUm)} µm`;
          hand.roleColor = theme.accent;
        } else if (g === "cursor") {
          const u = PL.clamp((hand.pinchPos.x - lay.graphX) / lay.graphW, 0, 1);
          state.cursorXCm = -MAX_X_CM + u * 2 * MAX_X_CM;
          hand.roleTag = `x = ${PL.fmt(state.cursorXCm, 2)} cm`;
          hand.roleColor = theme.amber;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { screenX, screenY, screenW, screenH, graphX, graphY, graphW, graphH, sliderLam, sliderGap, cursorPx, laserHex } = lay;

      ctx.save();
      // 1. ECHTFARBEN-BEOBACHTUNGSSCHIRM (dunkler Schirm-Kontrast für echte Lichtstreifen!)
      ctx.fillStyle = "#0a0d13";
      ctx.strokeStyle = theme.pillBorder;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(screenX, screenY, screenW, screenH, 12);
      ctx.fill();
      ctx.stroke();

      const samples = 260;
      const stripW = (screenW - 8) / samples;
      for (let i = 0; i < samples; i++) {
        const u = (i + 0.5) / samples;
        const xCm = -MAX_X_CM + u * 2 * MAX_X_CM;
        const { total } = computeIntensity(xCm);
        // Sanfte Gamma-Kompression damit auch Nebenmaxima sichtbar bleiben
        const vis = Math.pow(PL.clamp(total, 0, 1), 0.45);
        if (vis < 0.02) continue;
        const px = screenX + 4 + i * stripW;
        ctx.fillStyle = PL.hexToRgba(laserHex, vis * 0.96);
        ctx.fillRect(px, screenY + 10, stripW + 0.8, screenH - 20);
        if (vis > 0.72) {
          ctx.fillStyle = PL.hexToRgba("#ffffff", (vis - 0.72) * 1.4);
          ctx.fillRect(px, screenY + 24, stripW + 0.6, screenH - 48);
        }
      }

      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.font = "600 11px -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`Beobachtungsschirm (Abstand e = ${PL.fmt(SCREEN_DIST_M, 2)} m)`, screenX + 12, screenY + 18);

      // 2. INTENSITÄTSPROFIL I(x)
      ctx.fillStyle = theme.pillBg;
      ctx.strokeStyle = theme.pillBorder;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(graphX, graphY, graphW, graphH, 14);
      ctx.fill();
      ctx.stroke();

      const baseY = graphY + graphH - 28;
      const peakH = graphH - 52;

      // x-Achse & cm-Marken
      ctx.strokeStyle = theme.gridAxis;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(graphX + 10, baseY);
      ctx.lineTo(graphX + graphW - 10, baseY);
      ctx.stroke();

      ctx.font = "600 10.5px ui-monospace, Consolas, monospace";
      ctx.fillStyle = theme.textMuted;
      ctx.textAlign = "center";
      for (let cm = -10; cm <= 10; cm += 2) {
        const tx = graphX + ((cm + MAX_X_CM) / (2 * MAX_X_CM)) * graphW;
        ctx.strokeStyle = theme.gridMinor;
        ctx.beginPath();
        ctx.moveTo(tx, graphY + 12);
        ctx.lineTo(tx, baseY + 4);
        ctx.stroke();
        ctx.fillText(`${cm}`, tx, baseY + 16);
      }
      ctx.fillText("x [cm]", graphX + graphW - 26, baseY + 16);

      // Einhüllende (Einzelspaltbeugung) gestrichelt
      if (state.showEnvelope && state.slitCount > 1) {
        ctx.strokeStyle = PL.hexToRgba(theme.textMuted, 0.45);
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        for (let i = 0; i <= 260; i++) {
          const u = i / 260;
          const xCm = -MAX_X_CM + u * 2 * MAX_X_CM;
          const { envelope } = computeIntensity(xCm);
          const px = graphX + u * graphW;
          const py = baseY - envelope * peakH;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Gefüllte Intensitätskurve in echter Laserfarbe
      ctx.beginPath();
      ctx.moveTo(graphX, baseY);
      for (let i = 0; i <= 320; i++) {
        const u = i / 320;
        const xCm = -MAX_X_CM + u * 2 * MAX_X_CM;
        const { total } = computeIntensity(xCm);
        ctx.lineTo(graphX + u * graphW, baseY - total * peakH);
      }
      ctx.lineTo(graphX + graphW, baseY);
      ctx.closePath();
      ctx.fillStyle = PL.hexToRgba(laserHex, 0.22);
      ctx.fill();

      ctx.strokeStyle = laserHex;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Ordnungs-Markierungen k = 0, ±1, ±2 für Hauptmaxima (Multi-Spalt)
      if (state.slitCount > 1) {
        const lamM = state.lambdaNm * 1e-9;
        const gM = state.gapUm * 1e-6;
        ctx.font = "700 10.5px ui-monospace, Consolas, monospace";
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "center";
        for (let k = -4; k <= 4; k++) {
          const sinA = (k * lamM) / gM;
          if (Math.abs(sinA) >= 0.95) continue;
          const xCm = SCREEN_DIST_M * Math.tan(Math.asin(sinA)) * 100;
          if (Math.abs(xCm) > MAX_X_CM - 0.8) continue;
          const kx = graphX + ((xCm + MAX_X_CM) / (2 * MAX_X_CM)) * graphW;
          ctx.fillText(`k=${k}`, kx, graphY + 18);
        }
      }

      // Mess-Fadenkreuz (Pinch-ziehbar über Schirm & Graph!)
      const isCurHov = state.hoverKeys.has("cursor") || state.handGrab[0] === "cursor" || state.handGrab[1] === "cursor" || state.pointerGrab === "cursor";
      ctx.strokeStyle = theme.amber;
      ctx.lineWidth = isCurHov ? 2.4 : 1.7;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(cursorPx, screenY);
      ctx.lineTo(cursorPx, baseY);
      ctx.stroke();
      ctx.setLineDash([]);

      const curRes = computeIntensity(state.cursorXCm);
      const curY = baseY - curRes.total * peakH;
      ctx.fillStyle = theme.amber;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cursorPx, curY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pinch-Regler
      PL.drawCanvasSlider(ctx, sliderLam, theme, {
        hovered: state.hoverKeys.has("sliderLam"),
        grabbed: state.handGrab[0] === "sliderLam" || state.handGrab[1] === "sliderLam" || state.pointerGrab === "sliderLam"
      });
      PL.drawCanvasSlider(ctx, sliderGap, theme, {
        hovered: state.hoverKeys.has("sliderGap"),
        grabbed: state.handGrab[0] === "sliderGap" || state.handGrab[1] === "sliderGap" || state.pointerGrab === "sliderGap"
      });

      ctx.restore();
    },

    getHudData() {
      const { total, sinA } = computeIntensity(state.cursorXCm);
      const alphaDeg = (Math.asin(PL.clamp(sinA, -1, 1)) * 180) / Math.PI;
      const dsLam = (state.gapUm * 1e-6 * Math.abs(sinA)) / (state.lambdaNm * 1e-9);
      const firstMaxCm =
        state.slitCount > 1
          ? SCREEN_DIST_M * Math.tan(Math.asin(PL.clamp((state.lambdaNm * 1e-9) / (state.gapUm * 1e-6), -0.98, 0.98))) * 100
          : SCREEN_DIST_M * Math.tan(Math.asin(PL.clamp((state.lambdaNm * 1e-9) / (state.gapUm * 1e-6), -0.98, 0.98))) * 100;

      const title =
        state.slitCount === 1
          ? "Einzelspalt-Beugung"
          : state.slitCount === 2
            ? "Doppelspalt-Interferenz"
            : state.slitCount === 4
              ? "4-fach-Spalt"
              : "Optisches Gitter";

      return {
        topic: title,
        grade: "Q-Phase (gA/eA)",
        formula:
          state.slitCount === 1
            ? "Minima: b · sin(α) = k · λ"
            : "Maxima: g · sin(α) = k · λ   (e = 1,50 m)",
        metrics: [
          { label: "Wellenlänge λ", value: `${Math.round(state.lambdaNm)} nm` },
          { label: state.slitCount === 1 ? "Spaltbreite b" : "Spaltabstand g", value: `${Math.round(state.gapUm)} µm` },
          { label: "Cursor x / α", value: `${PL.fmt(state.cursorXCm, 2)} cm · ${PL.fmt(alphaDeg, 2)}°` },
          { label: "Gangunterschied", value: `${PL.fmt(dsLam, 2)} λ (I=${Math.round(total * 100)}%)` }
        ],
        note:
          state.slitCount === 1
            ? `1. Beugungsminimum bei x₁ = ±${PL.fmt(firstMaxCm, 2)} cm. Größeres λ oder kleineres b verbreitert das Hauptmaximum.`
            : `1. Hauptmaximum bei x₁ = ±${PL.fmt(firstMaxCm, 2)} cm. Vergleiche Doppelspalt und Gitter (N=12): Hauptmaxima werden extrem scharf!`
      };
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (PL.hitTestSlider(pt, lay.sliderLam, 24)) { state.pointerGrab = "sliderLam"; this.onPointerMove(x, y); return true; }
      if (PL.hitTestSlider(pt, lay.sliderGap, 24)) { state.pointerGrab = "sliderGap"; this.onPointerMove(x, y); return true; }
      if (x >= lay.graphX && x <= lay.graphX + lay.graphW && y >= lay.screenY && y <= lay.graphY + lay.graphH) {
        state.pointerGrab = "cursor";
        this.onPointerMove(x, y);
        return true;
      }
      return false;
    },

    onPointerMove(x) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "sliderLam") state.lambdaNm = PL.sliderValueFromX(x, lay.sliderLam);
      else if (state.pointerGrab === "sliderGap") state.gapUm = PL.sliderValueFromX(x, lay.sliderGap);
      else if (state.pointerGrab === "cursor") {
        const u = PL.clamp((x - lay.graphX) / lay.graphW, 0, 1);
        state.cursorXCm = -MAX_X_CM + u * 2 * MAX_X_CM;
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      state.lambdaNm = PL.clamp(state.lambdaNm - Math.sign(deltaY) * 10, 380, 740);
    }
  };

  PL.modules.slit = slitModule;
})(window);
