/* ============================================================================
 * Fun — Spatial Hand Lab: WebAudio Synthesizer (Karplus-Strong, Metal, Harp,
 * Synth, Bass) + Effekt-Sounds (Hologram, Shockwave, Brush, Snap)
 * ========================================================================== */
(function (global) {
  "use strict";

  const FL = (global.FunLab = global.FunLab || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.reverbConvolver = null;
      this.reverbSend = null;
      this.metalDistCurve1 = null;
      this.metalDistCurve2 = null;
      this.warmCurve = null;
      this.muted = false;
      this.lastPluckAudioTime = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        return true;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -10;
      this.compressor.knee.value = 14;
      this.compressor.ratio.value = 5.5;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.86;

      this.reverbConvolver = this.ctx.createConvolver();
      this.reverbConvolver.buffer = this.createImpulseResponse(1.45, 2.8);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.24;

      this.compressor.connect(this.masterGain);
      this.reverbSend.connect(this.reverbConvolver);
      this.reverbConvolver.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.metalDistCurve1 = this.makeAsymmetricDriveCurve(28, 0.14);
      this.metalDistCurve2 = this.makeAsymmetricDriveCurve(52, 0.08);
      this.warmCurve = this.makeAsymmetricDriveCurve(4.5, 0.06);
      return true;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.86, this.ctx.currentTime, 0.02);
      }
    }

    ready() {
      if (this.muted) return false;
      if (!this.ctx) this.init();
      if (!this.ctx) return false;
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx.state === "running";
    }

    createImpulseResponse(duration, decay) {
      const sr = this.ctx.sampleRate;
      const length = Math.floor(sr * duration);
      const impulse = this.ctx.createBuffer(2, length, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          lp = lp * 0.62 + (Math.random() * 2 - 1) * env * 0.38;
          data[i] = lp;
        }
      }
      return impulse;
    }

    makeAsymmetricDriveCurve(drive, bias) {
      const n = 2048;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh((x + bias) * drive) - Math.tanh(bias * drive);
      }
      return curve;
    }

    createKarplusStrongBuffer(freq, duration, { brightness = 0.52, damping = 0.9968, pickPos = 0.28 } = {}) {
      const sr = this.ctx.sampleRate;
      const totalSamples = Math.floor(sr * duration);
      const buf = this.ctx.createBuffer(1, totalSamples, sr);
      const out = buf.getChannelData(0);

      const exactPeriod = sr / Math.max(freq, 40);
      const periodInt = Math.max(2, Math.floor(exactPeriod));
      const frac = exactPeriod - periodInt;

      const ring = new Float32Array(periodInt + 2);
      let prevNoise = 0;
      for (let i = 0; i < periodInt; i++) {
        prevNoise = prevNoise * (1 - brightness) + (Math.random() * 2 - 1) * brightness;
        ring[i] = prevNoise;
      }

      const pickDelay = Math.max(1, Math.min(periodInt - 1, Math.floor(periodInt * FL.clamp(pickPos, 0.08, 0.92))));
      const excited = new Float32Array(periodInt);
      for (let i = 0; i < periodInt; i++) {
        const j = (i - pickDelay + periodInt) % periodInt;
        excited[i] = (ring[i] - ring[j] * 0.72) * 0.85;
      }

      let mean = 0;
      for (let i = 0; i < periodInt; i++) mean += excited[i];
      mean /= periodInt;
      for (let i = 0; i < periodInt; i++) ring[i] = excited[i] - mean;

      const freqDecayAdjust = Math.pow(damping, Math.max(0.65, 220 / Math.max(freq, 65)));
      const blend = FL.clamp(brightness, 0.15, 0.92);

      let idx = 0, lastOut = 0, allpassState = 0;
      const apCoeff = (1 - frac) / (1 + frac);

      for (let n = 0; n < totalSamples; n++) {
        const nextIdx = (idx + 1) % periodInt;
        const filtered = (ring[idx] * blend + ring[nextIdx] * (1 - blend)) * freqDecayAdjust;
        const apOut = apCoeff * (filtered - allpassState) + lastOut;
        allpassState = apOut;
        lastOut = filtered;
        ring[idx] = apOut;

        let env = 1;
        if (n < 64) env = n / 64;
        else if (n > totalSamples - 1800) env = (totalSamples - n) / 1800;
        out[n] = apOut * env;
        idx = nextIdx;
      }
      return buf;
    }

    playTick(freq = 560, dur = 0.06) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.04, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.compressor);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playTuningTick(freq) { this.playTick(freq * 2, 0.07); }

    playThrowWhoosh() {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.2);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(920, now);
      bp.frequency.exponentialRampToValueAtTime(240, now + 0.19);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      src.connect(bp); bp.connect(g); g.connect(this.compressor);
      src.start(now);
    }

    playSnapClear() {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.16);
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(0.11, now + 0.006);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(og); og.connect(this.compressor); og.connect(this.reverbSend);
      osc.start(now); osc.stop(now + 0.22);
    }

    playHoloSwitch() {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      [440, 659.25, 880].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        const t0 = now + idx * 0.032;
        osc.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.048, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        osc.connect(g); g.connect(this.compressor); g.connect(this.reverbSend);
        osc.start(t0); osc.stop(t0 + 0.24);
      });
    }

    playHoloExplode(opening) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(opening ? 220 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(opening ? 540 : 210, now + 0.22);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(g); g.connect(this.compressor); g.connect(this.reverbSend);
      osc.start(now); osc.stop(now + 0.26);
    }

    playShockwave() {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(165, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.42);
      subG.gain.setValueAtTime(0.001, now);
      subG.gain.linearRampToValueAtTime(0.26, now + 0.015);
      subG.gain.exponentialRampToValueAtTime(0.0005, now + 0.48);
      sub.connect(subG); subG.connect(this.compressor);
      sub.start(now); sub.stop(now + 0.5);
    }

    playBrushSoft(freq = 520) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.09);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.03, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(g); g.connect(this.compressor); g.connect(this.reverbSend);
      osc.start(now); osc.stop(now + 0.12);
    }

    pluck(voiceId, freq, velocity = 0.85, pickPos = 0.3, pan = 0) {
      if (this.muted) return;
      if (!this.ctx) this.init();
      if (!this.ctx) return;
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

      const now = this.ctx.currentTime;
      this.lastPluckAudioTime = performance.now();
      const vel = FL.clamp(velocity, 0.25, 1.0);

      const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain();
      if (panner.pan) panner.pan.setValueAtTime(FL.clamp(pan, -0.78, 0.78), now);
      panner.connect(this.compressor);

      if (voiceId === "guitar") {
        const src = this.ctx.createBufferSource();
        src.buffer = this.createKarplusStrongBuffer(freq, 2.3, { brightness: 0.42 + vel * 0.28, damping: 0.9968, pickPos });
        const tone = this.ctx.createBiquadFilter();
        tone.type = "lowpass";
        tone.frequency.setValueAtTime(2600 + vel * 2600, now);
        tone.frequency.exponentialRampToValueAtTime(1400, now + 1.5);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.92 * vel, now);
        src.connect(tone); tone.connect(gain); gain.connect(panner);
        const rev = this.ctx.createGain(); rev.gain.value = 0.26;
        gain.connect(rev); rev.connect(this.reverbSend);
        src.start(now);
        return;
      }

      if (voiceId === "harp") {
        const src = this.ctx.createBufferSource();
        src.buffer = this.createKarplusStrongBuffer(freq, 2.8, { brightness: 0.64, damping: 0.9978, pickPos: 0.44 });
        const shim = this.ctx.createOscillator();
        shim.type = "sine";
        shim.frequency.setValueAtTime(freq * 2, now);
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(0.1 * vel, now + 0.008);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.84 * vel, now);
        src.connect(gain); shim.connect(sg); sg.connect(gain); gain.connect(panner);
        const rev = this.ctx.createGain(); rev.gain.value = 0.55;
        gain.connect(rev); rev.connect(this.reverbSend);
        src.start(now); shim.start(now); shim.stop(now + 1.15);
        return;
      }

      if (voiceId === "synth") {
        const o1 = this.ctx.createOscillator(), o2 = this.ctx.createOscillator(), sub = this.ctx.createOscillator();
        o1.type = "sawtooth"; o2.type = "sawtooth"; sub.type = "triangle";
        o1.frequency.setValueAtTime(freq, now); o2.frequency.setValueAtTime(freq, now); sub.frequency.setValueAtTime(freq * 0.5, now);
        o1.detune.setValueAtTime(-8, now); o2.detune.setValueAtTime(8, now);
        const lpf = this.ctx.createBiquadFilter();
        lpf.type = "lowpass"; lpf.Q.value = 3.0;
        lpf.frequency.setValueAtTime(Math.min(7000, freq * 8), now);
        lpf.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.5), now + 0.55);
        const amp = this.ctx.createGain();
        amp.gain.setValueAtTime(0.0001, now);
        amp.gain.linearRampToValueAtTime(0.32 * vel, now + 0.012);
        amp.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
        o1.connect(lpf); o2.connect(lpf); sub.connect(lpf); lpf.connect(amp); amp.connect(panner);
        const rev = this.ctx.createGain(); rev.gain.value = 0.42;
        amp.connect(rev); rev.connect(this.reverbSend);
        o1.start(now); o2.start(now); sub.start(now);
        o1.stop(now + 2.05); o2.stop(now + 2.05); sub.stop(now + 2.05);
        return;
      }

      if (voiceId === "bass") {
        const bf = freq > 220 ? freq * 0.5 : freq;
        const src = this.ctx.createBufferSource();
        src.buffer = this.createKarplusStrongBuffer(bf, 1.9, { brightness: 0.32, damping: 0.9972, pickPos: 0.25 });
        const drive = this.ctx.createWaveShaper(); drive.curve = this.warmCurve;
        const lpf = this.ctx.createBiquadFilter(); lpf.type = "lowpass"; lpf.Q.value = 2.4;
        lpf.frequency.setValueAtTime(1400 * vel + 400, now);
        lpf.frequency.exponentialRampToValueAtTime(220, now + 0.42);
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.84 * vel, now);
        src.connect(drive); drive.connect(lpf); lpf.connect(g); g.connect(panner);
        src.start(now);
        return;
      }

      // Metal (power-chord + dual-stage tube distortion + 4x12 cab filter)
      const srcRoot = this.ctx.createBufferSource();
      srcRoot.buffer = this.createKarplusStrongBuffer(freq, 2.4, { brightness: 0.78, damping: 0.9976, pickPos: 0.14 });
      const srcFifth = this.ctx.createBufferSource();
      srcFifth.buffer = this.createKarplusStrongBuffer(freq * 1.4983, 2.1, { brightness: 0.68, damping: 0.997, pickPos: 0.18 });
      const fifthMix = this.ctx.createGain(); fifthMix.gain.value = 0.38;
      const stage1 = this.ctx.createWaveShaper(); stage1.curve = this.metalDistCurve1; stage1.oversample = "2x";
      const stage2 = this.ctx.createWaveShaper(); stage2.curve = this.metalDistCurve2; stage2.oversample = "2x";
      const cabLp = this.ctx.createBiquadFilter(); cabLp.type = "lowpass"; cabLp.frequency.value = 3450;
      const amp = this.ctx.createGain();
      amp.gain.setValueAtTime(0.001, now);
      amp.gain.linearRampToValueAtTime(0.36 * vel, now + 0.008);
      amp.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
      srcRoot.connect(stage1); srcFifth.connect(fifthMix); fifthMix.connect(stage1);
      stage1.connect(stage2); stage2.connect(cabLp); cabLp.connect(amp); amp.connect(panner);
      srcRoot.start(now); srcFifth.start(now);
    }

    // ------------------------------------------------------------------------
    // Drumbeat-Synthesizer (Kick, Snare, Hi-Hat & Hand-Clap für Air Strings)
    // ------------------------------------------------------------------------
    playDrumKick(vel = 0.9) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(148, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.13);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.75 * vel, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    playDrumSnare(vel = 0.72) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.16);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.34));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "bandpass"; hp.frequency.value = 1850; hp.Q.value = 0.9;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.45 * vel, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      src.connect(hp); hp.connect(ng); ng.connect(this.compressor);
      src.start(now);

      const body = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      body.type = "triangle";
      body.frequency.setValueAtTime(210, now);
      body.frequency.exponentialRampToValueAtTime(115, now + 0.07);
      bg.gain.setValueAtTime(0.32 * vel, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      body.connect(bg); bg.connect(this.compressor);
      body.start(now); body.stop(now + 0.1);
    }

    playDrumHiHat(vel = 0.36, open = false) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const dur = open ? 0.18 : 0.055;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * (open ? 0.42 : 0.28)));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 6800;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.28 * vel, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(hp); hp.connect(g); g.connect(this.compressor);
      src.start(now);
    }

    playDrumClap(vel = 0.85) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime;
      const offsets = [0, 0.011, 0.022];
      offsets.forEach((off, idx) => {
        const dur = idx === 2 ? 0.18 : 0.026;
        const len = Math.floor(this.ctx.sampleRate * dur);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.36));
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 1180; bp.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime((idx === 2 ? 0.48 : 0.34) * vel, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
        src.connect(bp); bp.connect(g); g.connect(this.compressor);
        const rev = this.ctx.createGain(); rev.gain.value = 0.25;
        g.connect(rev); rev.connect(this.reverbSend);
        src.start(now + off);
      });
    }
  }

  FL.sound = new SoundEngine();
})(window);
