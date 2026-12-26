// Child-friendly Voice (Web Speech API) & gentle Marimba Sound Effects (Web Audio API)

class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.voice = null;
    this.pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 D5 E5 G5 A5 C6
    this.noteIndex = 0;
    this.lastChimeTime = 0;

    if ('speechSynthesis' in window) {
      this._pickVoice();
      window.speechSynthesis.onvoiceschanged = () => this._pickVoice();
    }
  }

  _pickVoice() {
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return;
    // Prefer warm English voices on Android / Chrome / iOS
    this.voice =
      voices.find((v) => /en-US/i.test(v.lang) && /Google US English|Samantha|Aria|Jenny|Natural/i.test(v.name)) ||
      voices.find((v) => /en-US/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      voices[0];
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(val) {
    this.enabled = val;
    if (!val && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, onStart, onEnd) {
    if (!this.enabled || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      if (this.voice) utter.voice = this.voice;
      utter.lang = 'en-US';
      utter.rate = 0.88; // Warm, clear pace for young learners
      utter.pitch = 1.08;
      utter.volume = 1.0;
      if (onStart) utter.onstart = onStart;
      if (onEnd) utter.onend = onEnd;
      utter.onerror = () => {
        if (onEnd) onEnd();
      };
      window.speechSynthesis.speak(utter);
    } catch (_) {
      if (onEnd) onEnd();
    }
  }

  playTraceChime() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastChimeTime < 140) return;
    this.lastChimeTime = nowMs;

    this.unlock();
    if (!this.ctx) return;

    const freq = this.pentatonic[this.noteIndex % this.pentatonic.length];
    this.noteIndex += 1;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playPop() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playFanfare() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  resetChimeScale() {
    this.noteIndex = 0;
  }
}

window.soundEngine = new SoundEngine();
