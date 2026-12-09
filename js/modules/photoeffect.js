/* ============================================================================
 * Modul: Photoelektrischer Effekt — Gegenfeldmethode (Quantenobjekte — Q-Phase)
 * - Vakuum-Photozelle mit animierten Photonen & im Gegenfeld umkehrenden Elektronen
 * - 4 Kathodenmetalle (Cs, Na, K, Zn) mit realen Austrittsarbeiten W_A
 * - Pinch-Regler für Wellenlänge λ (inkl. UV), Gegenspannung U_G & Intensität
 * - Live E_kin,max(f)-Diagramm (Einstein-Gerade) mit Messpunkten -> h & f_G
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const HC_EV_NM = 1239.842; // h*c in eV*nm
  const C_LIGHT = 2.9979e8;
  const H_EV_S = 4.1357e-15;

  const METALS = [
    { id: "cs", name: "Cäsium (Cs)", wa: 2.14 },
    { id: "na", name: "Natrium (Na)", wa: 2.28 },
    { id: "k",  name: "Kalium (K)",  wa: 2.30 },
    { id: "zn", name: "Zink (Zn · UV)", wa: 4.30 }
  ];

  const state = {
    metalIdx: 0,
    lambdaNm: 405,    // 200 .. 680 nm (Hg-Violett 405 nm default!)
    uStop: 0.40,      // 0 .. 4,0 V Gegenspannung
    intensity: 0.72,  // 0.15 .. 1.0
    showTheoryLine: true,
    measuredPts: [],  // [{ f14, eKinEv, metalIdx }]
    photons: [],      // [{ t, yOff }]
    electrons: [],    // [{ x, y, vx, vy, eKin, active }]
    spawnTimer: 0,
    currentMicroA: 0,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function getPhysics() {
    const metal = METALS[state.metalIdx];
    const ePh = HC_EV_NM / state.lambdaNm;
    const f14 = (C_LIGHT / (state.lambdaNm * 1e-9)) / 1e14; // in 10^14 Hz
    const fG14 = (metal.wa / H_EV_S) / 1e14;
    const eKinMax = Math.max(0, ePh - metal.wa);
    const u0 = eKinMax; // in V (numerisch gleich eKinMax in eV!)
    const emitting = ePh > metal.wa;
    const reaching = emitting && state.uStop < u0;
    const targetCurrent = reaching
      ? state.intensity * 18.0 * PL.clamp((u0 - state.uStop) / Math.max(0.25, u0), 0, 1)
      : 0;
    return { metal, ePh, f14, fG14, eKinMax, u0, emitting, reaching, targetCurrent };
  }

  function resetPhoto(w, h) {
    state.width = w;
    state.height = h;
    state.lambdaNm = state.metalIdx === 3 ? 254 : 405;
    state.uStop = 0.4;
    state.intensity = 0.72;
    state.measuredPts = [];
    state.photons = [];
    state.electrons = [];
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function recordStopPoint() {
    const ph = getPhysics();
    if (!ph.emitting) return;
    // Speichert aktuellen (f, e*U_G)-Punkt (am exaktesten, wenn Strom gerade 0 erreicht)
    const val = Math.abs(state.uStop - ph.u0) < 0.14 ? ph.u0 : state.uStop;
    state.measuredPts.push({ f14: ph.f14, eKinEv: val, metalIdx: state.metalIdx });
    if (state.measuredPts.length > 12) state.measuredPts.shift();
    PL.audio.playTick(720, 0.07);
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 315, w * 0.74);
    const leftX = Math.max(72, w * 0.06);
    const totalW = Math.max(460, rightLimit - leftX);

    // Links: Photozelle
    const cellX = leftX;
    const cellY = 158;
    const cellW = Math.min(350, totalW * 0.5);
    const cellH = Math.min(265, h * 0.37);

    // Rechts: E_kin,max(f)-Diagramm (Einstein-Gerade)
    const chartX = cellX + cellW + 30;
    const chartY = cellY;
    const chartW = Math.max(210, rightLimit - chartX);
    const chartH = cellH;

    // Unten: 3 kompakte Pinch-Schieberegler
    const sliderY = Math.min(h - 56, cellY + cellH + 86);
    const gap = 42;
    const sw = Math.min(210, Math.max(122, (totalW - gap * 2 - 36) / 3));
    const phColor = PL.wavelengthToHex(state.lambdaNm);

    const sliderLam = {
      id: "sliderLam",
      x: leftX + 16,
      y: sliderY,
      w: sw,
      min: 200,
      max: 680,
      value: state.lambdaNm,
      label: state.lambdaNm < 380 ? "Wellenlänge λ (UV)" : "Wellenlänge λ",
      valueText: `${Math.round(state.lambdaNm)} nm`,
      color: phColor,
      spectrum: true,
      spectrumStops: [
        [0.0, "#6d28d9"],
        [0.36, "#8b5cf6"],
        [0.48, "#3b82f6"],
        [0.64, "#22c55e"],
        [0.80, "#eab308"],
        [1.0, "#ef4444"]
      ]
    };

    const sliderUg = {
      id: "sliderUg",
      x: sliderLam.x + sw + gap,
      y: sliderY,
      w: sw,
      min: 0,
      max: 4.0,
      value: state.uStop,
      label: "Gegenspannung U_G",
      valueText: `${PL.fmt(state.uStop, 2)} V`,
      color: "#f97316"
    };

    const sliderInt = {
      id: "sliderInt",
      x: sliderUg.x + sw + gap,
      y: sliderY,
      w: sw,
      min: 0.15,
      max: 1.0,
      value: state.intensity,
      label: "Intensität",
      valueText: `${Math.round(state.intensity * 100)} %`,
      color: "#fbbf24"
    };

    return { cellX, cellY, cellW, cellH, chartX, chartY, chartW, chartH, sliderLam, sliderUg, sliderInt, phColor };
  }

  function stepParticles(dt, lay, ph) {
    // Photonen erzeugen
    state.spawnTimer += dt * (4 + state.intensity * 13);
    while (state.spawnTimer >= 1) {
      state.spawnTimer -= 1;
      state.photons.push({ t: 0, yOff: (Math.random() - 0.5) * (lay.cellH * 0.44) });
    }

    const cathX = lay.cellX + 54;
    const anodX = lay.cellX + lay.cellW - 44;
    const spanX = Math.max(80, anodX - cathX);
    const midY = lay.cellY + lay.cellH * 0.5;

    for (let i = state.photons.length - 1; i >= 0; i--) {
      const p = state.photons[i];
      p.t += dt * 1.45;
      if (p.t >= 1) {
        // Photon trifft Kathode -> löst Elektron aus, wenn h*f > W_A
        if (ph.emitting && state.electrons.length < 45) {
          const frac = 0.52 + Math.random() * 0.48; // Elektronen mit E_kin bis E_kin,max
          const eKin = ph.eKinMax * frac;
          // Normierte Physik: x in [0..1], v0^2 / (2 * a_decel) = eKin / uStop
          const vScale = 0.95;
          const vx0 = Math.sqrt(Math.max(0.04, eKin)) * vScale;
          state.electrons.push({
            u: 0,
            y: midY + p.yOff,
            vx: vx0,
            vy: (Math.random() - 0.5) * 18,
            eKin
          });
        }
        state.photons.splice(i, 1);
      }
    }

    // Elektronen im Gegenfeld abbremsen: a_u = -0.5 * vScale^2 * uStop
    const accelU = -0.5 * (0.95 * 0.95) * state.uStop;
    for (let i = state.electrons.length - 1; i >= 0; i--) {
      const e = state.electrons[i];
      e.vx += accelU * dt;
      e.u += e.vx * dt;
      e.y += e.vy * dt;

      if (e.u >= 1.0 || e.u < -0.02 || e.y < lay.cellY + 18 || e.y > lay.cellY + lay.cellH - 18) {
        state.electrons.splice(i, 1);
      }
    }

    state.currentMicroA = PL.lerp(state.currentMicroA, ph.targetCurrent, 0.18);
  }

  function drawPhotocell(ctx, lay, ph, theme) {
    const { cellX, cellY, cellW, cellH, phColor } = lay;
    const midY = cellY + cellH * 0.5;
    const cathX = cellX + 54;
    const anodX = cellX + cellW - 44;

    ctx.save();
    // Vakuum-Glaskolben
    ctx.fillStyle = theme.pillBg;
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cellX, cellY, cellW, cellH, 28);
    ctx.fill();
    ctx.stroke();

    // Gegenfeld-Pfeile dezent sichtbar bei U_G > 0
    if (state.uStop > 0.05) {
      const a = PL.clamp(state.uStop / 4, 0.08, 0.34);
      for (const dy of [-48, 0, 48]) {
        PL.drawArrow(ctx, cathX + 24, midY + dy, anodX - 24, midY + dy, PL.hexToRgba(theme.force, a), { width: 1.3, headLen: 7 });
      }
    }

    // Kathode (links, gekrümmte Metallplatte)
    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cathX + 8, midY - cellH * 0.3);
    ctx.quadraticCurveTo(cathX - 10, midY, cathX + 8, midY + cellH * 0.3);
    ctx.stroke();
    ctx.font = "650 11px -apple-system, sans-serif";
    ctx.fillStyle = theme.textMuted;
    ctx.textAlign = "center";
    ctx.fillText(ph.metal.name.split(" ")[0], cathX, midY + cellH * 0.3 + 22);

    // Anode (rechts, Gegenfeld-Elektrode)
    ctx.fillStyle = state.uStop > 0.05 ? theme.neg : theme.textMuted;
    ctx.beginPath();
    ctx.roundRect(anodX - 4, midY - cellH * 0.28, 8, cellH * 0.56, 4);
    ctx.fill();
    ctx.fillStyle = theme.textMuted;
    ctx.fillText(`Anode (−${PL.fmt(state.uStop, 2)} V)`, anodX - 14, midY + cellH * 0.3 + 22);

    // Einfallende Photonen-Wellenpakete von oben rechts auf die Kathode
    const lampX = cellX + cellW * 0.66;
    const lampY = cellY + 14;
    for (const p of state.photons) {
      const tx = cathX + 4;
      const ty = midY + p.yOff;
      const px = PL.lerp(lampX, tx, p.t);
      const py = PL.lerp(lampY, ty, p.t);
      const dx = tx - lampX, dy = ty - lampY;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;

      ctx.strokeStyle = phColor;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let k = -8; k <= 8; k++) {
        const s = k * 1.8;
        const env = Math.cos((k / 8) * Math.PI * 0.5);
        const wv = Math.sin(k * 1.45) * 4.5 * env;
        const wx = px + ux * s + nx * wv;
        const wy = py + uy * s + ny * wv;
        if (k === -8) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }

    // Photoelektronen im Gegenfeld
    for (const e of state.electrons) {
      const ex = cathX + 8 + e.u * (anodX - cathX - 14);
      ctx.fillStyle = theme.accent;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(ex, e.y, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Status- & Stromanzeige direkt in der Zelle
    const curLabel = `Photostrom I = ${PL.fmt(state.currentMicroA, 2)} µA`;
    const curCol = state.currentMicroA > 0.08 ? theme.emerald : theme.force;
    PL.drawPillLabel(ctx, cellX + cellW * 0.5, cellY + 24, curLabel, theme, curCol);

    if (!ph.emitting) {
      PL.drawPillLabel(ctx, cellX + cellW * 0.5, midY, "h·f < W_A — Keine Elektronen!", theme, theme.force);
    } else if (state.uStop >= ph.u0) {
      PL.drawPillLabel(ctx, cellX + cellW * 0.5, cellY + cellH - 22, `Gegenspannung U_G ≥ U₀ (${PL.fmt(ph.u0, 2)} V) → I = 0`, theme, theme.amber);
    }

    ctx.restore();
  }

  function drawEinsteinChart(ctx, lay, ph, theme) {
    const { chartX, chartY, chartW, chartH, phColor } = lay;
    const padL = 42, padR = 16, padT = 32, padB = 30;
    const px0 = chartX + padL;
    const py0 = chartY + chartH - padB;
    const pw = chartW - padL - padR;
    const phH = chartH - padT - padB;

    const fMin = 3.0, fMax = 15.5; // 10^14 Hz
    const eMax = 4.6;              // eV

    const toX = (f14) => px0 + PL.clamp((f14 - fMin) / (fMax - fMin), 0, 1) * pw;
    const toY = (ev) => py0 - PL.clamp(ev / eMax, 0, 1) * phH;

    ctx.save();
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
    ctx.fillText("E_kin,max(f) — Einstein-Gerade", chartX + 14, chartY + 19);

    // Achsen
    ctx.strokeStyle = theme.gridAxis;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(px0, chartY + padT);
    ctx.lineTo(px0, py0);
    ctx.lineTo(chartX + chartW - padR, py0);
    ctx.stroke();

    ctx.font = "600 10px ui-monospace, Consolas, monospace";
    ctx.fillStyle = theme.textMuted;
    ctx.textAlign = "center";
    for (let f = 4; f <= 14; f += 2) {
      const tx = toX(f);
      ctx.fillText(`${f}`, tx, py0 + 15);
    }
    ctx.fillText("f [10¹⁴ Hz]", px0 + pw * 0.5, chartY + chartH - 5);

    ctx.textAlign = "right";
    for (let e = 1; e <= 4; e++) {
      const ty = toY(e);
      ctx.fillText(`${e} eV`, px0 - 6, ty + 3.5);
    }

    // Theoretische Einstein-Gerade (Steigung h, Nullstelle f_G)
    if (state.showTheoryLine) {
      const fStart = Math.max(fMin, ph.fG14);
      const fEnd = Math.min(fMax, (eMax + ph.metal.wa) / (H_EV_S * 1e14));
      if (fEnd > fStart) {
        ctx.strokeStyle = PL.hexToRgba(theme.accent, 0.72);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(toX(fStart), toY(0));
        ctx.lineTo(toX(fEnd), toY(fEnd * 1e14 * H_EV_S - ph.metal.wa));
        ctx.stroke();

        // Grenzfrequenz f_G markieren
        ctx.fillStyle = theme.force;
        ctx.beginPath();
        ctx.arc(toX(ph.fG14), py0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = "center";
        ctx.fillText("f_G", toX(ph.fG14), py0 - 8);
      }
    }

    // Gespeicherte Messpunkte
    for (const pt of state.measuredPts) {
      if (pt.metalIdx !== state.metalIdx) continue;
      ctx.fillStyle = theme.emerald;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(toX(pt.f14), toY(pt.eKinEv), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Aktueller Betriebspunkt (f, e*U_G)
    const curX = toX(ph.f14);
    const curY = toY(state.uStop);
    ctx.strokeStyle = PL.hexToRgba(phColor, 0.5);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(curX, py0);
    ctx.lineTo(curX, curY);
    ctx.lineTo(px0, curY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = phColor;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(curX, curY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  const photoeffectModule = {
    id: "photoeffect",
    name: "Photoeffekt (Gegenfeld)",
    grade: "Q-Phase (gA/eA)",

    init(w, h) {
      resetPhoto(w, h);
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
    },

    reset(w, h) {
      resetPhoto(w, h);
    },

    getGestures() {
      return [
        { key: "Pinch auf λ", val: "Frequenz f (bis UV) variieren → f_G testen" },
        { key: "Pinch auf U_G", val: "Gegenspannung hochdrehen bis I = 0 (U₀)" },
        { key: "Pinch oben", val: "Kathodenmetall & Messpunkt (U₀) speichern" }
      ];
    },

    getDockItems() {
      return [
        ...METALS.map((m, idx) => ({
          id: `ph-m-${m.id}`,
          label: m.name.split(" ")[0],
          active: state.metalIdx === idx,
          action: () => {
            state.metalIdx = idx;
            if (idx === 3 && state.lambdaNm > 300) state.lambdaNm = 254;
          }
        })),
        { sep: true },
        { id: "ph-save", label: "Messpunkt (U₀)", active: false, action: () => recordStopPoint() },
        { id: "ph-line", label: "Einstein-Gerade", active: state.showTheoryLine, action: () => { state.showTheoryLine = !state.showTheoryLine; } },
        { id: "ph-hg", label: "Hg 365 nm", active: Math.abs(state.lambdaNm - 365) < 4, action: () => { state.lambdaNm = 365; } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetPhoto(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const sliders = [lay.sliderLam, lay.sliderUg, lay.sliderInt];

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
          if (g === "sliderLam") state.lambdaNm = val;
          else if (g === "sliderUg") state.uStop = val;
          else if (g === "sliderInt") state.intensity = val;
          hand.roleTag = sl.valueText;
          hand.roleColor = sl.color;
        }
      }

      const ph = getPhysics();
      stepParticles(dt, lay, ph);
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const ph = getPhysics();
      drawPhotocell(ctx, lay, ph, theme);
      drawEinsteinChart(ctx, lay, ph, theme);

      for (const sl of [lay.sliderLam, lay.sliderUg, lay.sliderInt]) {
        PL.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.handGrab[0] === sl.id || state.handGrab[1] === sl.id || state.pointerGrab === sl.id
        });
      }
    },

    getHudData() {
      const ph = getPhysics();
      return {
        topic: `Photoeffekt (${ph.metal.name})`,
        grade: "Q-Phase (gA/eA)",
        formula: "E_kin,max = e · U₀ = h · f − W_A",
        metrics: [
          { label: "Photon E = h·f", value: `${PL.fmt(ph.ePh, 2)} eV (${PL.fmt(ph.f14, 2)}·10¹⁴ Hz)` },
          { label: "Austrittsarbeit W_A", value: `${PL.fmt(ph.metal.wa, 2)} eV (f_G = ${PL.fmt(ph.fG14, 2)})` },
          { label: "E_kin,max / U₀", value: ph.emitting ? `${PL.fmt(ph.eKinMax, 2)} eV · ${PL.fmt(ph.u0, 2)} V` : "0 (f < f_G)" },
          { label: "Photostrom I", value: `${PL.fmt(state.currentMicroA, 2)} µA` }
        ],
        note: "Erhöhe testweise die Intensität: Der Strom I steigt, aber U₀ (und E_kin,max) bleibt konstant — Beweis für Lichtquanten!"
      };
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      for (const sl of [lay.sliderLam, lay.sliderUg, lay.sliderInt]) {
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
      if (state.pointerGrab === "sliderLam") state.lambdaNm = PL.sliderValueFromX(x, lay.sliderLam);
      else if (state.pointerGrab === "sliderUg") state.uStop = PL.sliderValueFromX(x, lay.sliderUg);
      else if (state.pointerGrab === "sliderInt") state.intensity = PL.sliderValueFromX(x, lay.sliderInt);
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      state.lambdaNm = PL.clamp(state.lambdaNm - Math.sign(deltaY) * 10, 200, 680);
    }
  };

  PL.modules.photoeffect = photoeffectModule;
})(window);
