(() => {
  const ALERT_STORE_KEY = 'p1_bus_alerts_5min_v1';
  const LEAD_KEY = 'p1_alert_lead_min_v1';
  const APP_URL = 'https://sheikktj.github.io/pallapatti-one/';
  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  function getLeadMinutes() {
    const v = parseInt(localStorage.getItem(LEAD_KEY) || '5', 10);
    return [5, 10, 15].includes(v) ? v : 5;
  }

  function setLeadMinutes(mins) {
    localStorage.setItem(LEAD_KEY, String(mins));
    renderSettingsState();
    showToast(`⏰ பேருந்து அலர்ட் நேரம்: ${mins} நிமிடம் முன்பு`);
  }

  function loadAlerts() {
    try { return JSON.parse(localStorage.getItem(ALERT_STORE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function saveAlerts(list) {
    localStorage.setItem(ALERT_STORE_KEY, JSON.stringify(list));
    renderSettingsAlerts();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, isDanger = false) {
    let el = document.getElementById('p1AlertToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'p1AlertToast';
      el.style.cssText = 'position:fixed;left:50%;bottom:98px;transform:translateX(-50%);z-index:100004;max-width:90vw;padding:10px 16px;border-radius:14px;color:#fff;font-weight:700;font-size:13px;text-align:center;box-shadow:0 8px 22px rgba(0,0,0,.32);transition:opacity .25s;pointer-events:none;';
      document.body.appendChild(el);
    }
    el.style.background = isDanger ? '#b91c1c' : '#0f766e';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 3500);
  }

  function showAlarmModal(title, depTimeStr, leadMins) {
    const old = document.getElementById('p1AlarmModal');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'p1AlarmModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:100006;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = `
      <div style="background:#fff;border:3px solid #dc2626;border-radius:22px;max-width:360px;width:100%;padding:20px;text-align:center;box-shadow:0 16px 40px rgba(220,38,38,.45);">
        <img src="./logo.png" alt="Pallapatti One" style="width:62px;height:62px;border-radius:16px;object-fit:cover;margin-bottom:8px;box-shadow:0 4px 12px rgba(0,0,0,.18);" />
        <div style="font-size:17px;font-weight:800;color:#b91c1c;margin-bottom:6px;">${leadMins || 5} நிமிடத்தில் பேருந்து புறப்படுகிறது!</div>
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:4px;">${escapeHtml(title)}</div>
        <div style="font-size:13px;color:#475569;margin-bottom:16px;">புறப்படும் நேரம்: <strong>${escapeHtml(depTimeStr)}</strong></div>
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

  function requestNotifPerm(showFeedback = false) {
    if (!('Notification' in window)) {
      if (showFeedback) showToast('இந்த உலாவியில் Notification ஆதரவு இல்லை', true);
      return;
    }
    if (Notification.permission === 'granted') {
      if (showFeedback) showToast('✅ Notification அனுமதி ஏற்கனவே இயக்கப்பட்டுள்ளது');
      renderSettingsState();
      return;
    }
    if (Notification.permission === 'denied') {
      if (showFeedback) showToast('⚠️ Chrome Site Settings-இல் Notifications Allow செய்யவும்', true);
      renderSettingsState();
      return;
    }
    Notification.requestPermission().then((res) => {
      renderSettingsState();
      if (showFeedback) {
        showToast(res === 'granted' ? '✅ Notification அனுமதி இயக்கப்பட்டது' : '⚠️ அனுமதி வழங்கப்படவில்லை', res !== 'granted');
      }
    }).catch(() => {});
  }

  // Schedule bus alert (5 / 10 / 15 min before departure) — NO immediate siren on set
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('button, a, [role="button"]') : null;
    if (!el || el.closest('#p1SettingsView') || el.id === 'p1StopAlertBtn' || el.id === 'p1CloseAlarmBtn') return;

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

    requestNotifPerm(false);
    const leadMins = getLeadMinutes();
    const lines = cardText.split('\n').map(s => s.trim()).filter(Boolean);
    const busTitle = (lines[0] || 'Pallapatti Bus').slice(0, 70);
    const id = `${busTitle}|${parsed.label}`;
    const alertAt = parsed.dep.getTime() - (leadMins * 60 * 1000);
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
      if (window.P1Sound) window.P1Sound.playAlert();
      showAlarmModal(busTitle, parsed.label, leadMins);
      return;
    }

    alerts.push({
      id,
      title: busTitle,
      depLabel: parsed.label,
      depAt: parsed.dep.getTime(),
      alertAt,
      leadMins,
      fired: false
    });
    saveAlerts(alerts);
    if (window.P1Sound) window.P1Sound.playNotification();
    showToast(`🔔 ${leadMins} நிமிடம் முன்பு (${fmtTime(new Date(alertAt))}) அலர்ட் ஒலிக்கும்`);
  }, false);

  function checkDueAlerts() {
    const now = Date.now();
    let alerts = loadAlerts();
    let changed = false;

    alerts = alerts.filter(a => {
      if (!a.fired && now >= a.alertAt) {
        a.fired = true;
        changed = true;
        if (window.P1Sound) window.P1Sound.playAlert();
        showAlarmModal(a.title, a.depLabel, a.leadMins || 5);
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(`🚌 ${a.leadMins || 5} நிமிடத்தில் பேருந்து!`, {
              body: `${a.title} — ${a.depLabel}`,
              icon: './logo.png',
              requireInteraction: true
            });
          } catch (e) {}
        }
        return false;
      }
      return a.depAt > now - 60000;
    });

    if (changed) saveAlerts(alerts);
  }
  setInterval(checkDueAlerts, 5000);
  window.addEventListener('load', checkDueAlerts);

  // Replace top-left "P1" emblem box with logo.png
  function applyHeaderLogo() {
    document.querySelectorAll('div, span, a, button').forEach(el => {
      if (el.dataset && el.dataset.p1LogoApplied) return;
      if (el.children.length > 0) return;
      const txt = (el.textContent || '').trim();
      if (txt !== 'P1') return;
      const rect = el.getBoundingClientRect();
      if (rect.top > 150 || rect.width < 24 || rect.width > 90 || rect.height < 24 || rect.height > 90) return;
      el.dataset.p1LogoApplied = '1';
      el.classList.add('p1-logo-host');
      el.textContent = '';
      const img = document.createElement('img');
      img.src = './logo.png';
      img.alt = 'Pallapatti One';
      img.className = 'p1-header-logo-img';
      el.appendChild(img);
    });
  }

  // Find original header buttons (Language, Text Size A+, Theme Moon/Sun)
  function findHeaderBtn(kind) {
    const candidates = Array.from(document.querySelectorAll('header button, [class*="header" i] button, [class*="top" i] button, button')).filter(b => {
      if (b.closest('#p1SettingsView')) return false;
      const r = b.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top >= 0 && r.top < 140;
    });

    if (kind === 'lang') {
      return candidates.find(b => {
        const t = (b.textContent || '').trim().toLowerCase();
        const m = ((b.id || '') + ' ' + (b.className || '')).toLowerCase();
        return t === 'தமிழ்' || t === 'en' || t === 'english' || m.includes('lang');
      });
    }
    if (kind === 'font') {
      return candidates.find(b => {
        const t = (b.textContent || '').trim().toLowerCase();
        const m = ((b.id || '') + ' ' + (b.className || '')).toLowerCase();
        return t === 'a+' || t === 'a-' || t === 'a' || m.includes('font') || m.includes('text');
      });
    }
    if (kind === 'theme') {
      return candidates.find(b => {
        const t = (b.textContent || '').trim();
        const m = ((b.id || '') + ' ' + (b.className || '') + ' ' + (b.getAttribute('aria-label') || '')).toLowerCase();
        return t.includes('🌙') || t.includes('☀') || t.includes('☾') || m.includes('theme') || m.includes('dark') || m.includes('moon');
      });
    }
    return null;
  }

  // Build Settings View (All 5 sections)
  function ensureSettingsView() {
    if (document.getElementById('p1SettingsView')) return;
    const view = document.createElement('section');
    view.id = 'p1SettingsView';
    view.setAttribute('aria-label', 'Settings');
    view.innerHTML = `
      <div class="p1-set-shell">
        <div class="p1-set-topbar">
          <div class="p1-set-top-left">
            <img src="./logo.png" alt="Pallapatti One" class="p1-set-top-logo" />
            <div>
              <div class="p1-set-top-title">அமைப்புகள் • Settings</div>
              <div class="p1-set-top-sub">Pallapatti One • User-Only 3D Clay</div>
            </div>
          </div>
          <button type="button" id="p1SetCloseBtn" class="p1-set-close" aria-label="Close">✕</button>
        </div>

        <!-- 1. Sound & Alerts -->
        <div class="p1-set-card">
          <div class="p1-set-card-title">🔊 1. ஒலி & அலர்ட் அமைப்புகள் (Sound & Alerts)</div>
          <div class="p1-set-row">
            <div class="p1-set-row-info">
              <div class="p1-set-row-name">Soft Click Sound</div>
              <div class="p1-set-row-desc">ஒவ்வொரு பட்டனையும் அழுத்தும்போது மென்மையான சத்தம்</div>
            </div>
            <button type="button" id="p1ClickToggle" class="p1-toggle-btn">ON</button>
          </div>
          <div class="p1-set-row">
            <div class="p1-set-row-info">
              <div class="p1-set-row-name">Vibration (அதிர்வு)</div>
              <div class="p1-set-row-desc">அலர்ட் வரும்போது மொபைல் அதிர்வு</div>
            </div>
            <button type="button" id="p1VibToggle" class="p1-toggle-btn">ON</button>
          </div>
          <div class="p1-set-row">
            <div class="p1-set-row-info">
              <div class="p1-set-row-name">Notification Permission</div>
              <div class="p1-set-row-desc" id="p1NotifPermDesc">நிலை சரிபார்க்கப்படுகிறது...</div>
            </div>
            <button type="button" id="p1NotifPermBtn" class="p1-toggle-btn">Allow</button>
          </div>
          <div class="p1-btn-row">
            <button type="button" id="p1TestSirenBtn" class="p1-clay-btn red">🚨 Alert Siren Test</button>
            <button type="button" id="p1StopSirenBtn" class="p1-clay-btn dark">🔇 Stop Siren</button>
          </div>
        </div>

        <!-- 2. My Bus Alerts -->
        <div class="p1-set-card">
          <div class="p1-set-card-title">🚌 2. என் பேருந்து அலர்ட்கள் (My Bus Alerts)</div>
          <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px;">பேருந்து புறப்படுவதற்கு எத்தனை நிமிடம் முன்பு அலர்ட்?</div>
          <div class="p1-lead-group">
            <button type="button" class="p1-lead-pill" data-lead="5">5 நிமிடம்</button>
            <button type="button" class="p1-lead-pill" data-lead="10">10 நிமிடம்</button>
            <button type="button" class="p1-lead-pill" data-lead="15">15 நிமிடம்</button>
          </div>
          <div id="p1AlertListBox" class="p1-alert-list"></div>
          <div class="p1-btn-row" id="p1ClearAlertsWrap" style="display:none;">
            <button type="button" id="p1ClearAllAlertsBtn" class="p1-clay-btn red">🗑️ அனைத்து அலர்ட்களையும் நீக்கு</button>
          </div>
        </div>

        <!-- 3. Display & Language -->
        <div class="p1-set-card">
          <div class="p1-set-card-title">🎨 3. தோற்றம் & மொழி (Display & Language)</div>
          <div class="p1-btn-row">
            <button type="button" id="p1LangSwitchBtn" class="p1-clay-btn">🌐 தமிழ் / English</button>
            <button type="button" id="p1FontSwitchBtn" class="p1-clay-btn teal">🔤 எழுத்து அளவு (A+)</button>
            <button type="button" id="p1ThemeSwitchBtn" class="p1-clay-btn dark">🌙 Light / Dark</button>
          </div>
        </div>

        <!-- 4. App & Data -->
        <div class="p1-set-card">
          <div class="p1-set-card-title">🔄 4. செயலி & தரவு புதுப்பிப்பு (App & Data)</div>
          <div class="p1-btn-row">
            <button type="button" id="p1RefreshDataBtn" class="p1-clay-btn teal">🔄 Refresh Data</button>
            <button type="button" id="p1ClearCacheBtn" class="p1-clay-btn amber">🧹 Clear Cache & Update</button>
            <button type="button" id="p1InstallAppBtn" class="p1-clay-btn">📲 Install App</button>
          </div>
        </div>

        <!-- 5. Help & About -->
        <div class="p1-set-card">
          <div class="p1-set-card-title">ℹ️ 5. உதவி & தகவல் (Help & About)</div>
          <div class="p1-btn-row">
            <button type="button" id="p1ReportToggleBtn" class="p1-clay-btn amber">📝 தவறு திருத்தம் (Report)</button>
            <button type="button" id="p1ShareAppBtn" class="p1-clay-btn teal">📤 Share App</button>
          </div>
          <div id="p1InlineReportBox" class="p1-report-box">
            <input id="p1RepTitle" placeholder="பேருந்து / கடை / சேவை பெயர்" />
            <textarea id="p1RepDetail" rows="2" placeholder="நேர மாற்றம் அல்லது திருத்த விவரம்..."></textarea>
            <div class="p1-btn-row">
              <button type="button" id="p1RepWaBtn" class="p1-clay-btn teal">WhatsApp-இல் அனுப்பு</button>
              <button type="button" id="p1RepCopyBtn" class="p1-clay-btn dark">Copy செய்</button>
            </div>
          </div>
          <div class="p1-about-box">
            <img src="./logo.png" alt="Pallapatti One Logo" class="p1-about-logo" />
            <div>
              <div class="p1-about-title">Pallapatti One • பள்ளப்பட்டி ஒன்</div>
              <div class="p1-about-ver">v1.10.1 PRO • 3D Clay User-Only Edition</div>
              <div class="p1-about-desc">பள்ளப்பட்டி பேருந்து நேரங்கள், அவசர எண்கள், இஸ்லாமிய தகவல்கள் & 15 ஊர் சேவைகள்.</div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(view);

    // Bind events
    document.getElementById('p1SetCloseBtn').addEventListener('click', closeSettings);

    document.getElementById('p1ClickToggle').addEventListener('click', () => {
      if (!window.P1Sound) return;
      const next = !window.P1Sound.isClickEnabled();
      window.P1Sound.setClickEnabled(next);
      renderSettingsState();
      if (next) window.P1Sound.playSoftClick();
    });

    document.getElementById('p1VibToggle').addEventListener('click', () => {
      if (!window.P1Sound) return;
      const next = !window.P1Sound.isVibrateEnabled();
      window.P1Sound.setVibrateEnabled(next);
      renderSettingsState();
      if (next && navigator.vibrate) navigator.vibrate(90);
    });

    document.getElementById('p1NotifPermBtn').addEventListener('click', () => requestNotifPerm(true));

    document.getElementById('p1TestSirenBtn').addEventListener('click', () => {
      if (window.P1Sound) window.P1Sound.playAlert();
    });

    document.getElementById('p1StopSirenBtn').addEventListener('click', () => {
      if (window.P1Sound) window.P1Sound.stopAlert();
    });

    view.querySelectorAll('.p1-lead-pill').forEach(btn => {
      btn.addEventListener('click', () => setLeadMinutes(parseInt(btn.dataset.lead, 10)));
    });

    document.getElementById('p1ClearAllAlertsBtn').addEventListener('click', () => {
      saveAlerts([]);
      showToast('🗑️ அனைத்து பேருந்து அலர்ட்களும் நீக்கப்பட்டன');
    });

    document.getElementById('p1LangSwitchBtn').addEventListener('click', () => {
      const b = findHeaderBtn('lang');
      if (b) {
        b.click();
        setTimeout(() => {
          updateSettingsNavLabel();
          showToast('🌐 மொழி மாற்றப்பட்டது');
        }, 120);
      } else {
        showToast('மேல் பட்டியில் உள்ள தமிழ்/EN பொத்தானைப் பயன்படுத்தவும்');
      }
    });

    document.getElementById('p1FontSwitchBtn').addEventListener('click', () => {
      const b = findHeaderBtn('font');
      if (b) b.click();
      else document.documentElement.classList.toggle('p1-large-text');
      showToast('🔤 எழுத்து அளவு மாற்றப்பட்டது');
    });

    document.getElementById('p1ThemeSwitchBtn').addEventListener('click', () => {
      const b = findHeaderBtn('theme');
      if (b) b.click();
      else document.body.classList.toggle('dark');
      showToast('🌙 தீம் மாற்றப்பட்டது');
    });

    document.getElementById('p1RefreshDataBtn').addEventListener('click', () => {
      showToast('🔄 தரவு புதுப்பிக்கப்படுகிறது...');
      setTimeout(() => location.reload(), 350);
    });

    document.getElementById('p1ClearCacheBtn').addEventListener('click', async () => {
      showToast('🧹 பழைய Cache நீக்கப்படுகிறது...');
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
      } catch (e) {}
      location.href = location.pathname + '?v=' + Date.now();
    });

    document.getElementById('p1InstallAppBtn').addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          showToast('✅ Pallapatti One Home Screen-இல் நிறுவப்படுகிறது!');
        }
      } else if (window.matchMedia('(display-mode: standalone)').matches) {
        showToast('✅ செயலி ஏற்கனவே நிறுவப்பட்டுள்ளது');
      } else {
        showToast('📲 Chrome மெனு (⋮) → "Add to Home screen / Install app" தட்டவும்');
      }
    });

    document.getElementById('p1ReportToggleBtn').addEventListener('click', () => {
      document.getElementById('p1InlineReportBox').classList.toggle('open');
    });

    document.getElementById('p1RepWaBtn').addEventListener('click', () => {
      const title = (document.getElementById('p1RepTitle').value || '').trim();
      const detail = (document.getElementById('p1RepDetail').value || '').trim();
      if (!title && !detail) {
        showToast('திருத்த விவரத்தை உள்ளிடவும்', true);
        return;
      }
      const msg = `Pallapatti One தகவல் திருத்தம்:\nபெயர்: ${title || '-'}\nவிவரம்: ${detail || '-'}`;
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
    });

    document.getElementById('p1RepCopyBtn').addEventListener('click', () => {
      const title = (document.getElementById('p1RepTitle').value || '').trim();
      const detail = (document.getElementById('p1RepDetail').value || '').trim();
      if (!title && !detail) {
        showToast('திருத்த விவரத்தை உள்ளிடவும்', true);
        return;
      }
      const msg = `Pallapatti One தகவல் திருத்தம் — ${title}: ${detail}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(msg).then(() => showToast('📋 நகலெடுக்கப்பட்டது!')).catch(() => showToast(msg));
      } else {
        showToast('📋 தகவல் தயார்');
      }
    });

    document.getElementById('p1ShareAppBtn').addEventListener('click', async () => {
      const shareData = {
        title: 'Pallapatti One — பள்ளப்பட்டி ஒன்',
        text: 'பள்ளப்பட்டி பேருந்து நேரங்கள் (382), அவசர எண்கள் & ஊர் சேவைகள் — Pallapatti One செயலி:',
        url: APP_URL
      };
      if (navigator.share) {
        try { await navigator.share(shareData); return; } catch (e) {}
      }
      window.open('https://wa.me/?text=' + encodeURIComponent(shareData.text + ' ' + shareData.url), '_blank');
    });
  }

  function renderSettingsAlerts() {
    const box = document.getElementById('p1AlertListBox');
    const clearWrap = document.getElementById('p1ClearAlertsWrap');
    if (!box) return;
    const alerts = loadAlerts();
    if (!alerts.length) {
      box.innerHTML = '<div class="p1-alert-item"><div class="p1-alert-item-meta">தற்போது எந்தப் பேருந்து அலர்ட்டும் அமைக்கப்படவில்லை. Buses பக்கத்தில் 🔔 அழுத்தி அலர்ட் அமைக்கலாம்.</div></div>';
      if (clearWrap) clearWrap.style.display = 'none';
      return;
    }
    if (clearWrap) clearWrap.style.display = 'flex';
    box.innerHTML = alerts.map((a, i) => `
      <div class="p1-alert-item">
        <div>
          <div class="p1-alert-item-title">${escapeHtml(a.title)}</div>
          <div class="p1-alert-item-meta">புறப்பாடு: ${escapeHtml(a.depLabel)} • அலர்ட்: ${fmtTime(new Date(a.alertAt))} (${a.leadMins || 5} நிமிடம் முன்பு)</div>
        </div>
        <button type="button" class="p1-del-btn" data-del-idx="${i}">✕</button>
      </div>
    `).join('');

    box.querySelectorAll('[data-del-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-del-idx'), 10);
        const list = loadAlerts();
        list.splice(idx, 1);
        saveAlerts(list);
        showToast('🔕 அலர்ட் நீக்கப்பட்டது');
      });
    });
  }

  function renderSettingsState() {
    const clickBtn = document.getElementById('p1ClickToggle');
    const vibBtn = document.getElementById('p1VibToggle');
    const permDesc = document.getElementById('p1NotifPermDesc');
    const permBtn = document.getElementById('p1NotifPermBtn');

    if (clickBtn && window.P1Sound) {
      const on = window.P1Sound.isClickEnabled();
      clickBtn.textContent = on ? 'ON' : 'OFF';
      clickBtn.classList.toggle('off', !on);
    }
    if (vibBtn && window.P1Sound) {
      const on = window.P1Sound.isVibrateEnabled();
      vibBtn.textContent = on ? 'ON' : 'OFF';
      vibBtn.classList.toggle('off', !on);
    }
    if (permDesc && permBtn) {
      if (!('Notification' in window)) {
        permDesc.textContent = 'உலாவியில் ஆதரவு இல்லை';
        permBtn.textContent = 'N/A';
        permBtn.classList.add('off');
      } else {
        const p = Notification.permission;
        if (p === 'granted') {
          permDesc.textContent = 'இயக்கப்பட்டுள்ளது (Allowed)';
          permBtn.textContent = 'Allowed';
          permBtn.classList.remove('off');
        } else if (p === 'denied') {
          permDesc.textContent = 'தடுக்கப்பட்டுள்ளது (Blocked — Chrome Settings-இல் திறக்கவும்)';
          permBtn.textContent = 'Blocked';
          permBtn.classList.add('off');
        } else {
          permDesc.textContent = 'அனுமதி தேவை — தட்டி இயக்கவும்';
          permBtn.textContent = 'Allow';
          permBtn.classList.add('off');
        }
      }
    }

    const lead = getLeadMinutes();
    document.querySelectorAll('.p1-lead-pill').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.lead, 10) === lead);
    });

    renderSettingsAlerts();
  }

  function openSettings() {
    ensureSettingsView();
    renderSettingsState();
    const view = document.getElementById('p1SettingsView');
    if (view) view.classList.add('open');
    const navBtn = document.getElementById('p1SettingsNavBtn');
    if (navBtn) {
      navBtn.classList.add('p1-nav-active');
      const bar = navBtn.parentElement;
      if (bar) {
        Array.from(bar.children).forEach(ch => {
          if (ch !== navBtn) ch.dataset.p1WasActive = ch.classList.contains('active') ? '1' : '';
        });
      }
    }
  }

  function closeSettings() {
    const view = document.getElementById('p1SettingsView');
    if (view) view.classList.remove('open');
    const navBtn = document.getElementById('p1SettingsNavBtn');
    if (navBtn) navBtn.classList.remove('p1-nav-active');
  }

  function updateSettingsNavLabel() {
    const lbl = document.querySelector('#p1SettingsNavBtn .p1-set-lbl');
    if (!lbl) return;
    const bar = document.getElementById('p1SettingsNavBtn')?.parentElement;
    const barText = bar ? bar.textContent : '';
    const isTamilNav = /[அ-ஹ]/.test(barText.replace('அமைப்புகள்', ''));
    const nextLbl = isTamilNav ? 'அமைப்புகள்' : 'Settings';
    if (lbl.textContent !== nextLbl) lbl.textContent = nextLbl;
  }

  function injectSettingsNavButton() {
    if (document.getElementById('p1SettingsNavBtn')) {
      updateSettingsNavLabel();
      return;
    }

    // Find bottom nav containing Town / ஊர் and Home / முகப்பு
    const allBtns = Array.from(document.querySelectorAll('nav button, nav a, [class*="nav" i] button, [class*="bottom" i] button, [class*="tab" i] button'));
    const townBtn = allBtns.find(b => {
      const t = (b.textContent || '').trim().toLowerCase();
      return t === 'town' || t === 'ஊர்' || t === 'நகரம்';
    });
    if (!townBtn || !townBtn.parentElement) return;

    const navBar = townBtn.parentElement;
    const comp = window.getComputedStyle(navBar);
    if (comp.display === 'grid') {
      navBar.classList.add('p1-nav-5col');
    }
    navBar.classList.add('p1-bottom-nav-elevated');
    let anc = navBar.parentElement;
    while (anc && anc !== document.body) {
      if (window.getComputedStyle(anc).position === 'fixed') {
        anc.classList.add('p1-bottom-nav-elevated');
      }
      anc = anc.parentElement;
    }

    const btn = document.createElement('button');
    btn.id = 'p1SettingsNavBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Settings');
    btn.innerHTML = `
      <span class="p1-set-ico-box">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 .92-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51.92H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
      </span>
      <span class="p1-set-lbl">Settings</span>
    `;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const view = document.getElementById('p1SettingsView');
      if (view && view.classList.contains('open')) closeSettings();
      else openSettings();
    });

    // Insert right after Town button
    if (townBtn.nextSibling) navBar.insertBefore(btn, townBtn.nextSibling);
    else navBar.appendChild(btn);

    // Close Settings whenever any of the other bottom nav buttons are tapped
    navBar.addEventListener('click', (e) => {
      const clickedBtn = e.target && e.target.closest ? e.target.closest('button, a') : null;
      if (clickedBtn && clickedBtn.id !== 'p1SettingsNavBtn') {
        closeSettings();
      }
    }, true);

    updateSettingsNavLabel();
  }

  // Hide Admin UI + Blink ONLY outer Notice Board + hide "+ Add" + apply Logo + Settings Nav
  function applyUserOnlyPatch() {
    if ((location.hash || '').toLowerCase().includes('admin')) {
      history.replaceState(null, '', location.pathname + location.search);
    }

    document.querySelectorAll('button, a, [role="button"]').forEach(el => {
      if (el.closest('#p1SettingsView') || el.id === 'p1SettingsNavBtn') return;
      const t = (el.textContent || '').trim().toLowerCase();
      if (t === 'admin' || t === 'admin panel' || t === 'அட்மின்' || t === 'அட்மின் பக்கம்' || t.includes('admin login')) {
        el.style.setProperty('display', 'none', 'important');
      }
    });

    const selector = '[id*="notice" i], [class*="notice" i], [id*="announcement" i], [class*="announcement" i]';
    const allMatches = Array.from(document.querySelectorAll(selector)).filter(el => !el.closest('#p1SettingsView'));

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

    applyHeaderLogo();
    injectSettingsNavButton();
  }

  let patchTimer = null;
  const obs = new MutationObserver(() => schedulePatch());
  function runPatchSafe() {
    obs.disconnect();
    try {
      ensureSettingsView();
      applyUserOnlyPatch();
    } finally {
      if (document.body) obs.observe(document.body, { childList: true, subtree: true });
    }
  }
  function schedulePatch() {
    if (patchTimer) return;
    patchTimer = setTimeout(() => {
      patchTimer = null;
      runPatchSafe();
    }, 150);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runPatchSafe, { once: true });
  } else {
    runPatchSafe();
  }
  window.addEventListener('load', runPatchSafe, { once: true });
})();
