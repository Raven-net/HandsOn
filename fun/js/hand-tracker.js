/* ============================================================================
 * Fun — Spatial Hand Lab: 21-Punkt-Hand-Tracking (Pinch, Snap, Palm Normal,
 * Openness, Wrist Tilt & Air-Pinch-UI-Klick)
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});

  const MEDIAPIPE_VISION_URL =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
  const MEDIAPIPE_WASM_DIR =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
  const MODEL_ASSET_PATH =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

  const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [0, 17],
    [17, 18], [18, 19], [19, 20]
  ];

  const FINGER_SEGMENTS = [
    { a: 1, b: 2, w: 0.175, pinchFinger: true },
    { a: 2, b: 3, w: 0.148, pinchFinger: true },
    { a: 3, b: 4, w: 0.125, pinchFinger: true },
    { a: 5, b: 6, w: 0.145, pinchFinger: true },
    { a: 6, b: 7, w: 0.122, pinchFinger: true },
    { a: 7, b: 8, w: 0.102, pinchFinger: true },
    { a: 9, b: 10, w: 0.150, pinchFinger: false },
    { a: 10, b: 11, w: 0.126, pinchFinger: false },
    { a: 11, b: 12, w: 0.105, pinchFinger: false },
    { a: 13, b: 14, w: 0.138, pinchFinger: false },
    { a: 14, b: 15, w: 0.116, pinchFinger: false },
    { a: 15, b: 16, w: 0.096, pinchFinger: false },
    { a: 17, b: 18, w: 0.118, pinchFinger: false },
    { a: 18, b: 19, w: 0.098, pinchFinger: false },
    { a: 19, b: 20, w: 0.084, pinchFinger: false }
  ];

  const PALM_POLY = [0, 1, 2, 5, 9, 13, 17];
  const FINGERTIP_IDS = [4, 8, 12, 16, 20];

  function createHandSlot(slotIndex) {
    const filters = Array.from({ length: 21 }, () => ({
      x: new FL.OneEuroFilter(2.0, 0.045, 1.0),
      y: new FL.OneEuroFilter(2.0, 0.045, 1.0)
    }));
    return {
      slotIndex,
      present: false,
      handedness: slotIndex === 0 ? "Left" : "Right",
      landmarks: [],
      prevTips: {},
      handScale: 96,
      wristPos: { x: 0, y: 0 },
      prevWristX: null,
      palmCenter: { x: 0, y: 0 },
      prevPalmCenter: null,
      palmVel: { x: 0, y: 0 },
      palmNormal: { x: 0, y: 0, z: 1 },
      pinchPos: { x: 0, y: 0 },
      thumbTip: { x: 0, y: 0 },
      indexTip: { x: 0, y: 0 },
      pinchRatio: 1,
      pinching: false,
      wasPinching: false,
      pinchJustPressed: false,
      pinchJustReleased: false,
      pinchStartMs: 0,
      consumedByUI: false,
      activePinch: false,
      hoveringUI: false,
      lastUiClickMs: -9999,
      openness: 1,
      indexPointing: false,
      signedTiltDeg: 0,
      wristAngleDeg: 0,
      snap: { cockedUntil: -9999, minRatio: 1, cockedMiddleWrist: 2, cockedPos: { x: 0, y: 0 } },
      snapEvent: null,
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
      this.hands = [createHandSlot(0), createHandSlot(1)];
      this.showSkeleton = true;
      // Präzise Pinch-Schwellwerte relativ zur Handskala (Fingerkontakt + leichte Toleranz)
      this.pinchEnterRatio = 0.21;
      this.pinchExitRatio = 0.29;
      this.clickRipples = [];
    }

    async initCamera(onStatus) {
      if (this.cameraActive && this.handLandmarker) return true;
      if (onStatus) onStatus("Kamera-Sensor wird gestartet…");
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Kamera-API nicht verfügbar (HTTPS oder localhost erforderlich).");
      }
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } },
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
      } catch (_) {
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

    projectLandmark(lm, canvasW, canvasH, matchVideoCover = false) {
      if (matchVideoCover && this.videoEl.videoWidth > 0 && this.videoEl.videoHeight > 0) {
        const va = this.videoEl.videoWidth / this.videoEl.videoHeight;
        const sa = canvasW / canvasH;
        let dw, dh, ox, oy;
        if (sa > va) { dw = canvasW; dh = canvasW / va; ox = 0; oy = (canvasH - dh) * 0.5; }
        else { dh = canvasH; dw = canvasH * va; ox = (canvasW - dw) * 0.5; oy = 0; }
        return { x: ox + (1 - lm.x) * dw, y: oy + lm.y * dh };
      }
      const mx = FL.clamp((1 - lm.x - 0.05) / 0.90, -0.04, 1.04);
      const my = FL.clamp((lm.y - 0.04) / 0.89, -0.04, 1.04);
      return { x: mx * canvasW, y: my * canvasH };
    }

    clearPerFrameFlags() {
      for (const h of this.hands) {
        h.roleTag = "";
        h.roleColor = null;
        h.snapEvent = null;
      }
    }

    update(nowMs, dt, canvasW, canvasH, matchVideoCover = false) {
      for (let i = this.clickRipples.length - 1; i >= 0; i--) {
        this.clickRipples[i].t += dt * 3.1;
        if (this.clickRipples[i].t >= 1) this.clickRipples.splice(i, 1);
      }

      for (const slot of this.hands) {
        slot.pinchJustPressed = false;
        slot.pinchJustReleased = false;
      }

      if (!this.cameraActive || !this.handLandmarker || this.videoEl.readyState < 2) return;
      if (this.videoEl.currentTime === this.lastVideoTime) return;
      this.lastVideoTime = this.videoEl.currentTime;

      const results = this.handLandmarker.detectForVideo(this.videoEl, nowMs);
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
          slot.prevTips = {};
          slot.prevWristX = null;
          slot.prevPalmCenter = null;
          slot.palmVel = { x: 0, y: 0 };
        }
        return;
      }

      const rawHands = detected.slice(0, 2).map((lms, i) => ({
        pts: lms.map((lm) => {
          const scr = this.projectLandmark(lm, canvasW, canvasH, matchVideoCover);
          return { x: scr.x, y: scr.y, z: lm.z || 0, rawX: 1 - lm.x, rawY: lm.y };
        }),
        label: handednesses[i]?.[0]?.categoryName || (i === 0 ? "Left" : "Right")
      }));

      const assignments = [null, null];
      if (rawHands.length === 1) {
        const w = rawHands[0].pts[0];
        if (this.hands[0].present && this.hands[1].present) {
          assignments[FL.dist2D(w, this.hands[0].wristPos) <= FL.dist2D(w, this.hands[1].wristPos) ? 0 : 1] = rawHands[0];
        } else if (this.hands[1].present && !this.hands[0].present) assignments[1] = rawHands[0];
        else assignments[0] = rawHands[0];
      } else {
        if (this.hands[0].present || this.hands[1].present) {
          const dKeep = (this.hands[0].present ? FL.dist2D(rawHands[0].pts[0], this.hands[0].wristPos) : 0) +
                        (this.hands[1].present ? FL.dist2D(rawHands[1].pts[0], this.hands[1].wristPos) : 0);
          const dSwap = (this.hands[0].present ? FL.dist2D(rawHands[1].pts[0], this.hands[0].wristPos) : 0) +
                        (this.hands[1].present ? FL.dist2D(rawHands[0].pts[0], this.hands[1].wristPos) : 0);
          assignments[0] = dKeep <= dSwap ? rawHands[0] : rawHands[1];
          assignments[1] = dKeep <= dSwap ? rawHands[1] : rawHands[0];
        } else if (rawHands[0].pts[0].x <= rawHands[1].pts[0].x) {
          assignments[0] = rawHands[0]; assignments[1] = rawHands[1];
        } else {
          assignments[0] = rawHands[1]; assignments[1] = rawHands[0];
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
          slot.prevTips = {};
          slot.prevWristX = null;
          slot.prevPalmCenter = null;
          slot.palmVel = { x: 0, y: 0 };
          continue;
        }

        const wasPresent = slot.present;
        if (!wasPresent) {
          slot.filters.forEach((f) => { f.x.reset(); f.y.reset(); });
          slot.prevTips = {};
        } else if (slot.landmarks.length === 21) {
          slot.prevTips = { 4: { ...slot.landmarks[4] }, 8: { ...slot.landmarks[8] }, 12: { ...slot.landmarks[12] } };
          slot.prevWristX = slot.wristPos.x;
        }

        slot.present = true;
        slot.handedness = raw.label;
        slot.landmarks = raw.pts.map((pt, idx) => ({
          x: slot.filters[idx].x.filter(pt.x, nowSec),
          y: slot.filters[idx].y.filter(pt.y, nowSec),
          z: pt.z, rawX: pt.rawX, rawY: pt.rawY
        }));

        const lm = slot.landmarks;
        slot.wristPos = lm[0];
        slot.thumbTip = lm[4];
        slot.indexTip = lm[8];

        const newPalm = {
          x: (lm[0].x + lm[5].x + lm[9].x + lm[13].x + lm[17].x) / 5,
          y: (lm[0].y + lm[5].y + lm[9].y + lm[13].y + lm[17].y) / 5
        };
        slot.palmVel = wasPresent && slot.prevPalmCenter
          ? { x: (newPalm.x - slot.prevPalmCenter.x) * 30, y: (newPalm.y - slot.prevPalmCenter.y) * 30 }
          : { x: 0, y: 0 };
        slot.prevPalmCenter = newPalm;
        slot.palmCenter = newPalm;

        // 3D Palm Normal (für 3D Hologram)
        const v1x = lm[5].rawX - lm[0].rawX, v1y = lm[5].rawY - lm[0].rawY, v1z = (lm[5].z - lm[0].z) * 1.4;
        const v2x = lm[17].rawX - lm[0].rawX, v2y = lm[17].rawY - lm[0].rawY, v2z = (lm[17].z - lm[0].z) * 1.4;
        let nx3 = v1y * v2z - v1z * v2y, ny3 = v1z * v2x - v1x * v2z, nz3 = v1x * v2y - v1y * v2x;
        if (slot.handedness === "Left") { nx3 = -nx3; ny3 = -ny3; nz3 = -nz3; }
        const nLen = Math.hypot(nx3, ny3, nz3) || 1;
        slot.palmNormal = { x: nx3 / nLen, y: ny3 / nLen, z: nz3 / nLen };

        const handScale = Math.max(24, (FL.dist2D(lm[0], lm[9]) + FL.dist2D(lm[5], lm[17])) * 0.5);
        slot.handScale = handScale;

        slot.pinchPos = { x: (lm[4].x + lm[8].x) * 0.5, y: (lm[4].y + lm[8].y) * 0.5 };
        slot.pinchRatio = FL.dist2D(lm[4], lm[8]) / handScale;

        if (!slot.pinching && slot.pinchRatio < this.pinchEnterRatio) {
          slot.pinching = true;
          slot.pinchStartMs = nowMs;
        } else if (slot.pinching && slot.pinchRatio > this.pinchExitRatio) {
          slot.pinching = false;
        }
        slot.pinchJustPressed = slot.pinching && !slot.wasPinching;
        slot.pinchJustReleased = !slot.pinching && slot.wasPinching;
        if (!slot.pinching) slot.consumedByUI = false;
        slot.activePinch = slot.pinching && !slot.consumedByUI;

        // Visuelles Fingerschnipsen (Daumen 4 + Mittelfinger 12)
        const tmRatio = FL.dist2D(lm[4], lm[12]) / handScale;
        const mwRatio = FL.dist2D(lm[12], lm[0]) / handScale;
        const mtbRatio = FL.dist2D(lm[12], lm[2]) / handScale;
        if (tmRatio < 0.36 && tmRatio <= slot.pinchRatio * 1.18) {
          if (nowMs > slot.snap.cockedUntil) {
            slot.snap.minRatio = tmRatio;
            slot.snap.cockedMiddleWrist = mwRatio;
          } else {
            slot.snap.minRatio = Math.min(slot.snap.minRatio, tmRatio);
            slot.snap.cockedMiddleWrist = Math.max(slot.snap.cockedMiddleWrist, mwRatio);
          }
          slot.snap.cockedUntil = nowMs + 340;
          slot.snap.cockedPos = { x: (lm[4].x + lm[12].x) * 0.5, y: (lm[4].y + lm[12].y) * 0.5 };
        } else if (nowMs <= slot.snap.cockedUntil) {
          const jump = tmRatio - slot.snap.minRatio;
          const snappedIn = mwRatio < slot.snap.cockedMiddleWrist - 0.13 || mtbRatio < 0.88;
          if (jump >= 0.27 && tmRatio >= 0.55 && snappedIn) {
            slot.snap.cockedUntil = -9999;
            slot.snapEvent = { ...slot.snap.cockedPos };
          }
        }

        // Openness & Zeigefinger-Zeigen
        const ext = {};
        let extCount = 0;
        for (const tid of [8, 12, 16, 20]) {
          ext[tid] = FL.dist2D(lm[0], lm[tid]) > FL.dist2D(lm[0], lm[tid - 2]) * 1.08;
          if (ext[tid]) extCount++;
        }
        slot.openness = extCount / 4;
        slot.indexPointing = Boolean(ext[8] && !ext[12] && !ext[16] && !ext[20]);

        const rawTiltDeg = Math.atan2(lm[9].x - lm[0].x, -(lm[9].y - lm[0].y)) * (180 / Math.PI);
        slot.signedTiltDeg = Math.round(rawTiltDeg);
        slot.wristAngleDeg = Math.round(Math.abs(rawTiltDeg));
      }
    }

    processUIInteraction(buttons, nowMs) {
      const hoveredSet = new Set();
      for (const hand of this.hands) {
        hand.hoveringUI = false;
        if (!hand.present) continue;
        if (hand.pinching && !hand.pinchJustPressed && !hand.consumedByUI) continue;

        const px = hand.pinchPos.x, py = hand.pinchPos.y, pad = 7;
        let hitBtn = null;
        for (const btn of buttons) {
          if (btn.disabled) continue;
          const r = btn.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (px >= r.left - pad && px <= r.right + pad && py >= r.top - pad && py <= r.bottom + pad) {
            hitBtn = btn;
            break;
          }
        }

        if (hitBtn) {
          hoveredSet.add(hitBtn);
          hand.hoveringUI = true;
          hand.roleTag = hand.pinching ? "Geklickt" : "Pinch · Klick";
          hand.roleColor = "#38bdf8";
          if (hand.pinchJustPressed && nowMs - hand.lastUiClickMs > 280) {
            hand.consumedByUI = true;
            hand.activePinch = false;
            hand.lastUiClickMs = nowMs;
            hitBtn.classList.add("hand-pressed");
            setTimeout(() => hitBtn.classList.remove("hand-pressed"), 180);
            this.clickRipples.push({ x: px, y: py, t: 0, color: "#38bdf8" });
            FL.sound.playTick(620, 0.055);
            hitBtn.click();
          }
        }
        hand.activePinch = hand.pinching && !hand.consumedByUI;
      }
      for (const btn of buttons) btn.classList.toggle("hand-hover", hoveredSet.has(btn));
    }

    getPresentHands() {
      return this.hands.filter((h) => h.present && h.landmarks.length === 21);
    }

    drawOverlay(ctx, canvasW, canvasH, { isPaper = false, hideCursor = false, showPalmNormal = false } = {}) {
      ctx.clearRect(0, 0, canvasW, canvasH);

      for (const rp of this.clickRipples) {
        ctx.strokeStyle = FL.hexToRgba(rp.color, (1 - rp.t) * 0.85);
        ctx.lineWidth = 2.4 * (1 - rp.t * 0.5);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 10 + rp.t * 28, 0, Math.PI * 2);
        ctx.stroke();
      }

      const present = this.getPresentHands();
      if (present.length === 0) return;

      ctx.save();
      for (const hand of present) {
        const lm = hand.landmarks;
        const accentHex = hand.roleColor || (hand.pinching ? (isPaper ? "#0284c7" : "#38bdf8") : null);
        const s = FL.clamp(hand.handScale, 42, 165);

        if (this.showSkeleton) {
          ctx.save();
          ctx.fillStyle = isPaper
            ? (accentHex ? "rgba(2, 132, 199, 0.11)" : "rgba(15, 23, 42, 0.08)")
            : (accentHex ? FL.hexToRgba(accentHex, 0.12) : "rgba(226, 232, 240, 0.11)");
          ctx.strokeStyle = isPaper
            ? (accentHex ? "rgba(2, 132, 199, 0.36)" : "rgba(15, 23, 42, 0.28)")
            : (accentHex ? FL.hexToRgba(accentHex, 0.38) : "rgba(226, 232, 240, 0.34)");
          ctx.lineWidth = FL.clamp(s * 0.08, 4, 11);
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.beginPath();
          PALM_POLY.forEach((idx, k) => (k === 0 ? ctx.moveTo(lm[idx].x, lm[idx].y) : ctx.lineTo(lm[idx].x, lm[idx].y)));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          for (const seg of FINGER_SEGMENTS) {
            const hl = seg.pinchFinger && (hand.pinching || hand.hoveringUI);
            ctx.strokeStyle = isPaper
              ? (hl ? "rgba(2, 132, 199, 0.24)" : "rgba(15, 23, 42, 0.13)")
              : (hl ? FL.hexToRgba(accentHex || "#38bdf8", 0.30) : "rgba(226, 232, 240, 0.18)");
            ctx.lineWidth = FL.clamp(s * seg.w, 5.5, 22);
            ctx.beginPath();
            ctx.moveTo(lm[seg.a].x, lm[seg.a].y);
            ctx.lineTo(lm[seg.b].x, lm[seg.b].y);
            ctx.stroke();
          }

          for (const [i, j] of HAND_CONNECTIONS) {
            const isPC = (i <= 4 && j <= 4) || (i >= 5 && i <= 8 && j >= 5 && j <= 8);
            ctx.strokeStyle = isPaper
              ? (isPC ? "rgba(2, 132, 199, 0.88)" : "rgba(15, 23, 42, 0.50)")
              : (isPC ? (accentHex ? FL.hexToRgba(accentHex, 0.88) : "rgba(186, 230, 253, 0.84)") : "rgba(255, 255, 255, 0.50)");
            ctx.lineWidth = isPC ? 1.9 : 1.35;
            ctx.beginPath();
            ctx.moveTo(lm[i].x, lm[i].y);
            ctx.lineTo(lm[j].x, lm[j].y);
            ctx.stroke();
          }

          for (let i = 0; i < 21; i++) {
            const isPT = i === 4 || i === 8;
            const isTip = FINGERTIP_IDS.includes(i);
            ctx.fillStyle = isPT
              ? (accentHex || (isPaper ? "#0284c7" : "#38bdf8"))
              : isPaper ? (isTip ? "#0f172a" : "rgba(15, 23, 42, 0.88)") : (isTip ? "#ffffff" : "rgba(255, 255, 255, 0.94)");
            ctx.strokeStyle = isPaper ? "rgba(255, 255, 255, 0.88)" : "rgba(15, 23, 42, 0.72)";
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(lm[i].x, lm[i].y, isPT ? 4.2 : isTip ? 3.2 : 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();

          if (showPalmNormal) {
            const pc = hand.palmCenter, pn = hand.palmNormal;
            const len = FL.clamp(hand.handScale * 0.55, 30, 68);
            ctx.strokeStyle = "rgba(0, 245, 255, 0.85)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(pc.x, pc.y, 6, 0, Math.PI * 2);
            ctx.moveTo(pc.x, pc.y);
            ctx.lineTo(pc.x + pn.x * len, pc.y + pn.y * len);
            ctx.stroke();
          }
        }

        if (!hideCursor) {
          const r = hand.pinching ? 8.2 : 10.5;
          ctx.beginPath();
          ctx.arc(hand.pinchPos.x, hand.pinchPos.y, r, 0, Math.PI * 2);
          ctx.strokeStyle = accentHex || (isPaper ? "rgba(15, 23, 42, 0.85)" : "rgba(255, 255, 255, 0.88)");
          ctx.lineWidth = hand.pinching ? 2.5 : 1.45;
          ctx.stroke();
          if (hand.pinching) {
            ctx.fillStyle = FL.hexToRgba(accentHex || "#38bdf8", 0.28);
            ctx.fill();
          }
        }

        if (hand.roleTag) {
          FL.drawPillLabel(
            ctx,
            FL.clamp(hand.pinchPos.x + (hand.palmCenter.x < canvasW * 0.5 ? -58 : 58), 64, canvasW - 64),
            FL.clamp(hand.pinchPos.y, 118, canvasH - 36),
            hand.roleTag,
            accentHex
          );
        }
      }
      ctx.restore();
    }
  }

  FL.HandTracker = HandTracker;
})(window);
