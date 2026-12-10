/* ============================================================================
 * Modul 4: Gravitation & Kepler-Bahnen (Mechanik & Astrophysik — EF / Q1)
 * - Energieerhaltender Velocity-Verlet-Integrator (4× Substepping)
 * - Keplerscher Flächensatz (gleiche Flächen in gleichen Zeitintervallen!)
 * - Slingshot-Abwurf (Pinch / Maus) mit Live-Bahnklassifikation (v₁, v₂)
 * - Live-Vektoren (Geschwindigkeit v, Gravitationskraft F_G) & Potenzialgitter
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const BASE_GM = 6.2e6;

  const state = {
    preset: "kepler", // "kepler" | "solar" | "escape"
    width: 1280,
    height: 720,
    star: { x: 640, y: 360, massScale: 1.0 },
    planets: [],
    showVectors: true,
    showSectors: true,
    showWell: true,
    // Slingshot-Abwurf (Hand-Pinch oder Maus)
    slingshot: { active: false, source: null, start: { x: 0, y: 0 }, curr: { x: 0, y: 0 } },
    // 2-Hand-Pinch Masse skalieren
    twoPinchStartDist: null,
    twoPinchStartMass: 1.0
  };

  function makePlanet(x, y, vx, vy, color, name) {
    return {
      x,
      y,
      vx,
      vy,
      color,
      name,
      trail: [{ x, y }],
      sectors: [],
      sectorTimer: 0,
      sectorRecording: true,
      currentSector: []
    };
  }

  function setupPreset(preset, w, h) {
    state.preset = preset;
    state.width = w;
    state.height = h;
    const cx = w * 0.5;
    const cy = h * 0.55;
    state.star = { x: cx, y: cy, massScale: 1.0 };
    state.planets = [];
    state.slingshot.active = false;

    const GM = BASE_GM * state.star.massScale;
    const scale = Math.min(w, h);

    if (preset === "kepler") {
      // Schöne Kepler-Ellipse (Exzentrizität ~ 0.45) für deutlichen Flächensatz
      const r0 = Math.min(scale * 0.34, 260);
      const vCirc = Math.sqrt(GM / r0);
      const v0 = vCirc * 0.74;
      state.planets.push(makePlanet(cx + r0, cy, 0, -v0, "#38bdf8", "Planet"));
      state.showSectors = true;
    } else if (preset === "solar") {
      const radii = [scale * 0.16, scale * 0.26, scale * 0.37];
      const colors = ["#fbbf24", "#38bdf8", "#a78bfa"];
      const names = ["Innen (T₁)", "Mitte (T₂)", "Außen (T₃)"];
      const ecc = [1.0, 0.94, 0.88];
      for (let i = 0; i < 3; i++) {
        const r = Math.min(radii[i], 290);
        const v = Math.sqrt(GM / r) * ecc[i];
        const ang = i * 2.1;
        state.planets.push(
          makePlanet(
            cx + Math.cos(ang) * r,
            cy + Math.sin(ang) * r,
            -Math.sin(ang) * v,
            Math.cos(ang) * v,
            colors[i],
            names[i]
          )
        );
      }
      state.showSectors = false;
    } else if (preset === "escape") {
      // Kreisbahn + schneller Test-Satellit nahe Fluchtgeschwindigkeit
      const r0 = Math.min(scale * 0.22, 170);
      const v1 = Math.sqrt(GM / r0);
      state.planets.push(makePlanet(cx, cy - r0, v1, 0, "#34d399", "Kreisbahn (v₁)"));
      state.planets.push(makePlanet(cx, cy + r0, -v1 * 1.24, 0, "#fb7185", "Stark elliptisch"));
      state.showSectors = false;
    }
  }

  function accelAt(x, y) {
    const GM = BASE_GM * state.star.massScale;
    const dx = state.star.x - x;
    const dy = state.star.y - y;
    const r2 = dx * dx + dy * dy + 650;
    const invR3 = 1 / (r2 * Math.sqrt(r2));
    const ax = GM * dx * invR3;
    const ay = GM * dy * invR3;
    return { ax, ay };
  }

  function stepPlanets(dt) {
    const subSteps = 4;
    const hdt = dt / subSteps;

    for (let i = state.planets.length - 1; i >= 0; i--) {
      const p = state.planets[i];
      for (let s = 0; s < subSteps; s++) {
        // Velocity-Verlet (symplektisch -> präzise Energieerhaltung)
        const a0 = accelAt(p.x, p.y);
        p.x += p.vx * hdt + 0.5 * a0.ax * hdt * hdt;
        p.y += p.vy * hdt + 0.5 * a0.ay * hdt * hdt;
        const a1 = accelAt(p.x, p.y);
        p.vx += 0.5 * (a0.ax + a1.ax) * hdt;
        p.vy += 0.5 * (a0.ay + a1.ay) * hdt;
      }

      // Spur aufzeichnen
      const last = p.trail[p.trail.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 4) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 260) p.trail.shift();
      }

      // Keplerscher Flächensatz: alle 0.55 s einen Sektor aufzeichnen (für Hauptplanet)
      if (i === 0 && state.showSectors) {
        p.sectorTimer += dt;
        const interval = 0.52;
        if (p.sectorRecording) {
          p.currentSector.push({ x: p.x, y: p.y });
        }
        if (p.sectorTimer >= interval) {
          p.sectorTimer -= interval;
          if (p.sectorRecording && p.currentSector.length >= 2) {
            p.sectors.push(p.currentSector);
            if (p.sectors.length > 5) p.sectors.shift();
          }
          p.sectorRecording = !p.sectorRecording;
          p.currentSector = p.sectorRecording ? [{ x: p.x, y: p.y }] : [];
        }
      }

      // Sehr weit entflohene Körper aufräumen (nicht den letzten Planeten löschen falls gewünscht)
      const distStar = Math.hypot(p.x - state.star.x, p.y - state.star.y);
      if (distStar > Math.max(state.width, state.height) * 1.45 && state.planets.length > 1) {
        state.planets.splice(i, 1);
      }
    }
  }

  function drawPotentialWell(ctx, w, h, theme) {
    if (!state.showWell) return;
    const cols = 22;
    const rows = 13;
    const sx = state.star.x;
    const sy = state.star.y;
    const strength = 2200 * state.star.massScale;

    function warp(x, y) {
      const dx = sx - x;
      const dy = sy - y;
      const r2 = dx * dx + dy * dy + 7200;
      const pull = PL.clamp(strength / r2, 0, 0.42);
      return { x: x + dx * pull, y: y + dy * pull };
    }

    ctx.save();
    ctx.strokeStyle = PL.hexToRgba(theme.violet, theme.id === "light" ? 0.16 : 0.14);
    ctx.lineWidth = 1.0;

    for (let j = 0; j <= rows; j++) {
      const y = (j / rows) * h;
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const pt = warp((i / cols) * w, y);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }
    for (let i = 0; i <= cols; i++) {
      const x = (i / cols) * w;
      ctx.beginPath();
      for (let j = 0; j <= rows; j++) {
        const pt = warp(x, (j / rows) * h);
        if (j === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function classifyLaunch(start, vel) {
    const GM = BASE_GM * state.star.massScale;
    const r = Math.max(30, Math.hypot(start.x - state.star.x, start.y - state.star.y));
    const v = Math.hypot(vel.x, vel.y);
    const v1 = Math.sqrt(GM / r);
    const v2 = Math.sqrt((2 * GM) / r);
    const eps = 0.5 * v * v - GM / r;
    if (eps >= 0) return { label: "Hyperbel (v ≥ v₂ Flucht!)", colorKey: "force", v, v1, v2 };
    if (Math.abs(v - v1) / v1 < 0.08) return { label: "Nahezu Kreisbahn (v ≈ v₁)", colorKey: "emerald", v, v1, v2 };
    return { label: "Kepler-Ellipse (gebunden)", colorKey: "accent", v, v1, v2 };
  }

  function drawSlingshotPreview(ctx, theme) {
    if (!state.slingshot.active) return;
    const st = state.slingshot.start;
    const cu = state.slingshot.curr;
    const vel = { x: (cu.x - st.x) * 2.4, y: (cu.y - st.y) * 2.4 };
    const info = classifyLaunch(st, vel);
    const col = theme[info.colorKey];

    // Bahn-Vorschau simulieren (kurzer Preview-Bogen)
    ctx.save();
    let px = st.x, py = st.y, vx = vel.x, vy = vel.y;
    ctx.strokeStyle = PL.hexToRgba(col, 0.55);
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let k = 0; k < 65; k++) {
      const a = accelAt(px, py);
      vx += a.ax * 0.025;
      vy += a.ay * 0.025;
      px += vx * 0.025;
      py += vy * 0.025;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Startpunkt + Geschwindigkeitsvektor v0
    PL.drawArrow(ctx, st.x, st.y, cu.x, cu.y, col, { width: 3.0, headLen: 12, label: "v₀", theme });
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(st.x, st.y, 7.5, 0, Math.PI * 2);
    ctx.fill();

    PL.drawPillLabel(ctx, st.x, st.y - 26, info.label, theme, col);
    ctx.restore();
  }

  const gravityModule = {
    id: "gravity",
    name: "Gravitation & Kepler",
    grade: "EF / Q1",

    init(w, h) {
      setupPreset("kepler", w, h);
    },

    resize(w, h) {
      const dx = w * 0.5 - state.star.x;
      const dy = h * 0.55 - state.star.y;
      state.width = w;
      state.height = h;
      state.star.x += dx;
      state.star.y += dy;
      for (const p of state.planets) {
        p.x += dx;
        p.y += dy;
        for (const pt of p.trail) {
          pt.x += dx;
          pt.y += dy;
        }
        p.sectors = [];
        p.currentSector = [];
      }
    },

    reset(w, h) {
      setupPreset(state.preset, w, h);
    },

    getGestures() {
      return [
        { key: "1× Pinch + Ziehen", val: "Neuen Planeten mit v₀ abwerfen" },
        { key: "2× Pinch", val: "Zentralmasse M vergrößern / verkleinern" },
        { key: "Offene Hand", val: "Frei zeigen (beeinflusst Bahnen nicht)" }
      ];
    },

    getDockItems() {
      return [
        { id: "g-kepler", label: "Kepler-Ellipse", active: state.preset === "kepler", action: (w, h) => setupPreset("kepler", w, h) },
        { id: "g-solar", label: "3 Bahnen (3. Gesetz)", active: state.preset === "solar", action: (w, h) => setupPreset("solar", w, h) },
        { id: "g-escape", label: "Kosm. Geschw.", active: state.preset === "escape", action: (w, h) => setupPreset("escape", w, h) },
        { sep: true },
        { id: "g-vec", label: "Vektoren v / F", active: state.showVectors, action: () => { state.showVectors = !state.showVectors; } },
        { id: "g-sec", label: "Flächensatz", active: state.showSectors, action: () => { state.showSectors = !state.showSectors; } },
        { id: "g-well", label: "Raumzeit-Gitter", active: state.showWell, action: () => { state.showWell = !state.showWell; } },
        { id: "g-mminus", label: "M −", active: false, action: () => { state.star.massScale = PL.clamp(state.star.massScale - 0.2, 0.4, 2.2); } },
        { id: "g-mplus", label: "M +", active: false, action: () => { state.star.massScale = PL.clamp(state.star.massScale + 0.2, 0.4, 2.2); } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => setupPreset(state.preset, w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;

      if (frozen) return;

      const activePinchers = hands.filter((hh) => hh.present && hh.activePinch);

      // 2× Pinch -> Zentralmasse M skalieren
      if (activePinchers.length === 2) {
        state.slingshot.active = false;
        const d = Math.max(40, PL.dist2D(activePinchers[0].pinchPos, activePinchers[1].pinchPos));
        if (state.twoPinchStartDist === null) {
          state.twoPinchStartDist = d;
          state.twoPinchStartMass = state.star.massScale;
        } else {
          state.star.massScale = PL.clamp(state.twoPinchStartMass * (d / state.twoPinchStartDist), 0.4, 2.4);
        }
        activePinchers[0].roleTag = `M = ${PL.fmt(state.star.massScale, 2)} M☉`;
        activePinchers[1].roleTag = "Zentralmasse M";
        activePinchers[0].roleColor = theme.amber;
        activePinchers[1].roleColor = theme.amber;
      } else {
        state.twoPinchStartDist = null;

        // 1× Pinch Slingshot (nur bei aktivem Canvas-Pinch, nicht bei UI-Button-Klick!)
        const pinchingHand = activePinchers[0];
        if (pinchingHand) {
          if (!state.slingshot.active || state.slingshot.source !== "hand") {
            state.slingshot.active = true;
            state.slingshot.source = "hand";
            state.slingshot.start = { ...pinchingHand.pinchPos };
            state.slingshot.curr = { ...pinchingHand.pinchPos };
          } else {
            state.slingshot.curr = { ...pinchingHand.pinchPos };
          }
          pinchingHand.roleTag = "Slingshot · Loslassen";
          pinchingHand.roleColor = theme.emerald;
        } else if (state.slingshot.active && state.slingshot.source === "hand") {
          // Loslassen -> Planet starten!
          const st = state.slingshot.start;
          const cu = state.slingshot.curr;
          const vx = (cu.x - st.x) * 2.4;
          const vy = (cu.y - st.y) * 2.4;
          if (Math.hypot(vx, vy) > 25) {
            const palette = ["#38bdf8", "#34d399", "#fb7185", "#fbbf24", "#a78bfa"];
            const col = palette[state.planets.length % palette.length];
            state.planets.push(makePlanet(st.x, st.y, vx, vy, col, `Satellit ${state.planets.length + 1}`));
            if (state.planets.length > 7) state.planets.shift();
            PL.audio.playTick(540, 0.08);
          }
          state.slingshot.active = false;
        }
      }

      stepPlanets(dt);
    },

    render(ctx, w, h, theme) {
      drawPotentialWell(ctx, w, h, theme);

      ctx.save();
      const sx = state.star.x;
      const sy = state.star.y;

      // Keplerscher Flächensatz (alternierend gefüllte Sektoren gleicher Zeit)
      if (state.showSectors && state.planets.length > 0) {
        const p0 = state.planets[0];
        const allSectors = [...p0.sectors];
        if (p0.currentSector.length >= 2) allSectors.push(p0.currentSector);
        allSectors.forEach((sec, idx) => {
          if (sec.length < 2) return;
          ctx.fillStyle = idx % 2 === 0
            ? PL.hexToRgba(theme.accent, 0.18)
            : PL.hexToRgba(theme.amber, 0.18);
          ctx.strokeStyle = idx % 2 === 0
            ? PL.hexToRgba(theme.accent, 0.45)
            : PL.hexToRgba(theme.amber, 0.45);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          for (const pt of sec) ctx.lineTo(pt.x, pt.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
      }

      // Zentralstern
      const starR = 16 + state.star.massScale * 7;
      const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, starR * 2.6);
      sg.addColorStop(0, PL.hexToRgba(theme.amber, 0.5));
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, starR * 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.amber;
      ctx.beginPath();
      ctx.arc(sx, sy, starR, 0, Math.PI * 2);
      ctx.fill();
      PL.drawPillLabel(ctx, sx, sy + starR + 18, `M = ${PL.fmt(state.star.massScale, 2)} M☉`, theme, theme.amber);

      // Planeten + Bahnspuren + Vektoren
      for (const p of state.planets) {
        if (p.trail.length > 1) {
          ctx.strokeStyle = PL.hexToRgba(p.color, 0.58);
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let i = 1; i < p.trail.length; i++) ctx.lineTo(p.trail[i].x, p.trail[i].y);
          ctx.stroke();
        }

        if (state.showVectors) {
          // Geschwindigkeitsvektor v (Grün)
          const vScale = 0.28;
          PL.drawArrow(ctx, p.x, p.y, p.x + p.vx * vScale, p.y + p.vy * vScale, theme.emerald, {
            width: 2.4,
            headLen: 9,
            label: "v",
            theme
          });
          // Gravitationskraft F_G (Rot/Orange)
          const a = accelAt(p.x, p.y);
          const aMag = Math.hypot(a.ax, a.ay);
          const fLen = PL.clamp(aMag * 0.22, 18, 95);
          if (aMag > 1e-3) {
            PL.drawArrow(ctx, p.x, p.y, p.x + (a.ax / aMag) * fLen, p.y + (a.ay / aMag) * fLen, theme.force, {
              width: 2.4,
              headLen: 9,
              label: "F_G",
              theme
            });
          }
        }

        // Planetenkörper
        ctx.fillStyle = p.color;
        ctx.strokeStyle = theme.bgInner;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
      drawSlingshotPreview(ctx, theme);
    },

    getHudData() {
      const p0 = state.planets[0];
      const GM = BASE_GM * state.star.massScale;
      if (!p0) {
        return {
          topic: "Gravitation & Kepler",
          grade: "EF / Q1",
          formula: "F_G = G · (M · m) / r²",
          metrics: [{ label: "Planeten", value: "0 (Pinch zum Start)" }],
          note: "Ziehe per Pinch oder Maus einen Geschwindigkeitsvektor v₀ auf, um einen Satelliten zu starten."
        };
      }
      const rPx = Math.max(10, Math.hypot(p0.x - state.star.x, p0.y - state.star.y));
      const vPx = Math.hypot(p0.vx, p0.vy);
      const rAE = rPx / 180;
      const vKmS = (vPx / 185) * 29.8;
      const v1KmS = (Math.sqrt(GM / rPx) / 185) * 29.8;
      const v2KmS = v1KmS * Math.SQRT2;
      const eps = 0.5 * vPx * vPx - GM / rPx;

      return {
        topic: "Gravitation & Kepler",
        grade: "EF / Q1",
        formula: "F_G = G·M·m / r²   ·   v₁ = √(GM/r)   ·   v₂ = √2·v₁",
        metrics: [
          { label: "Abstand r", value: `${PL.fmt(rAE, 2)} AE` },
          { label: "Bahngeschw. v", value: `${PL.fmt(vKmS, 1)} km/s` },
          { label: "Kreis / Flucht", value: `${PL.fmt(v1KmS, 1)} / ${PL.fmt(v2KmS, 1)}` },
          { label: "Bahn-Typ", value: eps < 0 ? "Gebunden (Ellipse)" : "Fluchtbahn (E ≥ 0)" }
        ],
        note: "2. Keplersches Gesetz: Der Fahrstrahl überstreicht in gleichen Zeitintervallen (farbige Sektoren) stets gleich große Flächen."
      };
    },

    onPointerDown(x, y) {
      state.slingshot.active = true;
      state.slingshot.source = "mouse";
      state.slingshot.start = { x, y };
      state.slingshot.curr = { x, y };
      return true;
    },

    onPointerMove(x, y) {
      if (state.slingshot.active && state.slingshot.source === "mouse") {
        state.slingshot.curr = { x, y };
      }
    },

    onPointerUp() {
      if (state.slingshot.active && state.slingshot.source === "mouse") {
        const st = state.slingshot.start;
        const cu = state.slingshot.curr;
        const vx = (cu.x - st.x) * 2.4;
        const vy = (cu.y - st.y) * 2.4;
        if (Math.hypot(vx, vy) > 18) {
          const palette = ["#38bdf8", "#34d399", "#fb7185", "#fbbf24", "#a78bfa"];
          const col = palette[state.planets.length % palette.length];
          state.planets.push(makePlanet(st.x, st.y, vx, vy, col, `Satellit ${state.planets.length + 1}`));
          if (state.planets.length > 7) state.planets.shift();
          PL.audio.playTick(540, 0.08);
        }
        state.slingshot.active = false;
      }
    },

    onWheel(deltaY) {
      state.star.massScale = PL.clamp(state.star.massScale - Math.sign(deltaY) * 0.1, 0.4, 2.4);
    }
  };

  PL.modules.gravity = gravityModule;
})(window);
