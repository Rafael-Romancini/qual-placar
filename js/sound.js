(function (global) {
  'use strict';

  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + (delay || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const Sound = {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    click() {
      playTone(520, 0.055, 'triangle', 0.05, 0);
    },
    partial() {
      playTone(440, 0.1, 'sine', 0.07, 0);
      playTone(554.37, 0.12, 'sine', 0.07, 0.08);
    },
    miss() {
      playTone(230, 0.14, 'sawtooth', 0.045, 0);
      playTone(185, 0.16, 'sawtooth', 0.04, 0.1);
    },
    win() {
      playTone(523.25, 0.14, 'triangle', 0.09, 0);
      playTone(659.25, 0.14, 'triangle', 0.09, 0.1);
      playTone(783.99, 0.16, 'triangle', 0.09, 0.2);
      playTone(1046.5, 0.34, 'triangle', 0.11, 0.32);
    },
    lose() {
      playTone(320, 0.16, 'sine', 0.07, 0);
      playTone(260, 0.18, 'sine', 0.07, 0.15);
      playTone(200, 0.28, 'sine', 0.07, 0.3);
    }
  };

  global.QualPlacar = global.QualPlacar || {};
  global.QualPlacar.Sound = Sound;
})(window);
