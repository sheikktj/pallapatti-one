const P1Sound = (() => {
  let ctx = null;
  let masterGain = null;
  let alertGain = null;
  let activeAlertOscs = [];
  let alertTimer = null;
  const KEY = 'p1_user_sound_v1';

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
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    if (!masterGain) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 6;
      comp.ratio.value = 12;
      comp.attack.value = 0.001;
      comp.release.value = 0.08;

      masterGain = ctx.createGain();
      masterGain.gain.value = 1.25;

      alertGain = ctx.createGain();
      alertGain.gain.value = 2.4;

      alertGain.connect(comp);
      masterGain.connect(comp);
      comp.connect(ctx.destination);
    }
    return ctx;
  }

  function playSoftClick() {
    if (!isEnabled()) return;
    const audioCtx = getCtx();
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  function tone(freq, startOffset, duration, type = 'triangle', peakGain = 0.75, useAlertBus = false) {
    const audioCtx = getCtx();
    if (!audioCtx || !masterGain) return null;
    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(useAlertBus ? alertGain : masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
    return osc;
  }

  function playNotification() {
    if (!isEnabled()) return;
    getCtx();
    tone(880, 0.00, 0.18, 'triangle', 0.85, false);
    tone(1174.66, 0.14, 0.22, 'triangle', 0.90, false);
    tone(1567.98, 0.30, 0.34, 'sine', 0.95, false);
    if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
  }

  function stopAlert() {
    if (alertTimer) {
      clearTimeout(alertTimer);
      alertTimer = null;
    }
    activeAlertOscs.forEach(o => {
      try { o.stop(); } catch (e) {}
    });
    activeAlertOscs = [];
    if (navigator.vibrate) navigator.vibrate(0);
  }

  function playAlert() {
    if (!isEnabled()) return;
    stopAlert();
    const audioCtx = getCtx();
    if (!audioCtx || !alertGain) return;

    const cycles = 8;
    const cycleLen = 0.34;
    for (let i = 0; i < cycles; i++) {
      const t = i * cycleLen;
      const now = audioCtx.currentTime + t;

      const osc1 = audioCtx.createOscillator();
      const g1 = audioCtx.createGain();
      osc1.type = 'square';
      osc1.frequency.setValueAtTime(1400, now);
      osc1.frequency.linearRampToValueAtTime(2950, now + 0.16);
      osc1.frequency.linearRampToValueAtTime(1500, now + 0.32);
      g1.gain.setValueAtTime(0.001, now);
      g1.gain.exponentialRampToValueAtTime(1.0, now + 0.01);
      g1.gain.setValueAtTime(1.0, now + 0.29);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
      osc1.connect(g1);
      g1.connect(alertGain);
      osc1.start(now);
      osc1.stop(now + 0.34);
      activeAlertOscs.push(osc1);

      const osc2 = audioCtx.createOscillator();
      const g2 = audioCtx.createGain();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(987.77, now);
      osc2.frequency.linearRampToValueAtTime(2093.0, now + 0.16);
      osc2.frequency.linearRampToValueAtTime(1174.66, now + 0.32);
      g2.gain.setValueAtTime(0.001, now);
      g2.gain.exponentialRampToValueAtTime(0.95, now + 0.01);
      g2.gain.setValueAtTime(0.95, now + 0.29);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
      osc2.connect(g2);
      g2.connect(alertGain);
      osc2.start(now);
      osc2.stop(now + 0.34);
      activeAlertOscs.push(osc2);
    }

    if (navigator.vibrate) {
      navigator.vibrate([350, 90, 350, 90, 450, 90, 450, 90, 500]);
    }
    alertTimer = setTimeout(() => { activeAlertOscs = []; }, cycles * cycleLen * 1000 + 200);
  }

  document.addEventListener('pointerdown', () => getCtx(), { once: true });
  document.addEventListener('touchstart', () => getCtx(), { once: true });

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    playSoftClick();
  }, true);

  return {
    isEnabled,
    setEnabled,
    playSoftClick,
    playNotification,
    playAlert,
    stopAlert,
    unlock: getCtx
  };
})();
