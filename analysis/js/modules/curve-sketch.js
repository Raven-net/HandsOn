/* ============================================================================
 * Modul 1.2: Kurvendiskussion & Zusammenhang f, f', f'' (E-Phase Jg. 11 / Q1)
 * - 3-fach synchronisierte Graphen (f, f', f'') ODER Kombidiagramm
 * - NEW-Regel mit verschiebbarem x0-Scanner, Null-, Extrem-, Wende-, Sattelpunkten
 * - Monotonie- & Krümmungsintervalle farblich darstellbar
 * - Interaktiver Parameter b/c für kubische & biquadratische Funktionen
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});
  ML.modules = ML.modules || {};

  const PRESETS = [
    { id: "cubic", label: "Kubisch (H, T, W)", a: 0.25, b: 0.0, c: -1.5, d: 0.4, deg: 3 },
    { id: "saddle", label: "Sattelpunkt", a: 0.25, b: 0.0, c: 0.0, d: 0.2, deg: 3 },
    { id: "quartic", label: "Grad 4 (Symm.)", a: 0.14, b: 0.0, c: -1.35, d: 1.2, deg: 4 }
  ];

  const state = {
    presetIdx: 0,
    a: 0.25,
    b: 0.0,
    c: -1.5,
    d: 0.4,
    deg: 3,
    x0: 1.0,
    stackedView: true, // true = 3 synchronisierte Koordinatensysteme (NEW-Regel!)
    showRegions: true, // Monotonie / Krümmung farblich
    showMarkers: true, // N, H, T, W, S
    width: 1280,
    height: 720,
    handGrab: { 0: null, 1: null },
    hoverKeys: new Set(),
    pointerGrab: null
  };

  function evalF(x) {
    if (state.deg === 4) return state.a * x ** 4 + state.c * x ** 2 + state.b * x + state.d;
    return state.a * x ** 3 + state.b * x ** 2 + state.c * x + state.d;
  }

  function evalDF(x) {
    if (state.deg === 4) return 4 * state.a * x ** 3 + 2 * state.c * x + state.b;
    return 3 * state.a * x ** 2 + 2 * state.b * x + state.c;
  }

  function evalD2F(x) {
    if (state.deg === 4) return 12 * state.a * x ** 2 + 2 * state.c;
    return 6 * state.a * x + 2 * state.b;
  }

  function evalD3F(x) {
    if (state.deg === 4) return 24 * state.a * x;
    return 6 * state.a;
  }

  // Numerische Nullstellensuche auf [-4, 4] (inkl. Berührpunkte / Sattelpunkte)
  function findRoots(fn, xMin, xMax, steps = 320) {
    const roots = [];
    const dx = (xMax - xMin) / steps;
    let prevX = xMin;
    let prevY = fn(prevX);

    for (let i = 1; i <= steps; i++) {
      const curX = xMin + i * dx;
      const curY = fn(curX);
      if (Math.abs(curY) < 1e-6) {
        roots.push(curX);
      } else if (prevY * curY < 0) {
        let lo = prevX, hi = curX, vlo = prevY;
        for (let k = 0; k < 22; k++) {
          const mid = 0.5 * (lo + hi);
          const vm = fn(mid);
          if (vlo * vm <= 0) hi = mid;
          else { lo = mid; vlo = vm; }
        }
        roots.push(0.5 * (lo + hi));
      } else if (i > 1) {
        // Berührstelle (Minimum von |fn|)
        const xLeft = xMin + (i - 2) * dx;
        const yLeft = fn(xLeft);
        if (Math.abs(prevY) < 0.03 && Math.abs(prevY) <= Math.abs(yLeft) && Math.abs(prevY) <= Math.abs(curY)) {
          roots.push(prevX);
        }
      }
      prevX = curX;
      prevY = curY;
    }

    // Deduplizieren
    const uniq = [];
    for (const r of roots.sort((p, q) => p - q)) {
      if (uniq.length === 0 || Math.abs(r - uniq[uniq.length - 1]) > 0.08) uniq.push(r);
    }
    return uniq;
  }

  function analyzeFeatures() {
    const xMin = -3.8, xMax = 3.8;
    const zeros = findRoots(evalF, xMin, xMax);
    const crit = findRoots(evalDF, xMin, xMax);
    const inflRaw = findRoots(evalD2F, xMin, xMax);

    const extrema = [];
    const saddles = [];
    for (const xc of crit) {
      const d2 = evalD2F(xc);
      const y = evalF(xc);
      if (Math.abs(d2) < 0.08) {
        const left = evalDF(xc - 0.12);
        const right = evalDF(xc + 0.12);
        if (left * right > 0) {
          saddles.push({ x: xc, y, kind: "S" });
        } else {
          extrema.push({ x: xc, y, kind: left > 0 ? "H" : "T" });
        }
      } else {
        extrema.push({ x: xc, y, kind: d2 < 0 ? "H" : "T" });
      }
    }

    const inflections = [];
    for (const xw of inflRaw) {
      const d3 = evalD3F(xw);
      if (Math.abs(d3) > 0.05) {
        const isSaddle = saddles.some((s) => Math.abs(s.x - xw) < 0.1);
        if (!isSaddle) inflections.push({ x: xw, y: evalF(xw), kind: "W" });
      }
    }

    return { zeros, extrema, saddles, inflections };
  }

  function applyPreset(idx) {
    state.presetIdx = idx;
    const p = PRESETS[idx];
    state.a = p.a;
    state.b = p.b;
    state.c = p.c;
    state.d = p.d;
    state.deg = p.deg;
    state.x0 = idx === 1 ? 0.0 : 1.0;
  }

  function resetMod(w, h) {
    state.width = w;
    state.height = h;
    applyPreset(state.presetIdx);
    state.handGrab = { 0: null, 1: null };
    state.pointerGrab = null;
  }

  function getLayout(w, h) {
    const rightLimit = Math.min(w - 328, w * 0.76);
    const leftX = Math.max(24, Math.min(48, w * 0.032));
    const topY = 124;
    const totalH = Math.max(290, h - topY - 134);
    const totalW = Math.max(320, rightLimit - leftX);
    const xMin = -3.8, xMax = 3.8;

    let vps;
    if (state.stackedView) {
      const gap = 10;
      const h1 = Math.round((totalH - gap * 2) * 0.40);
      const h2 = Math.round((totalH - gap * 2) * 0.32);
      const h3 = totalH - gap * 2 - h1 - h2;
      vps = {
        f: ML.createViewport({ x: leftX, y: topY, w: totalW, h: h1 }, xMin, xMax, -3.8, 4.2),
        df: ML.createViewport({ x: leftX, y: topY + h1 + gap, w: totalW, h: h2 }, xMin, xMax, -3.8, 4.2),
        d2f: ML.createViewport({ x: leftX, y: topY + h1 + h2 + gap * 2, w: totalW, h: h3 }, xMin, xMax, -4.5, 4.5)
      };
    } else {
      const vpAll = ML.createViewport({ x: leftX, y: topY, w: totalW, h: totalH }, xMin, xMax, -4.2, 4.5);
      vps = { f: vpAll, df: vpAll, d2f: vpAll };
    }

    const sliderStart = Math.max(leftX + 16, w >= 1180 ? 312 : leftX + 16);
    const availW = Math.max(250, rightLimit - sliderStart - 16);
    const sGap = 40;
    const sw = Math.min(210, Math.max(110, (availW - sGap * 2) / 3));
    const sliderY = Math.min(h - 54, topY + totalH + 74);

    const sliderX0 = {
      id: "sliderX0",
      x: sliderStart,
      y: sliderY,
      w: sw,
      min: -3.4,
      max: 3.4,
      value: state.x0,
      label: "Scanner x₀",
      valueText: `x₀ = ${ML.fmt(state.x0, 2)}`,
      color: "#38bdf8"
    };
    const sliderC = {
      id: "sliderC",
      x: sliderStart + sw + sGap,
      y: sliderY,
      w: sw,
      min: -2.6,
      max: 1.4,
      value: state.c,
      label: state.deg === 4 ? "Koeff. c (·x²)" : "Koeff. c (·x)",
      valueText: `c = ${ML.fmt(state.c, 2)}`,
      color: "#34d399"
    };
    const sliderB = {
      id: "sliderB",
      x: sliderStart + (sw + sGap) * 2,
      y: sliderY,
      w: sw,
      min: -1.4,
      max: 1.4,
      value: state.b,
      label: state.deg === 4 ? "Koeff. b (·x)" : "Koeff. b (·x²)",
      valueText: `b = ${ML.fmt(state.b, 2)}`,
      color: "#a78bfa"
    };

    const scanPx = vps.f.toPx(state.x0, evalF(state.x0));
    return { vps, leftX, topY, totalW, totalH, scanPx, sliderX0, sliderC, sliderB };
  }

  function formatTerm() {
    if (state.deg === 4) {
      return `f(x) = ${ML.fmt(state.a, 2)}x⁴ ${ML.fmtSigned(state.c, 2)}x² ${ML.fmtSigned(state.b, 2)}x ${ML.fmtSigned(state.d, 1)}`;
    }
    return `f(x) = ${ML.fmt(state.a, 2)}x³ ${ML.fmtSigned(state.b, 2)}x² ${ML.fmtSigned(state.c, 2)}x ${ML.fmtSigned(state.d, 1)}`;
  }

  const curveSketchModule = {
    id: "curve-sketch",
    name: "Kurvendiskussion (f, f′, f″)",
    grade: "E-Phase / Q1",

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
        { key: "Pinch auf x₀-Punkt", val: "Synchron-Scanner über f, f′, f″ ziehen" },
        { key: "Pinch auf Regler", val: "Parameter c & b variieren (Sattelpunkt testen!)" },
        { key: "Pinch oben", val: "3-fach / Kombi, Monotonie-Bänder & Presets" }
      ];
    },

    getDockItems() {
      return [
        ...PRESETS.map((p, idx) => ({
          id: `cs-p-${p.id}`,
          label: p.label,
          active: state.presetIdx === idx,
          action: () => applyPreset(idx)
        })),
        { sep: true },
        { id: "cs-stack", label: state.stackedView ? "3-fach (NEW)" : "Kombi-Graph", active: state.stackedView, action: () => { state.stackedView = !state.stackedView; } },
        { id: "cs-reg", label: "Monotonie / Kr.", active: state.showRegions, action: () => { state.showRegions = !state.showRegions; } },
        { id: "cs-mark", label: "N / H / T / W", active: state.showMarkers, action: () => { state.showMarkers = !state.showMarkers; } },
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
      const { vps, scanPx, sliderX0, sliderC, sliderB } = lay;
      const sliders = [sliderX0, sliderC, sliderB];

      for (const hand of hands) {
        const s = hand.slotIndex;
        if (!hand.present || !hand.activePinch) {
          state.handGrab[s] = null;
          if (hand.present && !hand.hoveringUI) {
            if (ML.dist2D(hand.pinchPos, scanPx) < 46) {
              state.hoverKeys.add("scan");
              hand.roleTag = "Pinch · Scanner x₀";
              hand.roleColor = theme.fn;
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
          if (ML.dist2D(hand.pinchPos, scanPx) < 60) {
            state.handGrab[s] = "scan";
          } else {
            for (const sl of sliders) {
              if (ML.hitTestSlider(hand.pinchPos, sl, 28)) {
                state.handGrab[s] = sl.id;
                break;
              }
            }
          }
        }

        const g = state.handGrab[s];
        if (g === "scan") {
          state.x0 = ML.clamp(vps.f.toMathX(hand.pinchPos.x), -3.5, 3.5);
          hand.roleTag = `x₀ = ${ML.fmt(state.x0, 2)}`;
          hand.roleColor = theme.fn;
        } else if (g === "sliderX0") {
          state.x0 = ML.sliderValueFromX(hand.pinchPos.x, sliderX0);
          hand.roleTag = sliderX0.valueText;
          hand.roleColor = sliderX0.color;
        } else if (g === "sliderC") {
          state.c = ML.sliderValueFromX(hand.pinchPos.x, sliderC);
          if (Math.abs(state.c) < 0.08) state.c = 0;
          hand.roleTag = sliderC.valueText;
          hand.roleColor = sliderC.color;
        } else if (g === "sliderB") {
          state.b = ML.sliderValueFromX(hand.pinchPos.x, sliderB);
          if (Math.abs(state.b) < 0.06) state.b = 0;
          hand.roleTag = sliderB.valueText;
          hand.roleColor = sliderB.color;
        }
      }
    },

    render(ctx, w, h, theme) {
      const lay = getLayout(w, h);
      const { vps, leftX, topY, totalW, totalH, scanPx, sliderX0, sliderC, sliderB } = lay;
      const feat = analyzeFeatures();

      if (state.stackedView) {
        ML.drawCoordSystem(ctx, vps.f, theme, { title: `f(x) — Bestand  (${formatTerm()})`, yLabel: "f(x)" });
        ML.drawCoordSystem(ctx, vps.df, theme, { title: "f′(x) — Steigung / Monotonie", yLabel: "f′(x)" });
        ML.drawCoordSystem(ctx, vps.d2f, theme, { title: "f″(x) — Krümmung / Wendestellen", yLabel: "f″(x)" });
      } else {
        ML.drawCoordSystem(ctx, vps.f, theme, { title: `${formatTerm()}  (f, f′, f″ kombiniert)`, yLabel: "y" });
      }

      // Monotonie- & Krümmungs-Bänder (sehr dezent im Hintergrund)
      if (state.showRegions) {
        const drawSignBand = (vp, fn, posCol, negCol) => {
          ML.clipViewport(ctx, vp, () => {
            const steps = 110;
            const bw = vp.box.w / steps;
            for (let i = 0; i < steps; i++) {
              const mx = vp.xMin + ((i + 0.5) / steps) * (vp.xMax - vp.xMin);
              const val = fn(mx);
              ctx.fillStyle = val >= 0 ? posCol : negCol;
              ctx.fillRect(vp.box.x + i * bw, vp.box.y + vp.box.h - 7, bw + 0.8, 6);
            }
          });
        };
        drawSignBand(vps.df, evalDF, ML.hexToRgba(theme.emerald, 0.55), ML.hexToRgba(theme.rose, 0.50));
        drawSignBand(vps.d2f, evalD2F, ML.hexToRgba(theme.violet, 0.55), ML.hexToRgba(theme.amber, 0.50));
      }

      // Kurven plotten
      ML.plotFunction(ctx, vps.f, evalF, theme.fn, { width: 3.0 });
      ML.plotFunction(ctx, vps.df, evalDF, theme.deriv1, { width: 2.5, dashed: !state.stackedView });
      ML.plotFunction(ctx, vps.d2f, evalD2F, theme.deriv2, { width: 2.2, dashed: !state.stackedView });

      // Vertikale NEW-Verbindungslinien für Extrema, Sattel- & Wendepunkte
      if (state.showMarkers) {
        const drawVertGuide = (mx, col) => {
          const px = vps.f.toPxX(mx);
          ctx.save();
          ctx.strokeStyle = ML.hexToRgba(col, 0.35);
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(px, topY + 6);
          ctx.lineTo(px, topY + totalH - 6);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        };

        const drawDot = (vp, mx, my, col, lbl) => {
          const p = vp.toPx(mx, my);
          if (p.y < vp.box.y + 4 || p.y > vp.box.y + vp.box.h - 4) return;
          ctx.save();
          ctx.fillStyle = col;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (lbl) {
            ctx.font = "700 10.5px -apple-system, sans-serif";
            ctx.fillStyle = col;
            ctx.textAlign = "center";
            ctx.fillText(lbl, p.x, p.y - 10);
          }
          ctx.restore();
        };

        for (const x0 of feat.zeros) {
          drawDot(vps.f, x0, 0, theme.textMuted, "N");
        }
        for (const e of feat.extrema) {
          drawVertGuide(e.x, theme.emerald);
          drawDot(vps.f, e.x, e.y, theme.emerald, e.kind);
          drawDot(vps.df, e.x, 0, theme.emerald, state.stackedView ? "N" : "");
        }
        for (const s of feat.saddles) {
          drawVertGuide(s.x, theme.amber);
          drawDot(vps.f, s.x, s.y, theme.amber, "Sattel");
          drawDot(vps.df, s.x, 0, theme.amber, state.stackedView ? "Berühr-N" : "");
          drawDot(vps.d2f, s.x, 0, theme.amber, state.stackedView ? "N" : "");
        }
        for (const wp of feat.inflections) {
          drawVertGuide(wp.x, theme.violet);
          drawDot(vps.f, wp.x, wp.y, theme.violet, "W");
          drawDot(vps.df, wp.x, evalDF(wp.x), theme.violet, state.stackedView ? "E" : "");
          drawDot(vps.d2f, wp.x, 0, theme.violet, state.stackedView ? "N" : "");
        }
      }

      // Synchroner x0-Scanner über alle drei Graphen
      const sx = vps.f.toPxX(state.x0);
      ctx.save();
      ctx.strokeStyle = ML.hexToRgba(theme.accent, 0.72);
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(sx, topY + 2);
      ctx.lineTo(sx, topY + totalH - 2);
      ctx.stroke();
      ctx.restore();

      const yF = evalF(state.x0);
      const yDF = evalDF(state.x0);
      const yD2 = evalD2F(state.x0);

      // Kurze lokale Tangente am Scanner-Punkt auf f(x)
      ML.plotFunction(ctx, vps.f, (x) => yF + yDF * (x - state.x0), theme.deriv1, {
        width: 2.2,
        xFrom: state.x0 - 0.85,
        xTo: state.x0 + 0.85
      });

      // Punkte auf f', f''
      const pDF = vps.df.toPx(state.x0, yDF);
      const pD2 = vps.d2f.toPx(state.x0, yD2);
      for (const [pt, col, txt] of [
        [pDF, theme.deriv1, `f′ = ${ML.fmt(yDF, 2)}`],
        [pD2, theme.deriv2, `f″ = ${ML.fmt(yD2, 2)}`]
      ]) {
        if (pt.y > topY && pt.y < topY + totalH) {
          ctx.fillStyle = col;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (state.stackedView) {
            ML.drawPillLabel(ctx, ML.clamp(pt.x + 48, leftX + 44, leftX + totalW - 44), pt.y, txt, theme, col);
          }
        }
      }

      // Haupt-Handle auf f(x)
      ML.drawHandle(ctx, scanPx.x, ML.clamp(scanPx.y, vps.f.box.y + 16, vps.f.box.y + vps.f.box.h - 16), theme.fn, theme, {
        radius: 8.5,
        hovered: state.hoverKeys.has("scan"),
        grabbed: state.handGrab[0] === "scan" || state.handGrab[1] === "scan" || state.pointerGrab === "scan",
        label: `x₀ = ${ML.fmt(state.x0, 2)}`,
        labelDy: -22
      });

      // Pinch-Regler
      for (const sl of [sliderX0, sliderC, sliderB]) {
        ML.drawCanvasSlider(ctx, sl, theme, {
          hovered: state.hoverKeys.has(sl.id),
          grabbed: state.handGrab[0] === sl.id || state.handGrab[1] === sl.id || state.pointerGrab === sl.id
        });
      }
    },

    getHudData() {
      const yF = evalF(state.x0);
      const yDF = evalDF(state.x0);
      const yD2 = evalD2F(state.x0);
      const mono = Math.abs(yDF) < 0.08 ? "waagerecht (f′ ≈ 0)" : yDF > 0 ? "steigend (↗)" : "fallend (↘)";
      const curv = Math.abs(yD2) < 0.08 ? "Wendestelle (f″ ≈ 0)" : yD2 > 0 ? "linksgekr. (↺)" : "rechtsgekr. (↻)";

      return {
        topic: "Kurvendiskussion (f, f′, f″)",
        grade: "E-Phase / Q1",
        formula: formatTerm(),
        metrics: [
          { label: "f(x₀)", value: ML.fmt(yF, 2) },
          { label: "Steigung f′(x₀)", value: ML.fmt(yDF, 2) },
          { label: "Monotonie", value: mono },
          { label: "Krümmung f″(x₀)", value: `${ML.fmt(yD2, 2)} · ${curv.split(" ")[0]}` }
        ],
        note: "NEW-Regel live: Ziehe x₀ über H, T oder W — jede Extremstelle von f ist Nullstelle von f′, jede Wendestelle Nullstelle von f″."
      };
    },

    getLiveExplanation() {
      const yDF = evalDF(state.x0);
      const yD2 = evalD2F(state.x0);
      if (Math.abs(yDF) < 0.12 && Math.abs(yD2) < 0.12) {
        return `An x₀ = ${ML.fmt(state.x0, 2)} sind sowohl f′(x₀) ≈ 0 als auch f″(x₀) ≈ 0 — typisches Zeichen für einen Sattelpunkt (prüfe Vorzeichenwechsel von f′!).`;
      }
      if (Math.abs(yDF) < 0.12) {
        const typ = yD2 < 0 ? "Hochpunkt (f″ < 0, rechtsgekrümmt)" : "Tiefpunkt (f″ > 0, linksgekrümmt)";
        return `An x₀ = ${ML.fmt(state.x0, 2)} gilt f′(x₀) ≈ 0 und f″(x₀) = ${ML.fmt(yD2, 2)} → lokaler ${typ}!`;
      }
      if (Math.abs(yD2) < 0.12) {
        return `An x₀ = ${ML.fmt(state.x0, 2)} gilt f″(x₀) ≈ 0 mit f′(x₀) = ${ML.fmt(yDF, 2)} → Wendepunkt (Steigung maximal/minimal, Krümmung wechselt)!`;
      }
      const mStr = yDF > 0 ? "streng monoton steigend" : "streng monoton fallend";
      const kStr = yD2 > 0 ? "linksgekrümmt (f″ > 0)" : "rechtsgekrümmt (f″ < 0)";
      return `Bei x₀ = ${ML.fmt(state.x0, 2)} ist der Graph ${mStr} (f′ = ${ML.fmt(yDF, 2)}) und ${kStr} (f″ = ${ML.fmt(yD2, 2)}).`;
    },

    onPointerDown(x, y) {
      const lay = getLayout(state.width, state.height);
      const pt = { x, y };
      if (ML.dist2D(pt, lay.scanPx) < 40) { state.pointerGrab = "scan"; this.onPointerMove(x, y); return true; }
      for (const sl of [lay.sliderX0, lay.sliderC, lay.sliderB]) {
        if (ML.hitTestSlider(pt, sl, 22)) { state.pointerGrab = sl.id; this.onPointerMove(x, y); return true; }
      }
      // Klick irgendwo ins Koordinatensystem versetzt den Scanner direkt
      if (x >= lay.leftX && x <= lay.leftX + lay.totalW && y >= lay.topY && y <= lay.topY + lay.totalH) {
        state.pointerGrab = "scan";
        this.onPointerMove(x, y);
        return true;
      }
      return false;
    },

    onPointerMove(x) {
      if (!state.pointerGrab) return;
      const lay = getLayout(state.width, state.height);
      if (state.pointerGrab === "scan") {
        state.x0 = ML.clamp(lay.vps.f.toMathX(x), -3.5, 3.5);
      } else if (state.pointerGrab === "sliderX0") {
        state.x0 = ML.sliderValueFromX(x, lay.sliderX0);
      } else if (state.pointerGrab === "sliderC") {
        state.c = ML.sliderValueFromX(x, lay.sliderC);
        if (Math.abs(state.c) < 0.07) state.c = 0;
      } else if (state.pointerGrab === "sliderB") {
        state.b = ML.sliderValueFromX(x, lay.sliderB);
        if (Math.abs(state.b) < 0.05) state.b = 0;
      }
    },

    onPointerUp() { state.pointerGrab = null; }
  };

  ML.modules["curve-sketch"] = curveSketchModule;
})(window);
