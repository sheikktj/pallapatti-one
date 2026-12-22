const P1Sound = (() => {
  let ctx = null, masterGain = null, alertGain = null, activeOscs = [], timer = null;
  const KEY = 'p1_user_sound_v1';
  const isEnabled = () => localStorage.getItem(KEY) !== 'false';
  const setEnabled = (f) => localStorage.setItem(KEY, String(Boolean(f)));

  function getCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!masterGain) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 6; comp.ratio.value = 12;
      comp.attack.value = 0.001; comp.release.value = 0.08;
      masterGain = ctx.createGain(); masterGain.gain.value = 1.25;
      alertGain = ctx.createGain(); alertGain.gain.value = 2.4;
      alertGain.connect(comp); masterGain.connect(comp); comp.connect(ctx.destination);
    }
    return ctx;
  }

  function playSoftClick() {
    if (!isEnabled()) return;
    const c = getCtx(); if (!c || !masterGain) return;
    const now = c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.14, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + 0.055);
  }

  function stopAlert() {
    if (timer) { clearTimeout(timer); timer = null; }
    activeOscs.forEach(o => { try { o.stop(); } catch (e) {} });
    activeOscs = [];
    if (navigator.vibrate) navigator.vibrate(0);
  }

  function playAlert() {
    if (!isEnabled()) return;
    stopAlert();
    const c = getCtx(); if (!c || !alertGain) return;
    for (let i = 0; i < 8; i++) {
      const now = c.currentTime + i * 0.34;
      const o1 = c.createOscillator(), g1 = c.createGain();
      o1.type = 'square';
      o1.frequency.setValueAtTime(1400, now);
      o1.frequency.linearRampToValueAtTime(2950, now + 0.16);
      o1.frequency.linearRampToValueAtTime(1500, now + 0.32);
      g1.gain.setValueAtTime(0.001, now);
      g1.gain.exponentialRampToValueAtTime(1.0, now + 0.01);
      g1.gain.setValueAtTime(1.0, now + 0.29);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
      o1.connect(g1); g1.connect(alertGain);
      o1.start(now); o1.stop(now + 0.34); activeOscs.push(o1);

      const o2 = c.createOscillator(), g2 = c.createGain();
      o2.type = 'sawtooth';
      o2.frequency.setValueAtTime(987.77, now);
      o2.frequency.linearRampToValueAtTime(2093.0, now + 0.16);
      o2.frequency.linearRampToValueAtTime(1174.66, now + 0.32);
      g2.gain.setValueAtTime(0.001, now);
      g2.gain.exponentialRampToValueAtTime(0.95, now + 0.01);
      g2.gain.setValueAtTime(0.95, now + 0.29);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
      o2.connect(g2); g2.connect(alertGain);
      o2.start(now); o2.stop(now + 0.34); activeOscs.push(o2);
    }
    if (navigator.vibrate) navigator.vibrate([350,90,350,90,450,90,450,90,500]);
    timer = setTimeout(() => { activeOscs = []; }, 2900);
  }

  function playNotification() {
    if (!isEnabled()) return;
    const c = getCtx(); if (!c || !masterGain) return;
    [[880,0,0.18],[1174.66,0.14,0.22],[1567.98,0.30,0.34]].forEach(([f,st,du]) => {
      const now = c.currentTime + st, o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.9, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + du);
      o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + du + 0.03);
    });
    if (navigator.vibrate) navigator.vibrate([120,60,120]);
  }

  document.addEventListener('pointerdown', () => getCtx(), { once: true });
  document.addEventListener('touchstart', () => getCtx(), { once: true });
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('button, .btn, .clay-btn, [role="button"]')) {
      playSoftClick();
    }
  }, true);

  return { isEnabled, setEnabled, playSoftClick, playNotification, playAlert, stopAlert, unlock: getCtx };
})();
