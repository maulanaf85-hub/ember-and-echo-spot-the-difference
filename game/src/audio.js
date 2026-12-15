// Ember & Echo — procedural audio. Every sound is synthesised with
// WebAudio oscillators: find-chimes that climb with your streak, a soft
// thud for a wrong guess, hint sparkles, scene-clear fanfares and a
// gentle music-box loop whose key follows the scene. No audio files.

const SCENE_SCALES = [
  [262, 294, 330, 392, 440, 523], // lantern market — warm major
  [294, 330, 370, 440, 494, 587], // clocktower — bright morning
  [247, 294, 330, 370, 440, 494], // bookshop — rainy minor lift
  [220, 262, 294, 330, 392, 440], // night train — low and sleepy
  [330, 370, 415, 494, 554, 659], // greenhouse — glassy high
  [196, 247, 294, 370, 440, 494], // reef — deep blue
  [349, 392, 440, 523, 587, 698], // patisserie — sugary
  [262, 311, 349, 392, 466, 523], // observatory — starlit
];

export class EmberAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.sceneIndex = 0;
    this.musicTimer = 0;
    this.step = 0;
  }

  // Browsers require a gesture first; main.js calls this on any input.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  setScene(index) {
    this.sceneIndex = index % SCENE_SCALES.length;
    this.step = 0;
  }

  tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // A find rings higher the longer your streak burns.
  playFind(streak) {
    const scale = SCENE_SCALES[this.sceneIndex];
    const note = scale[Math.min(streak, scale.length - 1)] * 2;
    this.tone(note, 0, 0.5, 'sine', 0.2);
    this.tone(note * 1.5, 0.05, 0.42, 'sine', 0.1);
    this.tone(note * 2, 0.1, 0.34, 'triangle', 0.06);
  }

  playWrong() {
    this.tone(148, 0, 0.28, 'triangle', 0.2, 96);
    this.tone(74, 0.02, 0.3, 'sine', 0.16, 58);
  }

  playHint() {
    const scale = SCENE_SCALES[this.sceneIndex];
    scale.slice(2).forEach((f, i) => this.tone(f * 2, i * 0.07, 0.4, 'sine', 0.09));
  }

  playTick() {
    this.tone(1180, 0, 0.07, 'square', 0.035);
  }

  playSceneClear(stars) {
    const scale = SCENE_SCALES[this.sceneIndex];
    scale.forEach((f, i) => this.tone(f * 2, i * 0.11, 0.65, 'triangle', 0.14));
    if (stars >= 3) this.tone(scale[5] * 4, 0.72, 0.8, 'sine', 0.12);
  }

  playCampaignClear() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      this.tone(f, i * 0.16, 0.9, 'triangle', 0.15));
  }

  playTimeUp() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, i * 0.2, 0.55, 'triangle', 0.14));
  }

  // Sparse music-box arpeggio, called from the game loop with dt seconds.
  updateMusic(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.46;
    const scale = SCENE_SCALES[this.sceneIndex];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
    const note = scale[pattern[this.step % pattern.length]];
    this.step++;
    if (this.step % 8 === 1) this.tone(scale[0] / 2, 0, 2.6, 'sine', 0.07);
    this.tone(note * 2, 0, 1.1, 'sine', 0.045);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}
