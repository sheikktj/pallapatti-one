(() => {
  const ALERT_STORE_KEY = 'p1_bus_alerts_5min_v1';

  function loadAlerts() {
    try { return JSON.parse(localStorage.getItem(ALERT_STORE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function saveAlerts(list) {
    localStorage.setItem(ALERT_STORE_KEY, JSON.stringify(list));
  }

  function showToast(msg, isDanger = false) {
    let el = document.getElementById('p1AlertToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'p1AlertToast';
      el.style.cssText = 'position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:99998;max-width:90vw;padding:10px 16px;border-radius:14px;color:#fff;font-weight:700;font-size:13px;text-align:center;box-shadow:0 8px 22px rgba(0,0,0,.32);transition:opacity .25s;';
      document.body.appendChild(el);
    }
    el.style.background = isDanger ? '#b91c1c' : '#0f766e';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 3600);
  }

  function showAlarmModal(title, depTimeStr) {
    const old = document.getElementById('p1AlarmModal');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'p1AlarmModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = `
      <div style="background:#fff;border:3px solid #dc2626;border-radius:22px;max-width:360px;width:100%;padding:20px;text-align:center;box-shadow:0 16px 40px rgba(220,38,38,.45);">
        <div style="font-size:34px;margin-bottom:6px;">🚌🚨</div>
        <div style="font-size:17px;font-weight:800;color:#b91c1c;margin-bottom:6px;">5 நிமிடத்தில் பேருந்து புறப்படுகிறது!</div>
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:4px;">${title}</div>
        <div style="font-size:13px;color:#475569;margin-bottom:16px;">புறப்படும் நேரம்: <strong>${depTimeStr}</strong></div>
        <button id="p1CloseAlarmBtn" type="button" style="width:100%;padding:12px;border:none;border-radius:14px;background:#dc2626;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">🔇 அலர்ட் நிறுத்து (Stop)</button>
      </div>
    `;
    document.body.appendChild(wrap);
    document.getElementById('p1CloseAlarmBtn').addEventListener('click', () => {
      if (window.P1Sound) window.P1Sound.stopAlert();
      wrap.remove();
    });
  }

  function parseDepartureTime(text) {
    const m = String(text || '').match(/\b(1[0-2]|0?[1-9]|2[0-3]|00):([0-5]\d)\s*(AM|PM)?\b/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const ampm = (m[3] || '').toUpperCase();
    if (ampm === 'PM' && h < 12) h += 12;
    if (ampm === 'AM' && h === 12) h = 0;

    const now = new Date();
    const dep = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, min, 0, 0);
    if (dep.getTime() <= now.getTime()) {
      dep.setDate(dep.getDate() + 1);
    }
    return { dep, label: m[0].trim() };
  }

  function fmtTime(d) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function requestNotifPerm() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }

  // Schedule 5-min-before-departure alert when clicking a bus alert button (NO immediate siren)
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('button, a, [role="button"]') : null;
    if (!el || el.id === 'p1StopAlertBtn' || el.id === 'p1CloseAlarmBtn') return;

    const txt = (el.textContent || '').trim().toLowerCase();
    const meta = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '')).toLowerCase();

    if (/\b(stop|close|mute|dismiss)\b/.test(txt)) return;
    if (txt === 'emergency' || txt === 'அவசரம்') return;

    const isBusAlertBtn =
      /(\balert\b|\balarm\b|\bremind|அலர்ட்|அலாரம்|நினைவூட்டல்|🔔|⏰)/.test(txt) ||
      /(bus.?alert|set.?alert|alarm|remind)/.test(meta);

    if (!isBusAlertBtn) return;

    const card = el.closest('[class*="bus" i], [class*="card" i], [class*="item" i], [class*="row" i], li, tr');
    const cardText = card ? card.innerText : '';
    const parsed = parseDepartureTime(cardText);
    if (!parsed) return;

    requestNotifPerm();
    const lines = cardText.split('\n').map(s => s.trim()).filter(Boolean);
    const busTitle = (lines[0] || 'Pallapatti Bus').slice(0, 70);
    const id = `${busTitle}|${parsed.label}`;
    const alertAt = parsed.dep.getTime() - (5 * 60 * 1000);
    const now = Date.now();

    let alerts = loadAlerts();
    const existsIdx = alerts.findIndex(a => a.id === id);

    if (existsIdx >= 0) {
      alerts.splice(existsIdx, 1);
      saveAlerts(alerts);
      showToast(`🔕 அலர்ட் நீக்கப்பட்டது (${parsed.label})`);
      return;
    }

    if (alertAt <= now) {
      // Bus leaves in less than 5 minutes
      if (window.P1Sound) window.P1Sound.playAlert();
      showAlarmModal(busTitle, parsed.label);
      return;
    }

    alerts.push({
      id,
      title: busTitle,
      depLabel: parsed.label,
      depAt: parsed.dep.getTime(),
      alertAt,
      fired: false
    });
    saveAlerts(alerts);
    if (window.P1Sound) window.P1Sound.playNotification();
    showToast(`🔔 5 நிமிடம் முன்பு (${fmtTime(new Date(alertAt))}) அலர்ட் ஒலிக்கும்`);
  }, false);

  // Background checker every 5 seconds for due 5-minute alerts
  function checkDueAlerts() {
    const now = Date.now();
    let alerts = loadAlerts();
    let changed = false;

    alerts = alerts.filter(a => {
      if (!a.fired && now >= a.alertAt) {
        a.fired = true;
        changed = true;
        if (window.P1Sound) window.P1Sound.playAlert();
        showAlarmModal(a.title, a.depLabel);
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('🚌 5 நிமிடத்தில் பேருந்து!', {
              body: `${a.title} — ${a.depLabel}`,
              requireInteraction: true
            });
          } catch (e) {}
        }
        return false; // remove after firing
      }
      return a.depAt > now - 60000;
    });

    if (changed) saveAlerts(alerts);
  }
  setInterval(checkDueAlerts, 5000);
  window.addEventListener('load', checkDueAlerts);

  // Hide Admin UI + Blink ONLY outer Notice Board + hide "+ Add"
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
  new MutationObserver(applyUserOnlyPatch).observe(document.documentElement, { childList: true, subtree: true });
})();
