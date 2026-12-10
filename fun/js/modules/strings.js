/* ============================================================================
 * Fun-Modul 1: Air Strings (Luft-Saiten-Instrument mit 5 Stimmen & Drumbeat)
 * - 2× Pinch -> sofort neue Saite zwischen beiden Händen spannen (kein Klatschen nötig!)
 * - Finger über Saite wischen -> Zupfen (Karplus-Strong Audio + Funken!)
 * - Klatschen -> Live-Drum-Hit · 2× im Takt klatschen -> Drumbeat (Tap-Tempo An/Aus)
 * - 1× Pinch auf Saite -> Verschieben/Wegwerfen · Schnipsen -> Alle löschen
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});

  const NOTE_NAMES_FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  const SCALES = [
    { id: "d-minor",   label: "D-Moll",     root: 2, intervals: [0, 2, 3, 5, 7, 8, 10] },
    { id: "d-pent",    label: "Pentatonik", root: 2, intervals: [0, 3, 5, 7, 10] },
    { id: "c-major",   label: "C-Dur",      root: 0, intervals: [0, 2, 4, 5, 7, 9, 11] }
  ];

  function buildScaleNotes(scale, minMidi = 40, maxMidi = 79) {
    const notes = [];
    for (let midi = minMidi; midi <= maxMidi; midi++) {
      const deg = ((midi - scale.root) % 12 + 12) % 12;
      if (scale.intervals.includes(deg)) {
        const octave = Math.floor(midi / 12) - 1;
        notes.push({ midi, name: NOTE_NAMES_FLAT[midi % 12] + octave, freq: 440 * Math.pow(2, (midi - 69) / 12) });
      }
    }
    return notes;
  }

  function lengthToQuantizedNote(lenNormW, scaleNotes) {
    const rawFreq = 47.14 / FL.clamp(lenNormW, 0.045, 0.62);
    const logRaw = Math.log2(rawFreq);
    let best = scaleNotes[0], bestErr = Infinity;
    for (const n of scaleNotes) {
      const err = Math.abs(Math.log2(n.freq) - logRaw);
      if (err < bestErr) { bestErr = err; best = n; }
    }
    return best;
  }

  const VOICES = {
    guitar: { id: "guitar", label: "Guitar", core: "#fff4df", glow: "#ff9b3d", hot: "#fff7e0", mid: "#ffb347", tail: "#ff5e14", style: "smooth", sparks: 22, speed: 310, len: 14, decay: 2.35, amp: 1.0 },
    harp:   { id: "harp",   label: "Harp",   core: "#ffffff", glow: "#cfe8ff", hot: "#ffffff", mid: "#d9efff", tail: "#88c6ff", style: "smooth", sparks: 16, speed: 190, len: 10, decay: 1.75, amp: 0.78 },
    synth:  { id: "synth",  label: "Synth",  core: "#f0fbff", glow: "#7dd3fc", hot: "#ffffff", mid: "#9be2ff", tail: "#38bdf8", style: "smooth", sparks: 16, speed: 210, len: 11, decay: 1.65, amp: 0.92 },
    bass:   { id: "bass",   label: "Bass",   core: "#ffedd5", glow: "#f59e0b", hot: "#fff4d6", mid: "#f59e0b", tail: "#c2410c", style: "smooth", sparks: 18, speed: 220, len: 13, decay: 1.90, amp: 1.25 },
    metal:  { id: "metal",  label: "Metal",  core: "#ffffff", glow: "#ff9d3b", hot: "#ffffff", mid: "#ffd166", tail: "#ff5500", style: "lightning", sparks: 46, speed: 520, len: 24, decay: 1.95, amp: 1.75 }
  };
  const VOICE_ORDER = ["guitar", "harp", "synth", "bass", "metal"];

  // 8-Step Drumbeat-Grooves (Achtelnoten)
  const BEAT_STYLES = [
    { id: "off",     label: "Beat: Aus" },
    { id: "rock",    label: "Rock",    kick: [1,0,0,0,1,1,0,0], snare: [0,0,1,0,0,0,1,0], hat: [1,1,1,1,1,1,1,1], clap: [0,0,0,0,0,0,1,0] },
    { id: "electro", label: "Electro", kick: [1,0,1,0,1,0,1,0], snare: [0,0,0,0,0,0,0,0], hat: [0,2,0,2,0,2,0,2], clap: [0,0,1,0,0,0,1,0] }
  ];

  const st = {
    voiceId: "guitar",
    scaleIdx: 0,
    scaleNotes: buildScaleNotes(SCALES[0]),
    strings: [],
    thrown: [],
    nextId: 1,
    drawing: { active: false, p1: { x: 0, y: 0 }, p2: { x: 0, y: 0 }, note: null, lastMidi: -1 },
    grabbing: { active: false, slot: -1, strId: null, lastPinch: { x: 0, y: 0 }, velHist: [] },
    clap: { prevDist: null, armed: true, lastClapMs: -9999 },
    beat: { styleIdx: 0, bpm: 108, step: 0, acc: 0, pulse: 0 },
    mouse: { down: false, drawing: false, start: { x: 0, y: 0 }, prev: { x: 0, y: 0 }, curr: { x: 0, y: 0 }, lastMidi: -1 },
    w: 1280,
    h: 720
  };

  function triggerBeatStep(stepIdx) {
    const style = BEAT_STYLES[st.beat.styleIdx];
    if (!style || style.id === "off") return;
    if (style.kick[stepIdx]) { FL.sound.playDrumKick(0.88); st.beat.pulse = 1.0; }
    if (style.snare[stepIdx]) { FL.sound.playDrumSnare(0.72); st.beat.pulse = Math.max(st.beat.pulse, 0.72); }
    if (style.clap[stepIdx]) { FL.sound.playDrumClap(0.68); st.beat.pulse = Math.max(st.beat.pulse, 0.78); }
    if (style.hat[stepIdx]) { FL.sound.playDrumHiHat(0.36, style.hat[stepIdx] === 2); }
  }

  function handleHandClap(mid, nowMs) {
    FL.sound.init();
    FL.sound.playDrumClap(0.92);
    FL.sound.playDrumKick(0.65);
    st.beat.pulse = 1.0;

    FL.fx.addRipple(mid.x, mid.y, Math.min(st.w, st.h) * 0.28, "#fbbf24", 0.85);
    FL.fx.addFlash(mid.x, mid.y, 34, "#fbbf24", 0.85, 4.5);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const sp = 120 + Math.random() * 180;
      FL.fx.addParticle({
        x: mid.x, y: mid.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.36, maxLife: 0.45, kind: "needle", length: 12, width: 1.5,
        hotColor: "#ffffff", midColor: "#fde68a", tailColor: "#f59e0b", drag: 0.91, gravity: 0
      });
    }

    const gap = nowMs - st.clap.lastClapMs;
    st.clap.lastClapMs = nowMs;
    if (gap >= 280 && gap <= 1150) {
      if (st.beat.styleIdx === 0) {
        st.beat.bpm = FL.clamp(Math.round(60000 / gap), 76, 152);
        st.beat.styleIdx = 1;
        st.beat.step = 0;
        st.beat.acc = 0;
      } else if (gap < 460) {
        // Schneller Doppelklatscher stoppt den Beat
        st.beat.styleIdx = 0;
      } else {
        // Rhythmisches Weiterklatschen übernimmt das neue Tempo!
        st.beat.bpm = FL.clamp(Math.round(60000 / gap), 76, 152);
      }
    }
  }

  function endpoints(str) {
    return { a: { x: str.ax * st.w, y: str.ay * st.h }, b: { x: str.bx * st.w, y: str.by * st.h } };
  }

  function createString(p1, p2, note, nowMs) {
    let a = p1, b = p2;
    if (b.y < a.y - 18 || (Math.abs(b.y - a.y) <= 18 && b.x < a.x)) { a = p2; b = p1; }
    const s = {
      id: st.nextId++,
      ax: a.x / st.w, ay: a.y / st.h, bx: b.x / st.w, by: b.y / st.h,
      note: note.name, midi: note.midi, freq: note.freq,
      graceUntil: nowMs + 180, lastPluckBySource: {},
      energy: 0.28, amp: 0, phase: 0, pluckT: 0.5, pluckDir: 1,
      activeVoice: st.voiceId, jaggedTimer: 0, jaggedOffsets: []
    };
    st.strings.push(s);
    for (let i = 0; i < 8; i++) {
      const u = Math.random();
      FL.fx.addParticle({
        x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u,
        vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40,
        life: 0.35 + Math.random() * 0.25, maxLife: 0.6, kind: "ember",
        length: 2, width: 1.4, hotColor: "#ffffff", midColor: "#ffe4b8", tailColor: "#ffaa55", drag: 0.93, gravity: 10
      });
    }
    return s;
  }

  function seedStarterChord(w, h) {
    st.strings = [];
    st.thrown = [];
    const now = performance.now() - 400;
    const specs = [
      { ax: 0.24, ay: 0.42, bx: 0.72, by: 0.36 },
      { ax: 0.28, ay: 0.56, bx: 0.68, by: 0.52 },
      { ax: 0.34, ay: 0.68, bx: 0.64, by: 0.66 }
    ];
    for (const sp of specs) {
      const p1 = { x: sp.ax * w, y: sp.ay * h };
      const p2 = { x: sp.bx * w, y: sp.by * h };
      const note = lengthToQuantizedNote(FL.dist2D(p1, p2) / w, st.scaleNotes);
      createString(p1, p2, note, now);
    }
  }

  function triggerPluck(str, pluckT, hit, speedNorm, dir, srcKey, nowMs) {
    if (nowMs < str.graceUntil) return;
    if (nowMs - (str.lastPluckBySource[srcKey] || 0) < 95) return;
    str.lastPluckBySource[srcKey] = nowMs;

    const v = VOICES[st.voiceId];
    const vel = FL.clamp(0.45 + speedNorm * 0.62, 0.45, 1.0);
    const { a, b } = endpoints(str);
    const pan = FL.clamp(((a.x + b.x) * 0.5 / st.w) * 1.5 - 0.75, -0.78, 0.78);

    str.energy = 1.0;
    str.amp = (12 + vel * 14) * v.amp;
    str.phase = 0;
    str.pluckT = FL.clamp(pluckT, 0.06, 0.94);
    str.pluckDir = dir >= 0 ? 1 : -1;
    str.activeVoice = st.voiceId;
    str.jaggedTimer = 0;

    FL.sound.pluck(st.voiceId, str.freq, vel, str.pluckT, pan);
    FL.fx.addFlash(hit.x, hit.y, v.id === "metal" ? 36 : 20, v.mid, v.id === "metal" ? 0.92 : 0.65, 5.5);

    const dx = b.x - a.x, dy = b.y - a.y, len = Math.max(1, Math.hypot(dx, dy));
    const baseAng = Math.atan2((dx / len) * str.pluckDir, (-dy / len) * str.pluckDir);
    const count = Math.round(v.sparks * (0.7 + vel * 0.4));
    for (let i = 0; i < count; i++) {
      const ang = Math.random() < 0.5 ? baseAng + (Math.random() - 0.5) * 1.4 : Math.random() * Math.PI * 2;
      const spd = v.speed * (0.3 + Math.random() * 0.9) * (0.7 + vel * 0.4);
      const isN = Math.random() < 0.72;
      const life = 0.25 + Math.random() * 0.38;
      FL.fx.addParticle({
        x: hit.x, y: hit.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        life, maxLife: life, kind: isN ? "needle" : "ember",
        length: v.len * (0.5 + Math.random() * 0.9), width: isN ? 1.4 : 1.7,
        hotColor: v.hot, midColor: v.mid, tailColor: v.tail, drag: 0.92, gravity: isN ? 320 : 80
      });
    }
  }

  function clearStrings(origin = null) {
    for (const s of st.strings) {
      const { a, b } = endpoints(s);
      for (let i = 0; i < 16; i++) {
        const u = i / 15;
        FL.fx.addParticle({
          x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u,
          vx: (Math.random() - 0.5) * 150, vy: (Math.random() - 0.5) * 150 - 20,
          life: 0.5, maxLife: 0.65, kind: i % 2 === 0 ? "needle" : "ember",
          length: 10, width: 1.4, hotColor: "#ffffff", midColor: "#ffdca3", tailColor: "#ff8c38", drag: 0.93, gravity: 60
        });
      }
    }
    st.strings = [];
    if (origin) FL.fx.addRipple(origin.x, origin.y, Math.min(st.w, st.h) * 0.4, "#ffdca3");
    FL.sound.playSnapClear();
  }

  FL.registerModule({
    id: "strings",
    name: "Air Strings",
    short: "Air Strings",
    tag: "Musik & Saiten",
    accent: "#fbbf24",
    desc: "Saiten sofort per 2× Pinch in die Luft spannen, per Finger-Wisch zupfen (Guitar, Harp, Synth, Bass, Metal) & per Klatschen einen Drumbeat starten.",

    init(w, h) {
      st.w = w; st.h = h;
      seedStarterChord(w, h);
    },

    onDeactivate() {
      st.beat.styleIdx = 0;
      st.drawing.active = false;
      st.grabbing.active = false;
    },

    resize(w, h) { st.w = w; st.h = h; },

    reset(w, h) { st.w = w; st.h = h; st.beat.styleIdx = 0; seedStarterChord(w, h); },

    getGestures() {
      return [
        { key: "2× Pinch", val: "Sofort neue Saite zwischen Händen spannen" },
        { key: "Finger-Wisch", val: "Über Saiten streichen zum Zupfen" },
        { key: "Klatschen", val: "Drum-Hit · 2× im Takt = Drumbeat (An/Aus)" }
      ];
    },

    getDockItems() {
      const bStyle = BEAT_STYLES[st.beat.styleIdx];
      return [
        ...VOICE_ORDER.map((vid) => ({
          id: `str-v-${vid}`,
          label: VOICES[vid].label,
          active: st.voiceId === vid,
          action: () => { st.voiceId = vid; FL.sound.playTick(560, 0.06); }
        })),
        { sep: true },
        {
          id: "str-beat",
          label: st.beat.styleIdx === 0 ? "Beat: Aus" : `Beat: ${bStyle.label} (${st.beat.bpm})`,
          active: st.beat.styleIdx !== 0,
          warn: st.beat.styleIdx !== 0,
          action: () => {
            st.beat.styleIdx = (st.beat.styleIdx + 1) % BEAT_STYLES.length;
            st.beat.step = 0;
            st.beat.acc = 0;
            if (st.beat.styleIdx !== 0) triggerBeatStep(0);
          }
        },
        {
          id: "str-scale",
          label: `Tonleiter: ${SCALES[st.scaleIdx].label}`,
          active: false,
          action: () => {
            st.scaleIdx = (st.scaleIdx + 1) % SCALES.length;
            st.scaleNotes = buildScaleNotes(SCALES[st.scaleIdx]);
          }
        },
        { id: "str-chord", label: "Akkord", active: false, action: (w, h) => seedStarterChord(w, h) },
        { id: "str-clear", label: "Löschen", active: false, action: () => clearStrings({ x: st.w * 0.5, y: st.h * 0.5 }) }
      ];
    },

    onSnap(origin) { clearStrings(origin); },

    update(dt, nowMs, hands, w, h) {
      st.w = w; st.h = h;
      const h0 = hands[0], h1 = hands[1];
      const bothP = h0.present && h1.present && h0.activePinch && h1.activePinch;

      // A. 2-Hand-Pinch -> sofort Saite zwischen beiden Händen spannen (kein Klatschen nötig!)
      if (st.drawing.active) {
        if (bothP) {
          st.drawing.p1 = { ...h0.pinchPos };
          st.drawing.p2 = { ...h1.pinchPos };
          const lenW = FL.dist2D(st.drawing.p1, st.drawing.p2) / w;
          st.drawing.note = lengthToQuantizedNote(lenW, st.scaleNotes);
          if (st.drawing.note.midi !== st.drawing.lastMidi && lenW >= 0.045) {
            st.drawing.lastMidi = st.drawing.note.midi;
            FL.sound.playTuningTick(st.drawing.note.freq);
          }
          h0.roleTag = "Saite";
          h1.roleTag = "Saite";
        } else {
          if (FL.dist2D(st.drawing.p1, st.drawing.p2) / w >= 0.045 && st.drawing.note) {
            createString(st.drawing.p1, st.drawing.p2, st.drawing.note, nowMs);
          }
          st.drawing.active = false;
          st.drawing.lastMidi = -1;
        }
      } else if (bothP && !st.grabbing.active) {
        const lenW = FL.dist2D(h0.pinchPos, h1.pinchPos) / w;
        st.drawing.active = true;
        st.drawing.p1 = { ...h0.pinchPos };
        st.drawing.p2 = { ...h1.pinchPos };
        st.drawing.note = lengthToQuantizedNote(lenW, st.scaleNotes);
        st.drawing.lastMidi = st.drawing.note.midi;
        FL.fx.addFlash((h0.pinchPos.x + h1.pinchPos.x) * 0.5, (h0.pinchPos.y + h1.pinchPos.y) * 0.5, 22, "#ffe4b5", 0.72);
        FL.sound.playTuningTick(st.drawing.note.freq);
      }

      // A2. Klatschen mit 2 offenen Händen -> Live-Drum-Hit & Tap-Tempo Drumbeat!
      if (h0.present && h1.present && !h0.pinching && !h1.pinching && !h0.hoveringUI && !h1.hoveringUI && h0.openness >= 0.4 && h1.openness >= 0.4) {
        const palmDist = FL.dist2D(h0.palmCenter, h1.palmCenter);
        const avgScale = (h0.handScale + h1.handScale) * 0.5;
        if (palmDist > avgScale * 1.45) {
          st.clap.armed = true;
        } else if (
          st.clap.armed &&
          palmDist < avgScale * 1.08 &&
          st.clap.prevDist !== null &&
          (st.clap.prevDist - palmDist) / Math.max(dt, 0.012) > avgScale * 1.75 &&
          nowMs - st.clap.lastClapMs > 240
        ) {
          st.clap.armed = false;
          handleHandClap({ x: (h0.palmCenter.x + h1.palmCenter.x) * 0.5, y: (h0.palmCenter.y + h1.palmCenter.y) * 0.5 }, nowMs);
        }
        st.clap.prevDist = palmDist;
      } else {
        st.clap.prevDist = null;
      }

      // A3. Laufender Drumbeat-Sequencer (Achtelnoten)
      st.beat.pulse = Math.max(0, st.beat.pulse - dt * 4.5);
      if (st.beat.styleIdx !== 0) {
        const stepDur = 60 / st.beat.bpm / 2;
        st.beat.acc += dt;
        while (st.beat.acc >= stepDur) {
          st.beat.acc -= stepDur;
          st.beat.step = (st.beat.step + 1) % 8;
          triggerBeatStep(st.beat.step);
        }
      }

      // B. 1-Hand-Pinch -> Saite greifen/verschieben/wegwerfen
      if (!st.drawing.active) {
        if (st.grabbing.active) {
          const gh = hands[st.grabbing.slot];
          const idx = st.strings.findIndex((s) => s.id === st.grabbing.strId);
          if (idx === -1) {
            st.grabbing.active = false;
          } else if (gh.present && gh.activePinch && !bothP) {
            const s = st.strings[idx];
            s.ax += (gh.pinchPos.x - st.grabbing.lastPinch.x) / w;
            s.ay += (gh.pinchPos.y - st.grabbing.lastPinch.y) / h;
            s.bx += (gh.pinchPos.x - st.grabbing.lastPinch.x) / w;
            s.by += (gh.pinchPos.y - st.grabbing.lastPinch.y) / h;
            st.grabbing.lastPinch = { ...gh.pinchPos };
            st.grabbing.velHist.push({ t: nowMs, x: gh.pinchPos.x, y: gh.pinchPos.y });
            while (st.grabbing.velHist.length > 0 && nowMs - st.grabbing.velHist[0].t > 110) st.grabbing.velHist.shift();
          } else {
            const s = st.strings[idx];
            const hist = st.grabbing.velHist;
            let vx = 0, vy = 0;
            if (hist.length >= 2) {
              const span = Math.max(0.016, (hist[hist.length - 1].t - hist[0].t) * 0.001);
              vx = (hist[hist.length - 1].x - hist[0].x) / span;
              vy = (hist[hist.length - 1].y - hist[0].y) / span;
            }
            if (Math.hypot(vx, vy) / w > 0.68) {
              st.strings.splice(idx, 1);
              const ep = endpoints(s);
              st.thrown.push({ ax: ep.a.x, ay: ep.a.y, bx: ep.b.x, by: ep.b.y, vx, vy, alpha: 1 });
              FL.sound.playThrowWhoosh();
            } else {
              s.graceUntil = nowMs + 180;
            }
            st.grabbing.active = false;
          }
        } else {
          const pHands = hands.filter((x) => x.present && x.activePinch);
          if (pHands.length === 1 && nowMs - pHands[0].pinchStartMs > 55) {
            let best = null, bestD = 32;
            for (const s of st.strings) {
              const ep = endpoints(s);
              const { dist } = FL.pointToSegmentDistance(pHands[0].pinchPos, ep.a, ep.b);
              if (dist < bestD) { bestD = dist; best = s; }
            }
            if (best) {
              st.grabbing = { active: true, slot: pHands[0].slotIndex, strId: best.id, lastPinch: { ...pHands[0].pinchPos }, velHist: [{ t: nowMs, ...pHands[0].pinchPos }] };
            }
          }
        }

        // C. Finger-Wisch -> Zupfen
        for (const hand of hands) {
          if (!hand.present || hand.pinching) continue;
          for (const tipId of [8, 12, 4]) {
            const prev = hand.prevTips[tipId], curr = hand.landmarks[tipId];
            if (!prev || !curr) continue;
            const move = FL.dist2D(prev, curr);
            if (move < 2.2) continue;
            for (const s of st.strings) {
              if (st.grabbing.active && st.grabbing.strId === s.id) continue;
              const ep = endpoints(s);
              const hit = FL.segmentIntersection(prev, curr, ep.a, ep.b);
              if (hit) {
                const dir = (ep.b.x - ep.a.x) * (curr.y - prev.y) - (ep.b.y - ep.a.y) * (curr.x - prev.x);
                triggerPluck(s, hit.u, hit, (move / Math.max(dt, 0.008)) / w, dir, `h-${hand.slotIndex}`, nowMs);
              }
            }
          }
        }
      }

      // Saiten-Schwingung aktualisieren
      for (const s of st.strings) {
        if (s.energy > 0.005) {
          const v = VOICES[s.activeVoice] || VOICES.guitar;
          s.energy *= Math.exp(-v.decay * dt);
          s.phase += dt * (28 + Math.min(48, s.freq * 0.14));
          if (v.style === "lightning") {
            s.jaggedTimer -= dt;
            if (s.jaggedTimer <= 0) {
              s.jaggedTimer = 0.032;
              s.jaggedOffsets = Array.from({ length: 29 }, (_, i) =>
                (i === 0 || i === 28) ? 0 : Math.sin((i / 28) * Math.PI) * (Math.random() * 2 - 1)
              );
            }
          }
        } else {
          s.energy = 0;
        }
      }

      for (let i = st.thrown.length - 1; i >= 0; i--) {
        const ts = st.thrown[i];
        ts.ax += ts.vx * dt; ts.ay += ts.vy * dt;
        ts.bx += ts.vx * dt; ts.by += ts.vy * dt;
        ts.vy += 900 * dt;
        ts.alpha -= dt * 2.2;
        if (ts.alpha <= 0) st.thrown.splice(i, 1);
      }
    },

    render(ctx, nowMs) {
      // Weggeworfene Saiten
      for (const ts of st.thrown) {
        ctx.save();
        ctx.globalAlpha = FL.clamp(ts.alpha, 0, 1);
        ctx.strokeStyle = "rgba(255,255,255,0.75)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ts.ax, ts.ay); ctx.lineTo(ts.bx, ts.by);
        ctx.stroke();
        ctx.restore();
      }

      // Gespannte Saiten
      for (const s of st.strings) {
        const { a, b } = endpoints(s);
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
        if (len < 4) continue;
        const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
        const isGrab = st.grabbing.active && st.grabbing.strId === s.id;
        const v = VOICES[s.activeVoice] || VOICES.guitar;
        const en = s.energy;
        const isLight = v.style === "lightning" && en > 0.08;

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const capH = isGrab ? 7.5 : 5.5;
        ctx.strokeStyle = en > 0.15 ? FL.hexToRgba(v.glow, 0.9) : "rgba(255,255,255,0.8)";
        ctx.lineWidth = isGrab ? 1.8 : 1.3;
        ctx.beginPath();
        ctx.moveTo(a.x - nx * capH, a.y - ny * capH); ctx.lineTo(a.x + nx * capH, a.y + ny * capH);
        ctx.moveTo(b.x - nx * capH, b.y - ny * capH); ctx.lineTo(b.x + nx * capH, b.y + ny * capH);
        ctx.stroke();

        const evalWave = (u) => en < 0.015 || isLight ? 0 :
          (Math.sin(Math.PI * u) * Math.sin(s.phase) + 0.34 * Math.sin(2 * Math.PI * u) * Math.sin(s.phase * 2.02 + 0.6) * Math.sin(Math.PI * s.pluckT)) * s.amp * en * s.pluckDir;

        // 9 Bund-Markierungen
        ctx.strokeStyle = `rgba(255,255,255,${(0.42 * (1 - en * 0.3)).toFixed(2)})`;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        for (let i = 1; i <= 9; i++) {
          const u = i / 10, disp = evalWave(u);
          const px = a.x + dx * u + nx * disp, py = a.y + dy * u + ny * disp;
          ctx.moveTo(px - nx * 2.6, py - ny * 2.6); ctx.lineTo(px + nx * 2.6, py + ny * 2.6);
        }
        ctx.stroke();

        const traceBody = () => {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          const segs = 28;
          for (let i = 1; i < segs; i++) {
            const u = i / segs;
            const disp = isLight ? (s.jaggedOffsets[i] || 0) * Math.min(38, s.amp * 1.2 * en + 6 * en) : evalWave(u);
            ctx.lineTo(a.x + dx * u + nx * disp, a.y + dy * u + ny * disp);
          }
          ctx.lineTo(b.x, b.y);
        };

        if (en < 0.015) {
          traceBody();
          ctx.strokeStyle = isGrab ? "#ffffff" : "rgba(255,255,255,0.82)";
          ctx.lineWidth = isGrab ? 2.1 : 1.4;
          ctx.stroke();
        } else {
          traceBody(); ctx.strokeStyle = FL.hexToRgba(v.glow, isLight ? 0.38 * en : 0.34 * en); ctx.lineWidth = isLight ? 10 : 7.5; ctx.stroke();
          traceBody(); ctx.strokeStyle = FL.hexToRgba(v.glow, 0.72 * en); ctx.lineWidth = isLight ? 4.0 : 3.0; ctx.stroke();
          traceBody(); ctx.strokeStyle = v.core; ctx.lineWidth = 1.6; ctx.stroke();
        }

        ctx.font = "600 11px -apple-system, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = en > 0.2 ? v.core : "rgba(255,255,255,0.78)";
        ctx.fillText(s.note, a.x - ux * 18, a.y - uy * 18);
        ctx.restore();
      }

      // Gerade gespannte Saite (2× Pinch oder Maus-Ziehen)
      const activeCreate = st.drawing.active
        ? { p1: st.drawing.p1, p2: st.drawing.p2, note: st.drawing.note }
        : st.mouse.drawing
          ? { p1: st.mouse.start, p2: st.mouse.curr, note: lengthToQuantizedNote(FL.dist2D(st.mouse.start, st.mouse.curr) / st.w, st.scaleNotes) }
          : null;

      if (activeCreate) {
        const { p1, p2, note } = activeCreate;
        const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy);
        if (len > 8) {
          const nx = -dy / len, ny = dx / len, segs = FL.clamp(Math.floor(len / 12), 10, 40), ph = nowMs * 0.024;
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const u = i / segs, jit = Math.sin(u * 29 + ph) * 3.2 * Math.sin(u * Math.PI);
            const x = p1.x + dx * u + nx * jit, y = p1.y + dy * u + ny * jit;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = "rgba(255, 220, 175, 0.34)"; ctx.lineWidth = 6.5; ctx.stroke();
          ctx.strokeStyle = "rgba(255, 250, 240, 0.94)"; ctx.lineWidth = 1.6; ctx.stroke();
          for (const pt of [p1, p2]) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
          }
          if (note) FL.drawPillLabel(ctx, (p1.x + p2.x) * 0.5, Math.min(p1.y, p2.y) - 18, note.name, "#fbbf24");
          ctx.restore();
        }
      }

      // Laufender Drumbeat-Step-Indikator unten mittig (wenn Beat aktiv)
      if (st.beat.styleIdx !== 0) {
        const style = BEAT_STYLES[st.beat.styleIdx];
        const cx = st.w * 0.5;
        const by = st.h - 28;
        ctx.save();
        for (let i = 0; i < 8; i++) {
          const sx = cx + (i - 3.5) * 18;
          const active = i === st.beat.step;
          const accent = style.kick[i] || style.clap[i] || style.snare[i];
          const r = active ? 5.2 + st.beat.pulse * 2.0 : accent ? 3.5 : 2.3;
          ctx.fillStyle = active ? "#fbbf24" : accent ? "rgba(251, 191, 36, 0.42)" : "rgba(255, 255, 255, 0.22)";
          ctx.beginPath();
          ctx.arc(sx, by, r, 0, Math.PI * 2);
          ctx.fill();
        }
        FL.drawPillLabel(ctx, cx, by - 22, `🥁 ${style.label} · ${st.beat.bpm} BPM`, "#fbbf24");
        ctx.restore();
      }
    },

    onPointerDown(x, y) {
      FL.sound.init();
      st.mouse.down = true;
      st.mouse.prev = { x, y };
      st.mouse.curr = { x, y };
      // Wenn nah an einer Saite -> direkt zupfen; sonst neue Saite spannen!
      for (const s of st.strings) {
        const ep = endpoints(s);
        const { dist, t } = FL.pointToSegmentDistance({ x, y }, ep.a, ep.b);
        if (dist < 24) {
          triggerPluck(s, t, { x, y }, 0.85, 1, "ptr-tap", performance.now());
          st.mouse.drawing = false;
          return true;
        }
      }
      st.mouse.drawing = true;
      st.mouse.start = { x, y };
      st.mouse.lastMidi = -1;
      return true;
    },

    onPointerMove(x, y) {
      const prev = st.mouse.curr;
      st.mouse.prev = { ...prev };
      st.mouse.curr = { x, y };
      if (st.mouse.drawing) {
        const lenW = FL.dist2D(st.mouse.start, st.mouse.curr) / st.w;
        if (lenW >= 0.045) {
          const note = lengthToQuantizedNote(lenW, st.scaleNotes);
          if (note.midi !== st.mouse.lastMidi) {
            st.mouse.lastMidi = note.midi;
            FL.sound.playTuningTick(note.freq);
          }
        }
      } else {
        // Über Saiten streichen (mit Maus oder gedrücktem Touch-Finger) zupft sie an!
        const move = FL.dist2D(prev, st.mouse.curr);
        if (move > 2) {
          for (const s of st.strings) {
            const ep = endpoints(s);
            const hit = FL.segmentIntersection(prev, st.mouse.curr, ep.a, ep.b);
            if (hit) {
              const dir = (ep.b.x - ep.a.x) * (y - prev.y) - (ep.b.y - ep.a.y) * (x - prev.x);
              triggerPluck(s, hit.u, hit, FL.clamp(move / 30, 0.4, 1.0), dir, "ptr-swipe", performance.now());
            }
          }
        }
      }
    },

    onPointerUp() {
      if (st.mouse.drawing) {
        const lenW = FL.dist2D(st.mouse.start, st.mouse.curr) / st.w;
        if (lenW >= 0.045) {
          const note = lengthToQuantizedNote(lenW, st.scaleNotes);
          createString(st.mouse.start, st.mouse.curr, note, performance.now());
        }
      }
      st.mouse.down = false;
      st.mouse.drawing = false;
    },

    onKeyDown(k) {
      const idx = parseInt(k, 10) - 1;
      if (idx >= 0 && idx < VOICE_ORDER.length) st.voiceId = VOICE_ORDER[idx];
      else if (k.toLowerCase() === "c") clearStrings({ x: st.w * 0.5, y: st.h * 0.5 });
      else if (k.toLowerCase() === "b") {
        st.beat.styleIdx = (st.beat.styleIdx + 1) % BEAT_STYLES.length;
        st.beat.step = 0;
        st.beat.acc = 0;
        if (st.beat.styleIdx !== 0) triggerBeatStep(0);
      }
    }
  });
})(window);
