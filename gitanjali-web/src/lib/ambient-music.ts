/**
 * Background music, synthesised in the browser with Web Audio: nothing to download and no licence to track.
 * classical: a Bharatanatyam feel. Mridangam in Adi talam (8 beats), the nattuvangam cymbal on each beat,
 * a veena-like phrase in raga Hamsadhwani, over a soft tanpura drone on D.
 * freestyle: a soft lo-fi groove at 88 BPM over Am, F, C, G.
 * Switching mood crossfades between the two.
 */
export type Mood = "classical" | "freestyle";

const SA = 146.83; // D3
const C_BPM = 80;
const C_STEP = 60 / C_BPM / 4; // one 16th of a beat: tha-ka-dhi-mi
// Mridangam strokes per 16th across one Adi talam cycle (32 steps).
// T = tha (bass + ring), k = ki/ka (dry slap), d = dhi (ringing), m = mi (light), - = rest.
const MRIDANGAM = "Tkdm" + "Tkdm" + "Tkdm" + "Tkdm" + "Tkdm" + "Tkdm" + "T-d-" + "T-dT";
// Hamsadhwani (S R2 G3 P N3 S'), as ratios of Sa, one note per beat over two cycles; 0 = rest.
const HAMSADHWANI = [1, 9 / 8, 5 / 4, 3 / 2, 15 / 8, 2];
const PHRASE = [4, 0, 3, 2, 1, 0, 0, 0, 3, 4, 5, 6, 5, 4, 3, 0];
const BPM = 88;
const STEP = 60 / BPM / 4; // one 16th note
const LOOKAHEAD = 0.25;
const FADE = 1.6;
const VOLUME = 0.22;

// Am, F, C, G: bass root (Hz) and pad notes.
const BARS: { bass: number; pad: number[] }[] = [
  { bass: 55.0, pad: [220.0, 261.63, 329.63] },
  { bass: 43.65, pad: [174.61, 220.0, 261.63] },
  { bass: 65.41, pad: [196.0, 261.63, 329.63] },
  { bass: 49.0, pad: [196.0, 246.94, 293.66] },
];
const KICK = new Set([0, 7, 10]);
const SNARE = new Set([4, 12]);
const BASS = new Set([0, 7, 10]);

export class AmbientMusic {
  private ctx: AudioContext;
  private master: GainNode;
  private reverb: ConvolverNode;
  private bus: Record<Mood, GainNode>;
  private noise: AudioBuffer;
  private timer: ReturnType<typeof setInterval> | null = null;
  private mood: Mood;
  private liveUntil: Record<Mood, number> = { classical: 0, freestyle: 0 };
  private nextBeat = 0;
  private cstep = 0;
  private nextStep = 0;
  private step = 0;

  constructor(mood: Mood) {
    this.mood = mood;
    this.ctx = new AudioContext();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(comp).connect(this.ctx.destination);

    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = this.impulse(2.8);
    const wet = this.ctx.createGain();
    wet.gain.value = 0.45;
    this.reverb.connect(wet).connect(this.master);

    this.bus = { classical: this.ctx.createGain(), freestyle: this.ctx.createGain() };
    for (const m of ["classical", "freestyle"] as const) {
      this.bus[m].gain.value = m === mood ? 1 : 0;
      this.bus[m].connect(this.master);
      const send = this.ctx.createGain();
      send.gain.value = m === "classical" ? 0.7 : 0.25;
      this.bus[m].connect(send).connect(this.reverb);
    }
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  get playing() {
    return this.timer !== null;
  }

  async play() {
    if (this.timer) return;
    await this.ctx.resume();
    const now = this.ctx.currentTime + 0.05;
    this.nextBeat = Math.max(this.nextBeat, now);
    this.nextStep = Math.max(this.nextStep, now);
    this.liveUntil[this.mood] = Infinity;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(VOLUME, now, 0.6);
    this.timer = setInterval(() => this.schedule(), 40);
  }

  pause() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0, now, 0.25);
    setTimeout(() => {
      if (!this.timer) void this.ctx.suspend();
    }, 1200);
  }

  setMood(mood: Mood) {
    if (mood === this.mood) return;
    const now = this.ctx.currentTime;
    this.liveUntil[this.mood] = now + FADE + 0.5;
    this.liveUntil[mood] = Infinity;
    this.bus[this.mood].gain.setTargetAtTime(0, now, FADE / 3);
    this.bus[mood].gain.setTargetAtTime(1, now, FADE / 3);
    this.mood = mood;
  }

  close() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    void this.ctx.close();
  }

  private schedule() {
    const horizon = this.ctx.currentTime + LOOKAHEAD;
    // Skip ahead after the tab was throttled, rather than playing a burst of late notes.
    if (this.nextBeat < this.ctx.currentTime - 0.5) this.nextBeat = this.ctx.currentTime;
    if (this.nextStep < this.ctx.currentTime - 0.5) this.nextStep = this.ctx.currentTime;
    while (this.nextBeat < horizon) {
      if (this.nextBeat < this.liveUntil.classical) this.bharatanatyam(this.nextBeat, this.cstep);
      this.nextBeat += C_STEP;
      this.cstep++;
    }
    while (this.nextStep < horizon) {
      if (this.nextStep < this.liveUntil.freestyle) this.groove(this.nextStep, this.step);
      this.nextStep += STEP;
      this.step++;
    }
  }

  /* ---------- Classical: Bharatanatyam ---------- */

  private bharatanatyam(t: number, step: number) {
    const s = step % 32;
    if (step % 8 === 0) this.tanpura(t, (step / 8) % 4);
    const stroke = MRIDANGAM[s];
    if (stroke === "T") { this.thom(t, s === 0 ? 0.55 : 0.4); this.ring(t, 0.16); }
    else if (stroke === "d") this.ring(t, 0.13);
    else if (stroke === "k") this.slap(t, 0.12);
    else if (stroke === "m") this.slap(t, 0.06);
    if (s % 4 === 0) this.cymbal(t, s === 0 ? 0.07 : 0.035);
    if (step % 4 === 0) {
      const note = PHRASE[(step / 4) % PHRASE.length];
      if (note) this.veena(t, SA * 2 * HAMSADHWANI[note - 1]);
    }
  }

  /** Mridangam left head: a low, slightly falling boom. */
  private thom(t: number, level: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(68, t + 0.18);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    o.connect(g).connect(this.bus.classical);
    o.start(t);
    o.stop(t + 0.5);
  }

  /** Mridangam right head, tuned to Sa: a short ringing tone with its overtones. */
  private ring(t: number, level: number) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    g.connect(this.bus.classical);
    for (const [ratio, amp] of [[2, 1], [4, 0.5], [6, 0.3], [8, 0.15]] as const) {
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.frequency.value = SA * ratio;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + 0.38);
    }
  }

  /** Dry finger slap on the right head. */
  private slap(t: number, level: number) {
    this.noiseHit(t, 0.05, "bandpass", 2600, level, "classical");
  }

  /** Nattuvangam: small brass cymbals, inharmonic partials with a long shimmer. */
  private cymbal(t: number, level: number) {
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.9);
    hp.connect(g).connect(this.bus.classical);
    for (const f of [2420, 3530, 4710, 5890]) {
      const o = this.ctx.createOscillator();
      o.type = "square";
      o.frequency.value = f;
      o.connect(hp);
      o.start(t);
      o.stop(t + 0.95);
    }
  }

  /** Veena-like pluck that slides up into the note (a small gamaka). */
  private veena(t: number, freq: number) {
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(2600, t);
    f.frequency.exponentialRampToValueAtTime(500, t + 1.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    f.connect(g).connect(this.bus.classical);
    for (const [type, cents] of [["sawtooth", 0], ["triangle", 4]] as const) {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq * 0.944, t); // a semitone below
      o.frequency.exponentialRampToValueAtTime(freq, t + 0.09);
      o.detune.value = cents;
      o.connect(f);
      o.start(t);
      o.stop(t + 1.65);
    }
  }

  /* ---------- Tanpura ---------- */

  private tanpura(t: number, string: number) {
    const freq = [SA * 0.75, SA, SA, SA / 2][string];
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(string === 3 ? 0.11 : 0.08, t + 0.02);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);

    // The jawari bridge: a bright buzz whose brightness falls as the string rings.
    const tone = this.ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.Q.value = 6;
    tone.frequency.setValueAtTime(3200, t);
    tone.frequency.exponentialRampToValueAtTime(700, t + 4);
    tone.connect(out);

    for (const cents of [-3, 3]) {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = cents;
      o.connect(tone);
      o.start(t);
      o.stop(t + 5.6);
    }
    const body = this.ctx.createOscillator();
    body.frequency.value = freq;
    const bodyGain = this.ctx.createGain();
    bodyGain.gain.value = 0.6;
    body.connect(bodyGain).connect(out);
    body.start(t);
    body.stop(t + 5.6);

    out.connect(this.bus.classical);
  }

  /* ---------- Freestyle: lo-fi groove ---------- */

  private groove(t: number, step: number) {
    const s = step % 16;
    const bar = BARS[Math.floor(step / 16) % BARS.length];
    const at = s % 2 ? t + STEP * 0.18 : t; // swing
    if (KICK.has(s)) this.kick(at);
    if (SNARE.has(s)) this.snare(at);
    if (s % 2 === 0) this.hat(at, s % 4 === 0 ? 0.09 : 0.05);
    if (BASS.has(s)) this.bass(at, bar.bass, s === 0 ? STEP * 6 : STEP * 3);
    if (s === 0) this.pad(at, bar.pad, STEP * 16);
  }

  private kick(t: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g).connect(this.bus.freestyle);
    o.start(t);
    o.stop(t + 0.42);
  }

  private snare(t: number) {
    this.noiseHit(t, 0.18, "highpass", 1400, 0.35);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.value = 190;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g).connect(this.bus.freestyle);
    o.start(t);
    o.stop(t + 0.1);
  }

  private hat(t: number, level: number) {
    this.noiseHit(t, 0.045, "highpass", 7500, level);
  }

  private noiseHit(t: number, length: number, type: BiquadFilterType, freq: number, level: number, bus: Mood = "freestyle") {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + length);
    src.connect(f).connect(g).connect(this.bus[bus]);
    src.start(t, Math.random() * 0.5);
    src.stop(t + length + 0.02);
  }

  private bass(t: number, freq: number, length: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq * 2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + length);
    o.connect(g).connect(this.bus.freestyle);
    o.start(t);
    o.stop(t + length + 0.05);
  }

  private pad(t: number, notes: number[], length: number) {
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1100;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.4);
    g.gain.setValueAtTime(0.06, t + length - 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    f.connect(g);
    g.connect(this.bus.freestyle);
    for (const n of notes) {
      for (const cents of [-6, 6]) {
        const o = this.ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = n;
        o.detune.value = cents;
        o.connect(f);
        o.start(t);
        o.stop(t + length + 0.05);
      }
    }
  }

  private impulse(seconds: number) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }
}
