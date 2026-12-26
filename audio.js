// Bilingual Child-Friendly Voice (English + Spanish Web Speech API) & gentle Marimba Sound Effects

class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.enVoice = null;
    this.esVoice = null;
    this.pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    this.noteIndex = 0;
    this.lastChimeTime = 0;
    this.sequenceToken = 0;
    this._androidOnEnd = null;

    window.__onAndroidTtsDone = (token) => {
      if (token === this.sequenceToken && this._androidOnEnd) {
        const cb = this._androidOnEnd;
        this._androidOnEnd = null;
        cb();
      }
    };

    if ('speechSynthesis' in window) {
      this._pickVoices();
      window.speechSynthesis.onvoiceschanged = () => this._pickVoices();
    }
  }

  _hasAndroidTTS() {
    try {
      return Boolean(window.AndroidTTS && typeof window.AndroidTTS.speakSequence === 'function');
    } catch (_) {
      return false;
    }
  }

  _pickVoices() {
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return;

    this.enVoice =
      voices.find((v) => /en-US/i.test(v.lang) && /Google US English|Samantha|Aria|Jenny|Natural/i.test(v.name)) ||
      voices.find((v) => /en-US/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null;

    this.esVoice =
      voices.find((v) => /es-US|es-MX/i.test(v.lang) && /Google|Paulina|Dalia|Natural/i.test(v.name)) ||
      voices.find((v) => /es-US|es-MX/i.test(v.lang)) ||
      voices.find((v) => /es-ES/i.test(v.lang)) ||
      voices.find((v) => /^es/i.test(v.lang)) ||
      null;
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
    if (!val) {
      this.sequenceToken += 1;
      this._androidOnEnd = null;
      if (this._hasAndroidTTS()) {
        try {
          window.AndroidTTS.stop();
        } catch (_) {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }

  /**
   * Speak one or more language segments sequentially, e.g.:
   * [{ text: 'Circle!', lang: 'en-US' }, { text: '¡Círculo!', lang: 'es-MX' }]
   */
  speakSequence(segments, onStart, onEnd) {
    if (!this.enabled) return;
    const valid = (segments || []).filter((s) => s && s.text);
    if (!valid.length) return;

    this.sequenceToken += 1;
    const myToken = this.sequenceToken;

    // Prefer native Android TextToSpeech bridge when running inside the Android APK
    if (this._hasAndroidTTS()) {
      try {
        this._androidOnEnd = onEnd || null;
        if (onStart) onStart();
        const handled = window.AndroidTTS.speakSequence(JSON.stringify(valid), myToken);
        if (handled) return;
        this._androidOnEnd = null;
      } catch (_) {
        this._androidOnEnd = null;
      }
    }

    if (!('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      if (onStart) onStart();

      // Re-check voices in case Android loaded them lazily after page load
      if (!this.enVoice || !this.esVoice) {
        this._pickVoices();
      }

      // Queue all utterances synchronously inside the user gesture so Android Chrome
      // never blocks the Spanish utterance after the English utterance finishes.
      valid.forEach((seg, index) => {
        const utter = new SpeechSynthesisUtterance(seg.text);
        const isSpanish = /^es/i.test(seg.lang);
        const chosenVoice = isSpanish ? this.esVoice : this.enVoice;
        if (chosenVoice) utter.voice = chosenVoice;
        utter.lang = chosenVoice ? chosenVoice.lang : seg.lang;
        utter.rate = isSpanish ? 0.90 : 0.88;
        utter.pitch = 1.06;
        utter.volume = 1.0;

        if (index === valid.length - 1) {
          const done = () => {
            if (myToken === this.sequenceToken && onEnd) onEnd();
          };
          utter.onend = done;
          utter.onerror = done;
        }

        window.speechSynthesis.speak(utter);
      });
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
