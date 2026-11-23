class StudyAudioEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType, gainPeak: number, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSuccess(enabled: boolean, combo = 1) {
    if (!enabled) return;
    const base = combo >= 3 ? 587.33 : 523.25; // D5 or C5
    this.playTone(base, 0.14, 'sine', 0.07, 0);
    this.playTone(base * 1.25, 0.2, 'sine', 0.07, 0.08);
  }

  playError(enabled: boolean) {
    if (!enabled) return;
    this.playTone(220, 0.16, 'triangle', 0.06, 0);
    this.playTone(174.61, 0.22, 'triangle', 0.05, 0.09);
  }

  playStageComplete(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'sine', 0.065, idx * 0.075);
    });
  }
}

export const studyAudio = new StudyAudioEngine();
