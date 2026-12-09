/* ============================================================================
 * Modul: Elektromagnetische Induktion & Lenzsche Regel (Q-Phase KC Niedersachsen)
 * - Modus A: Stabmagnet per Pinch durch Induktionsspule führen (U_ind = -N dΦ/dt,
 *            Zeiger-Voltmeter, Glühlampe, Lenz-Gegenkraft, Φ(t) & U_ind(t)-Graph)
 * - Modus B: Generator-Leiterschleife im homogenen B-Feld (drehbar per Pinch
 *            oder Motor -> sinusförmige Wechselspannung)
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const state = {
    mode: "magnet", // "magnet" | "generator"
    width: 1280,
    height: 720,
    // Stabmagnet-Parameter
    magnetX: 320,
    magnetVel: 0,
    polarity: +1,   // +1: Nordpol rechts, -1: Südpol rechts
    turns: 500,     // N = 200 | 500 | 1000
    showLenz: true,
    // Generator-Parameter
    loopAngle: 0.4,
    autoSpin: true,
    spinOmega: 2.2,
    // Physikalische Messwerte
    flux: 0,
    prevFlux: 0,
    uInd: 0,
    uSmooth: 0,
    history: [],    // [{ phi, u }]
    // Pinch / Pointer
    handGrab: { 0: null, 1: null },
    hoveringMagnet: false,
    pointerGrab: false
  };

  function resetInd(w, h) {
    state.width = w;
    state.height = h;
    const cx = getCoilCenterX(w);
    state.magnetX = cx - 225;
    state.magnetVel = 0;
    state.loopAngle = 0.35;
    state.flux = computeFlux(w);
    state.prevFlux = state.flux;
    state.uInd = 0;
    state.uSmooth = 0;
    state.history = [];
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = false;
  }

  function getCoilCenterX(w) {
    return Math.min(w * 0.44, w - 420);
  }

  function getCoilY(h) {
    return Math.max(250, h * 0.38);
  }

  function computeFlux(w) {
    if (state.mode === "generator") {
      // Φ = B * A * cos(α) in mWb (normiert auf 1.0 mWb)
      return 1.2 * Math.cos(state.loopAngle);
    }
    const cx = getCoilCenterX(w);
    const dx = (state.magnetX - cx) / 115;
    // Glockenförmiger magnetischer Fluss im Inneren der Spule (in mWb)
    return state.polarity * 1.45 / Math.pow(1 + dx * dx, 1.5);
  }

  function drawAnalogVoltmeter(ctx, x, y, r, voltage, theme) {
    ctx.save();
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Skala (-5V bis +5V)
    for (let i = -5; i <= 5; i++) {
      const a = -Math.PI * 0.5 + (i / 5) * 1.05;
      const rIn = i === 0 ? r * 0.64 : r * 0.72;
      ctx.strokeStyle = i === 0 ? theme.amber : theme.textMuted;
      ctx.lineWidth = i === 0 ? 2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * rIn, y + Math.sin(a) * rIn);
      ctx.lineTo(x + Math.cos(a) * (r * 0.86), y + Math.sin(a) * (r * 0.86));
      ctx.stroke();
    }

    // Zeiger
    const clamped = PL.clamp(voltage / 4.5, -1, 1);
    const needleA = -Math.PI * 0.5 + clamped * 1.05;
    ctx.strokeStyle = theme.force;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x + Math.cos(needleA) * (r * 0.76), y + Math.sin(needleA) * (r * 0.76));
    ctx.stroke();

    ctx.fillStyle = theme.text;
    ctx.beginPath();
    ctx.arc(x, y + 6, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "700 12px ui-monospace, Consolas, monospace";
    ctx.fillStyle = theme.text;
    ctx.textAlign = "center";
    ctx.fillText(`${voltage >= 0 ? "+" : ""}${PL.fmt(voltage, 2)} V`, x, y + r * 0.56);
    ctx.font = "600 10.5px -apple-system, sans-serif";
    ctx.fillStyle = theme.textMuted;
    ctx.fillText("U_ind", x, y - r * 0.25);
    ctx.restore();
  }

  function drawMagnetMode(ctx, w, h, theme) {
    const cx = getCoilCenterX(w);
    const cy = getCoilY(h);
    const coilW = 148;
    const coilH = 112;

    ctx.save();
    // Leitungen zum Voltmeter & Glühlampe oben über der Spule
    const vmX = cx + 195;
    const vmY = cy - 66;
    const bulbX = cx;
    const bulbY = cy - 96;

    ctx.strokeStyle = theme.textMuted;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(cx - coilW * 0.42, cy - coilH * 0.5);
    ctx.lineTo(cx - coilW * 0.42, bulbY);
    ctx.lineTo(bulbX - 18, bulbY);
    ctx.moveTo(bulbX + 18, bulbY);
    ctx.lineTo(vmX, bulbY);
    ctx.lineTo(vmX, vmY - 48);
    ctx.moveTo(vmX, vmY + 48);
    ctx.lineTo(vmX, cy + 16);
    ctx.lineTo(cx + coilW * 0.42, cy + 16);
    ctx.lineTo(cx + coilW * 0.42, cy - coilH * 0.5);
    ctx.stroke();

    // Glühlampe (leuchtet proportional zu U_ind^2)
    const glowAmt = PL.clamp(Math.abs(state.uSmooth) / 2.2, 0, 1);
    if (glowAmt > 0.04) {
      const g = ctx.createRadialGradient(bulbX, bulbY, 4, bulbX, bulbY, 54 * glowAmt + 14);
      g.addColorStop(0, PL.hexToRgba(theme.amber, glowAmt * 0.85));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bulbX, bulbY, 54 * glowAmt + 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = glowAmt > 0.1 ? PL.hexToRgba(theme.amber, 0.35 + glowAmt * 0.65) : theme.pillBg;
    ctx.strokeStyle = theme.amber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Analoges Zeiger-Voltmeter
    drawAnalogVoltmeter(ctx, vmX, vmY, 46, state.uSmooth, theme);

    // Hintere Spulenwindungen
    const windings = state.turns === 200 ? 6 : state.turns === 500 ? 10 : 14;
    for (let i = 0; i < windings; i++) {
      const wx = cx - coilW * 0.44 + (i / (windings - 1)) * (coilW * 0.88);
      ctx.strokeStyle = PL.hexToRgba(theme.amber, 0.36);
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(wx, cy, 14, coilH * 0.5, 0, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
    }

    // Stabmagnet + Feldlinien
    const mx = state.magnetX;
    const mw = 132;
    const mh = 42;

    // Dezente Magnetfeldlinien um den Stabmagneten
    ctx.strokeStyle = PL.hexToRgba(theme.neg, 0.32);
    ctx.lineWidth = 1.4;
    for (const rOff of [34, 62, 92]) {
      ctx.beginPath();
      ctx.ellipse(mx, cy - rOff * 0.52, mw * 0.68 + rOff * 0.3, rOff * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(mx, cy + rOff * 0.52, mw * 0.68 + rOff * 0.3, rOff * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Hover-/Grab-Rahmen um den Magneten
    const isGrabbed = state.handGrab[0] === "magnet" || state.handGrab[1] === "magnet" || state.pointerGrab;
    if (state.hoveringMagnet || isGrabbed) {
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2.2;
      ctx.setLineDash(isGrabbed ? [] : [5, 4]);
      ctx.beginPath();
      ctx.roundRect(mx - mw * 0.5 - 8, cy - mh * 0.5 - 8, mw + 16, mh + 16, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const leftCol = state.polarity > 0 ? theme.neg : theme.pos;
    const rightCol = state.polarity > 0 ? theme.pos : theme.neg;
    const leftLbl = state.polarity > 0 ? "S" : "N";
    const rightLbl = state.polarity > 0 ? "N" : "S";

    ctx.fillStyle = leftCol;
    ctx.beginPath();
    ctx.roundRect(mx - mw * 0.5, cy - mh * 0.5, mw * 0.5, mh, [8, 0, 0, 8]);
    ctx.fill();
    ctx.fillStyle = rightCol;
    ctx.beginPath();
    ctx.roundRect(mx, cy - mh * 0.5, mw * 0.5, mh, [0, 8, 8, 0]);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(mx - mw * 0.5, cy - mh * 0.5, mw, mh, 8);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 18px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(leftLbl, mx - mw * 0.25, cy + 1);
    ctx.fillText(rightLbl, mx + mw * 0.25, cy + 1);

    // Vordere Spulenwindungen (über dem Magneten -> echter 3D-Durchgangseffekt!)
    for (let i = 0; i < windings; i++) {
      const wx = cx - coilW * 0.44 + (i / (windings - 1)) * (coilW * 0.88);
      ctx.strokeStyle = theme.amber;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(wx, cy, 14, coilH * 0.5, 0, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    }

    PL.drawPillLabel(ctx, cx, cy + coilH * 0.5 + 22, `Induktionsspule (N = ${state.turns})`, theme, theme.amber);

    // Lenzsche Gegenkraft & Induktionsstromrichtung
    if (state.showLenz && Math.abs(state.uSmooth) > 0.14) {
      const dir = Math.sign(-state.magnetVel || -state.uSmooth);
      const arrowLen = PL.clamp(Math.abs(state.uSmooth) * 28, 22, 85);
      PL.drawArrow(ctx, mx, cy - mh * 0.5 - 20, mx + dir * arrowLen, cy - mh * 0.5 - 20, theme.force, {
        width: 3.0,
        headLen: 10,
        label: "F_Lenz (hemmt Bewegung)",
        theme
      });
    }

    ctx.restore();
  }

  function drawGeneratorMode(ctx, w, h, theme) {
    const cx = getCoilCenterX(w);
    const cy = getCoilY(h);
    const vmX = cx + 220;
    const vmY = cy - 10;

    ctx.save();
    // Homogenes vertikales B-Feld (Nordpol oben, Südpol unten)
    ctx.fillStyle = PL.hexToRgba(theme.pos, 0.22);
    ctx.strokeStyle = theme.pos;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 125, cy - 120, 250, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.pos;
    ctx.font = "700 13px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Magnetpol N", cx, cy - 102);

    ctx.fillStyle = PL.hexToRgba(theme.neg, 0.22);
    ctx.strokeStyle = theme.neg;
    ctx.beginPath();
    ctx.roundRect(cx - 125, cy + 92, 250, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.neg;
    ctx.fillText("Magnetpol S", cx, cy + 110);

    for (let i = -2; i <= 2; i++) {
      const bx = cx + i * 44;
      PL.drawArrow(ctx, bx, cy - 86, bx, cy + 86, PL.hexToRgba(theme.neg, 0.42), { width: 1.6, headLen: 8 });
    }

    // Drehbare Leiterschleife (Seiten-/Querschnitt + Normalenvektor n)
    const r = 68;
    const a = state.loopAngle;
    const x1 = cx - Math.cos(a) * r;
    const y1 = cy - Math.sin(a) * r;
    const x2 = cx + Math.cos(a) * r;
    const y2 = cy + Math.sin(a) * r;

    ctx.strokeStyle = theme.amber;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Leiterschleifen-Endpunkte (Kreuz/Punkt für Stromrichtung)
    for (const [px, py, sgn] of [[x1, y1, -1], [x2, y2, +1]]) {
      ctx.fillStyle = theme.amber;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (Math.abs(state.uSmooth) > 0.1) {
        const out = state.uSmooth * sgn > 0;
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(out ? "•" : "×", px, py + 0.5);
      }
    }

    // Flächennormale A
    const nx = -Math.sin(a) * 58;
    const ny = Math.cos(a) * 58;
    PL.drawArrow(ctx, cx, cy, cx + nx, cy + ny, theme.emerald, { width: 2.5, headLen: 9, label: "A (α)", theme });

    drawAnalogVoltmeter(ctx, vmX, vmY, 48, state.uSmooth, theme);
    ctx.restore();
  }

  function drawOscilloscope(ctx, w, h, theme) {
    const gx = Math.max(80, w * 0.08);
    const gw = Math.min(w - gx - 315, 760);
    const gh = Math.min(188, h * 0.27);
    const gy = h - gh - 34;
    const midY = gy + gh * 0.5;

    ctx.save();
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 14);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = theme.gridAxis;
    ctx.beginPath();
    ctx.moveTo(gx + 10, midY);
    ctx.lineTo(gx + gw - 10, midY);
    ctx.stroke();

    const hist = state.history;
    if (hist.length > 2) {
      // Φ(t) blau gestrichelt
      ctx.strokeStyle = PL.hexToRgba(theme.neg, 0.78);
      ctx.lineWidth = 1.9;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i < hist.length; i++) {
        const px = gx + 10 + (i / 240) * (gw - 20);
        const py = PL.clamp(midY - (hist[i].phi / 1.65) * (gh * 0.4), gy + 8, gy + gh - 8);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // U_ind(t) kräftig orange/amber
      ctx.strokeStyle = theme.force;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i < hist.length; i++) {
        const px = gx + 10 + (i / 240) * (gw - 20);
        const py = PL.clamp(midY - (hist[i].u / 4.5) * (gh * 0.42), gy + 8, gy + gh - 8);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    ctx.font = "600 11.5px -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = theme.force;
    ctx.fillText("— U_ind(t) = −N · dΦ/dt", gx + 14, gy + 18);
    ctx.fillStyle = theme.neg;
    ctx.fillText("-- Φ(t) Magnetischer Fluss", gx + 195, gy + 18);
    ctx.restore();
  }

  const inductionModule = {
    id: "induction",
    name: "Induktion & Lenzsche Regel",
    grade: "Q-Phase (gA/eA)",

    init(w, h) {
      resetInd(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
      state.magnetX = PL.clamp(state.magnetX, 90, w - 260);
    },

    reset(w, h) {
      resetInd(w, h);
    },

    getGestures() {
      if (state.mode === "generator") {
        return [
          { key: "Pinch & Drehen", val: "Leiterschleife manuell drehen" },
          { key: "Pinch oben", val: "Antrieb, Windungen N & Magnet-Modus" }
        ];
      }
      return [
        { key: "Pinch auf Magnet", val: "Schnell/langsam durch Spule schieben" },
        { key: "Offene Hand", val: "Frei zeigen (Magnet bleibt stehen)" },
        { key: "Pinch oben", val: "Windungen N, Polung N↔S & Generator" }
      ];
    },

    getDockItems() {
      const items = [
        { id: "ind-mag", label: "Stabmagnet & Spule", active: state.mode === "magnet", action: (w, h) => { state.mode = "magnet"; resetInd(w, h); } },
        { id: "ind-gen", label: "Generator-Schleife", active: state.mode === "generator", action: (w, h) => { state.mode = "generator"; resetInd(w, h); } },
        { sep: true },
        {
          id: "ind-turns",
          label: `N = ${state.turns}`,
          active: false,
          action: () => { state.turns = state.turns === 200 ? 500 : state.turns === 500 ? 1000 : 200; }
        }
      ];

      if (state.mode === "magnet") {
        items.push(
          { id: "ind-pol", label: "Polung N↔S", active: state.polarity < 0, action: () => { state.polarity = -state.polarity; } },
          { id: "ind-lenz", label: "Lenz-Kraft", active: state.showLenz, action: () => { state.showLenz = !state.showLenz; } }
        );
      } else {
        items.push(
          { id: "ind-spin", label: state.autoSpin ? "Motor: An" : "Motor: Aus", active: state.autoSpin, action: () => { state.autoSpin = !state.autoSpin; } },
          { id: "ind-fast", label: state.spinOmega > 3 ? "Schnell (2ω)" : "Normal (ω)", active: state.spinOmega > 3, action: () => { state.spinOmega = state.spinOmega > 3 ? 2.2 : 4.2; } }
        );
      }

      items.push({ sep: true }, { id: "reset", label: "Reset", active: false, action: (w, h) => resetInd(w, h) });
      return items;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoveringMagnet = false;
      if (frozen) return;

      const cy = getCoilY(h);
      const cx = getCoilCenterX(w);
      const prevMagX = state.magnetX;
      let manualSpin = false;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI && state.mode === "magnet") {
            if (Math.abs(hand.pinchPos.x - state.magnetX) < 86 && Math.abs(hand.pinchPos.y - cy) < 54) {
              state.hoveringMagnet = true;
              hand.roleTag = "Pinch · Magnet bewegen";
              hand.roleColor = theme.pos;
            }
          }
          continue;
        }

        if (state.mode === "magnet") {
          if (!state.handGrab[s]) {
            if (Math.abs(hand.pinchPos.x - state.magnetX) < 110 && Math.abs(hand.pinchPos.y - cy) < 80) {
              state.handGrab[s] = "magnet";
            }
          }
          if (state.handGrab[s] === "magnet") {
            state.magnetX = PL.lerp(state.magnetX, PL.clamp(hand.pinchPos.x, 95, Math.min(w - 280, cx + 260)), 0.5);
            hand.roleTag = "Stabmagnet führen";
            hand.roleColor = theme.pos;
          }
        } else {
          // Generator-Winkel direkt per Pinch drehen
          manualSpin = true;
          state.loopAngle = Math.atan2(hand.pinchPos.y - cy, hand.pinchPos.x - cx);
          hand.roleTag = `α = ${Math.round(((state.loopAngle * 180) / Math.PI + 360) % 360)}°`;
          hand.roleColor = theme.emerald;
        }
      }

      if (state.mode === "generator" && state.autoSpin && !manualSpin && !state.pointerGrab) {
        state.loopAngle += state.spinOmega * dt;
      }

      state.magnetVel = (state.magnetX - prevMagX) / Math.max(dt, 0.008);
      state.prevFlux = state.flux;
      state.flux = computeFlux(w);
      const dPhiDt = (state.flux - state.prevFlux) / Math.max(dt, 0.008);
      // U_ind = -N * dΦ/dt (skaliert für realistische 0..5 V Schul-Messwerte)
      state.uInd = -(state.turns / 500) * dPhiDt * 0.95;
      state.uSmooth = PL.lerp(state.uSmooth, state.uInd, 0.35);

      state.history.push({ phi: state.flux, u: state.uSmooth });
      if (state.history.length > 240) state.history.shift();
    },

    render(ctx, w, h, theme) {
      if (state.mode === "magnet") drawMagnetMode(ctx, w, h, theme);
      else drawGeneratorMode(ctx, w, h, theme);
      drawOscilloscope(ctx, w, h, theme);
    },

    getHudData() {
      return {
        topic: state.mode === "magnet" ? "Induktionsgesetz" : "Wechselstrom-Generator",
        grade: "Q-Phase (gA/eA)",
        formula:
          state.mode === "magnet"
            ? "U_ind = −N · (dΦ / dt)   ·   Φ = B · A"
            : "U_ind(t) = N · B · A · ω · sin(ωt)",
        metrics: [
          { label: "Induktionsspg. U_ind", value: `${state.uSmooth >= 0 ? "+" : ""}${PL.fmt(state.uSmooth, 2)} V` },
          { label: "Magn. Fluss Φ", value: `${PL.fmt(state.flux, 2)} mWb` },
          { label: "Windungen N", value: `${state.turns}` },
          { label: state.mode === "magnet" ? "Magnet-Tempo" : "Winkel α", value: state.mode === "magnet" ? `${PL.fmt(Math.abs(state.magnetVel) / 100, 1)} dm/s` : `${Math.round(((state.loopAngle * 180) / Math.PI + 360) % 360)}°` }
        ],
        note:
          state.mode === "magnet"
            ? "Nur solange sich der magnetische Fluss Φ ändert, entsteht eine Induktionsspannung. Schnelleres Bewegen erzeugt höhere Spannungspulse!"
            : "Bei α = 0° ist Φ maximal, aber U_ind = 0; bei α = 90° ändert sich Φ am stärksten → maximale Spannung!"
      };
    },

    onPointerDown(x, y) {
      state.pointerGrab = true;
      this.onPointerMove(x, y);
      return true;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const cx = getCoilCenterX(state.width);
      const cy = getCoilY(state.height);
      if (state.mode === "magnet") {
        state.magnetX = PL.clamp(x, 95, Math.min(state.width - 280, cx + 260));
      } else {
        state.loopAngle = Math.atan2(y - cy, x - cx);
      }
    },

    onPointerUp() { state.pointerGrab = false; }
  };

  PL.modules.induction = inductionModule;
})(window);
