const P1Sound = (() => {
  let ctx = null, masterGain = null, alertGain = null, activeOscs = [], timer = null, lastClickAt = 0;
  const CLICK_KEY = 'p1_user_sound_v1';
  const VIB_KEY = 'p1_user_vibrate_v1';

  const isClickEnabled = () => { try { return localStorage.getItem(CLICK_KEY) !== 'false'; } catch (e) { return true; } };
  const setClickEnabled = (f) => { try { localStorage.setItem(CLICK_KEY, String(Boolean(f))); } catch (e) {} };
  const isVibrateEnabled = () => { try { return localStorage.getItem(VIB_KEY) !== 'false'; } catch (e) { return true; } };
  const setVibrateEnabled = (f) => { try { localStorage.setItem(VIB_KEY, String(Boolean(f))); } catch (e) {} };

  function vibrate(pattern) {
    if (!isVibrateEnabled()) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  }

  function getCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (!masterGain) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 6; comp.ratio.value = 12;
      comp.attack.value = 0.001; comp.release.value = 0.08;
      masterGain = ctx.createGain(); masterGain.gain.value = 1.25;
      alertGain = ctx.createGain(); alertGain.gain.value = 2.6;
      alertGain.connect(comp); masterGain.connect(comp); comp.connect(ctx.destination);
    }
    return ctx;
  }

  function hideStopPill() {
    const el = document.getElementById('p1StopAlertBtn');
    if (el) el.remove();
  }

  function showStopPill() {
    hideStopPill();
    if (!document.body) return;
    const btn = document.createElement('button');
    btn.id = 'p1StopAlertBtn';
    btn.type = 'button';
    btn.textContent = '🔇 Stop Alert';
    btn.style.cssText = 'position:fixed;right:14px;bottom:96px;z-index:100005;background:#dc2626;color:#fff;border:2px solid #fff;border-radius:999px;padding:10px 16px;font-weight:800;font-size:14px;box-shadow:0 8px 20px rgba(220,38,38,.55);cursor:pointer;';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      stopAlert();
    });
    document.body.appendChild(btn);
  }

  function playSoftClick() {
    if (!isClickEnabled()) return;
    const tNow = Date.now();
    if (tNow - lastClickAt < 65) return; // Prevent double click sound
    lastClickAt = tNow;
    const c = getCtx(); if (!c || !masterGain) return;
    const run = () => {
      const now = c.currentTime, osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.14, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g); g.connect(masterGain);
      osc.start(now); osc.stop(now + 0.055);
    };
    if (c.state === 'suspended') c.resume().then(run).catch(() => {}); else run();
  }

  function stopAlert() {
    if (timer) { clearTimeout(timer); timer = null; }
    activeOscs.forEach(o => { try { o.stop(); } catch (e) {} });
    activeOscs = [];
    hideStopPill();
    if (navigator.vibrate) {
      try { navigator.vibrate(0); } catch (e) {}
    }
  }

  function startSiren(c) {
    for (let i = 0; i < 8; i++) {
      const now = c.currentTime + i * 0.34;
      const o1 = c.createOscillator(), g1 = c.createGain();
      o1.type = 'square';
      o1.frequency.setValueAtTime(1450, now);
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
      o2.frequency.setValueAtTime(1000, now);
      o2.frequency.linearRampToValueAtTime(2100, now + 0.16);
      o2.frequency.linearRampToValueAtTime(1180, now + 0.32);
      g2.gain.setValueAtTime(0.001, now);
      g2.gain.exponentialRampToValueAtTime(0.95, now + 0.01);
      g2.gain.setValueAtTime(0.95, now + 0.29);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
      o2.connect(g2); g2.connect(alertGain);
      o2.start(now); o2.stop(now + 0.34); activeOscs.push(o2);
    }
    timer = setTimeout(() => { activeOscs = []; hideStopPill(); }, 2900);
  }

  function playAlert() {
    stopAlert();
    const c = getCtx(); if (!c || !alertGain) return;
    showStopPill();
    if (c.state === 'suspended') {
      c.resume().then(() => startSiren(c)).catch(() => { hideStopPill(); });
    } else {
      startSiren(c);
    }
    vibrate([350, 90, 350, 90, 450, 90, 450, 90, 500]);
  }

  function playNotification() {
    const c = getCtx(); if (!c || !masterGain) return;
    const run = () => {
      [[880, 0, 0.18], [1174.66, 0.14, 0.22], [1567.98, 0.30, 0.34]].forEach(([f, st, du]) => {
        const now = c.currentTime + st, o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.9, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, now + du);
        o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + du + 0.03);
      });
    };
    if (c.state === 'suspended') c.resume().then(run).catch(() => {}); else run();
    vibrate([120, 60, 120]);
  }

  document.addEventListener('pointerdown', () => getCtx(), { once: true });
  document.addEventListener('touchstart', () => getCtx(), { once: true });
  document.addEventListener('click', (e) => {
    const raw = e && e.target && e.target.nodeType === 1 ? e.target : (e && e.target && e.target.parentElement);
    const btn = raw && raw.closest ? raw.closest('button, .btn, .clay-btn, [role="button"]') : null;
    if (!btn || btn.id === 'p1StopAlertBtn') return;
    playSoftClick();
  }, true);

  const api = {
    isEnabled: isClickEnabled,
    setEnabled: setClickEnabled,
    isClickEnabled,
    setClickEnabled,
    isVibrateEnabled,
    setVibrateEnabled,
    playSoftClick,
    playNotification,
    playAlert,
    stopAlert,
    unlock: getCtx
  };
  window.P1Sound = api;
  return api;
})();
