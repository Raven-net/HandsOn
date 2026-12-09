/* ============================================================================
 * Modul: Millikan-Versuch & Elektronenstrahl im Querfeld (Q-Phase KC Niedersachsen)
 * - Modus A: Millikan-Schwebemethode mit Pinch-Spannungsregler U, Kraftvektoren
 *            F_el & F_G, Messwert-Speicher & Quantelungs-Diagramm (n * e)
 * - Modus B: Elektronenstrahl im homogenen Querfeld (Braunsche Röhre) mit
 *            exakter Parabelbahn & Pinch-Reglern für U_B und U_A
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const E_CHARGE = 1.602e-19; // C
  const G_ACC = 9.81;
  const PLATE_D = 0.006;      // 6,0 mm Kondensatorabstand (Millikan)

  const state = {
    mode: "millikan", // "millikan" | "beam"
    width: 1280,
    height: 720,
    // Millikan
    voltageU: 210,    // 0 .. 600 V
    dropY: 0,         // -1 .. +1 innerhalb des Kondensators
    dropV: 0,
    dropN: 2,         // Ganzzahlige Elementarladungen (1..5)
    dropMassKg: 0,    // so gewählt, dass U_schwebe im Bereich 90..540 V liegt
    measurements: [], // [{ n, qE19, u }]
    // Elektronenstrahl im Querfeld
    uAccel: 1500,     // 500 .. 3000 V
    uDeflect: 160,    // -400 .. +400 V
    beamAnim: 0,
    // Pinch / Pointer
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function spawnDroplet(forceN = null) {
    const nChoices = [1, 2, 3, 4, 2, 3, 5, 1];
    const n = forceN || nChoices[state.measurements.length % nChoices.length];
    state.dropN = n;
    // Schwebespannung realistisch zwischen ~110 V und ~480 V
    const targetU = PL.clamp(135 + ((n * 73) % 270) + (n === 1 ? 190 : 0), 115, 510);
    state.dropMassKg = (n * E_CHARGE * targetU) / (G_ACC * PLATE_D);
    state.dropY = 0;
    state.dropV = 0;
  }

  function resetModule(w, h) {
    state.width = w;
    state.height = h;
    state.voltageU = 220;
    state.measurements = [];
    spawnDroplet(2);
    state.uAccel = 1500;
    state.uDeflect = 165;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function recordMeasurement() {
    if (state.mode !== "millikan" || state.voltageU < 15) return;
    // q = m * g * d / U (mit ganz leichter realistischer Messunschärfe ±2% falls nahezu in Schwebe)
    const qCalc = (state.dropMassKg * G_ACC * PLATE_D) / state.voltageU;
    state.measurements.push({
      n: state.dropN,
      qE19: qCalc / 1e-19,
      u: state.voltageU,
      balanced: Math.abs(state.dropV) < 0.08
    });
    if (state.measurements.length > 14) state.measurements.shift();
    PL.audio.playTick(680, 0.07);
    spawnDroplet();
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 315, w * 0.74);
    const leftX = Math.max(76, w * 0.07);

    if (state.mode === "millikan") {
      const capX = leftX + 20;
      const capW = Math.min(310, (rightLimit - leftX) * 0.45);
      const capTop = 165;
      const capH = Math.min(280, h * 0.4);
      const chartX = capX + capW + 46;
      const chartW = Math.max(210, rightLimit - chartX);
      const chartY = 165;
      const chartH = capH;

      const sliderU = {
        id: "sliderU",
        x: capX + 12,
        y: Math.min(h - 58, capTop + capH + 86),
        w: Math.max(220, Math.min(440, rightLimit - capX - 40)),
        min: 0,
        max: 600,
        value: state.voltageU,
        label: "Kondensatorspannung U",
        valueText: `${Math.round(state.voltageU)} V`,
        color: "#38bdf8"
      };
      return { capX, capW, capTop, capH, chartX, chartW, chartY, chartH, sliderU };
    }

    // Elektronenstrahl im Querfeld
    const stageW = Math.max(460, rightLimit - leftX);
    const axisY = Math.min(h * 0.44, 330);
    const gunX = leftX + 22;
    const plateStartX = gunX + stageW * 0.22;
    const plateLenPx = stageW * 0.34;
    const plateGapPx = Math.min(130, h * 0.2);
    const screenX = leftX + stageW - 18;

    const sliderY = Math.min(h - 58, axisY + plateGapPx + 108);
    const sw = Math.min(250, Math.max(150, (stageW - 80) * 0.46));
    const sliderUb = {
      id: "sliderUb",
      x: leftX + 16,
      y: sliderY,
      w: sw,
      min: 500,
      max: 3000,
      value: state.uAccel,
      label: "Beschleunigung U_B",
      valueText: `${Math.round(state.uAccel)} V`,
      color: "#34d399"
    };
    const sliderUa = {
      id: "sliderUa",
      x: leftX + 16 + sw + 58,
      y: sliderY,
      w: sw,
      min: -400,
      max: 400,
      value: state.uDeflect,
      label: "Ablenkspannung U_A",
      valueText: `${state.uDeflect >= 0 ? "+" : ""}${Math.round(state.uDeflect)} V`,
      color: "#f97316"
    };
    return { leftX, stageW, axisY, gunX, plateStartX, plateLenPx, plateGapPx, screenX, sliderUb, sliderUa };
  }

  function renderMillikan(ctx, w, h, theme) {
    const lay = getLayout(w, h);
    const { capX, capW, capTop, capH, chartX, chartW, chartY, chartH, sliderU } = lay;
    const midX = capX + capW * 0.5;
    const dropScreenY = capTop + 26 + ((state.dropY + 1) * 0.5) * (capH - 52);

    ctx.save();
    // Kondensatorkammer
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(capX, capTop, capW, capH, 14);
    ctx.fill();
    ctx.stroke();

    // Homogenes E-Feld innen (feine vertikale Feldlinien)
    const fieldAlpha = PL.clamp(state.voltageU / 500, 0.08, 0.42);
    for (let i = 1; i <= 5; i++) {
      const fx = capX + (i / 6) * capW;
      PL.drawArrow(ctx, fx, capTop + 22, fx, capTop + capH - 22, PL.hexToRgba(theme.neg, fieldAlpha), { width: 1.3, headLen: 7 });
    }

    // Obere (+)-Platte und untere (−)-Platte (Öltröpfchen negativ geladen -> F_el nach oben!)
    ctx.fillStyle = PL.hexToRgba(theme.pos, 0.35);
    ctx.strokeStyle = theme.pos;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(capX + 10, capTop + 8, capW - 20, 14, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PL.hexToRgba(theme.neg, 0.35);
    ctx.strokeStyle = theme.neg;
    ctx.beginPath();
    ctx.roundRect(capX + 10, capTop + capH - 22, capW - 20, 14, 5);
    ctx.fill();
    ctx.stroke();

    ctx.font = "700 11px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = theme.pos;
    ctx.fillText(`+ Platte (+${Math.round(state.voltageU)} V)`, midX, capTop - 8);
    ctx.fillStyle = theme.neg;
    ctx.fillText("− Platte (0 V · d = 6,0 mm)", midX, capTop + capH + 16);

    // Mikroskop-Skala im Zentrum
    ctx.strokeStyle = PL.hexToRgba(theme.text, 0.18);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(midX, capTop + capH * 0.5, Math.min(capW, capH) * 0.33, 0, Math.PI * 2);
    ctx.stroke();

    // Kräfte F_G (nach unten) & F_el (nach oben) am Öltröpfchen
    const fG = state.dropMassKg * G_ACC;
    const fEl = state.dropN * E_CHARGE * (state.voltageU / PLATE_D);
    const arrowRef = 58;
    const lenG = arrowRef;
    const lenEl = PL.clamp((fEl / Math.max(1e-20, fG)) * arrowRef, 0, 108);
    const balanced = Math.abs(fEl - fG) / fG < 0.035;

    PL.drawArrow(ctx, midX, dropScreenY, midX, dropScreenY + lenG, theme.force, { width: 2.8, headLen: 9, label: "F_G", theme });
    if (lenEl > 6) {
      PL.drawArrow(ctx, midX, dropScreenY, midX, dropScreenY - lenEl, theme.emerald, { width: 2.8, headLen: 9, label: "F_el", theme });
    }

    // Öltröpfchen
    const dropCol = balanced ? theme.emerald : theme.amber;
    ctx.fillStyle = dropCol;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(midX, dropScreenY, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (balanced) {
      PL.drawPillLabel(ctx, midX, capTop + 44, "Schwebe erreicht (F_el = F_G)!", theme, theme.emerald);
    }

    // Rechts: Quantelungs-Diagramm (gemessene Ladungen q als Vielfache von e)
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(chartX, chartY, chartW, chartH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.font = "650 12px -apple-system, sans-serif";
    ctx.fillStyle = theme.text;
    ctx.textAlign = "left";
    ctx.fillText("Ladungsquantelung q = n · e", chartX + 14, chartY + 20);

    const plotTop = chartY + 36;
    const plotBot = chartY + chartH - 22;
    const plotH = plotBot - plotTop;
    const maxQ = 9.0; // 9 * 10^-19 C (~5,6 e)

    // Gestrichelte Linien bei 1e, 2e, 3e, 4e, 5e
    for (let n = 1; n <= 5; n++) {
      const qVal = n * 1.602;
      const py = plotBot - (qVal / maxQ) * plotH;
      ctx.strokeStyle = PL.hexToRgba(theme.accent, 0.25);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(chartX + 44, py);
      ctx.lineTo(chartX + chartW - 14, py);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = theme.textMuted;
      ctx.font = "600 10.5px ui-monospace, Consolas, monospace";
      ctx.textAlign = "right";
      ctx.fillText(`${n}e`, chartX + 38, py + 3.5);
    }

    // Gemessene Punkte
    if (state.measurements.length === 0) {
      ctx.fillStyle = theme.textDim;
      ctx.font = "500 11.5px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Regle U bis zur Schwebe &", chartX + chartW * 0.5, chartY + chartH * 0.5 - 6);
      ctx.fillText("klicke oben „Messwert speichern“", chartX + chartW * 0.5, chartY + chartH * 0.5 + 14);
    } else {
      state.measurements.forEach((m, idx) => {
        const px = chartX + 54 + (idx / Math.max(1, state.measurements.length - 1 || 1)) * (chartW - 76);
        const py = PL.clamp(plotBot - (m.qE19 / maxQ) * plotH, plotTop + 4, plotBot - 4);
        ctx.fillStyle = m.balanced ? theme.emerald : theme.amber;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // Pinch-Spannungsregler
    PL.drawCanvasSlider(ctx, sliderU, theme, {
      hovered: state.hoverKeys.has("sliderU"),
      grabbed: state.handGrab[0] === "sliderU" || state.handGrab[1] === "sliderU" || state.pointerGrab === "sliderU"
    });
    ctx.restore();
  }

  function renderElectronBeam(ctx, w, h, theme) {
    const lay = getLayout(w, h);
    const { axisY, gunX, plateStartX, plateLenPx, plateGapPx, screenX, sliderUb, sliderUa } = lay;
    const plateEndX = plateStartX + plateLenPx;
    const halfGap = plateGapPx * 0.5;

    ctx.save();
    // Elektronenkanone
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.emerald;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(gunX, axisY - 26, 62, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.emerald;
    ctx.font = "700 11px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("e⁻-Kanone", gunX + 31, axisY - 34);
    ctx.fillText(`${Math.round(state.uAccel)} V`, gunX + 31, axisY + 4);

    // Mittelachse
    ctx.strokeStyle = theme.gridAxis;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(gunX + 62, axisY);
    ctx.lineTo(screenX, axisY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ablenkkondensator (l = 8 cm, d = 4 cm)
    const topPos = state.uDeflect >= 0;
    const topCol = topPos ? theme.pos : theme.neg;
    const botCol = topPos ? theme.neg : theme.pos;
    ctx.fillStyle = PL.hexToRgba(topCol, 0.3);
    ctx.strokeStyle = topCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(plateStartX, axisY - halfGap - 12, plateLenPx, 12, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PL.hexToRgba(botCol, 0.3);
    ctx.strokeStyle = botCol;
    ctx.beginPath();
    ctx.roundRect(plateStartX, axisY + halfGap, plateLenPx, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Leuchtschirm rechts
    ctx.strokeStyle = theme.emerald;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(screenX, axisY - halfGap * 2.1);
    ctx.lineTo(screenX, axisY + halfGap * 2.1);
    ctx.stroke();
    PL.drawPillLabel(ctx, screenX - 18, axisY - halfGap * 2.1 - 18, "Leuchtschirm", theme, theme.emerald);

    // Exakte Parabelbahn im Querfeld: y(x) = (U_A / (4 * d * U_B)) * x^2
    // Physikalisch: l = 0.08 m, d = 0.04 m -> Faktor in Pixeln:
    const lM = 0.08;
    const dM = 0.04;
    const pxPerM = plateLenPx / lM;
    // Elektronen (q = -e) werden zur positiven Platte (oben bei U_A > 0 -> negatives canvas-dy) abgelenkt
    const kCurve = state.uDeflect / (4 * dM * state.uAccel);

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(gunX + 62, axisY);
    ctx.lineTo(plateStartX, axisY);

    let hitPlate = false;
    let exitX = plateEndX;
    let exitY = axisY;
    let slopeEnd = 0;

    for (let i = 1; i <= 40; i++) {
      const u = i / 40;
      const xM = u * lM;
      const yM = kCurve * xM * xM;
      const px = plateStartX + u * plateLenPx;
      const py = axisY - yM * pxPerM;
      if (Math.abs(py - axisY) >= halfGap - 2) {
        ctx.lineTo(px, axisY - Math.sign(yM) * (halfGap - 2));
        hitPlate = true;
        exitX = px;
        exitY = axisY - Math.sign(yM) * (halfGap - 2);
        break;
      }
      ctx.lineTo(px, py);
      exitX = px;
      exitY = py;
      slopeEnd = -2 * kCurve * xM; // dy_canvas / dx_canvas
    }

    if (!hitPlate) {
      const screenY = exitY + slopeEnd * (screenX - plateEndX);
      const clampedScreenY = PL.clamp(screenY, axisY - halfGap * 2.1, axisY + halfGap * 2.1);
      ctx.lineTo(screenX, clampedScreenY);
      ctx.stroke();

      // Leuchtpunkt am Schirm
      const g = ctx.createRadialGradient(screenX, clampedScreenY, 2, screenX, clampedScreenY, 18);
      g.addColorStop(0, theme.emerald);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(screenX, clampedScreenY, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(screenX, clampedScreenY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.stroke();
      PL.drawPillLabel(ctx, exitX, exitY - 22, "Strahl trifft Platte!", theme, theme.force);
    }

    // Elektronen-Punkte entlang der Bahn animieren
    const tDot = (state.beamAnim * 0.9) % 1;
    const dotX = gunX + 62 + tDot * (exitX - (gunX + 62));
    let dotY = axisY;
    if (dotX > plateStartX) {
      const xM = ((dotX - plateStartX) / plateLenPx) * lM;
      dotY = axisY - kCurve * xM * xM * pxPerM;
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Pinch-Schieberegler für U_B und U_A
    PL.drawCanvasSlider(ctx, sliderUb, theme, {
      hovered: state.hoverKeys.has("sliderUb"),
      grabbed: state.handGrab[0] === "sliderUb" || state.handGrab[1] === "sliderUb" || state.pointerGrab === "sliderUb"
    });
    PL.drawCanvasSlider(ctx, sliderUa, theme, {
      hovered: state.hoverKeys.has("sliderUa"),
      grabbed: state.handGrab[0] === "sliderUa" || state.handGrab[1] === "sliderUa" || state.pointerGrab === "sliderUa"
    });

    ctx.restore();
  }

  const millikanModule = {
    id: "millikan",
    name: "Millikan & Elektronenstrahl",
    grade: "Q-Phase (eA/gA)",

    init(w, h) {
      resetModule(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
    },

    reset(w, h) {
      resetModule(w, h);
    },

    getGestures() {
      if (state.mode === "beam") {
        return [
          { key: "Pinch auf U_B / U_A", val: "Beschleunigung & Ablenkung regeln" },
          { key: "Offene Hand", val: "Frei zeigen (Regler bleiben fest)" }
        ];
      }
      return [
        { key: "Pinch auf U-Regler", val: "Öltröpfchen exakt in Schwebe bringen" },
        { key: "Pinch oben", val: "Messwert speichern → Quantelung n·e" }
      ];
    },

    getDockItems() {
      const items = [
        { id: "mil-drop", label: "Millikan-Versuch", active: state.mode === "millikan", action: () => { state.mode = "millikan"; } },
        { id: "mil-beam", label: "Elektronenstrahl (Querfeld)", active: state.mode === "beam", action: () => { state.mode = "beam"; } },
        { sep: true }
      ];
      if (state.mode === "millikan") {
        items.push(
          { id: "mil-save", label: "Messwert speichern", active: false, action: () => recordMeasurement() },
          { id: "mil-next", label: "Neues Tröpfchen", active: false, action: () => spawnDroplet() }
        );
      } else {
        items.push(
          { id: "beam-flip", label: "U_A umpolen", active: state.uDeflect < 0, action: () => { state.uDeflect = -state.uDeflect; } }
        );
      }
      items.push({ sep: true }, { id: "reset", label: "Reset", active: false, action: (w, h) => resetModule(w, h) });
      return items;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      const lay = getLayout(w, h);

      if (!frozen) {
        const sliders = state.mode === "millikan" ? [lay.sliderU] : [lay.sliderUb, lay.sliderUa];

        for (const hand of hands) {
          const s = hand.slotIndex;
          if (!hand.present || !hand.activePinch) {
            state.handGrab[s] = null;
            if (hand.present && !hand.hoveringUI) {
              for (const sl of sliders) {
                if (PL.hitTestSlider(hand.pinchPos, sl)) {
                  state.hoverKeys.add(sl.id);
                  hand.roleTag = sl.label;
                  hand.roleColor = sl.color;
                  break;
                }
              }
            }
            continue;
          }

          if (!state.handGrab[s]) {
            for (const sl of sliders) {
              if (PL.hitTestSlider(hand.pinchPos, sl, 32)) {
                state.handGrab[s] = sl.id;
                break;
              }
            }
          }

          const g = state.handGrab[s];
          const sl = sliders.find((x) => x.id === g);
          if (sl) {
            const val = PL.sliderValueFromX(hand.pinchPos.x, sl);
            if (g === "sliderU") state.voltageU = val;
            else if (g === "sliderUb") state.uAccel = val;
            else if (g === "sliderUa") state.uDeflect = val;
            hand.roleTag = sl.valueText;
            hand.roleColor = sl.color;
          }
        }

        // Physik-Schritt
        if (state.mode === "millikan") {
          const fG = state.dropMassKg * G_ACC;
          const fEl = state.dropN * E_CHARGE * (state.voltageU / PLATE_D);
          // Stokes-Endgeschwindigkeit proportional zur Nettokraft (nach oben = negativ in dropY)
          state.dropV = ((fG - fEl) / Math.max(1e-20, fG)) * 0.42;
          state.dropY = PL.clamp(state.dropY + state.dropV * dt, -0.86, 0.86);
        } else {
          state.beamAnim += dt;
        }
      }
    },

    render(ctx, w, h, theme) {
      if (state.mode === "millikan") renderMillikan(ctx, w, h, theme);
      else renderElectronBeam(ctx, w, h, theme);
    },

    getHudData() {
      if (state.mode === "beam") {
        const vx = Math.sqrt((2 * E_CHARGE * state.uAccel) / 9.109e-31);
        const yExitCm = (state.uDeflect / (4 * 0.04 * state.uAccel)) * 0.08 * 0.08 * 100;
        return {
          topic: "Elektronen im Querfeld",
          grade: "Q-Phase (eA/gA)",
          formula: "y(x) = (U_A / (4 · d · U_B)) · x²",
          metrics: [
            { label: "Beschleunigung U_B", value: `${Math.round(state.uAccel)} V` },
            { label: "Ablenkspannung U_A", value: `${state.uDeflect >= 0 ? "+" : ""}${Math.round(state.uDeflect)} V` },
            { label: "Geschw. v_x", value: `${PL.fmt(vx / 1e7, 2)}·10⁷ m/s` },
            { label: "Ablenkung y(l)", value: `${PL.fmt(yExitCm, 2)} cm` }
          ],
          note: "Die Parabelbahn im Kondensator ist unabhängig von e/m — erst im Magnetfeld (e/m-Bestimmung) hängt die Krümmung von e/m ab!"
        };
      }

      const qHover = state.voltageU > 10 ? (state.dropMassKg * G_ACC * PLATE_D) / state.voltageU : Infinity;
      const uTarget = (state.dropMassKg * G_ACC * PLATE_D) / (state.dropN * E_CHARGE);
      const balanced = Math.abs(state.voltageU - uTarget) / uTarget < 0.035;

      return {
        topic: "Millikan-Versuch",
        grade: "Q-Phase (gA/eA)",
        formula: "F_el = F_G  ⇒  q = (m · g · d) / U = n · e",
        metrics: [
          { label: "Spannung U", value: `${Math.round(state.voltageU)} V` },
          { label: "Berechnetes q", value: Number.isFinite(qHover) ? `${PL.fmt(qHover / 1e-19, 2)}·10⁻¹⁹ C` : "—" },
          { label: "Zustand", value: balanced ? "In Schwebe ✓" : state.dropV < 0 ? "Steigt ↑" : "Sinkt ↓" },
          { label: "Messwerte", value: `${state.measurements.length} gespeichert` }
        ],
        note: "Bringe mehrere Tröpfchen per Pinch in die Schwebe und speichere sie: Alle Ladungen sind ganzzahlige Vielfache von e = 1,60·10⁻¹⁹ C!"
      };
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const sliders = state.mode === "millikan" ? [lay.sliderU] : [lay.sliderUb, lay.sliderUa];
      for (const sl of sliders) {
        if (PL.hitTestSlider({ x, y }, sl, 24)) {
          state.pointerGrab = sl.id;
          this.onPointerMove(x, y);
          return true;
        }
      }
      return false;
    },

    onPointerMove(x) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "sliderU") state.voltageU = PL.sliderValueFromX(x, lay.sliderU);
      else if (state.pointerGrab === "sliderUb") state.uAccel = PL.sliderValueFromX(x, lay.sliderUb);
      else if (state.pointerGrab === "sliderUa") state.uDeflect = PL.sliderValueFromX(x, lay.sliderUa);
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  PL.modules.millikan = millikanModule;
})(window);
