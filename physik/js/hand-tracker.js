/* ============================================================================
 * Physik-Gestenlabor — Datenschutzkonformes 21-Punkt-Hand-Tracking
 *
 * - Kein Kamerabild sichtbar (nur MediaPipe-Sensor im Hintergrund)
 * - Reine Pinch-Interaktion (Daumen + Zeigefinger): offene Hände bewegen nichts
 *   versehentlich, sondern zeigen nur frei im Raum
 * - Air-Pinch-Klick auf alle oberen UI-Buttons mit Hover-Highlight & Ripple
 * - Verbesserte, leichtgewichtige handähnliche Darstellung mit klaren Gliedern
 * ========================================================================== */
(function (global) {
  "use strict";

  const PL = (global.PhysikLab = global.PhysikLab || {});

  const MEDIAPIPE_VISION_URL =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
  const MEDIAPIPE_WASM_DIR =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
  const MODEL_ASSET_PATH =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

  // MediaPipe 21-Punkt-Skelett-Topologie
  const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],        // Daumen
    [0, 5], [5, 6], [6, 7], [7, 8],        // Zeigefinger
    [5, 9], [9, 10], [10, 11], [11, 12],   // Mittelfinger
    [9, 13], [13, 14], [14, 15], [15, 16], // Ringfinger
    [13, 17], [0, 17],                     // Handfläche
    [17, 18], [18, 19], [19, 20]           // Kleiner Finger
  ];

  // Anatomische Fingerglieder mit verjüngenden Kapsel-Faktoren (relativ zu handScale)
  const FINGER_SEGMENTS = [
    // Daumen
    { a: 1, b: 2, w: 0.175, pinchFinger: true },
    { a: 2, b: 3, w: 0.148, pinchFinger: true },
    { a: 3, b: 4, w: 0.125, pinchFinger: true },
    // Zeigefinger
    { a: 5, b: 6, w: 0.145, pinchFinger: true },
    { a: 6, b: 7, w: 0.122, pinchFinger: true },
    { a: 7, b: 8, w: 0.102, pinchFinger: true },
    // Mittelfinger
    { a: 9, b: 10, w: 0.150, pinchFinger: false },
    { a: 10, b: 11, w: 0.126, pinchFinger: false },
    { a: 11, b: 12, w: 0.105, pinchFinger: false },
    // Ringfinger
    { a: 13, b: 14, w: 0.138, pinchFinger: false },
    { a: 14, b: 15, w: 0.116, pinchFinger: false },
    { a: 15, b: 16, w: 0.096, pinchFinger: false },
    // Kleiner Finger
    { a: 17, b: 18, w: 0.118, pinchFinger: false },
    { a: 18, b: 19, w: 0.098, pinchFinger: false },
    { a: 19, b: 20, w: 0.084, pinchFinger: false }
  ];

  // Handflächen-Kontur (geschlossenes weiches Polygon)
  const PALM_POLY = [0, 1, 2, 5, 9, 13, 17];
  const FINGERTIP_IDS = [4, 8, 12, 16, 20];

  function createHandSlot(slotIndex) {
    const filters = Array.from({ length: 21 }, () => ({
      x: new PL.OneEuroFilter(1.9, 0.045, 1.0),
      y: new PL.OneEuroFilter(1.9, 0.045, 1.0)
    }));
    return {
      slotIndex,
      present: false,
      handedness: slotIndex === 0 ? "Left" : "Right",
      landmarks: [],
      handScale: 90,
      wristPos: { x: 0, y: 0 },
      palmCenter: { x: 0, y: 0 },
      prevPalmCenter: null,
      palmVel: { x: 0, y: 0 },
      pinchPos: { x: 0, y: 0 },
      indexTip: { x: 0, y: 0 },
      thumbTip: { x: 0, y: 0 },
      pinchRatio: 1,
      pinching: false,
      wasPinching: false,
      pinchJustPressed: false,
      pinchJustReleased: false,
      pinchStartMs: 0,
      // UI-Klick-Trennung: ein Pinch auf einen Button greift nicht gleichzeitig das Canvas
      consumedByUI: false,
      wasConsumedByUI: false,
      activePinch: false,
      hoveringUI: false,
      hoveredButton: null,
      lastUiClickMs: -9999,
      // Basis-Metriken
      openness: 1,
      nearEdge: false,
      roleTag: "",
      roleColor: null,
      filters
    };
  }

  class HandTracker {
    constructor(videoEl) {
      this.videoEl = videoEl;
      this.handLandmarker = null;
      this.stream = null;
      this.cameraActive = false;
      this.lastVideoTime = -1;
      this.modelMs = 0;
      this.hands = [createHandSlot(0), createHandSlot(1)];
      this.showSkeleton = true;
      this.showLabels = true;
      // Präzise Pinch-Schwellwerte relativ zur Handskala (Fingerkontakt + leichte Toleranz)
      this.pinchEnterRatio = 0.21;
      this.pinchExitRatio = 0.29;
      this.pinchPreviewRatio = 0.42;
      this.clickRipples = []; // [{ x, y, t, color }]
    }

    async initCamera(onStatus) {
      if (this.cameraActive && this.handLandmarker) return true;

      if (onStatus) onStatus("Kamera-Sensor wird initialisiert (Videobild bleibt verborgen)…");

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Kamera-API nicht verfügbar (HTTPS oder localhost erforderlich).");
      }

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 }
          },
          audio: false
        });
      } catch (err) {
        throw new Error("Kamerazugriff verweigert oder keine Webcam gefunden.");
      }

      this.videoEl.srcObject = this.stream;
      await this.videoEl.play();

      if (onStatus) onStatus("Lade MediaPipe 21-Punkt-Handmodell…");
      const { FilesetResolver, HandLandmarker } = await import(MEDIAPIPE_VISION_URL);
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_DIR);

      try {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_ASSET_PATH, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.55
        });
      } catch (gpuErr) {
        console.warn("GPU-Delegate nicht verfügbar, wechsle auf CPU:", gpuErr);
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_ASSET_PATH, delegate: "CPU" },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.55
        });
      }

      this.cameraActive = true;
      return true;
    }

    stopCamera() {
      if (this.stream) {
        this.stream.getTracks().forEach((t) => t.stop());
        this.stream = null;
      }
      this.cameraActive = false;
      this.hands.forEach((h) => {
        h.present = false;
        h.pinching = false;
        h.wasPinching = false;
        h.activePinch = false;
        h.consumedByUI = false;
        h.hoveringUI = false;
        h.hoveredButton = null;
      });
    }

    // Gespiegelte, Smartboard-ergonomische Projektion mit komfortablem Randpuffer
    projectLandmark(lm, canvasW, canvasH) {
      const marginX = 0.055;
      const marginTop = 0.04;
      const marginBot = 0.07;
      const mx = PL.clamp((1 - lm.x - marginX) / (1 - 2 * marginX), -0.04, 1.04);
      const my = PL.clamp((lm.y - marginTop) / (1 - marginTop - marginBot), -0.04, 1.04);
      return {
        x: mx * canvasW,
        y: my * canvasH
      };
    }

    clearRoleTags() {
      for (const h of this.hands) {
        h.roleTag = "";
        h.roleColor = null;
      }
    }

    spawnClickRipple(x, y, color) {
      this.clickRipples.push({ x, y, t: 0, color });
    }

    update(nowMs, dt, canvasW, canvasH) {
      // Klick-Ripples animieren
      for (let i = this.clickRipples.length - 1; i >= 0; i--) {
        this.clickRipples[i].t += dt * 3.1;
        if (this.clickRipples[i].t >= 1) this.clickRipples.splice(i, 1);
      }

      // Einmalige Flanken-Flags pro Render-Frame zurücksetzen (verhindert Doppel-Klicks bei 60fps vs 30fps Kamera)
      for (const slot of this.hands) {
        slot.pinchJustPressed = false;
        slot.pinchJustReleased = false;
        slot.wasConsumedByUI = slot.consumedByUI;
      }

      if (!this.cameraActive || !this.handLandmarker || this.videoEl.readyState < 2) {
        return;
      }
      if (this.videoEl.currentTime === this.lastVideoTime) {
        return;
      }
      this.lastVideoTime = this.videoEl.currentTime;

      const t0 = performance.now();
      const results = this.handLandmarker.detectForVideo(this.videoEl, nowMs);
      this.modelMs = performance.now() - t0;

      const nowSec = nowMs * 0.001;
      const detected = results?.landmarks || [];
      const handednesses = results?.handednesses || [];

      if (detected.length === 0) {
        for (const slot of this.hands) {
          slot.wasPinching = slot.pinching;
          slot.pinchJustReleased = slot.wasPinching;
          slot.present = false;
          slot.pinching = false;
          slot.activePinch = false;
          slot.consumedByUI = false;
          slot.hoveringUI = false;
          slot.hoveredButton = null;
          slot.prevPalmCenter = null;
          slot.palmVel = { x: 0, y: 0 };
        }
        return;
      }

      const rawHands = detected.slice(0, 2).map((lms, i) => {
        const pts = lms.map((lm) => {
          const scr = this.projectLandmark(lm, canvasW, canvasH);
          return { x: scr.x, y: scr.y, z: lm.z || 0, rawX: 1 - lm.x, rawY: lm.y };
        });
        const label = handednesses[i]?.[0]?.categoryName || (i === 0 ? "Left" : "Right");
        return { pts, label };
      });

      // Stabile L/R-Slot-Zuordnung über Handgelenks-Distanz
      const assignments = [null, null];
      if (rawHands.length === 1) {
        const w = rawHands[0].pts[0];
        if (this.hands[0].present && this.hands[1].present) {
          const d0 = PL.dist2D(w, this.hands[0].wristPos);
          const d1 = PL.dist2D(w, this.hands[1].wristPos);
          assignments[d0 <= d1 ? 0 : 1] = rawHands[0];
        } else if (this.hands[1].present && !this.hands[0].present) {
          assignments[1] = rawHands[0];
        } else {
          assignments[0] = rawHands[0];
        }
      } else {
        if (this.hands[0].present || this.hands[1].present) {
          const dKeep =
            (this.hands[0].present ? PL.dist2D(rawHands[0].pts[0], this.hands[0].wristPos) : 0) +
            (this.hands[1].present ? PL.dist2D(rawHands[1].pts[0], this.hands[1].wristPos) : 0);
          const dSwap =
            (this.hands[0].present ? PL.dist2D(rawHands[1].pts[0], this.hands[0].wristPos) : 0) +
            (this.hands[1].present ? PL.dist2D(rawHands[0].pts[0], this.hands[1].wristPos) : 0);
          if (dKeep <= dSwap) {
            assignments[0] = rawHands[0];
            assignments[1] = rawHands[1];
          } else {
            assignments[0] = rawHands[1];
            assignments[1] = rawHands[0];
          }
        } else if (rawHands[0].pts[0].x <= rawHands[1].pts[0].x) {
          assignments[0] = rawHands[0];
          assignments[1] = rawHands[1];
        } else {
          assignments[0] = rawHands[1];
          assignments[1] = rawHands[0];
        }
      }

      for (let s = 0; s < 2; s++) {
        const slot = this.hands[s];
        const raw = assignments[s];
        slot.wasPinching = slot.pinching;

        if (!raw) {
          slot.pinchJustReleased = slot.wasPinching;
          slot.present = false;
          slot.pinching = false;
          slot.activePinch = false;
          slot.consumedByUI = false;
          slot.hoveringUI = false;
          slot.hoveredButton = null;
          slot.prevPalmCenter = null;
          slot.palmVel = { x: 0, y: 0 };
          continue;
        }

        const wasPresent = slot.present;
        if (!wasPresent) {
          slot.filters.forEach((f) => {
            f.x.reset();
            f.y.reset();
          });
        }

        slot.present = true;
        slot.handedness = raw.label;
        slot.landmarks = raw.pts.map((pt, idx) => ({
          x: slot.filters[idx].x.filter(pt.x, nowSec),
          y: slot.filters[idx].y.filter(pt.y, nowSec),
          z: pt.z,
          rawX: pt.rawX,
          rawY: pt.rawY
        }));

        const lm = slot.landmarks;
        slot.wristPos = lm[0];
        slot.thumbTip = lm[4];
        slot.indexTip = lm[8];

        const newPalm = {
          x: (lm[0].x + lm[5].x + lm[9].x + lm[13].x + lm[17].x) / 5,
          y: (lm[0].y + lm[5].y + lm[9].y + lm[13].y + lm[17].y) / 5
        };
        if (wasPresent && slot.prevPalmCenter) {
          slot.palmVel = {
            x: (newPalm.x - slot.prevPalmCenter.x) * 30,
            y: (newPalm.y - slot.prevPalmCenter.y) * 30
          };
        } else {
          slot.palmVel = { x: 0, y: 0 };
        }
        slot.prevPalmCenter = newPalm;
        slot.palmCenter = newPalm;

        // Entfernungsunabhängige Handskala
        const palmLen = PL.dist2D(lm[0], lm[9]);
        const palmWidth = PL.dist2D(lm[5], lm[17]);
        const handScale = Math.max(24, (palmLen + palmWidth) * 0.5);
        slot.handScale = handScale;

        // Pinch-Mittelpunkt & präzise Hysterese (Daumen 4 + Zeigefinger 8)
        slot.pinchPos = {
          x: (lm[4].x + lm[8].x) * 0.5,
          y: (lm[4].y + lm[8].y) * 0.5
        };
        const pinchDist = PL.dist2D(lm[4], lm[8]);
        slot.pinchRatio = pinchDist / handScale;

        if (!slot.pinching && slot.pinchRatio < this.pinchEnterRatio) {
          slot.pinching = true;
          slot.pinchStartMs = nowMs;
        } else if (slot.pinching && slot.pinchRatio > this.pinchExitRatio) {
          slot.pinching = false;
        }

        slot.pinchJustPressed = slot.pinching && !slot.wasPinching;
        slot.pinchJustReleased = !slot.pinching && slot.wasPinching;

        if (!slot.pinching) {
          slot.consumedByUI = false;
        }
        slot.activePinch = slot.pinching && !slot.consumedByUI;

        // Offenheit (informativ)
        const tipIds = [8, 12, 16, 20];
        let extCount = 0;
        for (const tid of tipIds) {
          if (PL.dist2D(lm[0], lm[tid]) > PL.dist2D(lm[0], lm[tid - 2]) * 1.07) extCount++;
        }
        slot.openness = extCount / 4;

        // Randnähe
        const rx = lm[9].rawX;
        const ry = lm[9].rawY;
        slot.nearEdge = rx < 0.06 || rx > 0.94 || ry < 0.05 || ry > 0.94;
      }
    }

    // Air-Pinch Button-Hover & -Klick für alle sichtbaren Buttons (z.B. Topbar & Modul-Dock)
    processUIInteraction(buttons, nowMs, theme) {
      const hoveredSet = new Set();

      for (const hand of this.hands) {
        hand.hoveringUI = false;
        hand.hoveredButton = null;

        if (!hand.present) continue;

        // Wenn diese Hand bereits ein Objekt im Canvas per Pinch festhält, kein UI-Hover auslösen
        if (hand.pinching && !hand.pinchJustPressed && !hand.consumedByUI) {
          continue;
        }

        const px = hand.pinchPos.x;
        const py = hand.pinchPos.y;
        const pad = 7; // Komfortable Trefferzone für präzises Zielen aus 1,5 m Abstand

        let hitBtn = null;
        for (let i = 0; i < buttons.length; i++) {
          const btn = buttons[i];
          if (btn.disabled) continue;
          const rect = btn.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (
            px >= rect.left - pad &&
            px <= rect.right + pad &&
            py >= rect.top - pad &&
            py <= rect.bottom + pad
          ) {
            hitBtn = btn;
            break;
          }
        }

        if (hitBtn) {
          hoveredSet.add(hitBtn);
          hand.hoveringUI = true;
          hand.hoveredButton = hitBtn;
          hand.roleTag = hand.pinching ? "Geklickt" : "Pinch · Klick";
          hand.roleColor = theme.accent;

          if (hand.pinchJustPressed && nowMs - hand.lastUiClickMs > 320) {
            hand.consumedByUI = true;
            hand.activePinch = false;
            hand.lastUiClickMs = nowMs;

            hitBtn.classList.add("hand-pressed");
            setTimeout(() => hitBtn.classList.remove("hand-pressed"), 190);
            this.spawnClickRipple(px, py, theme.accent);
            PL.audio.playTick(620, 0.055);
            hitBtn.click();
          }
        }

        // Nach UI-Prüfung activePinch konsistent halten
        hand.activePinch = hand.pinching && !hand.consumedByUI;
      }

      // CSS Hover-Klasse sauber synchronisieren
      for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i];
        btn.classList.toggle("hand-hover", hoveredSet.has(btn));
      }
    }

    getPresentHands() {
      return this.hands.filter((h) => h.present && h.landmarks.length === 21);
    }

    // Leichtgewichtige, plastische, handähnliche Darstellung mit klar erkennbaren Gliedern
    drawOverlay(ctx, theme, { frozen = false, canvasW = 1280, canvasH = 720 } = {}) {
      ctx.clearRect(0, 0, canvasW, canvasH);

      // 1. Air-Pinch Klick-Ripples zeichnen
      if (this.clickRipples.length > 0) {
        ctx.save();
        for (const rp of this.clickRipples) {
          const rad = 10 + rp.t * 28;
          ctx.strokeStyle = PL.hexToRgba(rp.color || theme.accent, (1 - rp.t) * 0.85);
          ctx.lineWidth = 2.6 * (1 - rp.t * 0.5);
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      const present = this.getPresentHands();
      if (present.length === 0) return;

      ctx.save();

      for (const hand of present) {
        const lm = hand.landmarks;
        const accent = frozen
          ? theme.amber
          : hand.roleColor || (hand.pinching ? theme.accent : null);
        const s = PL.clamp(hand.handScale, 42, 165);

        if (this.showSkeleton) {
          // ------------------------------------------------------------------
          // PASS 1: Weiche, halbtransparente Handflächen-Silhouette
          // ------------------------------------------------------------------
          ctx.save();
          ctx.fillStyle = accent ? PL.hexToRgba(accent, 0.10) : theme.handPalmFill;
          ctx.strokeStyle = accent ? PL.hexToRgba(accent, 0.34) : theme.handPalmStroke;
          ctx.lineWidth = PL.clamp(s * 0.08, 4, 11);
          ctx.lineJoin = "round";
          ctx.lineCap = "round";

          ctx.beginPath();
          PALM_POLY.forEach((idx, k) => {
            if (k === 0) ctx.moveTo(lm[idx].x, lm[idx].y);
            else ctx.lineTo(lm[idx].x, lm[idx].y);
          });
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // ------------------------------------------------------------------
          // PASS 2: Plastische, verjüngende Fingerglied-Kapseln (hand-like!)
          // ------------------------------------------------------------------
          ctx.lineCap = "round";
          for (const seg of FINGER_SEGMENTS) {
            const pA = lm[seg.a];
            const pB = lm[seg.b];
            const capsuleW = PL.clamp(s * seg.w, 5.5, 22);
            const highlightPinch = seg.pinchFinger && (hand.pinching || hand.hoveringUI);

            ctx.strokeStyle = highlightPinch
              ? PL.hexToRgba(accent || theme.accent, 0.28)
              : theme.handFingerFill;
            ctx.lineWidth = capsuleW;
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.stroke();
          }

          // ------------------------------------------------------------------
          // PASS 3: Klare innere Knochen-Glieder & Gelenk-Ringe (alle Glieder lesbar)
          // ------------------------------------------------------------------
          ctx.lineCap = "round";
          for (const [i, j] of HAND_CONNECTIONS) {
            const isPinchChain = (i <= 4 && j <= 4) || (i >= 5 && i <= 8 && j >= 5 && j <= 8);
            ctx.strokeStyle = isPinchChain
              ? (accent ? PL.hexToRgba(accent, 0.82) : theme.handBonePinch)
              : theme.handBone;
            ctx.lineWidth = isPinchChain ? 1.9 : 1.35;
            ctx.beginPath();
            ctx.moveTo(lm[i].x, lm[i].y);
            ctx.lineTo(lm[j].x, lm[j].y);
            ctx.stroke();
          }

          // 21 Gelenkpunkte (klar abgesetzte Knoten zwischen den Gliedern)
          for (let i = 0; i < 21; i++) {
            const isPinchTip = i === 4 || i === 8;
            const isTip = FINGERTIP_IDS.includes(i);
            const r = isPinchTip ? 4.2 : isTip ? 3.2 : 2.6;

            ctx.fillStyle = isPinchTip
              ? (accent || theme.accent)
              : isTip
                ? theme.handTip
                : theme.handJoint;
            ctx.strokeStyle = theme.handJointStroke;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(lm[i].x, lm[i].y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }

        // --------------------------------------------------------------------
        // PASS 4: Zeiger-Modus (Freeze) ODER Präzisions-Pinch-Cursor
        // --------------------------------------------------------------------
        if (frozen) {
          const tip = hand.indexTip;
          const g = ctx.createRadialGradient(tip.x, tip.y, 2, tip.x, tip.y, 20);
          g.addColorStop(0, PL.hexToRgba(theme.amber, 0.92));
          g.addColorStop(1, PL.hexToRgba(theme.amber, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 20, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Feine Annäherungs-Linie zwischen Daumen- & Zeigefingerspitze kurz vor Pinch
          if (!hand.pinching && hand.pinchRatio < this.pinchPreviewRatio) {
            ctx.strokeStyle = PL.hexToRgba(accent || theme.accent, 0.55);
            ctx.lineWidth = 1.4;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(lm[4].x, lm[4].y);
            ctx.lineTo(lm[8].x, lm[8].y);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Pinch-Zielring direkt zwischen Daumen & Zeigefinger
          const ringR = hand.pinching ? 8.5 : hand.hoveringUI ? 12.5 : 10.5;
          ctx.beginPath();
          ctx.arc(hand.pinchPos.x, hand.pinchPos.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = accent || theme.handRing;
          ctx.lineWidth = hand.pinching ? 2.6 : hand.hoveringUI ? 2.1 : 1.45;
          ctx.stroke();

          if (hand.pinching) {
            ctx.fillStyle = accent ? PL.hexToRgba(accent, 0.30) : theme.handRingFill;
            ctx.fill();
            // Kleiner präziser Mittelpunkt im aktiven Pinch
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(hand.pinchPos.x, hand.pinchPos.y, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 5. Kompaktes Status-Label nur wenn relevant (Pinch, UI-Hover, Freeze oder aktive Rolle)
        if (this.showLabels) {
          const text = frozen
            ? "Zeiger"
            : hand.roleTag || (hand.pinching ? "Pinch" : "");

          if (text) {
            let minX = Infinity, maxX = -Infinity;
            for (let i = 0; i < 21; i++) {
              if (lm[i].x < minX) minX = lm[i].x;
              if (lm[i].x > maxX) maxX = lm[i].x;
            }
            const isLeft = hand.palmCenter.x < canvasW * 0.5;
            const px = PL.clamp(isLeft ? minX - 54 : maxX + 54, 62, canvasW - 62);
            const py = PL.clamp(hand.pinchPos.y, 128, canvasH - 42);
            PL.drawPillLabel(ctx, px, py, text, theme, accent);
          }
        }

        // 6. Dezente Rand-Warnung nahe der Kamera-Grenze
        if (hand.nearEdge) {
          ctx.strokeStyle = PL.hexToRgba(theme.amber, 0.45);
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(hand.palmCenter.x, hand.palmCenter.y, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      ctx.restore();
    }
  }

  PL.HandTracker = HandTracker;
  PL.HAND_CONNECTIONS = HAND_CONNECTIONS;
})(window);
