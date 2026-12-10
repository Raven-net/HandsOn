/* ============================================================================
 * Modul 5.2: Trassierung (C⁰, C¹, C²) & Steckbriefaufgaben (Q-Phase eA / LK)
 * - Modus Trassierung: Übergang zwischen zwei Geraden in A & B (per Pinch ziehbar!)
 *   Vergleich C⁰ (Knick), C¹ (knickfrei, Krümmungssprung) & C² (krümmungsruckfrei)
 *   mit synchronem f'(x)- und f''(x)-Monitor!
 * - Modus Steckbrief: Hochpunkt H & Tiefpunkt T per Pinch frei setzen → LGS 4×4
 *   löst das eindeutige Polynom 3. Grades in Echtzeit!
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    mode: "trass",     // "trass" | "steckbrief"
    smoothness: 2,     // 0 = C0 (Grad 1), 1 = C1 (Grad 3), 2 = C2 (Grad 5)
    // Trassierung: Linke Gerade bis A(xA, yA) mit Steigung mA, rechte ab B(xB, yB) mit mB
    xA: -2.0,
    yA: -1.0,
    mA: 0.0,
    xB: 2.0,
    yB: 1.4,
    mB: 0.4,
    // Steckbrief: Hochpunkt H & Tiefpunkt T für Grad 3
    hx: -1.2,
    hy: 2.0,
    tx: 1.4,
    ty: -1.4,
    showSubGraph: true,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function solveTrassPoly() {
    const x0 = state.xA, y0 = state.yA, m0 = state.mA;
    const x1 = state.xB, y1 = state.yB, m1 = state.mB;
    const L = Math.max(0.4, x1 - x0);

    // Normierte Koordinate u = (x - x0) / L in [0, 1] für perfekte numerische Stabilität!
    // p(u) = sum c_k u^k, p'(u) = L*f'(x), p''(u) = L^2*f''(x)
    let coeffsU;
    if (state.smoothness === 0) {
      // C0: linear p(0)=y0, p(1)=y1
      coeffsU = [y0, y1 - y0];
    } else if (state.smoothness === 1) {
      // C1: kubisch Hermite: p(0)=y0, p'(0)=m0*L, p(1)=y1, p'(1)=m1*L
      const A = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [1, 1, 1, 1],
        [0, 1, 2, 3]
      ];
      coeffsU = ML.solveLinearSystem(A, [y0, m0 * L, y1, m1 * L]) || [y0, y1 - y0, 0, 0];
    } else {
      // C2: Grad 5: p(0)=y0, p'(0)=m0*L, p''(0)=0, p(1)=y1, p'(1)=m1*L, p''(1)=0
      const A = [
        [1, 0, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0],
        [0, 0, 2, 0, 0, 0],
        [1, 1, 1, 1, 1, 1],
        [0, 1, 2, 3, 4, 5],
        [0, 0, 2, 6, 12, 20]
      ];
      coeffsU = ML.solveLinearSystem(A, [y0, m0 * L, 0, y1, m1 * L, 0]) || [y0, y1 - y0, 0, 0, 0, 0];
    }

    const evalPiece = (x) => {
      if (x <= x0) return y0 + m0 * (x - x0);
      if (x >= x1) return y1 + m1 * (x - x1);
      const u = (x - x0) / L;
      let val = 0, up = 1;
      for (let k = 0; k < coeffsU.length; k++) { val += coeffsU[k] * up; up *= u; }
      return val;
    };

    const evalDeriv = (x) => {
      if (x < x0) return m0;
      if (x > x1) return m1;
      const u = (x - x0) / L;
      let val = 0, up = 1;
      for (let k = 1; k < coeffsU.length; k++) { val += k * coeffsU[k] * up; up *= u; }
      return val / L;
    };

    const evalDeriv2 = (x) => {
      if (x < x0 || x > x1) return 0;
      const u = (x - x0) / L;
      let val = 0, up = 1;
      for (let k = 2; k < coeffsU.length; k++) { val += k * (k - 1) * coeffsU[k] * up; up *= u; }
      return val / (L * L);
    };

    return { evalPiece, evalDeriv, evalDeriv2, coeffsU, L };
  }

  function solveSteckbrief() {
    const x1 = state.hx, y1 = state.hy;
    const x2 = state.tx, y2 = state.ty;
    // f(x) = a x^3 + b x^2 + c x + d
    const A = [
      [x1 ** 3, x1 ** 2, x1, 1],
      [3 * x1 ** 2, 2 * x1, 1, 0],
      [x2 ** 3, x2 ** 2, x2, 1],
      [3 * x2 ** 2, 2 * x2, 1, 0]
    ];
    const sol = ML.solveLinearSystem(A, [y1, 0, y2, 0]);
    if (!sol) return null;
    const [a, b, c, d] = sol;
    return {
      a, b, c, d,
      f: (x) => a * x ** 3 + b * x ** 2 + c * x + d,
      df: (x) => 3 * a * x ** 2 + 2 * b * x + c,
      d2f: (x) => 6 * a * x + 2 * b,
      xw: -b / (3 * a),
      yw: a * (-b / (3 * a)) ** 3 + b * (-b / (3 * a)) ** 2 + c * (-b / (3 * a)) + d
    };
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.xA = -2.0; state.yA = -1.0; state.mA = 0.0;
    state.xB = 2.0; state.yB = 1.4; state.mB = 0.4;
    state.hx = -1.2; state.hy = 2.0;
    state.tx = 1.4; state.ty = -1.4;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 124;
    const totalH = Math.max(270, h - topY - 134);
    const totalW = Math.max(320, rightLimit - leftX);
    const xMin = -4.2, xMax = 4.2;

    let vpMain, vpSub;
    if (state.showSubGraph) {
      const gap = 12;
      const h1 = Math.round((totalH - gap) * 0.60);
      const h2 = totalH - gap - h1;
      vpMain = ML.createViewport({ x: leftX, y: topY, w: totalW, h: h1 }, xMin, xMax, -3.2, 3.4);
      vpSub = ML.createViewport({ x: leftX, y: topY + h1 + gap, w: totalW, h: h2 }, xMin, xMax, -3.2, 3.2);
    } else {
      vpMain = ML.createViewport({ x: leftX, y: topY, w: totalW, h: totalH }, xMin, xMax, -3.4, 3.6);
      vpSub = null;
    }

    const p1 = state.mode === "trass" ? vpMain.toPx(state.xA, state.yA) : vpMain.toPx(state.hx, state.hy);
    const p2 = state.mode === "trass" ? vpMain.toPx(state.xB, state.yB) : vpMain.toPx(state.tx, state.ty);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const gapS = 44;
    const sw = Math.min(255, Math.max(120, (availW - gapS) * 0.5));
    const sliderY = Math.min(h - 54, topY + totalH + 74);

    const sliders = state.mode === "trass"
      ? [
          { id: "slMA", x: sliderStart, y: sliderY, w: sw, min: -1.5, max: 1.5, value: state.mA, label: "Anschluss-Steigung m_A", valueText: `m_A = ${ML.fmt(state.mA, 2)}`, color: "#fbbf24" },
          { id: "slMB", x: sliderStart + sw + gapS, y: sliderY, w: sw, min: -1.5, max: 1.5, value: state.mB, label: "Anschluss-Steigung m_B", valueText: `m_B = ${ML.fmt(state.mB, 2)}`, color: "#34d399" }
        ]
      : [];

    return { vpMain, vpSub, p1, p2, sliders };
  }

  const reconstructionModule = {
    id: "reconstruction",
    name: "Trassierung & Steckbrief",
    grade: "Q-Phase (eA / LK)",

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
      if (state.mode === "trass") {
        return [
          { key: "Pinch auf A / B", val: "Anschlusspunkte der Trasse frei verschieben" },
          { key: "Pinch auf Regler", val: "Steigungen m_A & m_B der Straßen ändern" },
          { key: "Pinch oben", val: "C⁰ (Knick) · C¹ (knickfrei) · C² (ruckfrei)" }
        ];
      }
      return [
        { key: "Pinch auf H / T", val: "Hoch- & Tiefpunkt ziehen → LGS löst f(x) live!" },
        { key: "Pinch oben", val: "Zwischen Trassierung & Steckbrief wechseln" },
        { key: "Blick nach unten", val: "f′(x) = 0 exakt an H & T, f″(x) = 0 bei W" }
      ];
    },

    getDockItems() {
      const items = [
        { id: "rc-trass", label: "Trassierung", active: state.mode === "trass", action: () => { state.mode = "trass"; } },
        { id: "rc-steck", label: "Steckbrief (Grad 3)", active: state.mode === "steckbrief", action: () => { state.mode = "steckbrief"; } },
        { sep: true }
      ];

      if (state.mode === "trass") {
        items.push(
          { id: "rc-c0", label: "C⁰ (Knick)", active: state.smoothness === 0, action: () => { state.smoothness = 0; } },
          { id: "rc-c1", label: "C¹ (Knickfrei)", active: state.smoothness === 1, action: () => { state.smoothness = 1; } },
          { id: "rc-c2", label: "C² (Ruckfrei)", active: state.smoothness === 2, action: () => { state.smoothness = 2; } }
        );
      }
      items.push(
        { id: "rc-sub", label: "f′ & f″ prüfen", active: state.showSubGraph, action: () => { state.showSubGraph = !state.showSubGraph; } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      );
      return items;
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const { vpMain, p1, p2, sliders } = lay;

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (ML.dist2D(hand.pinchPos, p1) < 44) {
              state.hoverKeys.add("p1");
              hand.roleTag = state.mode === "trass" ? "Pinch · Punkt A" : "Pinch · Punkt H";
              hand.roleColor = theme.amber;
            } else if (ML.dist2D(hand.pinchPos, p2) < 44) {
              state.hoverKeys.add("p2");
              hand.roleTag = state.mode === "trass" ? "Pinch · Punkt B" : "Pinch · Punkt T";
              hand.roleColor = theme.emerald;
            } else {
              for (const sl of sliders) {
                if (ML.hitTestSlider(hand.pinchPos, sl)) {
                  state.hoverKeys.add(sl.id);
                  hand.roleTag = sl.label;
                  hand.roleColor = sl.color;
                  break;
                }
              }
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          if (ML.dist2D(hand.pinchPos, p1) < 56) state.handGrab[s] = "p1";
          else if (ML.dist2D(hand.pinchPos, p2) < 56) state.handGrab[s] = "p2";
          else {
            for (const sl of sliders) {
              if (ML.hitTestSlider(hand.pinchPos, sl, 30)) { state.handGrab[s] = sl.id; break; }
            }
          }
        }

        const g = state.handGrab[s];
        if (g === "p1") {
          const mp = vpMain.toMath(hand.pinchPos.x, hand.pinchPos.y);
          if (state.mode === "trass") {
            state.xA = ML.clamp(mp.x, -3.5, state.xB - 0.8);
            state.yA = ML.clamp(mp.y, -2.6, 2.6);
            hand.roleTag = `A(${ML.fmt(state.xA, 1)} | ${ML.fmt(state.yA, 1)})`;
          } else {
            state.hx = ML.clamp(mp.x, -3.4, state.tx - 0.7);
            state.hy = ML.clamp(mp.y, -2.5, 2.8);
            hand.roleTag = `H(${ML.fmt(state.hx, 1)} | ${ML.fmt(state.hy, 1)})`;
          }
          hand.roleColor = theme.amber;
        } else if (g === "p2") {
          const mp = vpMain.toMath(hand.pinchPos.x, hand.pinchPos.y);
          if (state.mode === "trass") {
            state.xB = ML.clamp(mp.x, state.xA + 0.8, 3.5);
            state.yB = ML.clamp(mp.y, -2.6, 2.6);
            hand.roleTag = `B(${ML.fmt(state.xB, 1)} | ${ML.fmt(state.yB, 1)})`;
          } else {
            state.tx = ML.clamp(mp.x, state.hx + 0.7, 3.4);
            state.ty = ML.clamp(mp.y, -2.6, 2.6);
            hand.roleTag = `T(${ML.fmt(state.tx, 1)} | ${ML.fmt(state.ty, 1)})`;
          }
          hand.roleColor = theme.emerald;
        } else {
          const sl = sliders.find((x) => x.id === g);
          if (sl) {
            let val = ML.sliderValueFromX(hand.pinchPos.x, sl);
            if (Math.abs(val) < 0.06) val = 0;
            if (g === "slMA") state.mA = val;
            else if (g === "slMB") state.mB = val;
            hand.roleTag = sl.valueText;
            hand.roleColor = sl.color;
          }
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vpMain, vpSub, p1, p2, sliders } = lay;

      if (state.mode === "trass") {
        const tr = solveTrassPoly();
        const cLabel = state.smoothness === 0 ? "C⁰ (stetig · Grad 1 · Knick!)" : state.smoothness === 1 ? "C¹ (knickfrei · Grad 3 · Krümmungssprung)" : "C² (krümmungsruckfrei · Grad 5)";
        ML.drawCoordSystem(ctx, vpMain, theme, { title: `Trassierung: ${cLabel}` });

        // Äußere bestehende Geraden (gedämpft orange)
        ML.plotFunction(ctx, vpMain, (x) => state.yA + state.mA * (x - state.xA), theme.fn2, { width: 3.0, xTo: state.xA });
        ML.plotFunction(ctx, vpMain, (x) => state.yB + state.mB * (x - state.xB), theme.fn2, { width: 3.0, xFrom: state.xB });

        // Übergangspolynom zwischen A und B (kräftig cyan)
        ML.plotFunction(ctx, vpMain, tr.evalPiece, theme.fn, { width: 3.6, xFrom: state.xA, xTo: state.xB });

        // Unteres Prüfdiagramm: f'(x) (grün) und f''(x) (violett) — Sprünge werden sofort sichtbar!
        if (state.showSubGraph && vpSub) {
          ML.drawCoordSystem(ctx, vpSub, theme, {
            title: "Anschluss-Prüfung: Steigung f′(x) [grün] & Krümmung f″(x) [violett]",
            yLabel: "f′, f″"
          });
          // Links & rechts separat plotten damit echte Sprünge sauber als Lücke/Sprung sichtbar sind
          for (const [xF, xT] of [[-4.2, state.xA - 0.01], [state.xA + 0.01, state.xB - 0.01], [state.xB + 0.01, 4.2]]) {
            ML.plotFunction(ctx, vpSub, tr.evalDeriv, theme.deriv1, { width: 2.4, xFrom: xF, xTo: xT });
            ML.plotFunction(ctx, vpSub, tr.evalDeriv2, theme.deriv2, { width: 2.2, dashed: true, xFrom: xF, xTo: xT });
          }

          // Sprungstellen an xA und xB markieren
          ML.clipViewport(ctx, vpSub, () => {
            for (const xJ of [state.xA, state.xB]) {
              const px = vpSub.toPxX(xJ);
              ctx.strokeStyle = ML.hexToRgba(theme.textDim, 0.38);
              ctx.lineWidth = 1.2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(px, vpSub.box.y);
              ctx.lineTo(px, vpSub.box.y + vpSub.box.h);
              ctx.stroke();
              ctx.setLineDash([]);
            }
            const statusTxt =
              state.smoothness === 0
                ? "Sprung in f′(x) an A & B → Knick!"
                : state.smoothness === 1
                  ? "f′(x) stetig, aber Sprung in f″(x) → Lenkradruck!"
                  : "f, f′ und f″ komplett stetig → ruckfrei (C²)!";
            const statusCol = state.smoothness === 0 ? theme.rose : state.smoothness === 1 ? theme.amber : theme.emerald;
            ML.drawPillLabel(ctx, vpSub.box.x + vpSub.box.w * 0.5, vpSub.box.y + 38, statusTxt, theme, statusCol);
          });
        }

        ML.drawHandle(ctx, p1.x, p1.y, theme.amber, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("p1"),
          grabbed: state.handGrab[0] === "p1" || state.handGrab[1] === "p1" || state.pointerGrab === "p1",
          label: `A(${ML.fmt(state.xA, 1)} | ${ML.fmt(state.yA, 1)})`,
          labelDy: -22
        });
        ML.drawHandle(ctx, p2.x, p2.y, theme.emerald, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("p2"),
          grabbed: state.handGrab[0] === "p2" || state.handGrab[1] === "p2" || state.pointerGrab === "p2",
          label: `B(${ML.fmt(state.xB, 1)} | ${ML.fmt(state.yB, 1)})`,
          labelDy: -22
        });
      } else {
        // Steckbriefaufgabe (Polynom Grad 3 aus H und T)
        const sb = solveSteckbrief();
        const term = sb
          ? `f(x) = ${ML.fmt(sb.a, 2)}x³ ${ML.fmtSigned(sb.b, 2)}x² ${ML.fmtSigned(sb.c, 2)}x ${ML.fmtSigned(sb.d, 2)}`
          : "Keine eindeutige Lösung (x_H = x_T)";
        ML.drawCoordSystem(ctx, vpMain, theme, { title: `Steckbrief-Rekonstruktion (4×4 LGS):  ${term}` });

        if (sb) {
          ML.plotFunction(ctx, vpMain, sb.f, theme.fn, { width: 3.2 });

          // Waagerechte Tangenten an H & T
          ML.plotFunction(ctx, vpMain, () => state.hy, theme.amber, { width: 1.8, dashed: true, xFrom: state.hx - 0.85, xTo: state.hx + 0.85 });
          ML.plotFunction(ctx, vpMain, () => state.ty, theme.emerald, { width: 1.8, dashed: true, xFrom: state.tx - 0.85, xTo: state.tx + 0.85 });

          // Wendepunkt exakt in der Mitte zwischen H & T!
          ML.clipViewport(ctx, vpMain, () => {
            const wp = vpMain.toPx(sb.xw, sb.yw);
            ctx.fillStyle = theme.violet;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ML.drawPillLabel(ctx, wp.x, wp.y - 20, `W(${ML.fmt(sb.xw, 2)} | ${ML.fmt(sb.yw, 2)})`, theme, theme.violet);
          });

          if (state.showSubGraph && vpSub) {
            ML.drawCoordSystem(ctx, vpSub, theme, { title: "Bedingungen erfüllt: f′(x_H) = 0, f′(x_T) = 0 & f″(x_W) = 0", yLabel: "f′, f″" });
            ML.plotFunction(ctx, vpSub, sb.df, theme.deriv1, { width: 2.5 });
            ML.plotFunction(ctx, vpSub, sb.d2f, theme.deriv2, { width: 2.0, dashed: true });
          }
        }

        ML.drawHandle(ctx, p1.x, p1.y, theme.amber, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("p1"),
          grabbed: state.handGrab[0] === "p1" || state.handGrab[1] === "p1" || state.pointerGrab === "p1",
          label: `E₁(${ML.fmt(state.hx, 1)} | ${ML.fmt(state.hy, 1)})`,
          labelDy: -22
        });
        ML.drawHandle(ctx, p2.x, p2.y, theme.emerald, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("p2"),
          grabbed: state.handGrab[0] === "p2" || state.handGrab[1] === "p2" || state.pointerGrab === "p2",
          label: `E₂(${ML.fmt(state.tx, 1)} | ${ML.fmt(state.ty, 1)})`,
          labelDy: 22
        });
      }

      for (const sl of sliders) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.handGrab[0] === sl.id || state.handGrab[1] === sl.id || state.pointerGrab === sl.id
        });
      }
    },

    getHudData() {
      if (state.mode === "trass") {
        const tr = solveTrassPoly();
        const deg = state.smoothness === 0 ? 1 : state.smoothness === 1 ? 3 : 5;
        const conds = state.smoothness === 0 ? 2 : state.smoothness === 1 ? 4 : 6;
        const jumpD2A = Math.abs(tr.evalDeriv2(state.xA + 0.002));
        return {
          topic: `Trassierung (C${state.smoothness === 0 ? "⁰" : state.smoothness === 1 ? "¹" : "²"})`,
          grade: "Q-Phase (eA / LK)",
          formula: `Polynom Grad ${deg}  ←  ${conds} Gleichungen im LGS`,
          metrics: [
            { label: "Stetig (C⁰)", value: "✓ f(A), f(B)" },
            { label: "Knickfrei (C¹)", value: state.smoothness >= 1 ? "✓ f′ stetig" : "✗ Knick!" },
            { label: "Ruckfrei (C²)", value: state.smoothness >= 2 ? "✓ f″ = 0" : `✗ Δf″ = ${ML.fmt(jumpD2A, 2)}` },
            { label: "Übergangslänge", value: `${ML.fmt(state.xB - state.xA, 2)} LE` }
          ],
          note: "Schalte oben zwischen C⁰, C¹ und C² um und beobachte im unteren Graphen, wie zuerst der Sprung in f′ und dann der Sprung in f″ verschwindet!"
        };
      }
      const sb = solveSteckbrief();
      return {
        topic: "Steckbriefaufgabe (Grad 3)",
        grade: "Q-Phase (eA)",
        formula: "f(x) = a·x³ + b·x² + c·x + d  (4 Bedingungen)",
        metrics: sb
          ? [
              { label: "Koeff. a (·x³)", value: ML.fmt(sb.a, 3) },
              { label: "Koeff. b (·x²)", value: ML.fmt(sb.b, 3) },
              { label: "Koeff. c (·x)", value: ML.fmt(sb.c, 3) },
              { label: "Koeff. d", value: ML.fmt(sb.d, 3) }
            ]
          : [
              { label: "Status", value: "x₁ ≠ x₂ nötig" },
              { label: "LGS", value: "singulär" },
              { label: "—", value: "—" },
              { label: "—", value: "—" }
            ],
        note: "Zwei vorgegebene Extrempunkte liefern 4 Gleichungen (2× Wert, 2× Steigung 0) — der Wendepunkt liegt stets exakt in der Mitte!"
      };
    },

    getLiveExplanation() {
      if (state.mode === "trass") {
        if (state.smoothness === 0) return `C⁰-Trassierung (2 Bedingungen): Gerade verbindet A und B stetig, aber die Steigung f′ springt abrupt → deutlicher Knick!`;
        if (state.smoothness === 1) return `C¹-Trassierung (4 Bedingungen, Grad 3): Kein Knick mehr, aber an A und B springt die Krümmung f″ von 0 auf einen Wert ≠ 0 (Lenkradruck).`;
        return `C²-Trassierung (6 Bedingungen, Grad 5): f, f′ und f″ stimmen an A und B exakt mit den Geraden überein — krümmungsruckfreier Übergang!`;
      }
      const sb = solveSteckbrief();
      if (!sb) return "Schiebe E₁ und E₂ horizontal auseinander, damit das 4×4-Gleichungssystem eindeutig lösbar ist.";
      return `Eindeutige Rekonstruktion aus E₁(${ML.fmt(state.hx, 1)}|${ML.fmt(state.hy, 1)}) und E₂(${ML.fmt(state.tx, 1)}|${ML.fmt(state.ty, 1)}): f(x) = ${ML.fmt(sb.a, 2)}x³ ${ML.fmtSigned(sb.b, 2)}x² ${ML.fmtSigned(sb.c, 2)}x ${ML.fmtSigned(sb.d, 2)}.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.dist2D(pt, lay.p1) < 36) { state.pointerGrab = "p1"; this.onPointerMove(x, y); return true; }
      if (ML.dist2D(pt, lay.p2) < 36) { state.pointerGrab = "p2"; this.onPointerMove(x, y); return true; }
      for (const sl of lay.sliders) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "p1") {
        const mp = lay.vpMain.toMath(x, y);
        if (state.mode === "trass") {
          state.xA = ML.clamp(mp.x, -3.5, state.xB - 0.8);
          state.yA = ML.clamp(mp.y, -2.6, 2.6);
        } else {
          state.hx = ML.clamp(mp.x, -3.4, state.tx - 0.7);
          state.hy = ML.clamp(mp.y, -2.5, 2.8);
        }
      } else if (state.pointerGrab === "p2") {
        const mp = lay.vpMain.toMath(x, y);
        if (state.mode === "trass") {
          state.xB = ML.clamp(mp.x, state.xA + 0.8, 3.5);
          state.yB = ML.clamp(mp.y, -2.6, 2.6);
        } else {
          state.tx = ML.clamp(mp.x, state.hx + 0.7, 3.4);
          state.ty = ML.clamp(mp.y, -2.6, 2.6);
        }
      } else {
        const sl = lay.sliders.find((s) => s.id === state.pointerGrab);
        if (!sl) return;
        let val = ML.sliderValueFromX(x, sl);
        if (Math.abs(val) < 0.06) val = 0;
        if (sl.id === "slMA") state.mA = val;
        else if (sl.id === "slMB") state.mB = val;
      }
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  ML.modules.reconstruction = reconstructionModule;
})(window);
