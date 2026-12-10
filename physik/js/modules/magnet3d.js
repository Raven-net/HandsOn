/* ============================================================================
 * Modul 5: 3D-Lorentzkraft, Spule, Bohr-Atom & Kristallgitter (Q1 / Q2)
 * - Bewährte 3D-Trackball-Rotation per 1-Hand-Pinch, Zoom per 2-Hand-Pinch,
 *   Explosionsansicht per Zweihand-Spreizen (auf neutralem Hintergrund!)
 * - 4 didaktisch echte 3D-Physikmodelle mit Tiefensortierung & Vektoren
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});
  PL.modules = PL.modules || {};

  const MODELS = [
    { id: "lorentz", label: "Lorentzkraft (Helix)", grade: "Q1 / Q2" },
    { id: "solenoid", label: "Spule (Solenoid)", grade: "Q1" },
    { id: "bohr", label: "Bohr-Atom & Photonen", grade: "Q2" },
    { id: "crystal", label: "NaCl-Kristallgitter", grade: "EF / Q2" }
  ];

  const state = {
    modelIdx: 0,
    rot: PL.mat3Mul(PL.mat3AxisAngle(1, 0, 0, 0.32), PL.mat3AxisAngle(0, 1, 0, -0.45)),
    angVelX: 0,
    angVelY: 0.16,
    scale: 1.0,
    targetScale: 1.0,
    explode: 0.0,
    targetExplode: 0.0,
    time: 0,
    // Lorentzkraft-Parameter
    chargeSign: +1,     // +1 (Proton) oder -1 (Elektron)
    helixMode: true,    // true = Schraubenbahn (68°), false = reine Kreisbahn (90°)
    bStrength: 1.0,
    // Hand-Gesten-State (ausschließlich Pinch)
    singlePinch: { active: false, slot: -1, lastPos: { x: 0, y: 0 } },
    twoPinch: { active: false, startDist: 1, startScale: 1, lastAngle: 0 },
    // Maus-Drag
    mouseDrag: false,
    lastMouse: { x: 0, y: 0 },
    width: 1280,
    height: 720
  };

  function resetView() {
    state.rot = PL.mat3Mul(PL.mat3AxisAngle(1, 0, 0, 0.32), PL.mat3AxisAngle(0, 1, 0, -0.45));
    state.angVelX = 0;
    state.angVelY = 0.14;
    state.scale = 1.0;
    state.targetScale = 1.0;
    state.explode = 0.0;
    state.targetExplode = 0.0;
  }

  function project3D(x, y, z, cx, cy, baseRadius) {
    const v = PL.mat3Vec(state.rot, x, y, z);
    const camZ = 4.6;
    const persp = camZ / Math.max(0.9, camZ - v.z);
    return {
      x: cx + v.x * baseRadius * state.scale * persp,
      y: cy - v.y * baseRadius * state.scale * persp,
      z: v.z,
      persp
    };
  }

  function draw3DArrow(ctx, p1, p2, color, width, label, theme) {
    PL.drawArrow(ctx, p1.x, p1.y, p2.x, p2.y, color, {
      width,
      headLen: 10 * PL.clamp(p2.persp, 0.75, 1.35),
      label,
      theme
    });
  }

  // --------------------------------------------------------------------------
  // Modell 1: 3D-Lorentzkraft (Kreis- & Schraubenbahn + v, B, F_L Dreibein)
  // --------------------------------------------------------------------------
  function renderLorentz(ctx, cx, cy, R, theme) {
    const exp = state.explode;
    const items = [];

    // 1. Homogenes 3D-B-Feld (3×3 vertikale Feldlinien entlang +Y)
    const gridCoords = [-1.05, 0, 1.05];
    const cageSpread = 1 + exp * 0.55;
    for (const gx of gridCoords) {
      for (const gz of gridCoords) {
        const x = gx * cageSpread;
        const z = gz * cageSpread;
        const pBot = project3D(x, -1.25, z, cx, cy, R);
        const pTop = project3D(x, +1.25, z, cx, cy, R);
        items.push({
          z: (pBot.z + pTop.z) * 0.5,
          draw() {
            const isCenter = gx === 0 && gz === 0;
            PL.drawArrow(ctx, pBot.x, pBot.y, pTop.x, pTop.y, PL.hexToRgba(theme.neg, isCenter ? 0.52 : 0.34), {
              width: isCenter ? 2.0 : 1.35,
              headLen: 8
            });
          }
        });
      }
    }

    // B-Feld Beschriftung oben
    const pBLabel = project3D(1.05 * cageSpread, 1.38, 0, cx, cy, R);
    items.push({
      z: pBLabel.z + 0.1,
      draw() {
        PL.drawPillLabel(ctx, pBLabel.x, pBLabel.y, "Homogenes B-Feld", theme, theme.neg);
      }
    });

    // 2. Teilchenbahn (Zyklotron-Kreis oder Helix-Schraubenbahn)
    // Lorentz: F_L = q * (v x B). Mit B = (0, +1, 0):
    // Für Kreisbahn in XZ-Ebene: r(t) = (r0 cos(w t), y(t), r0 sin(w t))
    // v = (-r0 w sin, vy, r0 w cos), v x B = (-r0 w cos, 0, -r0 w sin) = -w * r_radial
    // Für Zentripetalkraft F_L = -radial brauchen wir q * w > 0 -> w = q * omegaMag!
    const rOrbit = 0.72 / PL.clamp(state.bStrength, 0.55, 1.8);
    const omega = state.chargeSign * 1.9 * state.bStrength;
    const steps = 120;
    const totalTurns = state.helixMode ? 2.4 : 1.05;
    const tSpan = (Math.PI * 2 * totalTurns) / Math.abs(omega);

    const pathPts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const phi = omega * u * tSpan;
      const y = state.helixMode ? -1.05 + u * 2.1 : 0;
      const px = Math.cos(phi) * rOrbit;
      const pz = Math.sin(phi) * rOrbit;
      pathPts.push(project3D(px, y, pz, cx, cy, R));
    }

    items.push({
      z: 0,
      draw() {
        ctx.save();
        ctx.strokeStyle = PL.hexToRgba(state.chargeSign > 0 ? theme.pos : theme.accent, 0.72);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        pathPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
      }
    });

    // 3. Bewegtes Teilchen + 3D-Vektortripel (v, B, F_L)
    const uNow = (state.time * 0.24) % 1;
    const phiNow = omega * uNow * tSpan;
    const py = state.helixMode ? -1.05 + uNow * 2.1 : 0;
    const px = Math.cos(phiNow) * rOrbit;
    const pz = Math.sin(phiNow) * rOrbit;

    // Einheitsvektoren im 3D-Modellraum
    const vxRaw = -Math.sin(phiNow) * state.chargeSign;
    const vyRaw = state.helixMode ? 0.36 : 0;
    const vzRaw = Math.cos(phiNow) * state.chargeSign;
    const vNorm = Math.hypot(vxRaw, vyRaw, vzRaw) || 1;
    const vLen = 0.58;
    const vx = (vxRaw / vNorm) * vLen;
    const vy = (vyRaw / vNorm) * vLen;
    const vz = (vzRaw / vNorm) * vLen;

    // F_L zeigt exakt radial nach innen zur Achse!
    const fLen = 0.52;
    const fx = -Math.cos(phiNow) * fLen;
    const fz = -Math.sin(phiNow) * fLen;

    const pPart = project3D(px, py, pz, cx, cy, R);
    const pV = project3D(px + vx, py + vy, pz + vz, cx, cy, R);
    const pB = project3D(px, py + 0.52, pz, cx, cy, R);
    const pF = project3D(px + fx, py, pz + fz, cx, cy, R);

    items.push({
      z: pPart.z + 0.3,
      draw() {
        draw3DArrow(ctx, pPart, pV, theme.emerald, 3.2, "v", theme);
        draw3DArrow(ctx, pPart, pB, theme.neg, 3.0, "B", theme);
        draw3DArrow(ctx, pPart, pF, theme.force, 3.2, "F_L", theme);

        // Geladenes Teilchen
        const col = state.chargeSign > 0 ? theme.pos : theme.neg;
        ctx.save();
        ctx.fillStyle = col;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(pPart.x, pPart.y, 11 * pPart.persp, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 13px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(state.chargeSign > 0 ? "+" : "−", pPart.x, pPart.y + 0.5);
        ctx.restore();
      }
    });

    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.draw();
  }

  // --------------------------------------------------------------------------
  // Modell 2: 3D-Stromdurchflossene Spule (Solenoid)
  // --------------------------------------------------------------------------
  function renderSolenoid(ctx, cx, cy, R, theme) {
    const exp = state.explode;
    const turns = 8;
    const coilLen = 1.9 + exp * 0.85;
    const coilR = 0.58;
    const segs = 160;
    const items = [];

    // 1. Kupfer-Windungen
    for (let i = 0; i < segs; i++) {
      const u0 = i / segs;
      const u1 = (i + 1) / segs;
      const a0 = u0 * turns * Math.PI * 2;
      const a1 = u1 * turns * Math.PI * 2;
      const x0 = -coilLen * 0.5 + u0 * coilLen;
      const x1 = -coilLen * 0.5 + u1 * coilLen;
      const p0 = project3D(x0, Math.cos(a0) * coilR, Math.sin(a0) * coilR, cx, cy, R);
      const p1 = project3D(x1, Math.cos(a1) * coilR, Math.sin(a1) * coilR, cx, cy, R);
      const zAvg = (p0.z + p1.z) * 0.5;
      items.push({
        z: zAvg,
        draw() {
          const depthAlpha = PL.clamp(0.42 + (zAvg + 1.2) * 0.3, 0.32, 0.98);
          ctx.strokeStyle = PL.hexToRgba(theme.amber, depthAlpha);
          ctx.lineWidth = 3.8 * p0.persp;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      });
    }

    // 2. Magnetfeldlinien: innen homogen, außen Dipol-Schleifen
    const angles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
    const dir = state.chargeSign; // Stromrichtung I umkehrbar!
    for (const phi of angles) {
      const loopPts = [];
      const loopSegs = 48;
      for (let i = 0; i <= loopSegs; i++) {
        const u = i / loopSegs;
        let lx, lr;
        if (u < 0.5) {
          // Innen gerade (homogenes Feld!)
          const t = u * 2;
          lx = (-1.25 + t * 2.5) * dir;
          lr = 0.24;
        } else {
          // Außen geschlossene Schleife zurück
          const t = (u - 0.5) * 2;
          const ang = t * Math.PI;
          lx = Math.cos(ang) * 1.25 * dir;
          lr = 0.24 + Math.sin(ang) * (0.95 + exp * 0.3);
        }
        loopPts.push(project3D(lx, Math.cos(phi) * lr, Math.sin(phi) * lr, cx, cy, R));
      }

      items.push({
        z: -0.05,
        draw() {
          ctx.save();
          ctx.strokeStyle = PL.hexToRgba(theme.neg, 0.65);
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          loopPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.stroke();

          // Richtungspfeil in der Spulenmitte
          const midA = loopPts[11];
          const midB = loopPts[14];
          PL.drawArrow(ctx, midA.x, midA.y, midB.x, midB.y, theme.neg, { width: 2.2, headLen: 9 });
          ctx.restore();
        }
      });
    }

    // Nord- & Südpol-Marker
    const pN = project3D(1.38 * dir, 0, 0, cx, cy, R);
    const pS = project3D(-1.38 * dir, 0, 0, cx, cy, R);
    items.push(
      { z: pN.z + 0.5, draw() { PL.drawPillLabel(ctx, pN.x, pN.y, "Nordpol (N)", theme, theme.pos); } },
      { z: pS.z + 0.5, draw() { PL.drawPillLabel(ctx, pS.x, pS.y, "Südpol (S)", theme, theme.neg); } }
    );

    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.draw();
  }

  // --------------------------------------------------------------------------
  // Modell 3: 3D-Bohrsches Atommodell & Photonen-Übergänge
  // --------------------------------------------------------------------------
  function renderBohrAtom(ctx, cx, cy, R, theme) {
    const exp = state.explode;
    const shells = [
      { n: 1, r: 0.42, tiltX: 0.15, tiltZ: 0.1, col: theme.accent, speed: 2.5 },
      { n: 2, r: 0.72, tiltX: 0.82, tiltZ: -0.35, col: theme.emerald, speed: 1.7 },
      { n: 3, r: 1.02, tiltX: -0.68, tiltZ: 0.48, col: theme.amber, speed: 1.25 },
      { n: 4, r: 1.30, tiltX: 0.35, tiltZ: 0.92, col: theme.violet, speed: 0.9 }
    ];

    const items = [];

    // Atomkern (Protonen & Neutronen Cluster)
    const pNuc = project3D(0, 0, 0, cx, cy, R);
    items.push({
      z: pNuc.z,
      draw() {
        const g = ctx.createRadialGradient(pNuc.x, pNuc.y, 2, pNuc.x, pNuc.y, 26);
        g.addColorStop(0, theme.posGlow);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pNuc.x, pNuc.y, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = theme.pos;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pNuc.x, pNuc.y, 12 * pNuc.persp, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });

    // Schalen & Elektronen
    for (const sh of shells) {
      const mTilt = PL.mat3Mul(PL.mat3AxisAngle(1, 0, 0, sh.tiltX * (1 - exp * 0.85)), PL.mat3AxisAngle(0, 0, 1, sh.tiltZ * (1 - exp * 0.85)));
      const yShift = exp * (sh.n - 2.5) * 0.42;
      const pts = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const v = PL.mat3Vec(mTilt, Math.cos(a) * sh.r, 0, Math.sin(a) * sh.r);
        pts.push(project3D(v.x, v.y + yShift, v.z, cx, cy, R));
      }
      items.push({
        z: -0.2 + sh.n * 0.01,
        draw() {
          ctx.strokeStyle = PL.hexToRgba(sh.col, 0.45);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.stroke();
        }
      });

      const ea = state.time * sh.speed + sh.n * 1.4;
      const ev = PL.mat3Vec(mTilt, Math.cos(ea) * sh.r, 0, Math.sin(ea) * sh.r);
      const pe = project3D(ev.x, ev.y + yShift, ev.z, cx, cy, R);
      items.push({
        z: pe.z + 0.1,
        draw() {
          ctx.fillStyle = sh.col;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pe.x, pe.y, 6.5 * pe.persp, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });

      if (exp > 0.25) {
        const pLbl = project3D(sh.r + 0.18, yShift, 0, cx, cy, R);
        items.push({
          z: pLbl.z + 0.3,
          draw() {
            PL.drawPillLabel(ctx, pLbl.x, pLbl.y, `n = ${sh.n} (${PL.fmt(-13.6 / (sh.n * sh.n), 2)} eV)`, theme, sh.col);
          }
        });
      }
    }

    // Periodischer Photonen-Wellenpaket-Austritt (n=3 -> n=2, Balmer H-α 656 nm)
    const phPhase = (state.time * 0.45) % 1;
    if (phPhase < 0.75) {
      const u = phPhase / 0.75;
      const pStart = project3D(0.72 + u * 0.9, 0.15 + u * 0.4, 0, cx, cy, R);
      const pEnd = project3D(1.08 + u * 0.9, 0.28 + u * 0.4, 0, cx, cy, R);
      items.push({
        z: 1.5,
        draw() {
          ctx.save();
          const dx = pEnd.x - pStart.x;
          const dy = pEnd.y - pStart.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          ctx.strokeStyle = PL.hexToRgba(theme.pos, 1 - u * 0.7);
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const t = i / 24;
            const wv = Math.sin(t * Math.PI * 6) * Math.sin(t * Math.PI) * 7;
            const px = pStart.x + dx * t + nx * wv;
            const py = pStart.y + dy * t + ny * wv;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          if (u < 0.55) {
            PL.drawPillLabel(ctx, pEnd.x + 28, pEnd.y - 12, "Photon h·f (656 nm)", theme, theme.pos);
          }
          ctx.restore();
        }
      });
    }

    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.draw();
  }

  // --------------------------------------------------------------------------
  // Modell 4: 3D-NaCl-Kristallgitter
  // --------------------------------------------------------------------------
  function renderCrystal(ctx, cx, cy, R, theme) {
    const exp = state.explode;
    const step = 0.62 * (1 + exp * 0.55);
    const items = [];
    const nodes = [];

    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          const isNa = (ix + iy + iz + 6) % 2 === 0;
          const p = project3D(ix * step, iy * step, iz * step, cx, cy, R);
          nodes.push({ ix, iy, iz, isNa, p });
        }
      }
    }

    // Bindungskanten
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const md = Math.abs(a.ix - b.ix) + Math.abs(a.iy - b.iy) + Math.abs(a.iz - b.iz);
        if (md === 1) {
          const zAvg = (a.p.z + b.p.z) * 0.5;
          items.push({
            z: zAvg - 0.01,
            draw() {
              ctx.strokeStyle = PL.hexToRgba(theme.text, PL.clamp(0.2 + (zAvg + 1.5) * 0.14, 0.14, 0.45));
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(a.p.x, a.p.y);
              ctx.lineTo(b.p.x, b.p.y);
              ctx.stroke();
            }
          });
        }
      }
    }

    // Ionen-Kugeln
    for (const n of nodes) {
      items.push({
        z: n.p.z,
        draw() {
          const rad = (n.isNa ? 8.5 : 13.5) * n.p.persp * state.scale;
          const col = n.isNa ? theme.violet : theme.emerald;
          ctx.fillStyle = col;
          ctx.strokeStyle = theme.bgInner;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(n.p.x, n.p.y, PL.clamp(rad, 4, 24), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });
    }

    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.draw();
  }

  const magnet3dModule = {
    id: "magnet3d",
    name: "3D-Magnetfeld & Modelle",
    grade: "Q1 / Q2",

    init(w, h) {
      state.width = w;
      state.height = h;
      resetView();
    },

    resize(w, h) {
      state.width = w;
      state.height = h;
    },

    reset() {
      resetView();
    },

    getGestures() {
      return [
        { key: "1× Pinch + Bewegen", val: "Freie 3D-Trackball-Rotation" },
        { key: "2× Pinch", val: "Zoom & Achsen-Neigung" },
        { key: "Pinch oben", val: "Modell, Explosion & Ladung schalten" }
      ];
    },

    getDockItems() {
      const items = MODELS.map((m, idx) => ({
        id: `m3d-${m.id}`,
        label: m.label,
        active: state.modelIdx === idx,
        action: () => {
          state.modelIdx = idx;
          PL.audio.playTick(440 + idx * 70, 0.06);
        }
      }));
      items.push({ sep: true });

      if (state.modelIdx === 0) {
        items.push(
          {
            id: "q-sign",
            label: state.chargeSign > 0 ? "Ladung: +e (Proton)" : "Ladung: −e (Elektron)",
            active: state.chargeSign < 0,
            action: () => { state.chargeSign = -state.chargeSign; }
          },
          {
            id: "helix-tog",
            label: state.helixMode ? "Schraubenbahn" : "Kreisbahn (90°)",
            active: state.helixMode,
            action: () => { state.helixMode = !state.helixMode; }
          }
        );
      } else if (state.modelIdx === 1) {
        items.push({
          id: "i-dir",
          label: state.chargeSign > 0 ? "Strom I: vorwärts" : "Strom I: umgekehrt",
          active: state.chargeSign < 0,
          action: () => { state.chargeSign = -state.chargeSign; }
        });
      }

      items.push(
        {
          id: "explode",
          label: `Explosion ${Math.round(state.targetExplode * 100)}%`,
          active: state.targetExplode > 0.1,
          action: () => {
            // Stufenweise per Air-Pinch schaltbar: 0% -> 50% -> 100% -> 0%
            if (state.targetExplode < 0.25) state.targetExplode = 0.5;
            else if (state.targetExplode < 0.8) state.targetExplode = 1.0;
            else state.targetExplode = 0.0;
          }
        },
        { id: "reset", label: "Reset", active: false, action: () => resetView() }
      );
      return items;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      if (!frozen) {
        state.time += dt;
      }

      const pinching = hands.filter((hh) => hh.present && hh.activePinch);

      // 1. 2× Pinch -> Zoom & Z-Roll (keine offenen-Hand-Gesten!)
      if (pinching.length === 2) {
        state.singlePinch.active = false;
        const d = Math.max(30, PL.dist2D(pinching[0].pinchPos, pinching[1].pinchPos));
        const ang = Math.atan2(pinching[1].pinchPos.y - pinching[0].pinchPos.y, pinching[1].pinchPos.x - pinching[0].pinchPos.x);
        if (!state.twoPinch.active) {
          state.twoPinch.active = true;
          state.twoPinch.startDist = d;
          state.twoPinch.startScale = state.targetScale;
          state.twoPinch.lastAngle = ang;
        } else {
          state.targetScale = PL.clamp(state.twoPinch.startScale * (d / state.twoPinch.startDist), 0.55, 2.0);
          let da = ang - state.twoPinch.lastAngle;
          if (da > Math.PI) da -= Math.PI * 2;
          if (da < -Math.PI) da += Math.PI * 2;
          state.rot = PL.mat3Orthonormalize(PL.mat3Mul(PL.mat3AxisAngle(0, 0, 1, da), state.rot));
          state.twoPinch.lastAngle = ang;
        }
        pinching[0].roleTag = `Zoom ${PL.fmt(state.targetScale, 2)}×`;
        pinching[1].roleTag = "3D-Zoom";
        pinching[0].roleColor = theme.accent;
        pinching[1].roleColor = theme.accent;
      } else {
        state.twoPinch.active = false;

        // 2. 1× Pinch -> Freie 3D-Trackball-Rotation
        if (pinching.length === 1) {
          const ph = pinching[0];
          if (!state.singlePinch.active || state.singlePinch.slot !== ph.slotIndex) {
            state.singlePinch.active = true;
            state.singlePinch.slot = ph.slotIndex;
            state.singlePinch.lastPos = { ...ph.pinchPos };
          } else {
            const dx = ph.pinchPos.x - state.singlePinch.lastPos.x;
            const dy = ph.pinchPos.y - state.singlePinch.lastPos.y;
            const sens = 4.4 / Math.min(w, h);
            const ry = dx * sens;
            const rx = -dy * sens;
            state.rot = PL.mat3Orthonormalize(
              PL.mat3Mul(PL.mat3AxisAngle(1, 0, 0, rx), PL.mat3Mul(PL.mat3AxisAngle(0, 1, 0, ry), state.rot))
            );
            state.angVelY = PL.lerp(state.angVelY, PL.clamp(ry / Math.max(dt, 0.014), -4, 4), 0.45);
            state.angVelX = PL.lerp(state.angVelX, PL.clamp(rx / Math.max(dt, 0.014), -4, 4), 0.45);
            state.singlePinch.lastPos = { ...ph.pinchPos };
          }
          ph.roleTag = "3D-Drehen";
          ph.roleColor = theme.emerald;
        } else {
          state.singlePinch.active = false;
        }
      }

      // Sanfte Eigenrotation & Trägheit wenn nicht gegriffen
      if (!state.singlePinch.active && !state.twoPinch.active && !state.mouseDrag && !frozen) {
        const damp = Math.pow(0.18, dt);
        state.angVelX *= damp;
        state.angVelY = PL.lerp(0.14, state.angVelY, damp);
        state.rot = PL.mat3Orthonormalize(
          PL.mat3Mul(
            PL.mat3AxisAngle(1, 0, 0, state.angVelX * dt),
            PL.mat3Mul(PL.mat3AxisAngle(0, 1, 0, state.angVelY * dt), state.rot)
          )
        );
      }

      const sm = 1 - Math.exp(-9 * dt);
      state.scale += (state.targetScale - state.scale) * sm;
      state.explode += (state.targetExplode - state.explode) * sm;
    },

    render(ctx, w, h, theme) {
      const cx = w * 0.5;
      const cy = h * 0.56;
      const R = Math.min(w, h) * 0.24;

      const modelId = MODELS[state.modelIdx].id;
      if (modelId === "lorentz") renderLorentz(ctx, cx, cy, R, theme);
      else if (modelId === "solenoid") renderSolenoid(ctx, cx, cy, R, theme);
      else if (modelId === "bohr") renderBohrAtom(ctx, cx, cy, R, theme);
      else renderCrystal(ctx, cx, cy, R, theme);
    },

    getHudData() {
      const m = MODELS[state.modelIdx];
      const eu = PL.mat3ToEulerDeg(state.rot);

      if (m.id === "lorentz") {
        return {
          topic: "3D-Lorentzkraft",
          grade: m.grade,
          formula: "F_L = q · (v × B)   ·   r = (m · v⊥) / (|q| · B)",
          metrics: [
            { label: "Teilchen", value: state.chargeSign > 0 ? "Proton (+e)" : "Elektron (−e)" },
            { label: "Bahnform", value: state.helixMode ? "Schraubenbahn" : "Kreisbahn (90°)" },
            { label: "Regel", value: state.chargeSign > 0 ? "Rechte-Hand-Regel" : "Linke-Hand-Regel" },
            { label: "3D-Blickwinkel", value: `${eu.x}° / ${eu.y}°` }
          ],
          note: "Drehe das Modell per Pinch im Raum, um die Orthogonalität von v (grün), B (blau) und F_L (rot) aus jeder Perspektive zu sehen."
        };
      }

      if (m.id === "solenoid") {
        return {
          topic: "Magnetfeld einer Spule",
          grade: m.grade,
          formula: "B_innen = μ₀ · (N / l) · I",
          metrics: [
            { label: "Windungen N", value: "8 (Modell)" },
            { label: "Feld innen", value: "Homogen (parallel)" },
            { label: "Polung", value: state.chargeSign > 0 ? "Rechts = N" : "Links = N" },
            { label: "Explosion", value: `${Math.round(state.explode * 100)} %` }
          ],
          note: "Im Inneren einer langen Spule überlagern sich die Felder der Einzelwindungen zu einem homogenen Magnetfeld."
        };
      }

      if (m.id === "bohr") {
        return {
          topic: "Bohrsches Atommodell",
          grade: m.grade,
          formula: "Eₙ = −13,6 eV / n²   ·   ΔE = h · f",
          metrics: [
            { label: "Schalen", value: "n = 1 … 4" },
            { label: "Übergang", value: "n = 3 → 2 (H-α)" },
            { label: "Photon λ", value: "656 nm (rot)" },
            { label: "Explosion", value: `${Math.round(state.explode * 100)} %` }
          ],
          note: "Schalte oben per Pinch auf „Explosion 50% / 100%“, um die Energieniveaus vertikal aufzufächern und abzulesen."
        };
      }

      return {
        topic: "NaCl-Kristallgitter",
        grade: m.grade,
        formula: "Kubisch-flächenzentriert (fcc) · KZ = 6",
        metrics: [
          { label: "Ionen", value: "Na⁺ (violett) · Cl⁻ (grün)" },
          { label: "Koordination", value: "6 Nachbarn pro Ion" },
          { label: "Zoom", value: `${PL.fmt(state.scale, 2)}×` },
          { label: "Explosion", value: `${Math.round(state.explode * 100)} %` }
        ],
        note: "Jedes Natrium-Ion ist oktaedrisch von 6 Chlorid-Ionen umgeben. Über „Explosion“ oben lassen sich die Gitterebenen öffnen."
      };
    },

    onPointerDown(x, y) {
      state.mouseDrag = true;
      state.lastMouse = { x, y };
      return true;
    },

    onPointerMove(x, y) {
      if (!state.mouseDrag) return;
      const dx = x - state.lastMouse.x;
      const dy = y - state.lastMouse.y;
      const sens = 4.2 / Math.min(state.width, state.height);
      state.rot = PL.mat3Orthonormalize(
        PL.mat3Mul(PL.mat3AxisAngle(1, 0, 0, -dy * sens), PL.mat3Mul(PL.mat3AxisAngle(0, 1, 0, dx * sens), state.rot))
      );
      state.angVelY = 0;
      state.angVelX = 0;
      state.lastMouse = { x, y };
    },

    onPointerUp() {
      state.mouseDrag = false;
    },

    onWheel(deltaY) {
      state.targetScale = PL.clamp(state.targetScale * Math.exp(-deltaY * 0.0012), 0.55, 2.0);
    }
  };

  PL.modules.magnet3d = magnet3dModule;
})(window);
