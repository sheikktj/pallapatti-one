const P1Sound = (() => {
  let ctx = null;
  let masterGain = null;
  const KEY = 'p1_sound_enabled_v1';

  function isEnabled() {
    const v = localStorage.getItem(KEY);
    return v === null ? true : v === 'true';
  }

  function setEnabled(flag) {
    localStorage.setItem(KEY, String(Boolean(flag)));
  }

  function getCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!masterGain) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 12;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.15;

      masterGain = ctx.createGain();
      masterGain.gain.value = 1.0;

      comp.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, type = 'square', peakGain = 0.72) {
    const audioCtx = getCtx();
    if (!audioCtx || !masterGain) return;

    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playNotification() {
    if (!isEnabled()) return;
    getCtx();
    tone(880, 0.00, 0.18, 'triangle', 0.75);
    tone(1174.66, 0.14, 0.22, 'triangle', 0.80);
    tone(1567.98, 0.30, 0.32, 'sine', 0.85);
    if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
  }

  function playAlert() {
    if (!isEnabled()) return;
    getCtx();
    for (let i = 0; i < 6; i++) {
      const t = i * 0.23;
      tone(987.77, t, 0.11, 'sawtooth', 0.85);
      tone(1318.51, t + 0.11, 0.12, 'square', 0.95);
    }
    if (navigator.vibrate) navigator.vibrate([300, 100, 300, 100, 400]);
  }

  function unlockOnFirstTap() {
    const handler = () => {
      getCtx();
      document.removeEventListener('pointerdown', handler);
      document.removeEventListener('touchstart', handler);
    };
    document.addEventListener('pointerdown', handler, { once: true });
    document.addEventListener('touchstart', handler, { once: true });
  }
  unlockOnFirstTap();

  window.addEventListener('p1-notify', () => playNotification());
  window.addEventListener('p1-alert', () => playAlert());

  return { isEnabled, setEnabled, playNotification, playAlert, unlock: getCtx };
})();
