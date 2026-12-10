/* ============================================================================
 * Modul 1.1 (Jg. 10 · Sek I): Quadratische Funktionen & Parabeln
 * Kerncurriculum Mathematik Gymnasium Niedersachsen:
 * - Ansicht 1 (Scheitelpunktform): f(x) = a·(x − d)² + e
 *   Scheitel S(d|e) & Streckpunkt P(d+1|e+a) direkt ziehen · Verschieben,
 *   Strecken, Stauchen, Spiegeln · Live-Umrechnung in Normalform ax² + bx + c
 *   & Anzeige der Nullstellen (0, 1 oder 2)!
 * - Ansicht 2 (Nullstellen / Faktor): f(x) = a·(x − x₁)·(x − x₂)
 *   2 Nullstellen direkt auf der x-Achse ziehen (einfach vs. doppelte NST!)
 *   + gleichzeitige Anzeige aller 3 Formen (Faktor-, Scheitel-, Normalform)!
 * - Ansicht 3 (pq-Formel): f(x) = x² + p·x + q
 *   Visuelle Herleitung der pq-Formel: Symmetrieachse −p/2 & Diskriminante D!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    view: "vertex", // "vertex" | "roots" | "pq"
    // Scheitelpunktform: a(x - d)^2 + e
    a: 0.8,
    d: 1.0,
    e: -1.8,
    showNormal: true,
    // Faktorform: fA * (x - x1) * (x - x2)
    fA: 0.75,
    x1: -1.5,
    x2: 2.5,
    // pq-Form: x^2 + p*x + q
    p: -2.0,
    q: -1.5,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  // Aktuelle Koeffizienten (a, b, c) + (d, e) + Nullstellen einheitlich berechnen
  function getQuadData() {
    let a, b, c, d, e;
    if (state.view === "vertex") {
      a = state.a;
      d = state.d;
      e = state.e;
      b = -2 * a * d;
      c = a * d * d + e;
    } else if (state.view === "roots") {
      a = state.fA;
      b = -a * (state.x1 + state.x2);
      c = a * state.x1 * state.x2;
      d = (state.x1 + state.x2) * 0.5;
      e = a * (d - state.x1) * (d - state.x2);
    } else {
      a = 1.0;
      b = state.p;
      c = state.q;
      d = -state.p * 0.5;
      e = state.q - (state.p * state.p) * 0.25;
    }

    const pNorm = b / a;
    const qNorm = c / a;
    const disc = (pNorm * 0.5) ** 2 - qNorm; // Diskriminante der pq-Formel = -e / a
    let roots = [];
    if (disc > 1e-4) {
      const sq = Math.sqrt(disc);
      roots = [-pNorm * 0.5 - sq, -pNorm * 0.5 + sq];
    } else if (Math.abs(disc) <= 1e-4) {
      roots = [-pNorm * 0.5];
    }
    return { a, b, c, d, e, pNorm, qNorm, disc, roots, f: (x) => a * x * x + b * x + c };
  }

  function fmtVertexForm(q) {
    const aS = Math.abs(q.a - 1) < 0.02 ? "" : Math.abs(q.a + 1) < 0.02 ? "−" : `${ML.fmt(q.a, 2)}·`;
    const xP = Math.abs(q.d) < 0.03 ? "x²" : `(x ${q.d > 0 ? "− " + ML.fmt(q.d, 1) : "+ " + ML.fmt(-q.d, 1)})²`;
    const eP = Math.abs(q.e) < 0.03 ? "" : ` ${ML.fmtSigned(q.e, 2)}`;
    return `${aS}${xP}${eP}`;
  }

  function fmtNormalForm(q) {
    const aS = Math.abs(q.a - 1) < 0.02 ? "" : Math.abs(q.a + 1) < 0.02 ? "−" : `${ML.fmt(q.a, 2)}`;
    const bS = Math.abs(q.b) < 0.03 ? "" : ` ${ML.fmtSigned(q.b, 2)}x`;
    const cS = Math.abs(q.c) < 0.03 ? "" : ` ${ML.fmtSigned(q.c, 2)}`;
    return `${aS}x²${bS}${cS}`;
  }

  function fmtFactorForm(q) {
    if (q.roots.length === 0) return "keine reelle Faktorform (D < 0)";
    const aS = Math.abs(q.a - 1) < 0.02 ? "" : Math.abs(q.a + 1) < 0.02 ? "−" : `${ML.fmt(q.a, 2)}·`;
    const f1 = (r) => (Math.abs(r) < 0.03 ? "x" : `(x ${r > 0 ? "− " + ML.fmt(r, 2) : "+ " + ML.fmt(-r, 2)})`);
    if (q.roots.length === 1) return `${aS}${f1(q.roots[0])}²`;
    return `${aS}${f1(q.roots[0])}·${f1(q.roots[1])}`;
  }

  function snapStep(v, step = 0.5, tol = 0.12) {
    const r = Math.round(v / step) * step;
    return Math.abs(v - r) < tol ? r : Math.round(v * 10) / 10;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    if (state.view === "vertex") {
      state.a = 0.8; state.d = 1.0; state.e = -1.8;
    } else if (state.view === "roots") {
      state.fA = 0.75; state.x1 = -1.5; state.x2 = 2.5;
    } else {
      state.p = -2.0; state.q = -1.5;
    }
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(20, Math.min(44, w * 0.03));
    const topY = w <= 1220 ? 116 : 126;
    const boxW = Math.max(300, rightLimit - leftX);
    const boxH = Math.max(240, h - topY - 124);
    const box = { x: leftX, y: topY, w: boxW, h: boxH };
    const vp = ML.createViewport(box, -5.0, 5.0, -4.4, 5.2);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const availW = Math.max(220, rightLimit - sliderStart - 16);
    const sliderY = Math.min(h - 52, topY + boxH + 68);

    let sliders = [];
    if (state.view === "pq") {
      const gap = 36;
      const sw = Math.min(220, Math.max(110, (availW - gap) / 2));
      sliders = [
        { id: "slP", x: sliderStart, y: sliderY, w: sw, min: -6, max: 6, step: 0.25, value: state.p, label: "Parameter p", valueText: `p = ${ML.fmt(state.p, 2)}`, color: "#38bdf8" },
        { id: "slQ", x: sliderStart + sw + gap, y: sliderY, w: sw, min: -4, max: 5, step: 0.25, value: state.q, label: "Parameter q (y-Achse)", valueText: `q = ${ML.fmt(state.q, 2)}`, color: "#a78bfa" }
      ];
    } else {
      const sw = Math.min(310, Math.max(165, availW * 0.65));
      const curA = state.view === "vertex" ? state.a : state.fA;
      sliders = [
        { id: "slA", x: sliderStart, y: sliderY, w: sw, min: -2.0, max: 2.0, step: 0.05, value: curA, label: "Streckfaktor a (Spiegeln bei a < 0)", valueText: `a = ${ML.fmt(curA, 2)}`, color: "#f97316" }
      ];
    }
    return { vp, sliders };
  }

  function getHandles(vp, q) {
    if (state.view === "vertex") {
      const sPx = vp.toPx(state.d, state.e);
      const pPx = vp.toPx(state.d + 1, ML.clamp(state.e + state.a, vp.yMin + 0.3, vp.yMax - 0.3));
      return [
        { id: "vertex", x: sPx.x, y: sPx.y },
        { id: "stretch", x: pPx.x, y: pPx.y }
      ];
    }
    if (state.view === "roots") {
      return [
        { id: "x1", x: vp.toPxX(state.x1), y: vp.toPxY(0) },
        { id: "x2", x: vp.toPxX(state.x2), y: vp.toPxY(0) }
      ];
    }
    const sPx = vp.toPx(q.d, ML.clamp(q.e, vp.yMin + 0.3, vp.yMax - 0.3));
    return [{ id: "pqVertex", x: sPx.x, y: sPx.y }];
  }

  const jg10QuadModule = {
    id: "jg10-quad",
    name: "Quadratische Funktionen (Parabeln & pq-Formel)",
    short: "Quadratische Fkt.",

    init(w, h) { resetMod(w, h); },
    resize(w, h) { state.width = w; state.height = h; },
    reset(w, h) { resetMod(w, h); },

    getGestures() {
      if (state.view === "vertex") {
        return [
          { key: "Pinch auf S(d|e)", val: "Parabel frei verschieben (Scheitelpunktform)" },
          { key: "Pinch auf Streckpunkt", val: "Strecken, Stauchen & Spiegeln (Faktor a)" },
          { key: "Dock: Nullstellen / pq", val: "Faktorform & pq-Formel visuell erkunden" }
        ];
      }
      if (state.view === "roots") {
        return [
          { key: "Pinch auf N₁ / N₂", val: "Beide Nullstellen auf der x-Achse verschieben" },
          { key: "N₁ auf N₂ schieben", val: "Doppelte Nullstelle (Scheitel auf x-Achse!)" },
          { key: "Pinch auf Regler a", val: "Öffnung & Richtung der Parabel ändern" }
        ];
      }
      return [
        { key: "Pinch auf p / q", val: "Symmetrieachse −p/2 & Diskriminante D steuern" },
        { key: "Pinch auf Scheitel S", val: "Parabel direkt verschieben → p & q passen sich an" },
        { key: "Beobachten", val: "D > 0 (2 NST) · D = 0 (1 NST) · D < 0 (keine NST)" }
      ];
    },

    getDockItems() {
      return [
        { id: "jq-v", label: "Scheitelpunktform", active: state.view === "vertex", action: () => { state.view = "vertex"; } },
        { id: "jq-r", label: "Nullstellen (Faktor)", active: state.view === "roots", action: () => { state.view = "roots"; } },
        { id: "jq-pq", label: "pq-Formel (x²+px+q)", active: state.view === "pq", action: () => { state.view = "pq"; } },
        { sep: true },
        state.view === "vertex"
          ? { id: "jq-norm", label: "Normalparabel x²", active: state.showNormal, action: () => { state.showNormal = !state.showNormal; } }
          : state.view === "roots"
            ? { id: "jq-dbl", label: "Doppelte NST", active: false, action: () => { state.x1 = 1.0; state.x2 = 1.0; } }
            : { id: "jq-no-nst", label: "D < 0 (keine NST)", active: false, action: () => { state.p = -2.0; state.q = 2.5; } },
        { id: "jq-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h) {
      state.width = w;
      state.height = h;
      const { vp, sliders } = getLayout(w, h);
      const q = getQuadData();
      const handles = getHandles(vp, q);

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
            const sl = sliders.find((s) => s.id === gId);
            if (sl) {
              let v = ML.sliderValueFromX(pt.x, sl);
              if (gId === "slA") {
                if (Math.abs(v) < 0.08) v = v >= 0 ? 0.1 : -0.1;
                if (state.view === "vertex") state.a = v; else state.fA = v;
              } else if (gId === "slP") state.p = v;
              else if (gId === "slQ") state.q = v;
              hand.roleTag = sl.label;
            } else if (gId === "vertex") {
              const mp = vp.toMath(pt.x, pt.y);
              state.d = snapStep(ML.clamp(mp.x, -3.8, 3.8));
              state.e = snapStep(ML.clamp(mp.y, -3.6, 3.8));
              hand.roleTag = `S(${ML.fmt(state.d, 1)} | ${ML.fmt(state.e, 1)})`;
            } else if (gId === "stretch") {
              const mp = vp.toMath(pt.x, pt.y);
              let na = ML.clamp(mp.y - state.e, -2.0, 2.0);
              if (Math.abs(na) < 0.1) na = na >= 0 ? 0.1 : -0.1;
              state.a = Math.round(na * 20) / 20;
              hand.roleTag = `a = ${ML.fmt(state.a, 2)}`;
            } else if (gId === "x1" || gId === "x2") {
              let rx = ML.clamp(vp.toMathX(pt.x), -4.2, 4.2);
              const other = gId === "x1" ? state.x2 : state.x1;
              if (Math.abs(rx - other) < 0.22) rx = other;
              rx = Math.round(rx * 10) / 10;
              if (gId === "x1") state.x1 = rx; else state.x2 = rx;
              hand.roleTag = `${gId === "x1" ? "N₁" : "N₂"} = ${ML.fmt(rx, 1)}`;
            } else if (gId === "pqVertex") {
              const mp = vp.toMath(pt.x, pt.y);
              const dCl = ML.clamp(mp.x, -3.0, 3.0);
              const eCl = ML.clamp(mp.y, -3.5, 3.5);
              state.p = Math.round((-2 * dCl) * 4) / 4;
              state.q = ML.clamp(Math.round((eCl + dCl * dCl) * 4) / 4, -4, 5);
              hand.roleTag = `p = ${ML.fmt(state.p, 1)}, q = ${ML.fmt(state.q, 1)}`;
            }
            continue;
          } else {
            state.handGrab[sIdx] = null;
          }
        }

        let hit = null;
        for (const sl of sliders) {
          if (ML.hitTestSlider(pt, sl, 26)) { hit = sl.id; break; }
        }
        if (!hit) {
          let bestD = 38;
          for (const hd of handles) {
            const d = ML.dist2D(pt, hd);
            if (d < bestD) { bestD = d; hit = hd.id; }
          }
        }
        if (hit) {
          state.hoverKeys.add(hit);
          if (hand.activePinch) state.handGrab[sIdx] = hit;
        }
      }
    },

    render(ctx, w, h, theme) {
      const { vp, sliders } = getLayout(w, h);
      const q = getQuadData();
      const handles = getHandles(vp, q);

      const title = state.view === "vertex"
        ? `Scheitelpunktform: f(x) = ${fmtVertexForm(q)}   =   ${fmtNormalForm(q)}`
        : state.view === "roots"
          ? `Faktorform: f(x) = ${fmtFactorForm(q)}`
          : `pq-Form: f(x) = ${fmtNormalForm(q)}   (D = ${ML.fmt(q.disc, 2)})`;

      ML.drawCoordSystem(ctx, vp, theme, { title });

      // 1. Normalparabel als Vergleich in Scheitelpunktform
      if (state.view === "vertex" && state.showNormal) {
        ML.plotFunction(ctx, vp, (x) => x * x, ML.hexToRgba(theme.textDim, 0.42), { width: 1.8, dashed: true });
      }

      // 2. Symmetrieachse x = d (= -p/2)
      const sPx = vp.toPx(q.d, q.e);
      ML.clipViewport(ctx, vp, () => {
        ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.48);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(sPx.x, vp.box.y + 8);
        ctx.lineTo(sPx.x, vp.box.y + vp.box.h - 8);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // 3. Parabel zeichnen
      ML.plotFunction(ctx, vp, q.f, theme.fn, { width: 3.3 });

      // 4. Ansicht-spezifische Markierungen
      ML.clipViewport(ctx, vp, () => {
        if (state.view === "vertex") {
          const oPx = vp.toPx(0, 0);
          const dPx = vp.toPx(q.d, 0);
          if (Math.abs(q.d) > 0.15) ML.drawArrow(ctx, oPx.x, oPx.y, dPx.x, dPx.y, theme.amber, { width: 2.2, headLen: 8, label: `d = ${ML.fmt(q.d, 1)}`, theme });
          if (Math.abs(q.e) > 0.15) ML.drawArrow(ctx, dPx.x, dPx.y, sPx.x, sPx.y, theme.violet, { width: 2.2, headLen: 8, label: `e = ${ML.fmt(q.e, 1)}`, theme });

          // Streckdreieck (+1 nach rechts, a nach oben/unten)
          const stepR = vp.toPx(q.d + 1, q.e);
          ctx.strokeStyle = ML.hexToRgba(theme.fn2, 0.72);
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(sPx.x, sPx.y);
          ctx.lineTo(stepR.x, stepR.y);
          ctx.lineTo(handles[1].x, handles[1].y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (state.view === "pq" && q.roots.length === 2) {
          // Symmetrischer Abstand ±√D links und rechts von −p/2!
          const midPx = vp.toPx(q.d, 0);
          const r1Px = vp.toPx(q.roots[0], 0);
          const r2Px = vp.toPx(q.roots[1], 0);
          ML.drawArrow(ctx, midPx.x, midPx.y - 12, r1Px.x, r1Px.y - 12, theme.amber, { width: 2.2, headLen: 7, label: `−√D`, theme });
          ML.drawArrow(ctx, midPx.x, midPx.y - 12, r2Px.x, r2Px.y - 12, theme.emerald, { width: 2.2, headLen: 7, label: `+√D`, theme });
        }

        // y-Achsenabschnitt (0 | c) markieren
        if (q.c >= vp.yMin && q.c <= vp.yMax) {
          const cPx = vp.toPx(0, q.c);
          ctx.fillStyle = theme.violet;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cPx.x, cPx.y, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Berechnete Nullstellen markieren (in Ansicht vertex & pq)
        if (state.view !== "roots") {
          for (const rx of q.roots) {
            if (rx < vp.xMin || rx > vp.xMax) continue;
            const rp = vp.toPx(rx, 0);
            ctx.fillStyle = theme.amber;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      });

      // 5. Draggable Handles
      if (state.view === "vertex") {
        ML.drawHandle(ctx, handles[0].x, handles[0].y, theme.emerald, theme, {
          radius: 9, hovered: state.hoverKeys.has("vertex"),
          grabbed: state.pointerGrab === "vertex" || state.handGrab[0] === "vertex" || state.handGrab[1] === "vertex",
          label: `S(${ML.fmt(q.d, 1)} | ${ML.fmt(q.e, 1)})`,
          labelDy: q.a >= 0 ? 24 : -24
        });
        ML.drawHandle(ctx, handles[1].x, handles[1].y, theme.fn2, theme, {
          radius: 7.8, hovered: state.hoverKeys.has("stretch"),
          grabbed: state.pointerGrab === "stretch" || state.handGrab[0] === "stretch" || state.handGrab[1] === "stretch",
          label: `a = ${ML.fmt(q.a, 2)}`, labelDx: 38, labelDy: 0
        });
      } else if (state.view === "roots") {
        if (Math.abs(state.x1 - state.x2) < 0.08) {
          ML.drawPillLabel(ctx, handles[0].x, handles[0].y - 36, "Doppelte NST (Scheitel auf x-Achse!)", theme, theme.amber);
        }
        ML.drawHandle(ctx, handles[0].x, handles[0].y, theme.emerald, theme, {
          radius: 8.5, hovered: state.hoverKeys.has("x1"),
          grabbed: state.pointerGrab === "x1" || state.handGrab[0] === "x1" || state.handGrab[1] === "x1",
          label: `N₁ = ${ML.fmt(state.x1, 1)}`, labelDy: 24
        });
        ML.drawHandle(ctx, handles[1].x, handles[1].y, theme.amber, theme, {
          radius: 8.5, hovered: state.hoverKeys.has("x2"),
          grabbed: state.pointerGrab === "x2" || state.handGrab[0] === "x2" || state.handGrab[1] === "x2",
          label: `N₂ = ${ML.fmt(state.x2, 1)}`, labelDy: -24
        });
        // Scheitelpunkt S zusätzlich anzeigen
        if (q.e >= vp.yMin && q.e <= vp.yMax) {
          ML.drawPillLabel(ctx, sPx.x, sPx.y + (q.a >= 0 ? 22 : -22), `S(${ML.fmt(q.d, 1)} | ${ML.fmt(q.e, 2)})`, theme, theme.violet);
        }
      } else {
        ML.drawHandle(ctx, handles[0].x, handles[0].y, theme.emerald, theme, {
          radius: 8.8, hovered: state.hoverKeys.has("pqVertex"),
          grabbed: state.pointerGrab === "pqVertex" || state.handGrab[0] === "pqVertex" || state.handGrab[1] === "pqVertex",
          label: `S(−p/2 = ${ML.fmt(q.d, 2)} | ${ML.fmt(q.e, 2)})`,
          labelDy: 24
        });
        const discBadge = q.disc > 1e-4 ? `D = ${ML.fmt(q.disc, 2)} > 0 → 2 Nullstellen` : Math.abs(q.disc) <= 1e-4 ? "D = 0 → 1 doppelte Nullstelle" : `D = ${ML.fmt(q.disc, 2)} < 0 → keine Nullstelle!`;
        ML.drawPillLabel(ctx, vp.box.x + vp.box.w * 0.5, vp.box.y + 38, discBadge, theme, q.disc > 1e-4 ? theme.emerald : Math.abs(q.disc) <= 1e-4 ? theme.amber : theme.rose);
      }

      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.pointerGrab === sl.id || state.handGrab[0] === sl.id || state.handGrab[1] === sl.id
        });
      }
    },

    getHudData() {
      const q = getQuadData();
      const nstStr = q.roots.length === 0
        ? "keine (D < 0)"
        : q.roots.length === 1
          ? `x₁,₂ = ${ML.fmt(q.roots[0], 2)} (doppelt)`
          : `${ML.fmt(q.roots[0], 2)}  &  ${ML.fmt(q.roots[1], 2)}`;
      return {
        topic: "Jg. 10 · Quadratische Funktionen",
        grade: "Jahrgang 10 (Sek I)",
        formula: `f(x) = ${fmtVertexForm(q)}`,
        metrics: [
          { label: "Normalform", value: fmtNormalForm(q) },
          { label: "Faktorform", value: fmtFactorForm(q) },
          { label: "Scheitel S(d | e)", value: `(${ML.fmt(q.d, 2)} | ${ML.fmt(q.e, 2)})` },
          { label: "Nullstellen", value: nstStr }
        ],
        note: `Diskriminante D = (p/2)² − q = ${ML.fmt(q.disc, 2)} entscheidet über 2, 1 oder 0 Nullstellen · y-Achse bei c = ${ML.fmt(q.c, 2)}.`
      };
    },

    getLiveExplanation() {
      const q = getQuadData();
      const openDir = q.a > 0 ? "nach oben geöffnet" : "nach unten geöffnet (gespiegelt)";
      const nstInfo = q.roots.length === 2
        ? `Sie schneidet die x-Achse in x₁ = ${ML.fmt(q.roots[0], 2)} und x₂ = ${ML.fmt(q.roots[1], 2)} (symmetrisch zu x = ${ML.fmt(q.d, 2)}!).`
        : q.roots.length === 1
          ? `Der Scheitelpunkt liegt genau auf der x-Achse — doppelte Nullstelle bei x = ${ML.fmt(q.roots[0], 2)}!`
          : `Da D = ${ML.fmt(q.disc, 2)} < 0 ist, schneidet die Parabel die x-Achse nicht!`;
      return `Parabel mit Scheitel S(${ML.fmt(q.d, 2)} | ${ML.fmt(q.e, 2)}), Faktor a = ${ML.fmt(q.a, 2)} (${openDir}). ${nstInfo}`;
    },

    onPointerDown(x, y) {
      const { vp, sliders } = getLayout(state.width, state.height);
      const q = getQuadData();
      const pt = { x, y };
      for (const sl of sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      const handles = getHandles(vp, q);
      let best = null, bestD = 34;
      for (const hd of handles) {
        const d = ML.dist2D(pt, hd);
        if (d < bestD) { bestD = d; best = hd; }
      }
      if (best) { state.pointerGrab = best.id; return true; }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const { vp, sliders } = getLayout(state.width, state.height);
      const sl = sliders.find((s) => s.id === state.pointerGrab);
      if (sl) {
        let v = ML.sliderValueFromX(x, sl);
        if (sl.id === "slA") {
          if (Math.abs(v) < 0.08) v = v >= 0 ? 0.1 : -0.1;
          if (state.view === "vertex") state.a = v; else state.fA = v;
        } else if (sl.id === "slP") state.p = v;
        else if (sl.id === "slQ") state.q = v;
        return;
      }
      if (state.pointerGrab === "vertex") {
        const mp = vp.toMath(x, y);
        state.d = snapStep(ML.clamp(mp.x, -3.8, 3.8));
        state.e = snapStep(ML.clamp(mp.y, -3.6, 3.8));
      } else if (state.pointerGrab === "stretch") {
        const mp = vp.toMath(x, y);
        let na = ML.clamp(mp.y - state.e, -2.0, 2.0);
        if (Math.abs(na) < 0.1) na = na >= 0 ? 0.1 : -0.1;
        state.a = Math.round(na * 20) / 20;
      } else if (state.pointerGrab === "x1" || state.pointerGrab === "x2") {
        let rx = ML.clamp(vp.toMathX(x), -4.2, 4.2);
        const other = state.pointerGrab === "x1" ? state.x2 : state.x1;
        if (Math.abs(rx - other) < 0.22) rx = other;
        rx = Math.round(rx * 10) / 10;
        if (state.pointerGrab === "x1") state.x1 = rx; else state.x2 = rx;
      } else if (state.pointerGrab === "pqVertex") {
        const mp = vp.toMath(x, y);
        const dCl = ML.clamp(mp.x, -3.0, 3.0);
        const eCl = ML.clamp(mp.y, -3.5, 3.5);
        state.p = Math.round((-2 * dCl) * 4) / 4;
        state.q = ML.clamp(Math.round((eCl + dCl * dCl) * 4) / 4, -4, 5);
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      if (state.view === "pq") {
        state.q = ML.clamp(Math.round((state.q - Math.sign(deltaY) * 0.25) * 4) / 4, -4, 5);
      } else {
        const step = -Math.sign(deltaY) * 0.1;
        const cur = state.view === "vertex" ? state.a : state.fA;
        let na = ML.clamp(Math.round((cur + step) * 20) / 20, -2.0, 2.0);
        if (Math.abs(na) < 0.08) na = na >= 0 ? 0.1 : -0.1;
        if (state.view === "vertex") state.a = na; else state.fA = na;
      }
    }
  };

  ML.modules["jg10-quad"] = jg10QuadModule;
})(window);
