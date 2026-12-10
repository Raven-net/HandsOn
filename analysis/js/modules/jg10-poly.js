/* ============================================================================
 * Modul 0.1 (Jg. 10 · Sek I): Potenzfunktionen, Transformationen & Nullstellen
 * Kerncurriculum Mathematik Gymnasium Niedersachsen — Jahrgang 10:
 * - Ansicht 1 (Transformation): f(x) = a·(x − d)^n + e  für n ∈ {2, 3, 4}
 *   Direktes Pinch-Ziehen am Scheitel-/Zentrumspunkt S(d|e) & Streckpunkt P(d+1|e+a)
 *   Symmetrie (achsensym. / punktsym.) & Globalverhalten (x → ±∞) live erklärt!
 * - Ansicht 2 (Nullstellen): f(x) = a·(x − x₁)·(x − x₂)·(x − x₃)
 *   3 Nullstellen direkt auf der x-Achse ziehen → einfache (Schnitt), doppelte
 *   (Berührpunkt!) und dreifache Nullstelle (Sattelstelle) + Ausmultiplizieren!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    view: "transform", // "transform" | "roots"
    deg: 2,            // 2 | 3 | 4
    a: 1.0,
    d: 1.0,
    e: -1.5,
    showBase: true,
    // Ansicht "roots": f(x) = rA * (x - r1) * (x - r2) * (x - r3)
    rA: 0.45,
    roots: [-2.0, 0.5, 2.5],
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function evalTrans(x) {
    return state.a * Math.pow(x - state.d, state.deg) + state.e;
  }

  function evalRoots(x) {
    return state.rA * (x - state.roots[0]) * (x - state.roots[1]) * (x - state.roots[2]);
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    if (state.view === "transform") {
      state.a = state.deg === 2 ? 0.8 : state.deg === 3 ? 0.5 : 0.25;
      state.d = 1.0;
      state.e = -1.2;
    } else {
      state.rA = 0.45;
      state.roots = [-2.0, 0.5, 2.5];
    }
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function setDegree(n) {
    state.view = "transform";
    state.deg = n;
    state.a = n === 2 ? 0.8 : n === 3 ? 0.5 : 0.25;
    state.d = 1.0;
    state.e = -1.2;
  }

  function snapZero(v, tol = 0.14) {
    const r = Math.round(v * 2) / 2;
    return Math.abs(v - r) < tol ? r : v;
  }

  // Prüft, ob Nullstellen zusammenfallen (einfach, doppelt = Berührpunkt, dreifach = Sattel!)
  function analyzeRoots() {
    const r = [...state.roots].sort((u, v) => u - v);
    const eps = 0.16;
    if (Math.abs(r[2] - r[0]) < eps) {
      return { kind: "triple", groups: [{ x: (r[0] + r[1] + r[2]) / 3, mult: 3 }] };
    }
    if (Math.abs(r[1] - r[0]) < eps) {
      return { kind: "double", groups: [{ x: (r[0] + r[1]) * 0.5, mult: 2 }, { x: r[2], mult: 1 }] };
    }
    if (Math.abs(r[2] - r[1]) < eps) {
      return { kind: "double", groups: [{ x: r[0], mult: 1 }, { x: (r[1] + r[2]) * 0.5, mult: 2 }] };
    }
    return { kind: "simple", groups: r.map((x) => ({ x, mult: 1 })) };
  }

  function formatPolyFormula() {
    if (state.view === "transform") {
      const aStr = Math.abs(state.a - 1) < 0.02 ? "" : Math.abs(state.a + 1) < 0.02 ? "−" : `${ML.fmt(state.a, 2)}·`;
      const xPart = Math.abs(state.d) < 0.03 ? "x" : `(x ${state.d > 0 ? "− " + ML.fmt(state.d, 1) : "+ " + ML.fmt(-state.d, 1)})`;
      const sup = state.deg === 2 ? "²" : state.deg === 3 ? "³" : "⁴";
      const ePart = Math.abs(state.e) < 0.03 ? "" : ` ${ML.fmtSigned(state.e, 1)}`;
      return `f(x) = ${aStr}${xPart}${sup}${ePart}`;
    }
    const fmtF = (r) => (Math.abs(r) < 0.04 ? "x" : `(x ${r > 0 ? "− " + ML.fmt(r, 1) : "+ " + ML.fmt(-r, 1)})`);
    return `f(x) = ${ML.fmt(state.rA, 2)} · ${fmtF(state.roots[0])}·${fmtF(state.roots[1])}·${fmtF(state.roots[2])}`;
  }

  function formatExpandedRoots() {
    const [r1, r2, r3] = state.roots;
    const c3 = state.rA;
    const c2 = -state.rA * (r1 + r2 + r3);
    const c1 = state.rA * (r1 * r2 + r1 * r3 + r2 * r3);
    const c0 = -state.rA * r1 * r2 * r3;
    return `${ML.fmt(c3, 2)}x³ ${ML.fmtSigned(c2, 2)}x² ${ML.fmtSigned(c1, 2)}x ${ML.fmtSigned(c0, 2)}`;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 318, w * 0.76);
    const leftX = Math.max(20, Math.min(44, w * 0.03));
    const topY = w <= 1220 ? 116 : 126;
    const boxW = Math.max(300, rightLimit - leftX);
    const boxH = Math.max(240, h - topY - 124);
    const box = { x: leftX, y: topY, w: boxW, h: boxH };
    const vp = ML.createViewport(box, -4.8, 4.8, -4.2, 4.8);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 310 : leftX + 16);
    const availW = Math.max(220, rightLimit - sliderStart - 16);
    const sw = Math.min(310, Math.max(165, availW * 0.65));
    const sliderY = Math.min(h - 52, topY + boxH + 68);

    const sliderA = {
      id: "slA",
      x: sliderStart,
      y: sliderY,
      w: sw,
      min: state.view === "transform" ? -2.0 : -1.0,
      max: state.view === "transform" ? 2.0 : 1.0,
      step: 0.05,
      value: state.view === "transform" ? state.a : state.rA,
      label: "Streckfaktor a (Spiegeln bei a < 0)",
      valueText: `a = ${ML.fmt(state.view === "transform" ? state.a : state.rA, 2)}`,
      color: "#f97316"
    };

    return { vp, sliderA };
  }

  function getHandles(vp) {
    if (state.view === "transform") {
      const sPx = vp.toPx(state.d, state.e);
      const pX = state.d + 1;
      const pY = state.e + state.a;
      const pPx = vp.toPx(pX, ML.clamp(pY, vp.yMin + 0.35, vp.yMax - 0.35));
      return [
        { id: "vertex", x: sPx.x, y: sPx.y },
        { id: "stretch", x: pPx.x, y: pPx.y }
      ];
    }
    return state.roots.map((rx, idx) => {
      const pt = vp.toPx(rx, 0);
      return { id: `r${idx}`, idx, x: pt.x, y: pt.y };
    });
  }

  const jg10PolyModule = {
    id: "jg10-poly",
    name: "Potenzfunktionen, Parabel & Nullstellen",
    short: "Potenz & NST",

    init(w, h) { resetMod(w, h); },
    resize(w, h) { state.width = w; state.height = h; },
    reset(w, h) { resetMod(w, h); },

    getGestures() {
      if (state.view === "transform") {
        return [
          { key: "Pinch auf S(d|e)", val: "Parabel/Kurve frei nach links, rechts, oben, unten schieben" },
          { key: "Pinch auf Streckpunkt", val: "Faktor a strecken, stauchen oder spiegeln (a < 0)" },
          { key: "Dock: Nullstellen", val: "3 Nullstellen aufeinander schieben (Berührpunkt!)" }
        ];
      }
      return [
        { key: "Pinch auf N₁ / N₂ / N₃", val: "Nullstellen entlang der x-Achse verschieben" },
        { key: "N₁ auf N₂ schieben", val: "Doppelte Nullstelle = Berührpunkt live entdecken!" },
        { key: "Pinch auf Regler a", val: "Streckung & Vorzeichen (Globalverhalten) ändern" }
      ];
    },

    getDockItems() {
      return [
        { id: "j10-d2", label: "Parabel (x²)", active: state.view === "transform" && state.deg === 2, action: () => setDegree(2) },
        { id: "j10-d3", label: "Kubisch (x³)", active: state.view === "transform" && state.deg === 3, action: () => setDegree(3) },
        { id: "j10-d4", label: "Grad 4 (x⁴)", active: state.view === "transform" && state.deg === 4, action: () => setDegree(4) },
        { id: "j10-roots", label: "Nullstellen (Faktor)", active: state.view === "roots", action: () => { state.view = "roots"; } },
        { sep: true },
        state.view === "transform"
          ? { id: "j10-base", label: `Grundkurve x${state.deg === 2 ? "²" : state.deg === 3 ? "³" : "⁴"}`, active: state.showBase, action: () => { state.showBase = !state.showBase; } }
          : { id: "j10-dbl", label: "Doppelte NST", active: false, action: () => { state.roots = [-1.5, -1.5, 2.0]; } },
        { id: "j10-reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h) {
      state.width = w;
      state.height = h;
      const { vp, sliderA } = getLayout(w, h);
      const handles = getHandles(vp);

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
            if (gId === "slA") {
              let v = ML.sliderValueFromX(pt.x, sliderA);
              if (Math.abs(v) < 0.08) v = v >= 0 ? 0.1 : -0.1;
              if (state.view === "transform") state.a = v;
              else state.rA = v;
              hand.roleTag = `a = ${ML.fmt(v, 2)}`;
            } else if (gId === "vertex") {
              const mp = vp.toMath(pt.x, pt.y);
              state.d = snapZero(ML.clamp(mp.x, -3.5, 3.5), 0.12);
              state.e = snapZero(ML.clamp(mp.y, -3.2, 3.5), 0.12);
              hand.roleTag = `S(${ML.fmt(state.d, 1)} | ${ML.fmt(state.e, 1)})`;
            } else if (gId === "stretch") {
              const mp = vp.toMath(pt.x, pt.y);
              let na = ML.clamp(mp.y - state.e, -2.0, 2.0);
              if (Math.abs(na) < 0.1) na = na >= 0 ? 0.1 : -0.1;
              state.a = Math.round(na * 20) / 20;
              hand.roleTag = `a = ${ML.fmt(state.a, 2)}`;
            } else if (gId.startsWith("r")) {
              const idx = parseInt(gId.slice(1), 10);
              let rx = ML.clamp(vp.toMathX(pt.x), -4.0, 4.0);
              // Sanftes Einrasten auf andere Nullstellen, damit doppelte/dreifache NST leicht gelingen!
              for (let j = 0; j < 3; j++) {
                if (j !== idx && Math.abs(rx - state.roots[j]) < 0.22) rx = state.roots[j];
              }
              state.roots[idx] = Math.round(rx * 10) / 10;
              hand.roleTag = `N${idx + 1} = ${ML.fmt(state.roots[idx], 1)}`;
            }
            continue;
          } else {
            state.handGrab[sIdx] = null;
          }
        }

        if (ML.hitTestSlider(pt, sliderA, 26)) {
          state.hoverKeys.add("slA");
          if (hand.activePinch) state.handGrab[sIdx] = "slA";
          continue;
        }

        let best = null;
        let bestD = 40;
        for (const hd of handles) {
          const d = ML.dist2D(pt, hd);
          if (d < bestD) { bestD = d; best = hd; }
        }
        if (best) {
          state.hoverKeys.add(best.id);
          if (hand.activePinch) state.handGrab[sIdx] = best.id;
        }
      }
    },

    render(ctx, w, h, theme) {
      const { vp, sliderA } = getLayout(w, h);
      const handles = getHandles(vp);

      ML.drawCoordSystem(ctx, vp, theme, {
        title: formatPolyFormula()
      });

      if (state.view === "transform") {
        // 1. Grundfunktion x^n als gestrichelter Vergleich
        if (state.showBase) {
          ML.plotFunction(ctx, vp, (x) => Math.pow(x, state.deg), ML.hexToRgba(theme.textDim, 0.45), {
            width: 1.9,
            dashed: true
          });
        }

        // 2. Transformierte Potenzfunktion
        ML.plotFunction(ctx, vp, evalTrans, theme.fn, { width: 3.2 });

        // 3. Verschiebungspfeile von (0|0) -> (d|0) -> (d|e)
        const oPx = vp.toPx(0, 0);
        const dPx = vp.toPx(state.d, 0);
        const sPx = vp.toPx(state.d, state.e);
        ML.clipViewport(ctx, vp, () => {
          if (Math.abs(state.d) > 0.15) {
            ML.drawArrow(ctx, oPx.x, oPx.y, dPx.x, dPx.y, theme.amber, {
              width: 2.3, headLen: 8, label: `d = ${ML.fmt(state.d, 1)}`, theme
            });
          }
          if (Math.abs(state.e) > 0.15) {
            ML.drawArrow(ctx, dPx.x, dPx.y, sPx.x, sPx.y, theme.violet, {
              width: 2.3, headLen: 8, label: `e = ${ML.fmt(state.e, 1)}`, theme
            });
          }

          // Streckungs-Dreieck (+1 nach rechts, a nach oben/unten)
          const stepRight = vp.toPx(state.d + 1, state.e);
          const pPx = handles[1];
          ctx.strokeStyle = ML.hexToRgba(theme.fn2, 0.72);
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(sPx.x, sPx.y);
          ctx.lineTo(stepRight.x, stepRight.y);
          ctx.lineTo(pPx.x, pPx.y);
          ctx.stroke();
          ctx.setLineDash([]);
        });

        // Symmetrieachse x = d bei geradem Grad
        if (state.deg % 2 === 0) {
          ML.clipViewport(ctx, vp, () => {
            ctx.strokeStyle = ML.hexToRgba(theme.emerald, 0.45);
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(sPx.x, vp.box.y + 8);
            ctx.lineTo(sPx.x, vp.box.y + vp.box.h - 8);
            ctx.stroke();
            ctx.setLineDash([]);
          });
        }

        // Handles S(d|e) & Streckpunkt
        ML.drawHandle(ctx, handles[0].x, handles[0].y, theme.emerald, theme, {
          radius: 9,
          hovered: state.hoverKeys.has("vertex"),
          grabbed: state.pointerGrab === "vertex" || state.handGrab[0] === "vertex" || state.handGrab[1] === "vertex",
          label: `${state.deg % 2 === 0 ? "Scheitel S" : "Zentrum S"}(${ML.fmt(state.d, 1)} | ${ML.fmt(state.e, 1)})`,
          labelDy: state.a >= 0 ? 25 : -25
        });

        ML.drawHandle(ctx, handles[1].x, handles[1].y, theme.fn2, theme, {
          radius: 7.8,
          hovered: state.hoverKeys.has("stretch"),
          grabbed: state.pointerGrab === "stretch" || state.handGrab[0] === "stretch" || state.handGrab[1] === "stretch",
          label: `a = ${ML.fmt(state.a, 2)}`,
          labelDx: 38,
          labelDy: 0
        });
      } else {
        // Ansicht 2: Nullstellen & Vielfachheit
        ML.plotFunction(ctx, vp, evalRoots, theme.fn, { width: 3.2 });

        // y-Achsenabschnitt markieren
        const y0Val = evalRoots(0);
        if (y0Val >= vp.yMin && y0Val <= vp.yMax) {
          const y0Px = vp.toPx(0, y0Val);
          ctx.fillStyle = theme.violet;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(y0Px.x, y0Px.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, y0Px.x + 48, y0Px.y, `y₀ = ${ML.fmt(y0Val, 2)}`, theme, theme.violet);
        }

        // Vielfachheits-Badges für verschmolzene Nullstellen
        const info = analyzeRoots();
        for (const g of info.groups) {
          if (g.mult >= 2) {
            const gp = vp.toPx(g.x, 0);
            const txt = g.mult === 3 ? "Dreifache NST (Sattel!)" : "Doppelte NST (Berührpunkt!)";
            ML.drawPillLabel(ctx, gp.x, gp.y - 36, txt, theme, g.mult === 3 ? theme.rose : theme.amber);
          }
        }

        // 3 ziehbare Nullstellen auf der x-Achse
        const cols = [theme.emerald, theme.amber, theme.fn2];
        handles.forEach((hd, i) => {
          ML.drawHandle(ctx, hd.x, hd.y, cols[i], theme, {
            radius: 8.5,
            hovered: state.hoverKeys.has(hd.id),
            grabbed: state.pointerGrab === hd.id || state.handGrab[0] === hd.id || state.handGrab[1] === hd.id,
            label: `N${i + 1} = ${ML.fmt(state.roots[i], 1)}`,
            labelDy: i === 1 ? -24 : 24
          });
        });
      }

      ML.drawCanvasSlider(ctx, sliderA, theme, {
        hovered: state.hoverKeys.has("slA"),
        grabbed: state.pointerGrab === "slA" || state.handGrab[0] === "slA" || state.handGrab[1] === "slA"
      });
    },

    getHudData() {
      if (state.view === "transform") {
        const even = state.deg % 2 === 0;
        const sym = Math.abs(state.d) < 0.04
          ? (even ? "Achsensym. (y-Achse)" : Math.abs(state.e) < 0.04 ? "Punktsym. (0|0)" : `Punktsym. zu (0|${ML.fmt(state.e, 1)})`)
          : (even ? `Sym. zur Achse x=${ML.fmt(state.d, 1)}` : `Punktsym. zu S(${ML.fmt(state.d, 1)}|${ML.fmt(state.e, 1)})`);
        const rightEnd = state.a > 0 ? "+∞" : "−∞";
        const leftEnd = even ? rightEnd : (state.a > 0 ? "−∞" : "+∞");
        return {
          topic: `Jg. 10 · Potenzfunktion (Grad ${state.deg})`,
          grade: "Jahrgang 10 (Sek I)",
          formula: formatPolyFormula(),
          metrics: [
            { label: even ? "Scheitelpunkt S" : "Zentrum S", value: `(${ML.fmt(state.d, 1)} | ${ML.fmt(state.e, 1)})` },
            { label: "Streckfaktor a", value: `${ML.fmt(state.a, 2)} ${state.a < 0 ? "(gespiegelt)" : ""}` },
            { label: "Symmetrie", value: sym },
            { label: "Globalverhalten", value: `−∞→${leftEnd} · +∞→${rightEnd}` }
          ],
          note: "Ziehe S(d|e) direkt auf dem Graphen — beachte das Minuszeichen in (x − d) bei Rechtsverschiebung!"
        };
      }
      const info = analyzeRoots();
      const multText = info.kind === "triple" ? "1× dreifach (Sattel)" : info.kind === "double" ? "1× doppelt (Berührpunkt) + 1× einfach" : "3× einfach (3 Schnitte)";
      return {
        topic: "Jg. 10 · Linearfaktorform & Nullstellen",
        grade: "Jahrgang 10 (Sek I)",
        formula: formatPolyFormula(),
        metrics: [
          { label: "Ausmultipliziert", value: formatExpandedRoots() },
          { label: "Nullstellen-Typ", value: multText },
          { label: "y-Achsenabschnitt", value: `f(0) = ${ML.fmt(evalRoots(0), 2)}` },
          { label: "Globalverhalten", value: state.rA > 0 ? "von −∞ nach +∞" : "von +∞ nach −∞" }
        ],
        note: "Schiebe N₁ und N₂ aufeinander: Aus zwei Schnittpunkten wird ein Berührpunkt (doppelte Nullstelle)!"
      };
    },

    getLiveExplanation() {
      if (state.view === "transform") {
        const dirX = Math.abs(state.d) < 0.04 ? "nicht verschoben" : state.d > 0 ? `um ${ML.fmt(state.d, 1)} nach rechts` : `um ${ML.fmt(-state.d, 1)} nach links`;
        const dirY = Math.abs(state.e) < 0.04 ? "" : state.e > 0 ? ` und ${ML.fmt(state.e, 1)} nach oben` : ` und ${ML.fmt(-state.e, 1)} nach unten`;
        const shape = Math.abs(state.a) > 1.05 ? "gestreckt (schmaler)" : Math.abs(state.a) < 0.95 ? "gestaucht (breiter)" : "unverändert";
        return `Der Graph von x${state.deg === 2 ? "²" : state.deg === 3 ? "³" : "⁴"} ist ${dirX}${dirY} verschoben, mit |a| = ${ML.fmt(Math.abs(state.a), 2)} ${shape}${state.a < 0 ? " und an der x-Achse gespiegelt" : ""}.`;
      }
      const info = analyzeRoots();
      if (info.kind === "triple") return "Alle 3 Nullstellen liegen auf demselben Punkt: Es entsteht eine dreifache Nullstelle (Sattelstelle mit Vorzeichenwechsel)!";
      if (info.kind === "double") return "Zwei Nullstellen fallen zusammen: An dieser doppelten Nullstelle berührt der Graph die x-Achse nur, ohne das Vorzeichen zu wechseln!";
      return `3 verschiedene einfache Nullstellen (${state.roots.map((r) => ML.fmt(r, 1)).join("; ")}): An jeder einfachen Nullstelle schneidet der Graph die x-Achse mit Vorzeichenwechsel.`;
    },

    onPointerDown(x, y) {
      const { vp, sliderA } = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.hitTestSlider(pt, sliderA, 22)) {
        state.pointerGrab = "slA";
        this.onPointerMove(x, y);
        return true;
      }
      const handles = getHandles(vp);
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
      const { vp, sliderA } = getLayout(state.width, state.height);
      if (state.pointerGrab === "slA") {
        let v = ML.sliderValueFromX(x, sliderA);
        if (Math.abs(v) < 0.08) v = v >= 0 ? 0.1 : -0.1;
        if (state.view === "transform") state.a = v;
        else state.rA = v;
      } else if (state.pointerGrab === "vertex") {
        const mp = vp.toMath(x, y);
        state.d = snapZero(ML.clamp(mp.x, -3.5, 3.5), 0.12);
        state.e = snapZero(ML.clamp(mp.y, -3.2, 3.5), 0.12);
      } else if (state.pointerGrab === "stretch") {
        const mp = vp.toMath(x, y);
        let na = ML.clamp(mp.y - state.e, -2.0, 2.0);
        if (Math.abs(na) < 0.1) na = na >= 0 ? 0.1 : -0.1;
        state.a = Math.round(na * 20) / 20;
      } else if (state.pointerGrab.startsWith("r")) {
        const idx = parseInt(state.pointerGrab.slice(1), 10);
        let rx = ML.clamp(vp.toMathX(x), -4.0, 4.0);
        for (let j = 0; j < 3; j++) {
          if (j !== idx && Math.abs(rx - state.roots[j]) < 0.22) rx = state.roots[j];
        }
        state.roots[idx] = Math.round(rx * 10) / 10;
      }
    },

    onPointerUp() { state.pointerGrab = null; },

    onWheel(deltaY) {
      const step = -Math.sign(deltaY) * 0.1;
      if (state.view === "transform") {
        let na = ML.clamp(Math.round((state.a + step) * 20) / 20, -2.0, 2.0);
        if (Math.abs(na) < 0.08) na = na >= 0 ? 0.1 : -0.1;
        state.a = na;
      } else {
        let na = ML.clamp(Math.round((state.rA + step * 0.5) * 20) / 20, -1.0, 1.0);
        if (Math.abs(na) < 0.08) na = na >= 0 ? 0.1 : -0.1;
        state.rA = na;
      }
    }
  };

  ML.modules["jg10-poly"] = jg10PolyModule;
})(window);
