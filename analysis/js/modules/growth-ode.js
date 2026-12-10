/* ============================================================================
 * Modul 5.1: Wachstumsmodelle & Differentialgleichungen (Q-Phase eA / LK)
 * - Exponentielles, Beschränktes & Logistisches Wachstum im direkten Vergleich
 * - Interaktives Richtungsfeld (Slope Field) der DGL f'(t) = G(f(t))
 * - Direkte Pinch-Handles für Anfangswert f₀ (y-Achse) & Sättigungsgrenze S
 * - Wendepunkt W bei S/2 (logistisch) & optionale Wachstumsrate f'(t)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const state = {
    model: "logistic", // "exp" | "bounded" | "logistic"
    f0: 1.0,
    satS: 8.5,
    k: 0.45,
    showSlopeField: true,
    showRate: true,
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function evalODE(y) {
    if (state.model === "exp") return state.k * y;
    if (state.model === "bounded") return state.k * (state.satS - y);
    // Logistisch: f'(t) = (k / S) * y * (S - y)  (skaliert sodass k direkt im Bereich 0,1..1,2 anschaulich bleibt!)
    return (state.k / Math.max(0.5, state.satS)) * y * (state.satS - y);
  }

  function evalSolution(t) {
    if (state.model === "exp") {
      return state.f0 * Math.exp(state.k * t);
    }
    if (state.model === "bounded") {
      return state.satS - (state.satS - state.f0) * Math.exp(-state.k * t);
    }
    // Logistisch mit r = k (= k_eff * S): f(t) = S*f0 / (f0 + (S - f0)*e^(-k*t))
    const denom = state.f0 + (state.satS - state.f0) * Math.exp(-state.k * t);
    if (Math.abs(denom) < 1e-6) return NaN;
    return (state.satS * state.f0) / denom;
  }

  function getInflectionT() {
    if (state.model !== "logistic") return null;
    if (state.f0 <= 0.05 || state.f0 >= state.satS - 0.1 || state.k <= 0.01) return null;
    // f(tW) = S/2  =>  e^(-k*tW) = f0 / (S - f0)  =>  tW = ln((S - f0)/f0) / k
    const tw = Math.log((state.satS - state.f0) / state.f0) / state.k;
    return tw >= 0 ? tw : null;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    state.f0 = state.model === "exp" ? 1.2 : 1.0;
    state.satS = 8.5;
    state.k = state.model === "exp" ? 0.22 : 0.45;
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 126;
    const graphH = Math.max(260, h - topY - 134);
    const graphW = Math.max(320, rightLimit - leftX);
    const vp = ML.createViewport({ x: leftX, y: topY, w: graphW, h: graphH }, -0.6, 12.5, -0.8, 12.2);

    const f0Px = vp.toPx(0, state.f0);
    const satPx = vp.toPx(10.8, state.satS);

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(240, rightLimit - sliderStart - 16);
    const gap = 42;
    const sw = Math.min(260, Math.max(120, (availW - gap) * 0.5));
    const sliderY = Math.min(h - 54, topY + graphH + 74);

    const sliderK = {
      id: "slK",
      x: sliderStart,
      y: sliderY,
      w: sw,
      min: state.model === "exp" ? -0.45 : 0.08,
      max: state.model === "exp" ? 0.55 : 1.15,
      value: state.k,
      label: state.model === "exp" ? "Wachstumskonstante k" : "Wachstumsrate k",
      valueText: `k = ${ML.fmt(state.k, 2)}`,
      color: "#fbbf24"
    };

    const sliderF0 = {
      id: "slF0",
      x: sliderStart + sw + gap,
      y: sliderY,
      w: sw,
      min: 0.2,
      max: 11.2,
      value: state.f0,
      label: "Anfangsbestand f₀",
      valueText: `f₀ = ${ML.fmt(state.f0, 2)}`,
      color: "#38bdf8"
    };

    return { vp, f0Px, satPx, sliderK, sliderF0 };
  }

  const growthOdeModule = {
    id: "growth-ode",
    name: "Wachstumsmodelle & DGL",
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
      return [
        { key: "Pinch auf f₀", val: "Anfangsbestand auf y-Achse ziehen (auch > S!)" },
        { key: "Pinch auf S", val: "Sättigungsgrenze vertikal verschieben" },
        { key: "Pinch oben", val: "Modell (Exp / Beschränkt / Logistisch) & Richtungsfeld" }
      ];
    },

    getDockItems() {
      return [
        { id: "gr-exp", label: "Exponentiell", active: state.model === "exp", action: () => { state.model = "exp"; state.k = 0.22; state.f0 = 1.2; } },
        { id: "gr-bnd", label: "Beschränkt", active: state.model === "bounded", action: () => { state.model = "bounded"; state.k = 0.35; state.f0 = 1.0; } },
        { id: "gr-log", label: "Logistisch (eA)", active: state.model === "logistic", action: () => { state.model = "logistic"; state.k = 0.55; state.f0 = 0.8; } },
        { sep: true },
        { id: "gr-sf", label: "Richtungsfeld", active: state.showSlopeField, action: () => { state.showSlopeField = !state.showSlopeField; } },
        { id: "gr-rate", label: "Rate f′(t)", active: state.showRate, action: () => { state.showRate = !state.showRate; } },
        { sep: true },
        { id: "reset", label: "Reset", active: false, action: (w, h) => resetMod(w, h) }
      ];
    },

    update(dt, hands, w, h, frozen, theme) {
      state.width = w;
      state.height = h;
      state.hoverKeys.clear();
      if (frozen) return;

      const lay = getLayout(w, h);
      const { vp, f0Px, satPx, sliderK, sliderF0 } = lay;
      const hasSat = state.model !== "exp";

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (ML.dist2D(hand.pinchPos, f0Px) < 44) {
              state.hoverKeys.add("f0");
              hand.roleTag = "Pinch · Anfangswert f₀";
              hand.roleColor = theme.fn;
            } else if (hasSat && ML.dist2D(hand.pinchPos, satPx) < 46) {
              state.hoverKeys.add("sat");
              hand.roleTag = "Pinch · Grenze S";
              hand.roleColor = theme.amber;
            } else if (ML.hitTestSlider(hand.pinchPos, sliderK)) {
              state.hoverKeys.add("slK");
              hand.roleTag = sliderK.label;
              hand.roleColor = sliderK.color;
            } else if (ML.hitTestSlider(hand.pinchPos, sliderF0)) {
              state.hoverKeys.add("slF0");
              hand.roleTag = sliderF0.label;
              hand.roleColor = sliderF0.color;
            }
          }
          continue;
        }

        if (!state.handGrab[s]) {
          if (ML.dist2D(hand.pinchPos, f0Px) < 56) state.handGrab[s] = "f0";
          else if (hasSat && ML.dist2D(hand.pinchPos, satPx) < 58) state.handGrab[s] = "sat";
          else if (ML.hitTestSlider(hand.pinchPos, sliderK, 30)) state.handGrab[s] = "slK";
          else if (ML.hitTestSlider(hand.pinchPos, sliderF0, 30)) state.handGrab[s] = "slF0";
        }

        const g = state.handGrab[s];
        if (g === "f0") {
          state.f0 = ML.clamp(vp.toMathY(hand.pinchPos.y), 0.2, 11.4);
          hand.roleTag = `f₀ = ${ML.fmt(state.f0, 2)}`;
          hand.roleColor = theme.fn;
        } else if (g === "sat") {
          state.satS = ML.clamp(vp.toMathY(hand.pinchPos.y), 2.5, 11.5);
          hand.roleTag = `S = ${ML.fmt(state.satS, 2)}`;
          hand.roleColor = theme.amber;
        } else if (g === "slK") {
          state.k = ML.sliderValueFromX(hand.pinchPos.x, sliderK);
          hand.roleTag = sliderK.valueText;
          hand.roleColor = sliderK.color;
        } else if (g === "slF0") {
          state.f0 = ML.sliderValueFromX(hand.pinchPos.x, sliderF0);
          hand.roleTag = sliderF0.valueText;
          hand.roleColor = sliderF0.color;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vp, f0Px, satPx, sliderK, sliderF0 } = lay;
      const hasSat = state.model !== "exp";

      const titleMap = {
        exp: `Exponentielles Wachstum: f′(t) = k · f(t)   (k = ${ML.fmt(state.k, 2)})`,
        bounded: `Beschränktes Wachstum: f′(t) = k · (S − f(t))   (S = ${ML.fmt(state.satS, 1)})`,
        logistic: `Logistisches Wachstum (eA): f′(t) = (k/S) · f(t) · (S − f(t))   (Wendepunkt bei S/2)`
      };

      ML.drawCoordSystem(ctx, vp, theme, { title: titleMap[state.model], xLabel: "t", yLabel: "f(t)" });

      // 1. Richtungsfeld der Differentialgleichung
      if (state.showSlopeField) {
        ML.clipViewport(ctx, vp, () => {
          ctx.strokeStyle = ML.hexToRgba(theme.textMuted, 0.26);
          ctx.lineWidth = 1.3;
          ctx.lineCap = "round";
          const segPx = 11;
          for (let t = 0.4; t <= 12.2; t += 0.85) {
            for (let y = 0.5; y <= 11.5; y += 0.85) {
              const slope = evalODE(y);
              if (!Number.isFinite(slope)) continue;
              const p = vp.toPx(t, y);
              const vx = vp.scaleX;
              const vy = -slope * vp.scaleY;
              const len = Math.hypot(vx, vy) || 1;
              const ux = (vx / len) * segPx * 0.5;
              const uy = (vy / len) * segPx * 0.5;
              ctx.beginPath();
              ctx.moveTo(p.x - ux, p.y - uy);
              ctx.lineTo(p.x + ux, p.y + uy);
              ctx.stroke();
            }
          }
        });
      }

      // 2. Sättigungsgrenze S & halbe Sättigung S/2 (logistisch)
      if (hasSat) {
        ML.plotFunction(ctx, vp, () => state.satS, theme.amber, { width: 2.1, dashed: true, xFrom: 0 });
        if (state.model === "logistic") {
          ML.plotFunction(ctx, vp, () => state.satS * 0.5, ML.hexToRgba(theme.violet, 0.55), { width: 1.5, dashed: true, xFrom: 0 });
          ML.clipViewport(ctx, vp, () => {
            ML.drawPillLabel(ctx, vp.toPxX(11.3), vp.toPxY(state.satS * 0.5) - 14, `S/2 = ${ML.fmt(state.satS * 0.5, 2)}`, theme, theme.violet);
          });
        }
      }

      // 3. Wachstumsrate f'(t) (gestrichelt grün)
      if (state.showRate) {
        ML.plotFunction(ctx, vp, (t) => (t >= 0 ? evalODE(evalSolution(t)) : NaN), theme.deriv1, { width: 2.2, dashed: true, xFrom: 0 });
      }

      // 4. Lösungskurve f(t)
      ML.plotFunction(ctx, vp, (t) => (t >= 0 ? evalSolution(t) : NaN), theme.fn, { width: 3.2, xFrom: 0 });

      // 5. Wendepunkt beim logistischen Wachstum
      const tW = getInflectionT();
      if (tW !== null && tW < 12.2) {
        const yW = state.satS * 0.5;
        const wPx = vp.toPx(tW, yW);
        const maxRate = evalODE(yW);
        ML.clipViewport(ctx, vp, () => {
          // Wendetangente
          ML.plotFunction(ctx, vp, (t) => yW + maxRate * (t - tW), theme.violet, { width: 2.0, xFrom: tW - 1.5, xTo: tW + 1.5 });
          ctx.fillStyle = theme.violet;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(wPx.x, wPx.y, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ML.drawPillLabel(ctx, wPx.x, wPx.y - 22, `W(${ML.fmt(tW, 2)} | ${ML.fmt(yW, 2)}) · max. Rate`, theme, theme.violet);
        });
      }

      // 6. Draggable Handles f0 und S
      ML.drawHandle(ctx, f0Px.x, f0Px.y, theme.fn, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("f0"),
        grabbed: state.handGrab[0] === "f0" || state.handGrab[1] === "f0" || state.pointerGrab === "f0",
        label: `f₀ = ${ML.fmt(state.f0, 2)}`,
        labelDx: 44,
        labelDy: 0
      });

      if (hasSat) {
        ML.drawHandle(ctx, satPx.x, satPx.y, theme.amber, theme, {
          radius: 8.5,
          hovered: state.hoverKeys.has("sat"),
          grabbed: state.handGrab[0] === "sat" || state.handGrab[1] === "sat" || state.pointerGrab === "sat",
          label: `S = ${ML.fmt(state.satS, 2)}`,
          labelDy: -22
        });
      }

      // Legende oben rechts
      ctx.save();
      ctx.font = "600 11.5px -apple-system, sans-serif";
      ctx.textAlign = "right";
      let lx = vp.box.x + vp.box.w - 14;
      const ly = vp.box.y + 20;
      const leg = [
        { col: theme.fn, txt: "— Bestand f(t)" },
        ...(state.showRate ? [{ col: theme.deriv1, txt: "-- Rate f′(t)" }] : []),
        ...(hasSat ? [{ col: theme.amber, txt: "-- Grenze S" }] : [])
      ];
      for (let i = leg.length - 1; i >= 0; i--) {
        ctx.fillStyle = leg[i].col;
        ctx.fillText(leg[i].txt, lx, ly);
        lx -= ctx.measureText(leg[i].txt).width + 14;
      }
      ctx.restore();

      ML.drawCanvasSlider(ctx, sliderK, theme, {
        hovered: state.hoverKeys.has("slK"),
        grabbed: state.handGrab[0] === "slK" || state.handGrab[1] === "slK" || state.pointerGrab === "slK"
      });
      ML.drawCanvasSlider(ctx, sliderF0, theme, {
        hovered: state.hoverKeys.has("slF0"),
        grabbed: state.handGrab[0] === "slF0" || state.handGrab[1] === "slF0" || state.pointerGrab === "slF0"
      });
    },

    getHudData() {
      const tW = getInflectionT();
      const rate0 = evalODE(state.f0);
      if (state.model === "exp") {
        const t2 = Math.abs(state.k) > 0.01 ? Math.log(2) / Math.abs(state.k) : Infinity;
        return {
          topic: "Exponentielles Wachstum",
          grade: "Q-Phase (eA)",
          formula: "f′(t) = k · f(t)   ⇒   f(t) = f₀ · e^(kt)",
          metrics: [
            { label: "Anfangswert f₀", value: ML.fmt(state.f0, 2) },
            { label: "Konstante k", value: ML.fmt(state.k, 2) },
            { label: state.k >= 0 ? "Verdoppl. T₂" : "Halbwertszeit", value: `${ML.fmt(t2, 2)}` },
            { label: "Startrate f′(0)", value: ML.fmt(rate0, 2) }
          ],
          note: "Die Wachstumsrate ist stets proportional zum aktuellen Bestand — für k > 0 wächst die Kurve unbegrenzt."
        };
      }
      if (state.model === "bounded") {
        return {
          topic: "Beschränktes Wachstum",
          grade: "Q-Phase (eA)",
          formula: "f′(t) = k·(S − f(t))  ⇒  S − (S−f₀)e^(−kt)",
          metrics: [
            { label: "Sättigung S", value: ML.fmt(state.satS, 2) },
            { label: "Anfangswert f₀", value: ML.fmt(state.f0, 2) },
            { label: "Startrate f′(0)", value: ML.fmt(rate0, 2) },
            { label: "lim (t → ∞)", value: ML.fmt(state.satS, 2) }
          ],
          note: "Die Änderungsrate ist proportional zum Sättigungsmanko (S − f(t)) — sie ist bei t = 0 am größten und fällt exponentiell gegen 0."
        };
      }
      const maxRate = (state.k * state.satS) / 4;
      return {
        topic: "Logistisches Wachstum",
        grade: "Q-Phase (eA / LK)",
        formula: "f′(t) = (k/S) · f(t) · (S − f(t))",
        metrics: [
          { label: "Sättigung S", value: ML.fmt(state.satS, 2) },
          { label: "Wendepunkt t_W", value: tW !== null ? ML.fmt(tW, 2) : "f₀ ≥ S/2" },
          { label: "Wendehöhe S/2", value: ML.fmt(state.satS * 0.5, 2) },
          { label: "Max. Rate f′_max", value: ML.fmt(maxRate, 2) }
        ],
        note: "S-förmiger Verlauf: Zuerst fast exponentiell, bei f(t_W) = S/2 maximale Wachstumsrate, danach Sättigung gegen S!"
      };
    },

    getLiveExplanation() {
      if (state.model === "logistic") {
        if (state.f0 > state.satS) {
          return `Start oberhalb der Grenze (f₀ = ${ML.fmt(state.f0, 1)} > S = ${ML.fmt(state.satS, 1)}): Weil (S − f) < 0 ist, fällt der Bestand streng monoton von oben auf die Sättigungsgrenze S.`;
        }
        const tW = getInflectionT();
        return tW !== null
          ? `Logistisches Wachstum: Bei t_W = ${ML.fmt(tW, 2)} erreicht der Bestand genau die halbe Kapazität S/2 = ${ML.fmt(state.satS * 0.5, 2)} — dort hat die grüne Rate f′(t) ihr Maximum!`
          : `Da f₀ = ${ML.fmt(state.f0, 1)} bereits über S/2 liegt, nimmt die Wachstumsrate von Beginn an ab (kein Wendepunkt für t > 0).`;
      }
      if (state.model === "bounded") {
        return `Beschränktes Wachstum mit Manko S − f₀ = ${ML.fmt(state.satS - state.f0, 2)}: Alle Feldlinien des Richtungsfelds laufen asymptotisch auf y = S = ${ML.fmt(state.satS, 1)} zu.`;
      }
      return `Exponentielles Modell mit k = ${ML.fmt(state.k, 2)}: ${state.k >= 0 ? "Positives Wachstum (unbegrenzt)" : "Exponentieller Zerfall gegen 0"}.`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.dist2D(pt, lay.f0Px) < 36) { state.pointerGrab = "f0"; this.onPointerMove(x, y); return true; }
      if (state.model !== "exp" && ML.dist2D(pt, lay.satPx) < 38) { state.pointerGrab = "sat"; this.onPointerMove(x, y); return true; }
      if (ML.hitTestSlider(pt, lay.sliderK, 22)) { state.pointerGrab = "slK"; this.onPointerMove(x, y); return true; }
      if (ML.hitTestSlider(pt, lay.sliderF0, 22)) { state.pointerGrab = "slF0"; this.onPointerMove(x, y); return true; }
      return false;
    },

    onPointerMove(x, y) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "f0") state.f0 = ML.clamp(lay.vp.toMathY(y), 0.2, 11.4);
      else if (state.pointerGrab === "sat") state.satS = ML.clamp(lay.vp.toMathY(y), 2.5, 11.5);
      else if (state.pointerGrab === "slK") state.k = ML.sliderValueFromX(x, lay.sliderK);
      else if (state.pointerGrab === "slF0") state.f0 = ML.sliderValueFromX(x, lay.sliderF0);
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  ML.modules["growth-ode"] = growthOdeModule;
})(window);
