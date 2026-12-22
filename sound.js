const P1Sound = (() => {
  let ctx = null;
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
    return ctx;
  }

  function tone(freq, startOffset, duration, type = 'sine', peakGain = 0.16) {
    const audioCtx = getCtx();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNotification() {
    if (!isEnabled()) return;
    tone(784, 0.00, 0.14, 'sine', 0.14);
    tone(1046.5, 0.12, 0.22, 'sine', 0.16);
    if (navigator.vibrate) navigator.vibrate(80);
  }

  function playAlert() {
    if (!isEnabled()) return;
    for (let i = 0; i < 3; i++) {
      const t = i * 0.28;
      tone(880, t, 0.12, 'triangle', 0.22);
      tone(1174.66, t + 0.12, 0.12, 'square', 0.12);
    }
    if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 250]);
  }

  return { isEnabled, setEnabled, playNotification, playAlert };
})();
