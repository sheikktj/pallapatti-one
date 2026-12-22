(() => {
  let lastAlertAt = 0;
  function fireLoudAlert() {
    const now = Date.now();
    if (now - lastAlertAt < 1200) return;
    lastAlertAt = now;
    if (window.P1Sound) window.P1Sound.playAlert();
  }

  // 1. Hook Browser Notification & ServiceWorker showNotification (when bus alerts fire)
  if ('Notification' in window) {
    const OrigNotif = window.Notification;
    function PatchedNotification(title, options) {
      fireLoudAlert();
      return new OrigNotif(title, options);
    }
    PatchedNotification.prototype = OrigNotif.prototype;
    Object.defineProperty(PatchedNotification, 'permission', { get: () => OrigNotif.permission });
    PatchedNotification.requestPermission = OrigNotif.requestPermission.bind(OrigNotif);
    window.Notification = PatchedNotification;
  }
  if ('ServiceWorkerRegistration' in window && ServiceWorkerRegistration.prototype.showNotification) {
    const origShow = ServiceWorkerRegistration.prototype.showNotification;
    ServiceWorkerRegistration.prototype.showNotification = function(...args) {
      fireLoudAlert();
      return origShow.apply(this, args);
    };
  }

  // 2. Hook Alert / Alarm / Reminder / SOS button clicks
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('button, a, [role="button"], .sos-bar, [id*="sos" i], [id*="alert" i]') : null;
    if (!el || el.id === 'p1StopAlertBtn') return;
    const text = (el.textContent || '').trim().toLowerCase();
    const meta = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '')).toLowerCase();

    // Ignore cancel / stop / remove / general Emergency category card
    if (/\b(stop|cancel|close|off|remove|delete|mute|dismiss)\b/.test(text)) return;
    if (text === 'emergency' || text === 'அவசரம்') return;

    const isAlertTrigger =
      /(\balert\b|\balarm\b|\bremind|\bsos\b|அலர்ட்|அலாரம்|நினைவூட்டல்|🔔|⏰|🚨)/.test(text) ||
      /(bus.?alert|set.?alert|alarm|remind|sos)/.test(meta);

    if (isAlertTrigger) {
      setTimeout(fireLoudAlert, 80);
    }
  }, false);

  // 3. Watch for Alert / Reminder popups or toasts appearing dynamically
  function checkAlertPopup(node) {
    if (!node || node.nodeType !== 1) return;
    const txt = (node.textContent || '').trim().toLowerCase();
    const idCls = ((node.id || '') + ' ' + (typeof node.className === 'string' ? node.className : '')).toLowerCase();
    if (txt.length > 0 && txt.length < 260 && /(toast|alert|alarm|remind|popup|banner)/.test(idCls)) {
      if (/(alert|alarm|remind|bus|minutes|நிமிட|அலர்ட்|அலாரம்|புறப்படு)/.test(txt)) {
        fireLoudAlert();
      }
    }
  }

  // 4. Hide Admin UI + Blink ONLY outer Notice Board + hide "+ Add"
  function applyUserOnlyPatch() {
    if ((location.hash || '').toLowerCase().includes('admin')) {
      history.replaceState(null, '', location.pathname + location.search);
    }

    document.querySelectorAll('button, a, [role="button"]').forEach(el => {
      const t = (el.textContent || '').trim().toLowerCase();
      if (t === 'admin' || t === 'admin panel' || t === 'அட்மின்' || t === 'அட்மின் பக்கம்' || t.includes('admin login')) {
        el.style.setProperty('display', 'none', 'important');
      }
    });

    const selector = '[id*="notice" i], [class*="notice" i], [id*="announcement" i], [class*="announcement" i]';
    const allMatches = Array.from(document.querySelectorAll(selector));

    const outerCards = allMatches.filter(el => {
      if (/^(BODY|HTML|BUTTON|SPAN|P|A|I|SVG|H[1-6])$/.test(el.tagName)) return false;
      const idCls = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
      if (idCls.includes('modal') || idCls.includes('dialog') || idCls.includes('sheet')) return false;
      let p = el.parentElement;
      while (p) {
        if (allMatches.includes(p)) return false;
        p = p.parentElement;
      }
      return true;
    });

    allMatches.forEach(el => {
      if (!outerCards.includes(el)) el.classList.remove('p1-notice-blink');
    });

    outerCards.forEach(card => {
      if (!card.classList.contains('p1-notice-blink')) {
        card.classList.add('p1-notice-blink');
      }
      card.querySelectorAll('button, a, [role="button"]').forEach(btn => {
        const t = (btn.textContent || '').trim().toLowerCase();
        if (t === '+ add' || t === 'add' || t.includes('+ add')) {
          btn.style.setProperty('display', 'none', 'important');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', applyUserOnlyPatch);
  window.addEventListener('load', applyUserOnlyPatch);
  new MutationObserver((muts) => {
    applyUserOnlyPatch();
    muts.forEach(m => m.addedNodes.forEach(checkAlertPopup));
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
