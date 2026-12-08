/**
 * SoundManager — 100% Web Audio API thuần, không cần file âm thanh ngoài.
 * Âm sắc dịu nhẹ, ấm áp dành cho trẻ 6 tuổi, an toàn tuyệt đối (không throw lỗi).
 */

const STORAGE_MUTE_KEY = 'telex_kids_muted_v1';
const STORAGE_BGM_KEY = 'telex_kids_bgm_v1';

// Thang âm ngũ cung vui tươi (C5, D5, E5, G5, A5, C6, D6, E6)
const PENTATONIC_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

// Giai điệu nhạc nền marimba dịu nhẹ cho bé (C major pentatonic, 0 = nghỉ)
const BGM_MELODY = [
  523.25, 659.25, 783.99, 659.25,
  880.0, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99,
  659.25, 587.33, 523.25, 0,
];

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = this._loadMutedState();
    this.musicEnabled = this._loadBgmState();
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  _loadBgmState() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return true;
      const val = window.localStorage.getItem(STORAGE_BGM_KEY);
      return val === null ? true : val === 'true';
    } catch {
      return true;
    }
  }

  _saveBgmState(val) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_BGM_KEY, String(Boolean(val)));
      }
    } catch {
      // Bỏ qua
    }
  }

  _loadMutedState() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      return window.localStorage.getItem(STORAGE_MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  _saveMutedState(val) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_MUTE_KEY, String(Boolean(val)));
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  isMuted() {
    return this.muted;
  }

  setMuted(value) {
    this.muted = Boolean(value);
    this._saveMutedState(this.muted);
    if (this.muted) {
      this.stopBgMusic();
    } else if (this.musicEnabled) {
      this.startBgMusic();
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  isMusicEnabled() {
    return this.musicEnabled;
  }

  setMusicEnabled(value) {
    this.musicEnabled = Boolean(value);
    this._saveBgmState(this.musicEnabled);
    if (this.musicEnabled && !this.muted) {
      this.startBgMusic();
    } else {
      this.stopBgMusic();
    }
    return this.musicEnabled;
  }

  toggleMusic() {
    return this.setMusicEnabled(!this.musicEnabled);
  }

  _playBgmNote(freq) {
    if (!freq || this.muted || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    } catch {
      // Safe fallback
    }
  }

  startBgMusic() {
    if (this.muted || !this.musicEnabled || typeof window === 'undefined') return;
    if (this.bgmTimer) return;
    const ctx = this._getContext(false);
    if (!ctx) return;

    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.musicEnabled) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      const freq = BGM_MELODY[this.bgmStep % BGM_MELODY.length];
      this._playBgmNote(freq);
      this.bgmStep = (this.bgmStep + 1) % BGM_MELODY.length;
    }, 440);
  }

  stopBgMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _getContext(autoStartBgm = true) {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (autoStartBgm && this.musicEnabled && !this.bgmTimer) {
        this.startBgMusic();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * Tiếng "tách / pop" gỗ nhẹ nhàng khi bé nhấn phím.
   */
  playKeypress() {
    const ctx = this._getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.07);
    } catch {
      // Không để lỗi âm thanh ảnh hưởng trải nghiệm bé
    }
  }

  /**
   * Tiếng "ting!" trong trẻo khi gõ đúng phím/từ, cao độ tăng dần theo combo.
   */
  playCorrect(combo = 1) {
    const ctx = this._getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const idx = Math.min(Math.max(0, combo - 1), PENTATONIC_FREQS.length - 1);
      const baseFreq = PENTATONIC_FREQS[idx];

      // Nốt chính trong trẻo
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      gain1.gain.setValueAtTime(0.001, now);
      gain1.gain.linearRampToValueAtTime(0.16, now + 0.012);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.3);

      // Hòa âm quãng tám nhẹ tạo tiếng chuông lấp lánh
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 2, now + 0.02);

      gain2.gain.setValueAtTime(0.001, now + 0.02);
      gain2.gain.linearRampToValueAtTime(0.055, now + 0.035);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.02);
      osc2.stop(now + 0.24);
    } catch {
      // Safe fallback
    }
  }

  /**
   * Tiếng "boop/bụp" trầm, êm ái khích lệ (TUYỆT ĐỐI không rè hay chói tai).
   */
  playWrong() {
    const ctx = this._getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.16);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      // Safe fallback
    }
  }

  /**
   * Tiếng mất 1 tim / thu nhỏ kiểu Mario nhẹ nhàng (3 nốt đi xuống êm ái).
   */
  playLoseHeart() {
    const ctx = this._getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [392.0, 329.63, 261.63]; // G4 -> E4 -> C4
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.17);
      });
    } catch {
      // Safe fallback
    }
  }

  /**
   * Tiếng Game Over khi hết cả 3 tim (giai điệu đi xuống êm ái, không chói tai).
   */
  playGameOver() {
    const ctx = this._getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [
        { freq: 392.0, offset: 0, dur: 0.16 },
        { freq: 349.23, offset: 0.15, dur: 0.16 },
        { freq: 329.63, offset: 0.3, dur: 0.18 },
        { freq: 261.63, offset: 0.48, dur: 0.38 },
      ];
      notes.forEach((n) => {
        const start = now + n.offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.15, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + n.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + n.dur + 0.02);
      });
    } catch {
      // Safe fallback
    }
  }

  /**
   * Hợp âm Fanfare vui nhộn + hiệu ứng pháo hoa / vỗ tay tổng hợp khi hoàn thành cấp độ.
   */
  playVictory() {
    const ctx = this._getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const melody = [
        { freq: 523.25, time: 0.0, dur: 0.16 }, // C5
        { freq: 659.25, time: 0.12, dur: 0.16 }, // E5
        { freq: 783.99, time: 0.24, dur: 0.16 }, // G5
        { freq: 1046.5, time: 0.36, dur: 0.45 }, // C6
      ];

      melody.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(0.16, now + time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + time);
        osc.stop(now + time + dur + 0.02);
      });

      // Hợp âm kết ấm áp
      [523.25, 659.25, 783.99].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.36);

        gain.gain.setValueAtTime(0.001, now + 0.36);
        gain.gain.linearRampToValueAtTime(0.07, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + 0.36);
        osc.stop(now + 0.98);
      });

      // Hiệu ứng tiếng vỗ tay / pháo hoa lách tách dịu nhẹ bằng bandpass noise
      [0.42, 0.56, 0.72].forEach((offset) => {
        const bufferSize = Math.floor(ctx.sampleRate * 0.08);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now + offset);
        filter.Q.setValueAtTime(1.2, now + offset);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.09, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now + offset);
      });
    } catch {
      // Safe fallback
    }
  }
}

export const soundManager = new SoundManager();
export default soundManager;
