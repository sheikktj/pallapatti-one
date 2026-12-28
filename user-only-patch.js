(() => {
  // === USER CONFIGURATION (Can be set via apply_u8.py --wa / --api or edited directly) ===
  const REPORT_WHATSAPP = '916383749002'; // e.g. '919876543210' (country code + number, without +)
  const LIVE_API_URL = 'https://script.google.com/macros/s/AKfycbxAvBhrPhIWHEdHeSqckX0a6YU0chpqz5UyZnNEcN1pacpHDt-Y43qLhryOfC70igUh/exec';    // e.g. 'https://script.google.com/macros/s/.../exec'
  const WA_GROUP_URL = '';    // Optional default https://chat.whatsapp.com/... (auto-synced from Admin Sheet)
  // =======================================================================================

  const ALERT_STORE_KEY = 'p1_bus_alerts_5min_v1';
  const LEAD_KEY = 'p1_alert_lead_min_v1';
  const SEEN_NOTICE_KEY = 'p1_seen_live_notice_v1';
  const AURORA_KEY = 'p1_soft_aurora_v1';
  const EXTRA_SVC_CACHE_KEY = 'p1_extra_services_v1';
  const APP_BUILD_VERSION = 'clay-v15-u46';
  const HIJRI_ADJ_KEY = 'p1_hijri_adj_v1';
  const INSTALLED_FLAG_KEY = 'p1_pwa_installed_v1';
  const UPD_CHIME_KEY = 'p1_upd_chime_ver_v1';
  const WA_GROUP_STORE_KEY = 'p1_live_wa_group_v1';
  const APP_URL = 'https://sheikktj.github.io/pallapatti-one/';
  function p1TargetEl(e) {
    const t = e && e.target;
    if (!t) return null;
    return t.nodeType === 1 ? t : (t.parentElement || null);
  }


  let deferredInstallPrompt = null;
  let savedActiveTabs = [];
  let wakeLockSentinel = null;
  let lastBackAt = 0;
  let backGuardReady = false;

  function isIosDevice() {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isIosSafari() {
    const ua = navigator.userAgent || '';
    return isIosDevice() && /Safari/i.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS|GSA|FBAN|FBAV|Instagram|WhatsApp/i.test(ua);
  }

  function isAndroidApkWebView() {
    const ua = navigator.userAgent || '';
    return Boolean(window.P1UserAPK) || /PallapattiOneUserAPK/i.test(ua);
  }

  function isAppInstalled() {
    if (isAndroidApkWebView()) {
      try { localStorage.setItem(INSTALLED_FLAG_KEY, '1'); } catch (e) {}
      return true;
    }
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      window.navigator.standalone === true ||
      (document.referrer && document.referrer.startsWith('android-app://'));
    if (standalone) {
      try { localStorage.setItem(INSTALLED_FLAG_KEY, '1'); } catch (e) {}
      return true;
    }
    if (deferredInstallPrompt) return false;
    // On iOS browser, don't permanently hide guide unless actually launched in standalone
    if (isIosDevice()) return false;
    try {
      return localStorage.getItem(INSTALLED_FLAG_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function hideInstallCardNow() {
    const bar = document.getElementById('p1InstallSosBar');
    if (bar) bar.remove();
    if (typeof ensureUpdateBannerOnHome === 'function') ensureUpdateBannerOnHome();
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    try { localStorage.removeItem(INSTALLED_FLAG_KEY); } catch (err) {}
    if (typeof ensureInstallBarBelowSos === 'function') ensureInstallBarBelowSos();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    try { localStorage.setItem(INSTALLED_FLAG_KEY, '1'); } catch (err) {}
    hideInstallCardNow();
    showToast(tr().toastInstallDone);
  });

  // --- Screen Wake Lock while bus alerts are active ---
  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;
    const hasAlerts = loadAlerts().length > 0;
    try {
      if (hasAlerts && document.visibilityState === 'visible') {
        if (!wakeLockSentinel) {
          wakeLockSentinel = await navigator.wakeLock.request('screen');
          wakeLockSentinel.addEventListener('release', () => {
            wakeLockSentinel = null;
            updateWakeLockNote();
          });
        }
      } else if (!hasAlerts && wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (e) {}
    updateWakeLockNote();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncWakeLock();
      checkDueAlerts();
      checkForAppUpdate(false);
    }
  });

  window.addEventListener('online', () => { flushPendingReports(); syncLiveNotices(); checkForAppUpdate(false); });

  function updateWakeLockNote() {
    const el = document.getElementById('p1WakeLockNote');
    if (!el) return;
    const hasAlerts = loadAlerts().length > 0;
    const ta = isTamilMode();
    if (!('wakeLock' in navigator)) {
      el.style.display = 'none';
      return;
    }
    if (hasAlerts) {
      el.style.display = 'block';
      el.textContent = wakeLockSentinel
        ? (ta ? '🔋 திரை பாதுகாப்பு (Wake Lock): இயக்கத்தில் — அலர்ட் ஒலிக்கும் வரை திரை துண்டிக்கப்படாது' : '🔋 Screen Wake Lock: Active while bus alert is pending')
        : (ta ? '🔋 அலர்ட் செயலில் உள்ளது — திரை பாதுகாப்பு தயார்' : '🔋 Bus alert active — Wake Lock ready');
    } else {
      el.style.display = 'none';
    }
  }

  function isTamilMode() {
    const langBtn = findHeaderBtn('lang');
    if (langBtn) {
      const lt = (langBtn.textContent || '').trim().toLowerCase();
      if (lt === 'en' || lt === 'english') return true;
      if (lt === 'தமிழ்' || lt === 'ta' || lt === 'tamil') return false;
    }
    const navBtn = document.getElementById('p1SettingsNavBtn');
    const bar = navBtn && navBtn.parentElement;
    if (bar) {
      const txt = (bar.textContent || '').replace(/அமைப்புகள்|Settings/gi, '');
      if (/[அ-ஹ]/.test(txt)) return true;
      if (/(home|buses|directory|town)/i.test(txt)) return false;
    }
    return (document.documentElement.lang || '').toLowerCase().startsWith('ta');
  }

  const I18N = {
    ta: {
      navLabel: 'அமைப்புகள்',
      topTitle: 'அமைப்புகள்',
      topSub: 'பள்ளப்பட்டி ஒன் • User-Only 3D Clay',
      sec1: '🔊 1. ஒலி & அலர்ட் அமைப்புகள்',
      softName: 'Soft Click Sound',
      softDesc: 'ஒவ்வொரு பட்டனையும் அழுத்தும்போது மென்மையான சத்தம்',
      vibName: 'அதிர்வு (Vibration)',
      vibDesc: 'அலர்ட் வரும்போது மொபைல் அதிர்வு',
      notifName: 'Notification அனுமதி',
      notifAllowed: 'இயக்கப்பட்டுள்ளது (Allowed)',
      notifBlocked: 'தடுக்கப்பட்டுள்ளது — வழிமுறைக்குத் தட்டவும்',
      notifAsk: 'அனுமதி தேவை — தட்டி இயக்கவும்',
      notifUnsupported: 'உலாவியில் ஆதரவு இல்லை',
      btnAllowed: 'இயக்கத்தில்',
      btnBlocked: 'உதவி (Blocked)',
      btnAllow: 'அனுமதி',
      btnTestSiren: '🚨 Alert Siren சோதனை',
      btnStopSiren: '🔇 Siren நிறுத்து',
      sec2: '🚌 2. என் பேருந்து அலர்ட்கள்',
      leadHint: 'பேருந்து புறப்படுவதற்கு எத்தனை நிமிடம் முன்பு அலர்ட்?',
      minUnit: 'நிமிடம்',
      noAlerts: 'தற்போது எந்தப் பேருந்து அலர்ட்டும் அமைக்கப்படவில்லை. பேருந்துகள் பக்கத்தில் 🔔 அழுத்தி அலர்ட் அமைக்கலாம்.',
      clearAllAlerts: '🗑️ அனைத்து அலர்ட்களையும் நீக்கு',
      depPrefix: 'புறப்பாடு',
      alertPrefix: 'அலர்ட்',
      minBefore: 'நிமிடம் முன்பு',
      sec3: '🎨 3. தோற்றம் & மொழி',
      auroraName: 'மென்மையான கலர் ஒளி (Soft Aurora)',
      auroraDesc: 'பின்னணியில் மென்மையாக மாறும் பாஸ்டல் நிற ஒளி',
      btnLang: '🌐 English-க்கு மாற்று',
      btnFont: '🔤 எழுத்து அளவு (A+)',
      btnTheme: '🌙 Light / Dark',
      sec4: '🔄 4. செயலி & தரவு புதுப்பிப்பு',
      btnRefresh: '🔄 தரவு புதுப்பி',
      btnCache: '🧹 Cache நீக்கி அப்டேட்',
      btnInstall: '📲 செயலி நிறுவு (Install)',
      btnCheckUpdate: '♻️ அப்டேட் சரிபார்',
      toastCheckingUpd: '♻️ புதிய அப்டேட் சரிபார்க்கப்படுகிறது...',
      toastUpToDate: '✅ உங்கள் செயலி ஏற்கனவே புதிய பதிப்பில் உள்ளது',
      toastUpdFound: '♻️ புதிய அப்டேட் உள்ளது — தட்டி அப்டேட் செய்க',
      sec5: 'ℹ️ 5. உதவி & தகவல்',
      btnReport: '📝 தவறு திருத்தம் (Report)',
      btnShare: '📤 செயலியைப் பகிர்',
      repTitlePh: 'பேருந்து / கடை / சேவை பெயர்',
      repDetailPh: 'நேர மாற்றம் அல்லது திருத்த விவரம்...',
      repWa: 'WhatsApp-இல் அனுப்பு',
      repSheet: 'நேரடியாக அனுப்பு (Sheet)',
      repCopy: 'Copy செய்',
      aboutTitle: 'பள்ளப்பட்டி ஒன் • Pallapatti One',
      aboutVer: 'v1.10.1 PRO • 3D Clay User-Only பதிப்பு',
      aboutDesc: 'பள்ளப்பட்டி பேருந்து நேரங்கள் (382), அவசர எண்கள், இஸ்லாமிய தகவல்கள் & 18 ஊர் சேவைகள்.',
      toastLangSwitched: '🌐 மொழி மாற்றப்பட்டது',
      toastLangFallback: 'மேல் பட்டியில் உள்ள தமிழ்/EN பொத்தானைப் பயன்படுத்தவும்',
      toastFontSwitched: '🔤 எழுத்து அளவு மாற்றப்பட்டது',
      toastThemeSwitched: '🌙 தீம் மாற்றப்பட்டது',
      toastAuroraOn: '✨ மென்மையான கலர் ஒளி இயக்கப்பட்டது',
      toastAuroraOff: 'மென்மையான கலர் ஒளி நிறுத்தப்பட்டது',
      toastRefreshing: '🔄 தரவு புதுப்பிக்கப்படுகிறது...',
      toastClearing: '🧹 பழைய Cache நீக்கப்படுகிறது...',
      toastClearedAlerts: '🗑️ அனைத்து பேருந்து அலர்ட்களும் நீக்கப்பட்டன',
      toastAlertRemoved: '🔕 அலர்ட் நீக்கப்பட்டது',
      toastLeadSet: (m) => `⏰ பேருந்து அலர்ட் நேரம்: ${m} நிமிடம் முன்பு`,
      toastAlertScheduled: (m, t) => `🔔 ${m} நிமிடம் முன்பு (${t}) அலர்ட் ஒலிக்கும்`,
      toastInstallDone: '✅ Pallapatti One Home Screen-இல் நிறுவப்படுகிறது!',
      toastInstalled: '✅ செயலி ஏற்கனவே நிறுவப்பட்டுள்ளது',
      toastInstallHint: '📲 Chrome மெனு (⋮) → "Add to Home screen / Install app" தட்டவும்',
      toastEnterRep: 'திருத்த விவரத்தை உள்ளிடவும்',
      toastRepSent: '✅ உங்கள் திருத்தத் தகவல் அனுப்பப்பட்டது. நன்றி!',
      toastRepFail: '⚠️ அனுப்ப முடியவில்லை — WhatsApp வழியாக அனுப்பலாம்',
      toastCopied: '📋 நகலெடுக்கப்பட்டது!',
      toastExitHint: 'வெளியேற மீண்டும் Back அழுத்தவும்',
      notifHelpTitle: '🔔 Notification அனுமதி திறக்கும் வழி',
      notifHelpStep1: '1. Chrome மேல் URL பட்டையின் இடதுபக்க ஐகானை (⚙️ / 🔒) தட்டவும்.',
      notifHelpStep2: '2. Permissions / Site settings → Notifications → Allow என மாற்றி Refresh செய்யவும்.',
      notifHelpClose: 'புரிந்தது (Close)'
    },
    en: {
      navLabel: 'Settings',
      topTitle: 'Settings',
      topSub: 'Pallapatti One • User-Only 3D Clay',
      sec1: '🔊 1. Sound & Alerts',
      softName: 'Soft Click Sound',
      softDesc: 'Gentle tap sound on every button press',
      vibName: 'Vibration',
      vibDesc: 'Vibrate phone when bus alert rings',
      notifName: 'Notification Permission',
      notifAllowed: 'Enabled (Allowed)',
      notifBlocked: 'Blocked — Tap for 2-step guide',
      notifAsk: 'Permission needed — Tap to allow',
      notifUnsupported: 'Not supported in this browser',
      btnAllowed: 'Allowed',
      btnBlocked: 'Fix (Blocked)',
      btnAllow: 'Allow',
      btnTestSiren: '🚨 Alert Siren Test',
      btnStopSiren: '🔇 Stop Siren',
      sec2: '🚌 2. My Bus Alerts',
      leadHint: 'How many minutes before departure should alert ring?',
      minUnit: 'mins',
      noAlerts: 'No bus alerts set yet. Tap 🔔 on any bus in the Buses tab to set an alert.',
      clearAllAlerts: '🗑️ Clear All Alerts',
      depPrefix: 'Departure',
      alertPrefix: 'Alert',
      minBefore: 'min before',
      sec3: '🎨 3. Display & Language',
      auroraName: 'Soft Aurora Glow',
      auroraDesc: 'Gentle breathing pastel color glow in background',
      btnLang: '🌐 தமிழுக்கு மாற்று (Tamil)',
      btnFont: '🔤 Text Size (A+)',
      btnTheme: '🌙 Light / Dark',
      sec4: '🔄 4. App & Data',
      btnRefresh: '🔄 Refresh Data',
      btnCache: '🧹 Clear Cache & Update',
      btnInstall: '📲 Install App',
      btnCheckUpdate: '♻️ Check Update',
      toastCheckingUpd: '♻️ Checking for updates...',
      toastUpToDate: '✅ You are already on the latest version',
      toastUpdFound: '♻️ New update available — Tap to update',
      sec5: 'ℹ️ 5. Help & About',
      btnReport: '📝 Report Correction',
      btnShare: '📤 Share App',
      repTitlePh: 'Bus / Shop / Service name',
      repDetailPh: 'Timing change or correction details...',
      repWa: 'Send via WhatsApp',
      repSheet: 'Send Directly (Sheet)',
      repCopy: 'Copy Text',
      aboutTitle: 'Pallapatti One • பள்ளப்பட்டி ஒன்',
      aboutVer: 'v1.10.1 PRO • 3D Clay User-Only Edition',
      aboutDesc: 'Pallapatti bus timings (382), emergency numbers, Islamic tools & 18 town services.',
      toastLangSwitched: '🌐 Language switched',
      toastLangFallback: 'Use the தமிழ் / EN button in the top bar',
      toastFontSwitched: '🔤 Text size updated',
      toastThemeSwitched: '🌙 Theme updated',
      toastAuroraOn: '✨ Soft Aurora Glow enabled',
      toastAuroraOff: 'Soft Aurora Glow disabled',
      toastRefreshing: '🔄 Refreshing data...',
      toastClearing: '🧹 Clearing cache & updating...',
      toastClearedAlerts: '🗑️ All bus alerts cleared',
      toastAlertRemoved: '🔕 Alert removed',
      toastLeadSet: (m) => `⏰ Bus alert set to ${m} mins before departure`,
      toastAlertScheduled: (m, t) => `🔔 Alert will ring ${m} mins before (${t})`,
      toastInstallDone: '✅ Installing Pallapatti One to Home Screen!',
      toastInstalled: '✅ App is already installed',
      toastInstallHint: '📲 Tap Chrome menu (⋮) → "Add to Home screen / Install app"',
      toastEnterRep: 'Please enter correction details',
      toastRepSent: '✅ Correction submitted successfully. Thank you!',
      toastRepFail: '⚠️ Could not send — please try WhatsApp',
      toastCopied: '📋 Copied to clipboard!',
      toastExitHint: 'Press Back again to exit',
      notifHelpTitle: '🔔 How to Enable Notifications',
      notifHelpStep1: '1. Tap the icon (⚙️ / 🔒) on the left of Chrome\'s address bar.',
      notifHelpStep2: '2. Open Permissions / Site settings → Notifications → Allow, then refresh.',
      notifHelpClose: 'Got it (Close)'
    }
  };

  function tr() {
    return isTamilMode() ? I18N.ta : I18N.en;
  }

  function getLeadMinutes() {
    const v = parseInt(localStorage.getItem(LEAD_KEY) || '5', 10);
    return [5, 10, 15].includes(v) ? v : 5;
  }

  function setLeadMinutes(mins) {
    localStorage.setItem(LEAD_KEY, String(mins));
    renderSettingsState();
    showToast(tr().toastLeadSet(mins));
  }

  function loadAlerts() {
    try { return JSON.parse(localStorage.getItem(ALERT_STORE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function saveAlerts(list) {
    localStorage.setItem(ALERT_STORE_KEY, JSON.stringify(list));
    renderSettingsAlerts();
    syncWakeLock();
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
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 3200);
  }

  function showNotifHelpModal() {
    const old = document.getElementById('p1NotifHelpModal');
    if (old) old.remove();
    const t = tr();
    const wrap = document.createElement('div');
    wrap.id = 'p1NotifHelpModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:100007;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = `
      <div style="background:#fff;border:2px solid #0f766e;border-radius:22px;max-width:360px;width:100%;padding:20px;color:#0f172a;box-shadow:0 16px 40px rgba(15,23,42,.35);">
        <div style="font-size:16px;font-weight:800;color:#0f766e;margin-bottom:10px;">${escapeHtml(t.notifHelpTitle)}</div>
        <div style="font-size:13.5px;line-height:1.5;margin-bottom:8px;">${escapeHtml(t.notifHelpStep1)}</div>
        <div style="font-size:13.5px;line-height:1.5;margin-bottom:16px;">${escapeHtml(t.notifHelpStep2)}</div>
        <button id="p1CloseNotifHelpBtn" type="button" style="width:100%;padding:11px;border:none;border-radius:14px;background:#0f766e;color:#fff;font-size:14px;font-weight:800;cursor:pointer;">${escapeHtml(t.notifHelpClose)}</button>
      </div>
    `;
    document.body.appendChild(wrap);
    document.getElementById('p1CloseNotifHelpBtn').addEventListener('click', () => wrap.remove());
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) wrap.remove(); });
  }

  function showAlarmModal(title, depTimeStr, leadMins) {
    const old = document.getElementById('p1AlarmModal');
    if (old) old.remove();
    const ta = isTamilMode();
    const wrap = document.createElement('div');
    wrap.id = 'p1AlarmModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:100006;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = `
      <div style="background:#fff;border:3px solid #dc2626;border-radius:22px;max-width:360px;width:100%;padding:20px;text-align:center;box-shadow:0 16px 40px rgba(220,38,38,.45);">
        <img src="./logo.png" alt="Pallapatti One" style="width:62px;height:62px;border-radius:16px;object-fit:cover;margin-bottom:8px;box-shadow:0 4px 12px rgba(0,0,0,.18);" />
        <div style="font-size:17px;font-weight:800;color:#b91c1c;margin-bottom:6px;">${ta ? `${leadMins || 5} நிமிடத்தில் பேருந்து புறப்படுகிறது!` : `Bus departs in ${leadMins || 5} minutes!`}</div>
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:4px;">${escapeHtml(title)}</div>
        <div style="font-size:13px;color:#475569;margin-bottom:16px;">${ta ? 'புறப்படும் நேரம்' : 'Departure'}: <strong>${escapeHtml(depTimeStr)}</strong></div>
        <button id="p1CloseAlarmBtn" type="button" style="width:100%;padding:12px;border:none;border-radius:14px;background:#dc2626;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">🔇 ${ta ? 'அலர்ட் நிறுத்து (Stop)' : 'Stop Alert'}</button>
      </div>
    `;
    document.body.appendChild(wrap);
    document.getElementById('p1CloseAlarmBtn').addEventListener('click', () => {
      if (window.P1Sound) window.P1Sound.stopAlert();
      wrap.remove();
    });
  }

  function parseDepartureTime(text) {
    const m = String(text || '').match(/\b(2[0-3]|1\d|0?\d):([0-5]\d)\s*(AM|PM)?\b/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const ampm = (m[3] || '').toUpperCase();
    if (ampm === 'PM' && h >= 1 && h < 12) h += 12;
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

  function syncNativeApkPushConfig(latestNoticeKey) {
    try {
      if (window.P1UserAPK && typeof window.P1UserAPK.syncPushConfig === 'function') {
        const noticeKey = String(latestNoticeKey || localStorage.getItem(SEEN_NOTICE_KEY) || '');
        window.P1UserAPK.syncPushConfig(String(LIVE_API_URL || ''), noticeKey, String(APP_BUILD_VERSION || ''));
      }
    } catch (e) {}
  }

  function isOneSignalSubscribed() {
    try {
      if (window.OneSignal && window.OneSignal.User && window.OneSignal.User.PushSubscription) {
        return Boolean(window.OneSignal.User.PushSubscription.optedIn);
      }
    } catch (e) {}
    return false;
  }

  function requestNotifPerm(showFeedback = false) {
    // 1. Native Android User APK path (background JobScheduler notifications)
    if (window.P1UserAPK && typeof window.P1UserAPK.requestNotificationPermission === 'function') {
      try {
        syncNativeApkPushConfig();
        const granted = typeof window.P1UserAPK.hasNotificationPermission === 'function'
          ? window.P1UserAPK.hasNotificationPermission()
          : false;
        if (granted) {
          if (showFeedback) showToast('✅ ' + tr().notifAllowed);
          renderSettingsState();
          return;
        }
        window.P1UserAPK.requestNotificationPermission();
        if (showFeedback) {
          showToast(isTamilMode() ? '🔔 அறிவிப்பு அனுமதியை Allow செய்யவும்' : '🔔 Please Allow notifications');
        }
        setTimeout(() => { try { renderSettingsState(); } catch (e) {} }, 1200);
      } catch (e) {}
      return;
    }

    // 2. Web / Chrome / iPhone Safari Home Screen PWA -> OneSignal Push
    if (Array.isArray(window.OneSignalDeferred)) {
      window.OneSignalDeferred.push(async function (OneSignal) {
        try {
          if (OneSignal && OneSignal.Notifications) {
            await OneSignal.Notifications.requestPermission();
            if (OneSignal.User && OneSignal.User.PushSubscription && !OneSignal.User.PushSubscription.optedIn) {
              try { await OneSignal.User.PushSubscription.optIn(); } catch (e) {}
            }
          }
          renderSettingsState();
          if (showFeedback) {
            const ok = (typeof Notification !== 'undefined' && Notification.permission === 'granted') || isOneSignalSubscribed();
            if (ok) showToast('✅ ' + tr().notifAllowed);
            else showNotifHelpModal();
          }
        } catch (err) {
          renderSettingsState();
          if (showFeedback) showNotifHelpModal();
        }
      });
      return;
    }

    if (!('Notification' in window)) {
      if (showFeedback) showToast(tr().notifUnsupported, true);
      return;
    }
    if (Notification.permission === 'granted') {
      if (showFeedback) showToast('✅ ' + tr().notifAllowed);
      renderSettingsState();
      return;
    }
    if (Notification.permission === 'denied') {
      if (showFeedback) showNotifHelpModal();
      renderSettingsState();
      return;
    }
    Notification.requestPermission().then((res) => {
      renderSettingsState();
      if (showFeedback) {
        if (res === 'granted') showToast('✅ ' + tr().notifAllowed);
        else showNotifHelpModal();
      }
    }).catch(() => {});
  }

  // --- u45: Unified Auto-Scrolling Live Notice Board, Clean WhatsApp Format, 1-Tap Calls & Header Shield ---
  let p1LastLiveNotice = null;
  let p1LastLiveNoticesList = [];
  let p1HeaderShieldBound = false;
  let p1LiveScrollPaused = false;
  let p1LiveExpanded = false;
  let p1LiveScrollRaf = null;
  let p1LiveScrollResumeAt = 0;

  function ensureU44UiStyles() {
    if (document.getElementById('p1U45UiStyle')) return;
    const oldSt = document.getElementById('p1U44UiStyle');
    if (oldSt) oldSt.remove();
    const st = document.createElement('style');
    st.id = 'p1U45UiStyle';
    st.textContent = `
      /* Hide old static/dummy scrolling ticker when LIVE notices are active */
      .p1-notice-blink.p1-live-active > :not(:first-child):not(#p1LiveNoticeBar) {
        display: none !important;
      }

      #p1LiveNoticeBar {
        margin: 10px 0 4px 0 !important;
        padding: 11px 12px !important;
        border-radius: 16px !important;
        background: linear-gradient(180deg, #fff5f5 0%, #fef2f2 100%) !important;
        border: 1.5px solid #fca5a5 !important;
        box-shadow: 0 6px 18px rgba(220, 38, 38, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85) !important;
        color: #7f1d1d !important;
        font-size: 13.5px !important;
        font-weight: 600 !important;
        line-height: 1.55 !important;
        text-align: left !important;
        word-break: break-word !important;
      }
      #p1LiveNoticeBar .p1-ln-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 8px;
        padding-bottom: 7px;
        border-bottom: 1px dashed rgba(220, 38, 38, 0.28);
      }
      #p1LiveNoticeBar .p1-ln-head-left {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      #p1LiveNoticeBar .p1-ln-head-right {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      #p1LiveNoticeBar .p1-ln-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: #ffffff;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.4px;
        padding: 3px 9px;
        border-radius: 999px;
        box-shadow: 0 3px 8px rgba(220, 38, 38, 0.25);
      }
      #p1LiveNoticeBar .p1-ln-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #ffffff;
        animation: p1LnPulse 1.3s ease-in-out infinite;
      }
      @keyframes p1LnPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.4; transform: scale(0.75); }
      }
      #p1LiveNoticeBar .p1-ln-time {
        font-size: 11px;
        font-weight: 700;
        color: #991b1b;
        background: rgba(220, 38, 38, 0.08);
        padding: 2px 8px;
        border-radius: 999px;
      }
      #p1LiveNoticeBar .p1-ln-ctrl-btn {
        border: 1px solid rgba(220, 38, 38, 0.24);
        background: rgba(255, 255, 255, 0.88);
        color: #991b1b;
        font-size: 11px;
        font-weight: 800;
        padding: 3px 8px;
        border-radius: 999px;
        cursor: pointer;
        line-height: 1.2;
      }
      #p1LiveNoticeBar .p1-ln-ctrl-btn:active {
        transform: scale(0.95);
      }
      #p1LiveNoticeBar .p1-ln-viewport {
        max-height: 245px;
        overflow-y: auto;
        overflow-x: hidden;
        padding: 4px 4px 10px 0;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: thin;
        scrollbar-color: rgba(220, 38, 38, 0.35) transparent;
      }
      #p1LiveNoticeBar.p1-ln-expanded .p1-ln-viewport {
        max-height: none;
        overflow-y: visible;
      }
      #p1LiveNoticeBar .p1-ln-item {
        padding: 6px 2px;
      }
      #p1LiveNoticeBar .p1-ln-item + .p1-ln-item {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px dashed rgba(220, 38, 38, 0.28);
      }
      #p1LiveNoticeBar .p1-ln-item-meta {
        font-size: 11px;
        font-weight: 800;
        color: #b91c1c;
        margin-bottom: 4px;
        opacity: 0.9;
      }
      #p1LiveNoticeBar .p1-ln-body {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      #p1LiveNoticeBar .p1-ln-line {
        margin: 0;
        color: #450a0a;
      }
      #p1LiveNoticeBar .p1-ln-line.p1-ln-title {
        font-size: 14.5px;
        font-weight: 900;
        color: #b91c1c;
        margin-bottom: 2px;
      }
      #p1LiveNoticeBar .p1-ln-line strong {
        font-weight: 800;
        color: #7f1d1d;
      }
      #p1LiveNoticeBar a.p1-ln-phone {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 9px;
        margin: 2px 2px;
        border-radius: 999px;
        background: linear-gradient(135deg, #16a34a, #15803d);
        color: #ffffff !important;
        font-size: 12.5px;
        font-weight: 800;
        text-decoration: none !important;
        box-shadow: 0 3px 8px rgba(22, 163, 74, 0.24);
        white-space: nowrap;
      }
      #p1LiveNoticeBar a.p1-ln-phone:active {
        transform: scale(0.96);
      }
      body.dark #p1LiveNoticeBar,
      html.dark #p1LiveNoticeBar,
      [data-theme="dark"] #p1LiveNoticeBar {
        background: linear-gradient(180deg, #2a1216 0%, #1e0e12 100%) !important;
        border-color: #991b1b !important;
        color: #fee2e2 !important;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.38) !important;
      }
      body.dark #p1LiveNoticeBar .p1-ln-line,
      html.dark #p1LiveNoticeBar .p1-ln-line,
      [data-theme="dark"] #p1LiveNoticeBar .p1-ln-line {
        color: #fecaca;
      }
      body.dark #p1LiveNoticeBar .p1-ln-line.p1-ln-title,
      html.dark #p1LiveNoticeBar .p1-ln-line.p1-ln-title,
      [data-theme="dark"] #p1LiveNoticeBar .p1-ln-line.p1-ln-title,
      body.dark #p1LiveNoticeBar .p1-ln-line strong,
      html.dark #p1LiveNoticeBar .p1-ln-line strong,
      [data-theme="dark"] #p1LiveNoticeBar .p1-ln-line strong {
        color: #ffffff;
      }
      body.dark #p1LiveNoticeBar .p1-ln-time,
      html.dark #p1LiveNoticeBar .p1-ln-time,
      [data-theme="dark"] #p1LiveNoticeBar .p1-ln-time,
      body.dark #p1LiveNoticeBar .p1-ln-item-meta,
      html.dark #p1LiveNoticeBar .p1-ln-item-meta,
      [data-theme="dark"] #p1LiveNoticeBar .p1-ln-item-meta {
        color: #fecaca;
        background: rgba(248, 113, 113, 0.16);
      }
      body.dark #p1LiveNoticeBar .p1-ln-ctrl-btn,
      html.dark #p1LiveNoticeBar .p1-ln-ctrl-btn,
      [data-theme="dark"] #p1LiveNoticeBar .p1-ln-ctrl-btn {
        background: rgba(255, 255, 255, 0.12);
        color: #fee2e2;
        border-color: rgba(248, 113, 113, 0.35);
      }

      /* u45 Sticky Header Overlap Shield */
      #p1TopScrollMask {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: calc(env(safe-area-inset-top, 0px) + 18px);
        background: linear-gradient(180deg, #fdf4eb 76%, rgba(253, 244, 235, 0) 100%);
        pointer-events: none;
        z-index: 940;
        opacity: 0;
        transition: opacity 0.16s ease;
      }
      #p1TopScrollMask.active {
        opacity: 1;
      }
      body.dark #p1TopScrollMask,
      html.dark #p1TopScrollMask,
      [data-theme="dark"] #p1TopScrollMask {
        background: linear-gradient(180deg, #0f172a 76%, rgba(15, 23, 42, 0) 100%);
      }
      .p1-sticky-header-fix {
        z-index: 950 !important;
      }
    `;
    document.head.appendChild(st);
  }

  function escapeNoticeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function linkifyNoticePhones(htmlStr) {
    const phoneRe = /(?:\+?91[\s\-]?)?(?:[6-9]\d{4}[\s\-]?\d{5}|[6-9]\d{3}[\s\-]?\d{6}|[6-9]\d{2}[\s\-]?\d{3}[\s\-]?\d{4})\b/g;
    return htmlStr.replace(phoneRe, (match) => {
      const digits = match.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 12) return match;
      const cleanDial = digits.length === 10 ? ('+91' + digits) : ('+' + digits);
      return `<a class="p1-ln-phone" href="tel:${cleanDial}" onclick="event.stopPropagation()">📞 ${match.trim()}</a>`;
    });
  }

  function formatLiveNoticeHtml(rawMsg) {
    let text = String(rawMsg || '').replace(/\r\n?/g, '\n');

    // Clean tofu/empty box symbols & PUA glyphs with a space so adjacent emojis/text stay nicely spaced
    text = text
      .replace(/[\u25A0-\u25CF\u25FB-\u25FE\u2610\u2611\u2612\uFFFD\uE000-\uF8FF]\uFE0F?/g, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();

    const hasFlattenedWaLines = /\*[ \t]*\*/.test(text);
    if (hasFlattenedWaLines) {
      text = text.replace(/\*[ \t]*\*/g, '\n');
    }

    let lines = text.split('\n').map((ln) => {
      let s = ln.trim();
      if (!s) return '';
      if (hasFlattenedWaLines) {
        s = s.replace(/^\*+\s*/, '').replace(/\s*\*+$/, '');
      }
      s = s.replace(/^\s*•\s*•\s*/, '• ').replace(/\s{2,}/g, ' ').trim();
      return s;
    }).filter(Boolean);

    if (!lines.length) {
      lines = [String(rawMsg || '').trim()];
    }

    return lines.map((line, idx) => {
      let safe = escapeNoticeHtml(line);
      safe = safe.replace(/\*([^*\n]+?)\*/g, (_, inner) => `<strong>${inner.trim()}</strong>`);
      safe = safe.replace(/\*/g, '').replace(/\s{2,}/g, ' ').trim();
      safe = linkifyNoticePhones(safe);

      const isTitleLine = idx === 0 && (lines.length > 1 || /(அறிவிப்பு|வபாத்|முக்கிய|notice|alert|urgent)/i.test(line));
      const cls = isTitleLine ? 'p1-ln-line p1-ln-title' : 'p1-ln-line';
      return `<div class="${cls}">${safe}</div>`;
    }).join('');
  }

  function ensureTopHeaderShield() {
    ensureU44UiStyles();
    let mask = document.getElementById('p1TopScrollMask');
    if (!mask) {
      mask = document.createElement('div');
      mask.id = 'p1TopScrollMask';
      mask.setAttribute('aria-hidden', 'true');
      document.body.appendChild(mask);
    }

    let hdr = document.querySelector('.p1-sticky-header-fix');
    if (!hdr) {
      const logoImg = document.querySelector('img.p1-header-logo-img');
      let p = logoImg ? logoImg.parentElement : null;
      while (p && p !== document.body) {
        const pos = window.getComputedStyle(p).position;
        if (pos === 'sticky' || pos === 'fixed') {
          hdr = p;
          break;
        }
        p = p.parentElement;
      }
      if (!hdr) {
        const cand = document.querySelector('header, .app-header, .topbar');
        if (cand) {
          const pos = window.getComputedStyle(cand).position;
          if (pos === 'sticky' || pos === 'fixed') hdr = cand;
        }
      }
      if (hdr) hdr.classList.add('p1-sticky-header-fix');
    }

    const updateMask = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      if (y > 4) {
        if (hdr) {
          const rect = hdr.getBoundingClientRect();
          const h = Math.max(16, Math.min(72, Math.round(rect.top + 18)));
          mask.style.height = h + 'px';
        }
        mask.classList.add('active');
      } else {
        mask.classList.remove('active');
      }
    };

    if (!p1HeaderShieldBound) {
      p1HeaderShieldBound = true;
      window.addEventListener('scroll', updateMask, { passive: true });
      window.addEventListener('resize', updateMask, { passive: true });
    }
    updateMask();
  }

  function updateLiveNoticeControlsUI() {
    const bar = document.getElementById('p1LiveNoticeBar');
    if (!bar) return;
    bar.classList.toggle('p1-ln-expanded', p1LiveExpanded);
    const pBtn = document.getElementById('p1LnPauseBtn');
    const eBtn = document.getElementById('p1LnExpandBtn');
    const ta = isTamilMode();
    if (pBtn) {
      pBtn.textContent = p1LiveScrollPaused ? '▶' : '⏸';
      pBtn.title = p1LiveScrollPaused ? (ta ? 'இயக்கு' : 'Resume') : (ta ? 'நிறுத்து' : 'Pause');
    }
    if (eBtn) {
      eBtn.textContent = p1LiveExpanded
        ? (ta ? '⤡ சுருக்கு' : '⤡ Collapse')
        : (ta ? '⤢ முழுதும்' : '⤢ Full');
    }
  }

  function bindOuterNoticePauseButton(outer) {
    if (!outer || outer.dataset.p1OuterPauseBound) return;
    const headRow = outer.firstElementChild;
    if (!headRow) return;
    const pauseBtn = headRow.querySelector('button, [role="button"]');
    if (!pauseBtn) return;
    outer.dataset.p1OuterPauseBound = '1';
    pauseBtn.addEventListener('click', () => {
      p1LiveScrollPaused = !p1LiveScrollPaused;
      p1LiveScrollResumeAt = 0;
      updateLiveNoticeControlsUI();
    });
  }

  function startLiveNoticeAutoScroll() {
    if (p1LiveScrollRaf) {
      cancelAnimationFrame(p1LiveScrollRaf);
      p1LiveScrollRaf = null;
    }

    let lastTs = 0;
    let holdUntil = performance.now() + 3200;
    let floatScroll = 0;

    const tick = (now) => {
      p1LiveScrollRaf = requestAnimationFrame(tick);
      const vp = document.getElementById('p1LiveNoticeViewport');
      if (!vp || !document.body.contains(vp)) {
        lastTs = now;
        return;
      }

      const maxScroll = vp.scrollHeight - vp.clientHeight;
      if (p1LiveScrollPaused || p1LiveExpanded || maxScroll <= 8 || now < p1LiveScrollResumeAt) {
        floatScroll = vp.scrollTop;
        lastTs = now;
        return;
      }

      if (now < holdUntil) {
        floatScroll = vp.scrollTop;
        lastTs = now;
        return;
      }

      const dt = lastTs ? Math.min(80, now - lastTs) : 16;
      lastTs = now;

      // Sync floatScroll if user scrolled manually
      if (Math.abs(vp.scrollTop - floatScroll) > 6) {
        floatScroll = vp.scrollTop;
      }

      // Smooth 24 px/sec vertical auto-scroll
      floatScroll += (24 * dt) / 1000;

      if (floatScroll >= maxScroll) {
        vp.scrollTop = maxScroll;
        floatScroll = 0;
        holdUntil = now + 2200;
        setTimeout(() => {
          const cur = document.getElementById('p1LiveNoticeViewport');
          if (cur && !p1LiveScrollPaused && !p1LiveExpanded && performance.now() >= p1LiveScrollResumeAt) {
            cur.scrollTop = 0;
          }
        }, 1800);
      } else {
        vp.scrollTop = floatScroll;
      }
    };

    p1LiveScrollRaf = requestAnimationFrame(tick);
  }

  // --- Admin -> User Live Notice Board Sync (via LIVE_API_URL) ---
  function renderLiveNoticeBanner(msg, ts, allNotices) {
    const list = Array.isArray(allNotices) && allNotices.length
      ? allNotices
      : (msg ? [{ msg, ts }] : []);

    const outer = document.querySelector('.p1-notice-blink');
    if (!list.length) {
      if (outer) outer.classList.remove('p1-live-active');
      const oldBar = document.getElementById('p1LiveNoticeBar');
      if (oldBar) oldBar.remove();
      return;
    }

    ensureU44UiStyles();
    p1LastLiveNotice = { msg: list[0].msg, ts: list[0].ts };
    p1LastLiveNoticesList = list;

    if (!outer) return;
    outer.classList.add('p1-live-active');
    bindOuterNoticePauseButton(outer);

    let bar = document.getElementById('p1LiveNoticeBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'p1LiveNoticeBar';
    }

    const firstChild = outer.firstElementChild;
    if (firstChild && firstChild !== bar) {
      if (bar.previousElementSibling !== firstChild) {
        firstChild.insertAdjacentElement('afterend', bar);
      }
    } else if (bar.parentElement !== outer) {
      outer.prepend(bar);
    }

    const liveLabel = isTamilMode() ? 'LIVE அறிவிப்பு' : 'LIVE NOTICE';
    const topTs = list[0].ts ? escapeNoticeHtml(list[0].ts) : '';
    const sig = `${liveLabel}|${list.map(x => `${x.ts || ''}::${x.msg || ''}`).join('||')}`;

    if (bar.dataset.p1Sig !== sig) {
      bar.dataset.p1Sig = sig;
      const itemsHtml = list.map((item, idx) => {
        const metaHtml = (idx > 0 && item.ts)
          ? `<div class="p1-ln-item-meta">🕒 ${escapeNoticeHtml(item.ts)}</div>`
          : '';
        return `<div class="p1-ln-item">${metaHtml}<div class="p1-ln-body">${formatLiveNoticeHtml(item.msg)}</div></div>`;
      }).join('');

      bar.innerHTML = `
        <div class="p1-ln-head">
          <span class="p1-ln-head-left">
            <span class="p1-ln-badge"><span class="p1-ln-dot"></span>${liveLabel}</span>
            ${topTs ? `<span class="p1-ln-time">🕒 ${topTs}</span>` : ''}
          </span>
          <span class="p1-ln-head-right">
            <button type="button" id="p1LnPauseBtn" class="p1-ln-ctrl-btn">⏸</button>
            <button type="button" id="p1LnExpandBtn" class="p1-ln-ctrl-btn">⤢ முழுதும்</button>
          </span>
        </div>
        <div id="p1LiveNoticeViewport" class="p1-ln-viewport">${itemsHtml}</div>
      `;

      const pBtn = document.getElementById('p1LnPauseBtn');
      const eBtn = document.getElementById('p1LnExpandBtn');
      const vp = document.getElementById('p1LiveNoticeViewport');

      if (pBtn) {
        pBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          p1LiveScrollPaused = !p1LiveScrollPaused;
          p1LiveScrollResumeAt = 0;
          updateLiveNoticeControlsUI();
        });
      }
      if (eBtn) {
        eBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          p1LiveExpanded = !p1LiveExpanded;
          updateLiveNoticeControlsUI();
        });
      }
      if (vp) {
        const pauseOnUserInteract = () => {
          p1LiveScrollResumeAt = performance.now() + 6000;
        };
        vp.addEventListener('touchstart', pauseOnUserInteract, { passive: true });
        vp.addEventListener('touchmove', pauseOnUserInteract, { passive: true });
        vp.addEventListener('wheel', pauseOnUserInteract, { passive: true });
        vp.addEventListener('mousedown', pauseOnUserInteract, { passive: true });
      }

      updateLiveNoticeControlsUI();
      startLiveNoticeAutoScroll();
    }
  }


  // --- u46: Instant Cached Live Notices + Bulletproof Global Home Search Engine ---
  const P1_LIVE_NOTICES_CACHE_KEY = 'p1_live_notices_cache_v1';
  const P1_LIVE_SERVICES_CACHE_KEY = 'p1_live_services_cache_v1';
  let p1LiveServicesList = [];
  let p1StaticIndexList = [];
  let p1AllBusesCache = [];
  let p1SearchDataLoaded = false;

  // Hydrate cached LIVE services immediately for 0-second search
  try {
    const cachedSvc = localStorage.getItem(P1_LIVE_SERVICES_CACHE_KEY);
    if (cachedSvc) {
      const parsedSvc = JSON.parse(cachedSvc);
      if (Array.isArray(parsedSvc)) p1LiveServicesList = parsedSvc;
    }
  } catch (e) {}

  function hydrateCachedLiveNoticesNow() {
    if (p1LastLiveNoticesList && p1LastLiveNoticesList.length) {
      renderLiveNoticeBanner(p1LastLiveNoticesList[0].msg, p1LastLiveNoticesList[0].ts, p1LastLiveNoticesList);
      return;
    }
    try {
      const raw = localStorage.getItem(P1_LIVE_NOTICES_CACHE_KEY);
      if (!raw) return;
      const cached = JSON.parse(raw);
      if (!Array.isArray(cached) || !cached.length) return;
      const formattedList = cached
        .slice()
        .reverse()
        .map((n) => ({
          msg: (isTamilMode()
            ? (n.titleTa || n.titleEn || n.message || n.text || '')
            : (n.titleEn || n.titleTa || n.message || n.text || '')).trim(),
          ts: (n.info || '').trim(),
          urgent: Boolean(n.urgent)
        }))
        .filter((x) => x.msg);
      if (formattedList.length) {
        renderLiveNoticeBanner(formattedList[0].msg, formattedList[0].ts, formattedList);
      }
    } catch (e) {}
  }

  const P1_BUILTIN_EMERGENCY_ITEMS = [
    { nameEn: '108 Free Emergency Ambulance (TN Govt)', nameTa: '108 இலவச அவசர ஆம்புலன்ஸ் (தமிழ்நாடு அரசு)', cat: 'ambulance', catEn: 'Ambulance / Emergency', catTa: 'ஆம்புலன்ஸ் / அவசர உதவி', phone: '108', infoEn: '24x7 Free Ambulance • Pallapatti & Karur', infoTa: '24x7 இலவச ஆம்புலன்ஸ் • பள்ளப்பட்டி & கரூர்', kw: 'ambulance amb 108 emergency medical hospital accident sos ஆம்புலன்ஸ் அவசர மருத்துவம்' },
    { nameEn: '100 / 112 Police Emergency', nameTa: '100 / 112 காவல் அவசர உதவி', cat: 'emergency', catEn: 'Emergency', catTa: 'அவசர உதவி', phone: '100', infoEn: '24x7 Police Control Room', infoTa: '24x7 காவல் கட்டுப்பாட்டு அறை', kw: 'police 100 112 emergency sos crime காவல் போலீஸ் அவசரம்' },
    { nameEn: '101 Fire & Rescue Service', nameTa: '101 தீயணைப்பு & மீட்பு சேவை', cat: 'emergency', catEn: 'Emergency', catTa: 'அவசர உதவி', phone: '101', infoEn: '24x7 Fire Station Emergency', infoTa: '24x7 தீயணைப்பு அவசர உதவி', kw: 'fire 101 rescue emergency sos தீயணைப்பு அவசரம்' },
    { nameEn: '104 TN Health & Medical Helpline', nameTa: '104 மருத்துவ ஆலோசனை உதவி எண்', cat: 'emergency', catEn: 'Medical Helpline', catTa: 'மருத்துவ உதவி', phone: '104', infoEn: '24x7 Free Medical Guidance & Blood Info', infoTa: '24x7 இலவச மருத்துவ & இரத்த தகவல்', kw: '104 health doctor medical hospital ambulance blood மருத்துவம் இரத்தம் ஆம்புலன்ஸ்' },
    { nameEn: '1912 TNEB / TANGEDCO Power Complaint', nameTa: '1912 மின்சார புகார் உதவி எண் (TNEB)', cat: 'eb', catEn: 'EB / Electricity', catTa: 'மின்சாரம் / EB', phone: '1912', infoEn: '24x7 Power Cut & EB Fault Helpline', infoTa: '24x7 மின் தடை & EB புகார் எண்', kw: 'eb tneb tangedco current power electricity 1912 மின்சாரம் மின்தடை' },
    { nameEn: '1098 Childline Emergency', nameTa: '1098 குழந்தைகள் அவசர உதவி', cat: 'emergency', catEn: 'Emergency', catTa: 'அவசர உதவி', phone: '1098', infoEn: '24x7 Child Protection Helpline', infoTa: '24x7 குழந்தைகள் பாதுகாப்பு உதவி', kw: 'child 1098 emergency help குழந்தைகள் அவசரம்' },
    { nameEn: '181 Women Helpline', nameTa: '181 பெண்கள் பாதுகாப்பு உதவி எண்', cat: 'emergency', catEn: 'Emergency', catTa: 'அவசர உதவி', phone: '181', infoEn: '24x7 Women Safety Helpline', infoTa: '24x7 பெண்கள் அவசர உதவி', kw: 'women 181 emergency safety பெண்கள் அவசரம்' }
  ];

  const P1_SYNONYM_GROUPS = [
    ['ambulance', 'amb', '108', 'ஆம்புலன்ஸ்', 'அவசர', 'emergency', 'sos', 'labs'],
    ['doctor', 'doctors', 'doc', 'dr', 'clinic', 'hospital', 'medical', 'pharmacy', 'மருத்துவர்', 'மருத்துவமனை', 'மருந்தகம்', 'கிளினிக்'],
    ['blood', 'donor', 'donors', 'இரத்தம்', 'ரத்தம்', 'ரத்த தானம்', 'இரத்த தானம்'],
    ['auto', 'taxi', 'cab', 'call taxi', 'travels', 'ஆட்டோ', 'டாக்ஸி', 'கார்'],
    ['masjid', 'mosque', 'pallivasal', 'prayer', 'namaz', 'பள்ளிவாசல்', 'மஸ்ஜித்', 'தொழுகை'],
    ['eb', 'tneb', 'tangedco', 'electricity', 'power', 'current', 'மின்சாரம்', 'மின்', 'மின்தடை'],
    ['police', '100', '112', 'காவல்', 'போலீஸ்'],
    ['fire', '101', 'தீயணைப்பு'],
    ['water', 'gas', 'cylinder', 'lpg', 'தண்ணீர்', 'நீர்', 'கேஸ்', 'குடிநீர்'],
    ['bus', 'buses', 'route', 'timing', 'பேருந்து', 'பஸ்'],
    ['karur', 'கரூர்'],
    ['erode', 'ஈரோடு'],
    ['coimbatore', 'kovai', 'கோவை', 'கோயம்புத்தூர்'],
    ['trichy', 'tiruchirappalli', 'திருச்சி'],
    ['madurai', 'மதுரை'],
    ['dindigul', 'திண்டுக்கல்'],
    ['tiruppur', 'tirupur', 'திருப்பூர்'],
    ['chennai', 'சென்னை'],
    ['salem', 'சேலம்'],
    ['aravakurichi', 'அரவக்குறிச்சி'],
    ['cook', 'cooks', 'biryani', 'chef', 'சமையல்', 'சமையல்காரர்', 'பிரியாணி'],
    ['hall', 'halls', 'mandapam', 'marriage', 'wedding', 'மண்டபம்', 'திருமண'],
    ['decor', 'catering', 'pandhal', 'stage', 'அலங்காரம்', 'கேட்டரிங்', 'பந்தல்'],
    ['teacher', 'teachers', 'school', 'college', 'education', 'ஆசிரியர்', 'கல்வி', 'பள்ளி'],
    ['advocate', 'advocates', 'lawyer', 'legal', 'court', 'வழக்கறிஞர்', 'சட்டம்'],
    ['tuition', 'tution', 'coaching', 'டியூஷன்', 'பயிற்சி'],
    ['shop', 'shops', 'store', 'market', 'கடை', 'கடைகள்'],
    ['plumber', 'electrician', 'ac', 'technician', 'பிளம்பர்', 'எலக்ட்ரீஷியன்'],
    ['bank', 'atm', 'வங்கி', 'ஏடிஎம்'],
    ['govt', 'government', 'panchayat', 'municipality', 'அரசு', 'நகராட்சி'],
    ['quran', 'குர்ஆன்'],
    ['hadith', 'ஹதீஸ்'],
    ['hijri', 'calendar', 'zakat', 'ஹிஜ்ரி', 'காலண்டர்', 'ஸகாத்']
  ];

  function expandQueryTokens(rawQ) {
    const clean = String(rawQ || '').trim().toLowerCase();
    if (!clean) return { raw: '', words: [], expanded: [] };
    const words = clean.split(/[\s,/\\\-()]+/).filter(Boolean);
    const expSet = new Set([clean, ...words]);
    for (const w of words) {
      if (w.length < 2) continue;
      for (const grp of P1_SYNONYM_GROUPS) {
        if (grp.some(g => g === w || (w.length >= 3 && g.startsWith(w)) || (g.length >= 3 && w.startsWith(g)))) {
          grp.forEach(g => expSet.add(g));
        }
      }
    }
    return { raw: clean, words, expanded: Array.from(expSet) };
  }

  function loadGlobalSearchDatasets() {
    if (p1SearchDataLoaded) return;
    p1SearchDataLoaded = true;
    fetch('./p1-search-index.json?v=' + encodeURIComponent(APP_BUILD_VERSION))
      .then(r => r.ok ? r.json() : null)
      .then(arr => {
        if (Array.isArray(arr)) p1StaticIndexList = arr;
      })
      .catch(() => {});

    fetch('./buses.json?v=' + encodeURIComponent(APP_BUILD_VERSION))
      .then(r => r.ok ? r.json() : null)
      .then(arr => {
        if (Array.isArray(arr) && !p1AllBusesCache.length) p1AllBusesCache = arr;
      })
      .catch(() => {});
  }

  function ensureU46SearchStyles() {
    if (document.getElementById('p1U46SearchStyle')) return;
    const st = document.createElement('style');
    st.id = 'p1U46SearchStyle';
    st.textContent = `
      #p1HomeSearchPanel {
        display: none;
        margin: 10px 0 14px 0;
        padding: 12px;
        border-radius: 18px;
        background: linear-gradient(180deg, #ffffff 0%, #f8faff 100%);
        border: 1.5px solid rgba(79, 125, 243, 0.28);
        box-shadow: 0 12px 28px rgba(37, 99, 235, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9);
        position: relative;
        z-index: 50;
      }
      #p1HomeSearchPanel.open {
        display: block;
      }
      #p1HomeSearchPanel .p1-hs-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
        padding-bottom: 8px;
        border-bottom: 1px dashed rgba(79, 125, 243, 0.25);
      }
      #p1HomeSearchPanel .p1-hs-title {
        font-size: 13px;
        font-weight: 800;
        color: #1e3a8a;
      }
      #p1HomeSearchPanel .p1-hs-close {
        border: none;
        background: #fee2e2;
        color: #b91c1c;
        font-size: 12px;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
      }
      #p1HomeSearchPanel .p1-hs-sec-lbl {
        font-size: 11.5px;
        font-weight: 800;
        color: #475569;
        text-transform: uppercase;
        letter-spacing: 0.3px;
        margin: 8px 0 6px 0;
      }
      #p1HomeSearchPanel .p1-hs-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin-bottom: 8px;
      }
      #p1HomeSearchPanel .p1-hs-chip {
        border: 1px solid rgba(79, 125, 243, 0.3);
        background: linear-gradient(135deg, #eff6ff, #e0e7ff);
        color: #1e40af;
        font-size: 12.5px;
        font-weight: 800;
        padding: 6px 12px;
        border-radius: 999px;
        cursor: pointer;
        box-shadow: 0 3px 8px rgba(37, 99, 235, 0.10);
      }
      #p1HomeSearchPanel .p1-hs-chip:active {
        transform: scale(0.96);
      }
      #p1HomeSearchPanel .p1-hs-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 360px;
        overflow-y: auto;
        padding-right: 2px;
      }
      #p1HomeSearchPanel .p1-hs-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 14px;
        background: #ffffff;
        border: 1px solid rgba(148, 163, 184, 0.25);
        box-shadow: 0 3px 10px rgba(15, 23, 42, 0.05);
      }
      #p1HomeSearchPanel .p1-hs-card-info {
        min-width: 0;
        flex: 1;
      }
      #p1HomeSearchPanel .p1-hs-name {
        font-size: 13.5px;
        font-weight: 800;
        color: #0f172a;
        line-height: 1.35;
      }
      #p1HomeSearchPanel .p1-hs-sub {
        font-size: 12px;
        font-weight: 600;
        color: #475569;
        margin-top: 2px;
        line-height: 1.35;
      }
      #p1HomeSearchPanel .p1-hs-cat {
        display: inline-block;
        font-size: 10.5px;
        font-weight: 800;
        color: #4f46e5;
        background: #eef2ff;
        padding: 1px 7px;
        border-radius: 999px;
        margin-bottom: 3px;
      }
      #p1HomeSearchPanel .p1-hs-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      #p1HomeSearchPanel a.p1-hs-call {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 7px 11px;
        border-radius: 999px;
        background: linear-gradient(135deg, #16a34a, #15803d);
        color: #ffffff !important;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none !important;
        white-space: nowrap;
        box-shadow: 0 3px 8px rgba(22, 163, 74, 0.24);
      }
      #p1HomeSearchPanel .p1-hs-time {
        padding: 5px 10px;
        border-radius: 999px;
        background: #fef3c7;
        color: #92400e;
        font-size: 12px;
        font-weight: 900;
        white-space: nowrap;
      }
      #p1HomeSearchPanel .p1-hs-empty {
        text-align: center;
        padding: 14px 8px;
        font-size: 13px;
        font-weight: 700;
        color: #64748b;
      }
      body.dark #p1HomeSearchPanel,
      html.dark #p1HomeSearchPanel,
      [data-theme="dark"] #p1HomeSearchPanel {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
        border-color: rgba(96, 165, 250, 0.35);
      }
      body.dark #p1HomeSearchPanel .p1-hs-title,
      html.dark #p1HomeSearchPanel .p1-hs-title,
      [data-theme="dark"] #p1HomeSearchPanel .p1-hs-title,
      body.dark #p1HomeSearchPanel .p1-hs-name,
      html.dark #p1HomeSearchPanel .p1-hs-name,
      [data-theme="dark"] #p1HomeSearchPanel .p1-hs-name {
        color: #f8fafc;
      }
      body.dark #p1HomeSearchPanel .p1-hs-card,
      html.dark #p1HomeSearchPanel .p1-hs-card,
      [data-theme="dark"] #p1HomeSearchPanel .p1-hs-card {
        background: #1e293b;
        border-color: rgba(148, 163, 184, 0.22);
      }
      body.dark #p1HomeSearchPanel .p1-hs-sub,
      html.dark #p1HomeSearchPanel .p1-hs-sub,
      [data-theme="dark"] #p1HomeSearchPanel .p1-hs-sub,
      body.dark #p1HomeSearchPanel .p1-hs-sec-lbl,
      html.dark #p1HomeSearchPanel .p1-hs-sec-lbl,
      [data-theme="dark"] #p1HomeSearchPanel .p1-hs-sec-lbl {
        color: #cbd5e1;
      }
      body.dark #p1HomeSearchPanel .p1-hs-chip,
      html.dark #p1HomeSearchPanel .p1-hs-chip,
      [data-theme="dark"] #p1HomeSearchPanel .p1-hs-chip {
        background: rgba(59, 130, 246, 0.22);
        color: #bfdbfe;
      }
    `;
    document.head.appendChild(st);
  }

  function findHomeGlobalSearchInput() {
    const inputs = Array.from(document.querySelectorAll('input[type="search"], input[type="text"], input:not([type])')).filter(inp => {
      if (inp.closest('#p1SettingsView, #p1ExtraSvcView, #p1IslamicReaderView, #p1DirExtraBar, #p1HomeSearchPanel, [class*="modal" i], [id*="modal" i]')) return false;
      const ph = (inp.getAttribute('placeholder') || '').toLowerCase();
      const idCls = ((inp.id || '') + ' ' + (typeof inp.className === 'string' ? inp.className : '')).toLowerCase();
      if (/masjid|blood|பள்ளிவாசல்|இரத்|search buses/.test(ph)) return true;
      if (/homesearch|globalsearch|mainsearch|quicksearch/.test(idCls)) return true;
      return false;
    });
    if (inputs.length) return inputs[0];

    // Fallback: input just before .p1-notice-blink
    const notice = document.querySelector('.p1-notice-blink');
    if (notice && notice.parentElement) {
      let prev = notice.previousElementSibling;
      let steps = 0;
      while (prev && steps < 4) {
        const inp = prev.matches('input') ? prev : prev.querySelector('input');
        if (inp) return inp;
        prev = prev.previousElementSibling;
        steps++;
      }
    }
    return null;
  }

  function busTokenMatches(haystack, query) {
    const h = String(haystack || '').toLowerCase();
    const q = String(query || '').trim().toLowerCase();
    if (!q) return false;
    const hTokens = h.split(/[^a-z0-9\u0B80-\u0BFF]+/).filter(Boolean);
    const qWords = q.split(/[^a-z0-9\u0B80-\u0BFF]+/).filter(Boolean);
    if (!qWords.length) return false;
    return qWords.every(w => hTokens.some(t => t.startsWith(w)) || (w.length >= 4 && h.includes(w)));
  }

  function renderHomeGlobalSearch(queryStr) {
    const panel = document.getElementById('p1HomeSearchPanel');
    if (!panel) return;
    const raw = String(queryStr || '').trim();
    if (!raw) {
      panel.classList.remove('open');
      panel.innerHTML = '';
      return;
    }

    loadGlobalSearchDatasets();
    const ta = isTamilMode();
    const { words, expanded } = expandQueryTokens(raw);

    // 1. Find matching Home Tiles / Quick Sections
    const matchedTiles = [];
    const seenTileLabels = new Set();
    const foundGrid = findHomeTilesGrid();
    const tileCandidates = foundGrid
      ? Array.from(foundGrid.grid.children)
      : Array.from(document.querySelectorAll('.p1-extra-tile, button, [role="button"]'));

    tileCandidates.forEach(el => {
      if (el.closest('#p1SettingsView, #p1ExtraSvcView, #p1IslamicReaderView, #p1HomeSearchPanel, .p1-notice-blink')) return;
      const lbl = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!lbl || lbl.length > 42) return;
      const low = lbl.toLowerCase();
      if (seenTileLabels.has(low)) return;
      const isMatch = expanded.some(tok => tok.length >= 2 && (low.includes(tok) || (tok.length >= 3 && low.split(/[\s/]+/).some(p => p.startsWith(tok)))));
      if (isMatch) {
        seenTileLabels.add(low);
        matchedTiles.push({ el, label: lbl });
      }
    });

    // 2. Collect & deduplicate ALL Services (Built-in Emergency + Live Sheet + Static Index + Extra Services)
    const allServices = [];
    const seenSvcKey = new Set();

    const pushSvc = (item) => {
      const name = String(ta ? (item.nameTa || item.nameEn || item.name || '') : (item.nameEn || item.nameTa || item.name || '')).trim();
      if (!name) return;
      const phone = String(item.phone || '').trim();
      const dedup = (name.toLowerCase().slice(0, 28) + '|' + phone.replace(/\D/g, '')).trim();
      if (seenSvcKey.has(dedup)) return;
      seenSvcKey.add(dedup);
      allServices.push({
        name,
        cat: String(ta ? (item.catTa || item.catEn || item.category || '') : (item.catEn || item.catTa || item.category || '')).trim(),
        info: String(ta ? (item.infoTa || item.specialtyTa || item.areaTa || item.infoEn || item.specialtyEn || item.area || '') : (item.infoEn || item.specialtyEn || item.area || item.infoTa || item.specialtyTa || '')).trim(),
        phone,
        mapUrl: String(item.mapUrl || '').trim(),
        hay: `${item.nameEn || ''} ${item.nameTa || ''} ${item.name || ''} ${item.catEn || ''} ${item.catTa || ''} ${item.category || ''} ${item.infoEn || ''} ${item.infoTa || ''} ${item.specialtyEn || ''} ${item.specialtyTa || ''} ${item.area || ''} ${item.phone || ''} ${item.kw || ''}`.toLowerCase()
      });
    };

    // Priority order: Live services -> Extra services -> Static app.js index -> Built-in Emergency helplines
    p1LiveServicesList.forEach(pushSvc);
    EXTRA_SVC_KEYS.forEach(k => {
      const meta = EXTRA_SVC_META[k] || {};
      (extraSvcData[k] || []).forEach(it => pushSvc({
        ...it,
        catEn: meta.en || k,
        catTa: meta.ta || k,
        kw: `${k} ${meta.en || ''} ${meta.ta || ''}`
      }));
    });
    p1StaticIndexList.forEach(pushSvc);
    P1_BUILTIN_EMERGENCY_ITEMS.forEach(pushSvc);

    const scoredServices = [];
    allServices.forEach(s => {
      let score = 0;
      const lowRaw = raw.toLowerCase();
      if (s.hay.includes(lowRaw)) score += 10;
      else if (words.length > 1 && words.every(w => s.hay.includes(w))) score += 8;
      else {
        for (const tok of expanded) {
          if (tok.length >= 2 && s.hay.includes(tok)) {
            score += (tok.length >= 4 ? 5 : 3);
            break;
          }
        }
      }
      if (score > 0) scoredServices.push({ s, score });
    });
    scoredServices.sort((a, b) => b.score - a.score);
    const matchedServices = scoredServices.slice(0, 14).map(x => x.s);

    // 3. Search Buses (382+ routes)
    const matchedBuses = [];
    if (p1AllBusesCache.length) {
      const busQueries = [raw.toLowerCase()];
      expanded.forEach(tok => {
        if (tok.length >= 3 && !busQueries.includes(tok) && !['bus', 'buses', 'பேருந்து', 'பஸ்'].includes(tok)) {
          busQueries.push(tok);
        }
      });
      for (let i = 0; i < p1AllBusesCache.length && matchedBuses.length < 8; i++) {
        const b = p1AllBusesCache[i];
        const hay = `${b.chipEn || ''} ${b.chipTa || ''} ${b.routeEn || ''} ${b.routeTa || ''} ${b.subEn || ''} ${b.subTa || ''} ${b.name || ''} ${b.dest || ''} ${b.time || ''} ${b.type || ''}`;
        if (busQueries.some(q => busTokenMatches(hay, q))) {
          matchedBuses.push(b);
        }
      }
    }

    const totalFound = matchedTiles.length + matchedServices.length + matchedBuses.length;
    const headTxt = ta
      ? `🔍 "${escapeNoticeHtml(raw)}" — ${totalFound} முடிவுகள்`
      : `🔍 "${escapeNoticeHtml(raw)}" — ${totalFound} result${totalFound === 1 ? '' : 's'}`;

    let html = `
      <div class="p1-hs-head">
        <span class="p1-hs-title">${headTxt}</span>
        <button type="button" id="p1HsCloseBtn" class="p1-hs-close">${ta ? '✕ மூடு' : '✕ Close'}</button>
      </div>
    `;

    if (matchedTiles.length) {
      html += `<div class="p1-hs-sec-lbl">${ta ? '⚡ பிரிவுகள் (தட்டித் திறக்கவும்)' : '⚡ Quick Sections'}</div><div class="p1-hs-chips">`;
      matchedTiles.slice(0, 6).forEach((t, idx) => {
        html += `<button type="button" class="p1-hs-chip" data-hs-tile="${idx}">${escapeNoticeHtml(t.label)} →</button>`;
      });
      html += `</div>`;
    }

    if (matchedServices.length) {
      html += `<div class="p1-hs-sec-lbl">${ta ? '📞 தொடர்புகள் & சேவைகள்' : '📞 Contacts & Services'}</div><div class="p1-hs-list">`;
      matchedServices.forEach(s => {
        const cleanDigits = s.phone.replace(/[^\d+]/g, '');
        const callBtn = cleanDigits
          ? `<a class="p1-hs-call" href="tel:${escapeNoticeHtml(cleanDigits)}">📞 ${escapeNoticeHtml(s.phone)}</a>`
          : '';
        html += `
          <div class="p1-hs-card">
            <div class="p1-hs-card-info">
              ${s.cat ? `<span class="p1-hs-cat">${escapeNoticeHtml(s.cat)}</span>` : ''}
              <div class="p1-hs-name">${escapeNoticeHtml(s.name)}</div>
              ${s.info ? `<div class="p1-hs-sub">${escapeNoticeHtml(s.info)}</div>` : ''}
            </div>
            <div class="p1-hs-actions">${callBtn}</div>
          </div>
        `;
      });
      html += `</div>`;
    }

    if (matchedBuses.length) {
      html += `<div class="p1-hs-sec-lbl">${ta ? '🚌 பேருந்து நேரங்கள்' : '🚌 Bus Schedules'}</div><div class="p1-hs-list">`;
      matchedBuses.forEach(b => {
        const title = ta ? (b.chipTa || b.routeTa || b.chipEn || b.routeEn || b.name || 'Bus') : (b.chipEn || b.routeEn || b.chipTa || b.name || 'Bus');
        const sub = ta ? (b.subTa || b.subEn || b.type || '') : (b.subEn || b.subTa || b.type || '');
        const tm = b.time || '';
        html += `
          <div class="p1-hs-card">
            <div class="p1-hs-card-info">
              <div class="p1-hs-name">🚌 ${escapeNoticeHtml(title)}</div>
              ${sub ? `<div class="p1-hs-sub">${escapeNoticeHtml(sub)}</div>` : ''}
            </div>
            ${tm ? `<span class="p1-hs-time">🕒 ${escapeNoticeHtml(tm)}</span>` : ''}
          </div>
        `;
      });
      html += `</div>`;
    }

    if (!totalFound) {
      html += `<div class="p1-hs-empty">${ta ? 'பொருத்தமான தகவல் கிடைக்கவில்லை. "108", "Ambulance", "Doctor", "Karur", "Auto", "EB" எனத் தேடிப் பாருங்கள்.' : 'No matching results found. Try "Ambulance", "108", "Doctor", "Karur", "Auto", or "EB".'}</div>`;
    }

    panel.innerHTML = html;
    panel.classList.add('open');

    const closeBtn = document.getElementById('p1HsCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        const inp = findHomeGlobalSearchInput();
        if (inp) {
          inp.value = '';
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        }
        panel.classList.remove('open');
        panel.innerHTML = '';
      });
    }

    panel.querySelectorAll('[data-hs-tile]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-hs-tile'), 10);
        const target = matchedTiles[idx];
        panel.classList.remove('open');
        if (target && target.el) {
          target.el.click();
        }
      });
    });
  }

  function ensureHomeGlobalSearchWired() {
    ensureU46SearchStyles();
    loadGlobalSearchDatasets();

    const inp = findHomeGlobalSearchInput();
    if (!inp) return;

    const searchWrap = inp.closest('.search-wrap, .search-box, .search-bar, .input-wrap, form') || inp.parentElement;
    if (!searchWrap || !searchWrap.parentElement) return;

    let panel = document.getElementById('p1HomeSearchPanel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'p1HomeSearchPanel';
    }
    if (searchWrap.nextElementSibling !== panel) {
      searchWrap.insertAdjacentElement('afterend', panel);
    }

    if (!inp.dataset.p1HomeSearchHooked) {
      inp.dataset.p1HomeSearchHooked = '1';
      let tmr = null;
      const trigger = () => {
        clearTimeout(tmr);
        tmr = setTimeout(() => renderHomeGlobalSearch(inp.value), 60);
      };
      inp.addEventListener('input', trigger);
      inp.addEventListener('keyup', trigger);
      inp.addEventListener('search', trigger);
      inp.addEventListener('change', trigger);

      // Hook the clear '×' button inside the search bar wrapper
      searchWrap.querySelectorAll('button, [role="button"], span').forEach(btn => {
        if (btn === inp) return;
        const t = (btn.textContent || '').trim();
        if (t === '×' || t === '✕' || t === 'x' || t === 'X' || /clear/i.test((btn.id || '') + ' ' + (btn.className || ''))) {
          btn.addEventListener('click', () => {
            setTimeout(() => renderHomeGlobalSearch(inp.value), 30);
          });
        }
      });
    }

    if (inp.value && inp.value.trim() && !panel.classList.contains('open')) {
      renderHomeGlobalSearch(inp.value);
    }
  }


  // --- u38: Unified Admin Report Bridge + Offline Auto-Retry Queue ---
  const PENDING_REPORTS_KEY = 'p1_pending_reports_v1';
  const sentReportHashes = new Set();

  function getAdminWaNumber() {
    try {
      const live = localStorage.getItem('p1_live_wa_v1') || '';
      const raw = live || REPORT_WHATSAPP || '';
      return String(raw).replace(/\D/g, '');
    } catch (e) {
      return String(REPORT_WHATSAPP || '').replace(/\D/g, '');
    }
  }
  window.p1GetAdminWaNumber = getAdminWaNumber;

  function queuePendingReport(payload) {
    try {
      const q = JSON.parse(localStorage.getItem(PENDING_REPORTS_KEY) || '[]');
      const list = Array.isArray(q) ? q : [];
      list.push(payload);
      localStorage.setItem(PENDING_REPORTS_KEY, JSON.stringify(list.slice(-25)));
    } catch (e) {}
  }

  async function postReportPayload(payload, allowQueue = true) {
    if (!LIVE_API_URL) return false;
    const hash = `${payload.catLabel}|${payload.itemLabel}|${payload.reasonLabel}|${payload.reporter}`.slice(0, 260);
    if (sentReportHashes.has(hash)) return true;
    try {
      const res = await fetch(LIVE_API_URL, {
        method: 'POST',
        body: JSON.stringify(Object.assign({ action: 'report' }, payload))
      });
      const out = await res.json();
      if (out && out.ok) {
        sentReportHashes.add(hash);
        if (window.P1Sound) {
          try { window.P1Sound.playNotification(); } catch (e) {}
        }
        return true;
      }
    } catch (e) {}
    if (allowQueue) queuePendingReport(payload);
    return false;
  }

  let isFlushingReports = false;
  async function flushPendingReports() {
    if (!LIVE_API_URL || isFlushingReports) return;
    let list = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(PENDING_REPORTS_KEY) || '[]');
      list = Array.isArray(parsed) ? parsed : [];
    } catch (e) { return; }
    if (!list.length) return;
    isFlushingReports = true;
    try {
      const remaining = [];
      for (const item of list) {
        const ok = await postReportPayload(item, false);
        if (!ok) remaining.push(item);
      }
      try {
        if (remaining.length) localStorage.setItem(PENDING_REPORTS_KEY, JSON.stringify(remaining));
        else localStorage.removeItem(PENDING_REPORTS_KEY);
      } catch (e) {}
    } finally {
      isFlushingReports = false;
    }
  }

  window.p1SubmitReportToAdmin = function (rec) {
    if (!rec || !LIVE_API_URL) return Promise.resolve(false);
    const reasonParts = [
      rec.reasonLabel || '',
      rec.details || '',
      rec.newValue ? ('புதிய தகவல்: ' + rec.newValue) : ''
    ].filter(Boolean);
    const payload = {
      catLabel: String(rec.catLabel || rec.catKey || 'Report').slice(0, 120),
      itemLabel: String((rec.ref ? '[' + rec.ref + '] ' : '') + (rec.itemLabel || '-')).slice(0, 200),
      reasonLabel: reasonParts.join(' | ').slice(0, 500) || '-',
      reporter: String(rec.reporter || 'User App').slice(0, 120)
    };
    return postReportPayload(payload, true);
  };

  let isSyncingLive = false;
  let isPingingUsage = false;
  async function syncLiveNotices() {
    if (!LIVE_API_URL || isSyncingLive) return;
    isSyncingLive = true;
    flushPendingReports();
    try {
      const res = await fetch(LIVE_API_URL + '?action=all&t=' + Date.now());
      if (!res.ok) return;
      const data = await res.json();
      if (data.settings) {
        if (data.settings.report_whatsapp !== undefined) {
          const waClean = String(data.settings.report_whatsapp || '').replace(/\D/g, '');
          try {
            if (waClean) localStorage.setItem('p1_live_wa_v1', waClean);
            else localStorage.removeItem('p1_live_wa_v1');
          } catch (e) {}
        }
        if (data.settings.whatsapp_group_url !== undefined) {
          const gUrl = String(data.settings.whatsapp_group_url || '').trim();
          try {
            if (gUrl) localStorage.setItem(WA_GROUP_STORE_KEY, gUrl);
            else localStorage.removeItem(WA_GROUP_STORE_KEY);
          } catch (e) {}
          ensureWaGroupBarOnHome();
          updateSettingsWaGroupBtn();
        }
      }
      const hasExtraLive = EXTRA_SVC_KEYS.some(k => Array.isArray(data[k])) || Array.isArray(data.services);
      if (hasExtraLive) {
        EXTRA_SVC_KEYS.forEach(k => {
          if (Array.isArray(data[k])) extraSvcData[k] = data[k];
        });
        if (Array.isArray(data.services)) {
          ['teachers', 'advocates', 'tuition'].forEach(k => {
            const matched = data.services.filter(s => {
              const c = String(s.category || '').toLowerCase();
              return c === k || (k === 'advocates' && c === 'legal');
            });
            if (matched.length) extraSvcData[k] = matched;
          });
        }
        try { localStorage.setItem(EXTRA_SVC_CACHE_KEY, JSON.stringify(extraSvcData)); } catch (e) {}
        updateDirectoryExtraStripTexts();
        if (activeExtraSvcKey) renderExtraSvcList();
      }
      if (typeof window.p1SyncLiveCatalog === 'function') {
        window.p1SyncLiveCatalog(data);
      }
      try {
        const devKey = 'p1_anon_dev_id_v1';
        const pingDayKey = 'p1_last_usage_ping_day_v1';
        const nowD = new Date();
        const todayStr = `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, '0')}-${String(nowD.getDate()).padStart(2, '0')}`;
        if (!isPingingUsage && localStorage.getItem(pingDayKey) !== todayStr) {
          isPingingUsage = true;
          let devId = localStorage.getItem(devKey) || '';
          if (!devId) {
            devId = 'dev-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
            localStorage.setItem(devKey, devId);
          }
          fetch(LIVE_API_URL, {
            method: 'POST',
            body: JSON.stringify({ action: 'ping_usage', deviceId: devId })
          }).then(r => {
            if (r && r.ok) {
              try { localStorage.setItem(pingDayKey, todayStr); } catch (e) {}
            }
          }).catch(() => {}).finally(() => { isPingingUsage = false; });
        }
      } catch (e) {}

      // u46: Cache live services & buses for instant global home search
      try {
        if (Array.isArray(data.services)) {
          p1LiveServicesList = data.services;
          localStorage.setItem(P1_LIVE_SERVICES_CACHE_KEY, JSON.stringify(data.services));
        }
        if (Array.isArray(data.buses) && data.buses.length) {
          p1AllBusesCache = data.buses;
        }
      } catch (e) {}

      const notices = Array.isArray(data.notices) ? data.notices : [];
      if (!notices.length) {
        try { localStorage.removeItem(P1_LIVE_NOTICES_CACHE_KEY); } catch (e) {}
        syncNativeApkPushConfig('');
        renderLiveNoticeBanner('', '', []);
        return;
      }
      try {
        localStorage.setItem(P1_LIVE_NOTICES_CACHE_KEY, JSON.stringify(notices));
      } catch (e) {}
      const formattedList = notices
        .slice()
        .reverse()
        .map((n) => ({
          msg: (isTamilMode()
            ? (n.titleTa || n.titleEn || n.message || n.text || '')
            : (n.titleEn || n.titleTa || n.message || n.text || '')).trim(),
          ts: (n.info || '').trim(),
          urgent: Boolean(n.urgent)
        }))
        .filter((x) => x.msg);

      if (!formattedList.length) {
        syncNativeApkPushConfig('');
        renderLiveNoticeBanner('', '', []);
        return;
      }
      const latest = formattedList[0];
      const msg = latest.msg;
      const ts = latest.ts;
      renderLiveNoticeBanner(msg, ts, formattedList);

      const seen = localStorage.getItem(SEEN_NOTICE_KEY) || '';
      syncNativeApkPushConfig(msg);
      if (seen !== msg) {
        localStorage.setItem(SEEN_NOTICE_KEY, msg);
        const isUrgent = Boolean(latest.urgent) || /(urgent|emergency|alert|அவசர|முக்கிய)/i.test(msg);
        if (window.P1Sound) {
          if (isUrgent) window.P1Sound.playAlert();
          else window.P1Sound.playNotification();
        }
      }
    } catch (e) {}
    finally {
      isSyncingLive = false;
    }
  }

  // Schedule bus alert (5 / 10 / 15 min before departure) — NO immediate siren on set
  document.addEventListener('click', (e) => {
    const el = (p1TargetEl(e) ? p1TargetEl(e).closest('button, a, [role="button"]') : null);
    if (!el || el.closest('#p1SettingsView, #p1ExtraSvcView, #p1IslamicReaderView, #p1HijriProRoot, #p1FestProRoot, #p1IslamicTopTiles, #p1DirExtraBar') || el.id === 'p1StopAlertBtn' || el.id === 'p1CloseAlarmBtn' || el.id === 'p1CloseNotifHelpBtn' || el.id === 'p1WaGroupBar') return;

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
      showToast(`${tr().toastAlertRemoved} (${parsed.label})`);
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
    showToast(tr().toastAlertScheduled(leadMins, fmtTime(new Date(alertAt))));
  }, false);

  function checkDueAlerts() {
    const now = Date.now();
    let alerts = loadAlerts();
    let changed = false;

    alerts = alerts.filter(a => {
      if (now > a.depAt + 120000) {
        changed = true;
        return false; // Silently clear expired alert if bus already departed > 2 mins ago
      }
      if (!a.fired && now >= a.alertAt) {
        a.fired = true;
        changed = true;
        if (window.P1Sound) window.P1Sound.playAlert();
        showAlarmModal(a.title, a.depLabel, a.leadMins || 5);
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(`🚌 ${a.leadMins || 5} min bus alert`, {
              body: `${a.title} — ${a.depLabel}`,
              icon: './logo.png',
              requireInteraction: true
            });
          } catch (e) {}
        }
        return false;
      }
      return true;
    });

    if (changed) saveAlerts(alerts);
  }
  setInterval(checkDueAlerts, 5000);

  // Replace top-left "P1" emblem box with logo.png
  function applyHeaderLogo() {
    document.querySelectorAll('div, span, a, button').forEach(el => {
      if (el.dataset && el.dataset.p1LogoApplied) return;
      if (el.children.length > 0) return;
      const txt = (el.textContent || '').trim();
      if (txt !== 'P1') return;
      const rect = el.getBoundingClientRect();
      if (rect.width < 24 || rect.width > 90 || rect.height < 24 || rect.height > 90) return;
      el.dataset.p1LogoApplied = '1';
      el.classList.add('p1-logo-host');
      el.textContent = '';
      const img = document.createElement('img');
      img.src = './logo.png';
      img.alt = 'Pallapatti One';
      img.className = 'p1-header-logo-img';
      el.appendChild(img);
    });
    ensureTopHeaderShield();
  }

  function findHeaderBtn(kind) {
    const allBtns = Array.from(document.querySelectorAll('button, a, [role="button"], [onclick]')).filter(b => {
      return !b.closest('#p1SettingsView, #p1HijriProRoot, #p1FestProRoot, #p1ExtraSvcView, #p1IslamicReaderView, #p1DirExtraBar, #p1IslamicTopTiles, #tool-hijri') && b.id !== 'p1SettingsNavBtn' && b.id !== 'p1StopAlertBtn' && b.id !== 'p1InstallSosBar' && b.id !== 'p1UpdateBanner' && b.id !== 'p1WaGroupBar';
    });

    const matcher = (b) => {
      const t = (b.textContent || '').trim().toLowerCase();
      const m = ((b.id || '') + ' ' + (typeof b.className === 'string' ? b.className : '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')).toLowerCase();
      if (kind === 'lang') {
        return t === 'தமிழ்' || t === 'en' || t === 'english' || t === 'ta' || t === 'tamil' || m.includes('lang');
      }
      if (kind === 'font') {
        return t === 'a+' || t === 'a-' || t === 'a' || m.includes('font') || m.includes('textsize') || m.includes('text-size');
      }
      if (kind === 'theme') {
        return t.includes('🌙') || t.includes('☀') || t.includes('☾') || m.includes('theme') || m.includes('dark') || m.includes('moon');
      }
      return false;
    };

    const matches = allBtns.filter(matcher);
    if (!matches.length) return null;
    const inHeader = matches.find(b => b.closest('header, [class*="header" i], [class*="top" i]'));
    return inHeader || matches[0];
  }

  function findBottomNavHomeBtn() {
    const navBtn = document.getElementById('p1SettingsNavBtn');
    const bar = navBtn && navBtn.parentElement;
    if (!bar) return null;
    const items = Array.from(bar.querySelectorAll('button, a'));
    return items.find(b => {
      if (b.id === 'p1SettingsNavBtn') return false;
      const t = (b.textContent || '').trim().toLowerCase();
      return t === 'home' || t === 'முகப்பு';
    }) || items[0] || null;
  }

  function isOnHomeTab() {
    const homeBtn = findBottomNavHomeBtn();
    if (!homeBtn) return true;
    const cls = (typeof homeBtn.className === 'string' ? homeBtn.className : '').toLowerCase();
    return cls.includes('active') || homeBtn.getAttribute('aria-current') === 'page';
  }

  function applySettingsLanguage() {
    const view = document.getElementById('p1SettingsView');
    if (!view) return;
    const t = tr();
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && el.textContent !== val) el.textContent = val;
    };
    setText('p1SetTopTitle', t.topTitle);
    setText('p1SetTopSub', t.topSub);
    setText('p1Sec1Title', t.sec1);
    setText('p1SoftName', t.softName);
    setText('p1SoftDesc', t.softDesc);
    setText('p1VibName', t.vibName);
    setText('p1VibDesc', t.vibDesc);
    setText('p1NotifName', t.notifName);
    setText('p1TestSirenBtn', t.btnTestSiren);
    setText('p1StopSirenBtn', t.btnStopSiren);
    setText('p1Sec2Title', t.sec2);
    setText('p1LeadHint', t.leadHint);
    setText('p1ClearAllAlertsBtn', t.clearAllAlerts);
    setText('p1Sec3Title', t.sec3);
    setText('p1AuroraName', t.auroraName);
    setText('p1AuroraDesc', t.auroraDesc);
    setText('p1LangSwitchBtn', t.btnLang);
    setText('p1FontSwitchBtn', t.btnFont);
    setText('p1ThemeSwitchBtn', t.btnTheme);
    setText('p1Sec4Title', t.sec4);
    setText('p1RefreshDataBtn', t.btnRefresh);
    setText('p1ClearCacheBtn', t.btnCache);
    setText('p1CheckUpdateBtn', t.btnCheckUpdate);
    setText('p1InstallAppBtn', t.btnInstall);
    setText('p1Sec5Title', t.sec5);
    setText('p1ReportToggleBtn', t.btnReport);
    setText('p1ShareAppBtn', t.btnShare);
    setText('p1RepWaBtn', t.repWa);
    setText('p1RepSheetBtn', t.repSheet);
    setText('p1RepCopyBtn', t.repCopy);
    setText('p1AboutTitle', t.aboutTitle);
    setText('p1AboutVer', t.aboutVer);
    setText('p1AboutDesc', t.aboutDesc);

    const repTitle = document.getElementById('p1RepTitle');
    if (repTitle) repTitle.placeholder = t.repTitlePh;
    const repDetail = document.getElementById('p1RepDetail');
    if (repDetail) repDetail.placeholder = t.repDetailPh;

    const repSheetBtn = document.getElementById('p1RepSheetBtn');
    if (repSheetBtn) repSheetBtn.style.display = LIVE_API_URL ? '' : 'none';

    view.querySelectorAll('.p1-lead-pill').forEach(btn => {
      const m = btn.dataset.lead;
      const lbl = `${m} ${t.minUnit}`;
      if (btn.textContent !== lbl) btn.textContent = lbl;
    });

    updateWakeLockNote();
    updateSettingsWaGroupBtn();
    updateSettingsNavLabel();
  }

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
              <div id="p1SetTopTitle" class="p1-set-top-title">Settings</div>
              <div id="p1SetTopSub" class="p1-set-top-sub">Pallapatti One • User-Only 3D Clay</div>
            </div>
          </div>
          <button type="button" id="p1SetCloseBtn" class="p1-set-close" aria-label="Close">✕</button>
        </div>

        <!-- 1. Sound & Alerts -->
        <div class="p1-set-card">
          <div id="p1Sec1Title" class="p1-set-card-title">🔊 1. Sound & Alerts</div>
          <div class="p1-set-row">
            <div class="p1-set-row-info">
              <div id="p1SoftName" class="p1-set-row-name">Soft Click Sound</div>
              <div id="p1SoftDesc" class="p1-set-row-desc"></div>
            </div>
            <button type="button" id="p1ClickToggle" class="p1-toggle-btn">ON</button>
          </div>
          <div class="p1-set-row">
            <div class="p1-set-row-info">
              <div id="p1VibName" class="p1-set-row-name">Vibration</div>
              <div id="p1VibDesc" class="p1-set-row-desc"></div>
            </div>
            <button type="button" id="p1VibToggle" class="p1-toggle-btn">ON</button>
          </div>
          <div class="p1-set-row">
            <div class="p1-set-row-info">
              <div id="p1NotifName" class="p1-set-row-name">Notification Permission</div>
              <div class="p1-set-row-desc" id="p1NotifPermDesc">...</div>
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
          <div id="p1Sec2Title" class="p1-set-card-title">🚌 2. My Bus Alerts</div>
          <div id="p1LeadHint" style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px;"></div>
          <div class="p1-lead-group">
            <button type="button" class="p1-lead-pill" data-lead="5">5 mins</button>
            <button type="button" class="p1-lead-pill" data-lead="10">10 mins</button>
            <button type="button" class="p1-lead-pill" data-lead="15">15 mins</button>
          </div>
          <div id="p1WakeLockNote" style="display:none;font-size:11.5px;font-weight:700;color:#0f766e;background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:7px 10px;margin-bottom:8px;"></div>
          <div id="p1AlertListBox" class="p1-alert-list"></div>
          <div class="p1-btn-row" id="p1ClearAlertsWrap" style="display:none;">
            <button type="button" id="p1ClearAllAlertsBtn" class="p1-clay-btn red">🗑️ Clear All Alerts</button>
          </div>
        </div>

        <!-- 3. Display & Language -->
        <div class="p1-set-card">
          <div id="p1Sec3Title" class="p1-set-card-title">🎨 3. Display & Language</div>
          <div class="p1-set-row" style="padding-top:0;margin-bottom:8px;">
            <div class="p1-set-row-info">
              <div id="p1AuroraName" class="p1-set-row-name">Soft Aurora Glow</div>
              <div id="p1AuroraDesc" class="p1-set-row-desc"></div>
            </div>
            <button type="button" id="p1AuroraToggle" class="p1-toggle-btn">ON</button>
          </div>
          <div class="p1-btn-row">
            <button type="button" id="p1LangSwitchBtn" class="p1-clay-btn">🌐 தமிழ் / English</button>
            <button type="button" id="p1FontSwitchBtn" class="p1-clay-btn teal">🔤 Text Size (A+)</button>
            <button type="button" id="p1ThemeSwitchBtn" class="p1-clay-btn dark">🌙 Light / Dark</button>
          </div>
        </div>

        <!-- 4. App & Data -->
        <div class="p1-set-card">
          <div id="p1Sec4Title" class="p1-set-card-title">🔄 4. App & Data</div>
          <div class="p1-btn-row">
            <button type="button" id="p1RefreshDataBtn" class="p1-clay-btn teal">🔄 Refresh Data</button>
            <button type="button" id="p1ClearCacheBtn" class="p1-clay-btn amber">🧹 Clear Cache & Update</button>
            <button type="button" id="p1CheckUpdateBtn" class="p1-clay-btn teal">♻️ Check Update</button>
            <button type="button" id="p1InstallAppBtn" class="p1-clay-btn">📲 Install App</button>
          </div>
        </div>

        <!-- 5. Help & About -->
        <div class="p1-set-card">
          <div id="p1Sec5Title" class="p1-set-card-title">ℹ️ 5. Help & About</div>
          <div class="p1-btn-row">
            <button type="button" id="p1ReportToggleBtn" class="p1-clay-btn amber">📝 Report</button>
            <button type="button" id="p1ShareAppBtn" class="p1-clay-btn teal">📤 Share App</button>
            <button type="button" id="p1WaGroupSettingsBtn" class="p1-clay-btn wa-green" style="display:none;">💬 WhatsApp குழு</button>
          </div>
          <div id="p1InlineReportBox" class="p1-report-box">
            <input id="p1RepTitle" placeholder="" />
            <textarea id="p1RepDetail" rows="2" placeholder=""></textarea>
            <div class="p1-btn-row">
              <button type="button" id="p1RepSheetBtn" class="p1-clay-btn" style="display:none;">Sheet</button>
              <button type="button" id="p1RepWaBtn" class="p1-clay-btn teal">WhatsApp</button>
              <button type="button" id="p1RepCopyBtn" class="p1-clay-btn dark">Copy</button>
            </div>
          </div>
          <div class="p1-about-box">
            <img src="./logo.png" alt="Pallapatti One Logo" class="p1-about-logo" />
            <div>
              <div id="p1AboutTitle" class="p1-about-title">Pallapatti One • பள்ளப்பட்டி ஒன்</div>
              <div id="p1AboutVer" class="p1-about-ver">v1.10.1 PRO • 3D Clay User-Only Edition</div>
              <div id="p1AboutDesc" class="p1-about-desc"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(view);

    document.getElementById('p1SetCloseBtn').addEventListener('click', () => closeSettings(true));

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
      try {
        const st = JSON.parse(localStorage.getItem('pallapatti_one_v4_state') || '{}');
        if (Array.isArray(st.alerts) && st.alerts.length) {
          st.alerts = [];
          localStorage.setItem('pallapatti_one_v4_state', JSON.stringify(st));
        }
        document.querySelectorAll('[data-action="alert-bus"].primary').forEach(b => b.classList.remove('primary'));
      } catch (err) {}
      showToast(tr().toastClearedAlerts);
    });

    document.getElementById('p1LangSwitchBtn').addEventListener('click', () => {
      const b = findHeaderBtn('lang');
      if (b) {
        b.click();
        setTimeout(() => {
          renderSettingsState();
          showToast(tr().toastLangSwitched);
        }, 120);
      } else {
        showToast(tr().toastLangFallback, true);
      }
    });

    document.getElementById('p1FontSwitchBtn').addEventListener('click', () => {
      const b = findHeaderBtn('font');
      if (b) b.click();
      else document.documentElement.classList.toggle('p1-large-text');
      showToast(tr().toastFontSwitched);
    });

    document.getElementById('p1AuroraToggle').addEventListener('click', () => {
      const next = !isAuroraEnabled();
      setAuroraEnabled(next);
      showToast(next ? tr().toastAuroraOn : tr().toastAuroraOff);
    });

    document.getElementById('p1ThemeSwitchBtn').addEventListener('click', () => {
      const b = findHeaderBtn('theme');
      if (b) b.click();
      else document.body.classList.toggle('dark');
      showToast(tr().toastThemeSwitched);
    });

    document.getElementById('p1RefreshDataBtn').addEventListener('click', () => {
      showToast(tr().toastRefreshing);
      setTimeout(() => location.reload(), 350);
    });

    document.getElementById('p1ClearCacheBtn').addEventListener('click', async () => {
      if (!navigator.onLine) {
        showToast(isTamilMode() ? '⚠️ இணைய இணைப்பு இல்லை — ஆன்லைனில் வந்ததும் Cache நீக்கவும்' : '⚠️ Offline — connect to internet before clearing cache', true);
        return;
      }
      showToast(tr().toastClearing);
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

    document.getElementById('p1CheckUpdateBtn').addEventListener('click', () => {
      checkForAppUpdate(true);
    });

    document.getElementById('p1InstallAppBtn').addEventListener('click', () => {
      triggerInstallAppAction();
    });

    document.getElementById('p1ReportToggleBtn').addEventListener('click', () => {
      document.getElementById('p1InlineReportBox').classList.toggle('open');
    });

    document.getElementById('p1RepSheetBtn').addEventListener('click', async () => {
      const btn = document.getElementById('p1RepSheetBtn');
      const title = (document.getElementById('p1RepTitle').value || '').trim();
      const detail = (document.getElementById('p1RepDetail').value || '').trim();
      if (!title && !detail) {
        showToast(tr().toastEnterRep, true);
        return;
      }
      if (!LIVE_API_URL || (btn && btn.disabled)) return;
      if (btn) btn.disabled = true;
      try {
        const ok = await postReportPayload({
          catLabel: 'User Settings Report',
          itemLabel: title || '-',
          reasonLabel: detail || '-',
          reporter: 'User App'
        }, true);
        document.getElementById('p1RepTitle').value = '';
        document.getElementById('p1RepDetail').value = '';
        showToast(ok ? tr().toastRepSent : (isTamilMode() ? '📶 இணையம் வந்தவுடன் Admin-க்கு அனுப்பப்படும்' : '📶 Queued for Admin when online'));
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    document.getElementById('p1RepWaBtn').addEventListener('click', () => {
      const title = (document.getElementById('p1RepTitle').value || '').trim();
      const detail = (document.getElementById('p1RepDetail').value || '').trim();
      if (!title && !detail) {
        showToast(tr().toastEnterRep, true);
        return;
      }
      if (LIVE_API_URL) {
        postReportPayload({
          catLabel: 'User Settings Report',
          itemLabel: title || '-',
          reasonLabel: detail || '-',
          reporter: 'User App'
        }, true);
      }
      const msg = `Pallapatti One தகவல் திருத்தம்:\nபெயர்: ${title || '-'}\nவிவரம்: ${detail || '-'}`;
      const num = (localStorage.getItem('p1_live_wa_v1') || REPORT_WHATSAPP || '').replace(/\D/g, '');
      const waUrl = num
        ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank');
    });

    document.getElementById('p1RepCopyBtn').addEventListener('click', () => {
      const title = (document.getElementById('p1RepTitle').value || '').trim();
      const detail = (document.getElementById('p1RepDetail').value || '').trim();
      if (!title && !detail) {
        showToast(tr().toastEnterRep, true);
        return;
      }
      const msg = `Pallapatti One Correction — ${title}: ${detail}`;
      const fallbackCopy = () => {
        try {
          const taEl = document.createElement('textarea');
          taEl.value = msg;
          taEl.setAttribute('readonly', '');
          taEl.style.cssText = 'position:fixed;top:-9999px;opacity:0;';
          document.body.appendChild(taEl);
          taEl.select();
          document.execCommand('copy');
          taEl.remove();
          showToast(tr().toastCopied);
        } catch (err) {
          showToast(msg);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(() => showToast(tr().toastCopied)).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });

    document.getElementById('p1WaGroupSettingsBtn').addEventListener('click', () => {
      const url = getWaGroupUrl();
      if (url) window.open(url, '_blank', 'noopener');
    });

    document.getElementById('p1ShareAppBtn').addEventListener('click', async () => {
      const shareData = {
        title: 'Pallapatti One — பள்ளப்பட்டி ஒன்',
        text: isTamilMode()
          ? 'பள்ளப்பட்டி பேருந்து நேரங்கள் (382), அவசர எண்கள் & ஊர் சேவைகள் — Pallapatti One செயலி:'
          : 'Pallapatti bus timings (382), emergency contacts & town services — Pallapatti One:',
        url: APP_URL
      };
      if (navigator.share) {
        try { await navigator.share(shareData); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      window.open('https://wa.me/?text=' + encodeURIComponent(shareData.text + ' ' + shareData.url), '_blank');
    });
  }

  function renderSettingsAlerts() {
    const box = document.getElementById('p1AlertListBox');
    const clearWrap = document.getElementById('p1ClearAlertsWrap');
    if (!box) return;
    const t = tr();
    const alerts = loadAlerts();
    if (!alerts.length) {
      box.innerHTML = `<div class="p1-alert-item"><div class="p1-alert-item-meta">${escapeHtml(t.noAlerts)}</div></div>`;
      if (clearWrap) clearWrap.style.display = 'none';
      return;
    }
    if (clearWrap) clearWrap.style.display = 'flex';
    box.innerHTML = alerts.map((a, i) => `
      <div class="p1-alert-item">
        <div>
          <div class="p1-alert-item-title">${escapeHtml(a.title)}</div>
          <div class="p1-alert-item-meta">${t.depPrefix}: ${escapeHtml(a.depLabel)} • ${t.alertPrefix}: ${fmtTime(new Date(a.alertAt))} (${a.leadMins || 5} ${t.minBefore})</div>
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
        showToast(tr().toastAlertRemoved);
      });
    });
  }

  function renderSettingsState() {
    applySettingsLanguage();
    const t = tr();
    const clickBtn = document.getElementById('p1ClickToggle');
    const vibBtn = document.getElementById('p1VibToggle');
    const permDesc = document.getElementById('p1NotifPermDesc');
    const permBtn = document.getElementById('p1NotifPermBtn');

    if (clickBtn && window.P1Sound) {
      const on = window.P1Sound.isClickEnabled();
      clickBtn.textContent = on ? 'ON' : 'OFF';
      clickBtn.classList.toggle('off', !on);
    }
    const auroraBtn = document.getElementById('p1AuroraToggle');
    if (auroraBtn) {
      const on = isAuroraEnabled();
      auroraBtn.textContent = on ? 'ON' : 'OFF';
      auroraBtn.classList.toggle('off', !on);
    }
    if (vibBtn && window.P1Sound) {
      const on = window.P1Sound.isVibrateEnabled();
      vibBtn.textContent = on ? 'ON' : 'OFF';
      vibBtn.classList.toggle('off', !on);
    }
    if (permDesc && permBtn) {
      if (window.P1UserAPK && typeof window.P1UserAPK.hasNotificationPermission === 'function') {
        const apkOk = window.P1UserAPK.hasNotificationPermission();
        permDesc.textContent = apkOk ? t.notifAllowed : t.notifAsk;
        permBtn.textContent = apkOk ? t.btnAllowed : t.btnAllow;
        permBtn.classList.toggle('off', !apkOk);
      } else if (!('Notification' in window)) {
        permDesc.textContent = isIosDevice()
          ? (isTamilMode() ? 'iPhone Home Screen-இல் சேர்த்த பிறகு Push இயங்கும்' : 'Add to iPhone Home Screen to enable Push')
          : t.notifUnsupported;
        permBtn.textContent = isIosDevice() ? (isTamilMode() ? 'வழிமுறை' : 'Guide') : 'N/A';
        permBtn.classList.add('off');
      } else {
        const p = Notification.permission;
        if (p === 'granted' || isOneSignalSubscribed()) {
          permDesc.textContent = t.notifAllowed;
          permBtn.textContent = t.btnAllowed;
          permBtn.classList.remove('off');
        } else if (p === 'denied') {
          permDesc.textContent = t.notifBlocked;
          permBtn.textContent = t.btnBlocked;
          permBtn.classList.add('off');
        } else {
          permDesc.textContent = t.notifAsk;
          permBtn.textContent = t.btnAllow;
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
    closeExtraServiceView();
    closeIslamicReader();
    ensureSettingsView();
    const view = document.getElementById('p1SettingsView');
    const wasOpen = view && view.classList.contains('open');
    renderSettingsState();
    if (view) {
      view.classList.add('open');
      view.scrollTop = 0;
    }

    const navBtn = document.getElementById('p1SettingsNavBtn');
    if (navBtn) {
      navBtn.classList.add('p1-nav-active');
      const bar = navBtn.parentElement;
      if (bar && !wasOpen) {
        savedActiveTabs = [];
        Array.from(bar.children).forEach(ch => {
          if (ch !== navBtn && ch.classList.contains('active')) {
            savedActiveTabs.push(ch);
            ch.classList.remove('active');
          }
        });
      }
    }
  }

  function closeSettings(restoreTab = true) {
    const view = document.getElementById('p1SettingsView');
    if (view) view.classList.remove('open');

    const navBtn = document.getElementById('p1SettingsNavBtn');
    if (navBtn) navBtn.classList.remove('p1-nav-active');

    if (restoreTab && savedActiveTabs.length) {
      savedActiveTabs.forEach(ch => ch.classList.add('active'));
    }
    savedActiveTabs = [];
  }

  // --- Full All-Tab Android Back Guard + Double-Back Exit ---
  function initBackGuard() {
    if (backGuardReady) return;
    backGuardReady = true;
    try {
      history.replaceState({ p1Base: true }, '');
      history.pushState({ p1Guard: true }, '');
    } catch (e) {}
  }

  window.addEventListener('popstate', () => {
    // 1. Close open alarm/help modals first
    const appModal = document.getElementById('modalBackdrop');
    if (appModal && appModal.classList.contains('open')) {
      return; // Let app.js popstate close the open modal cleanly
    }
    const alarmModal = document.getElementById('p1AlarmModal');
    if (alarmModal) {
      if (window.P1Sound) window.P1Sound.stopAlert();
      alarmModal.remove();
      try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
      return;
    }
    const instModal = document.getElementById('p1InstallGuideModal');
    if (instModal) {
      instModal.remove();
      try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
      return;
    }
    const helpModal = document.getElementById('p1NotifHelpModal');
    if (helpModal) {
      helpModal.remove();
      try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
      return;
    }

    const islView = document.getElementById('p1IslamicReaderView');
    if (islView && islView.classList.contains('open')) {
      closeIslamicReader();
      try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
      return;
    }

    const extraView = document.getElementById('p1ExtraSvcView');
    if (extraView && extraView.classList.contains('open')) {
      closeExtraServiceView();
      try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
      return;
    }

    // 2. If Settings is open, close Settings and stay in app
    const view = document.getElementById('p1SettingsView');
    if (view && view.classList.contains('open')) {
      closeSettings(true);
      try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
      return;
    }

    // 3. If on Buses / Directory / Town tab, go back to Home tab
    if (!isOnHomeTab()) {
      const homeBtn = findBottomNavHomeBtn();
      if (homeBtn) {
        homeBtn.click();
        try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
        return;
      }
    }

    // 4. On Home tab: Double-Back within 2.2 seconds to exit
    const now = Date.now();
    if (now - lastBackAt < 2200) {
      // Allow real exit
      return;
    }
    lastBackAt = now;
    showToast(tr().toastExitHint);
    try { history.pushState({ p1Guard: true }, ''); } catch (e) {}
  });

  // Native Android User APK Hardware Back Bridge
  window.p1UserHandleBack = function () {
    const appModal = document.getElementById('modalBackdrop');
    if (appModal && appModal.classList.contains('open')) {
      const closeBtn = appModal.querySelector('[data-action="close-modal"], .modal-close');
      if (closeBtn) closeBtn.click();
      else appModal.classList.remove('open');
      return 'handled';
    }
    const alarmModal = document.getElementById('p1AlarmModal');
    if (alarmModal) {
      if (window.P1Sound) window.P1Sound.stopAlert();
      alarmModal.remove();
      return 'handled';
    }
    const instModal = document.getElementById('p1InstallGuideModal');
    if (instModal) { instModal.remove(); return 'handled'; }
    const helpModal = document.getElementById('p1NotifHelpModal');
    if (helpModal) { helpModal.remove(); return 'handled'; }
    const islView = document.getElementById('p1IslamicReaderView');
    if (islView && islView.classList.contains('open')) { closeIslamicReader(); return 'handled'; }
    const extraView = document.getElementById('p1ExtraSvcView');
    if (extraView && extraView.classList.contains('open')) { closeExtraServiceView(); return 'handled'; }
    const view = document.getElementById('p1SettingsView');
    if (view && view.classList.contains('open')) { closeSettings(true); return 'handled'; }
    if (!isOnHomeTab()) {
      const homeBtn = findBottomNavHomeBtn();
      if (homeBtn) { homeBtn.click(); return 'handled'; }
    }
    const now = Date.now();
    if (now - lastBackAt < 2200) return 'exit';
    lastBackAt = now;
    showToast(tr().toastExitHint);
    return 'handled';
  };

  function updateSettingsNavLabel() {
    const lbl = document.querySelector('#p1SettingsNavBtn .p1-set-lbl');
    if (!lbl) return;
    const nextLbl = tr().navLabel;
    if (lbl.textContent !== nextLbl) lbl.textContent = nextLbl;
  }

  function injectSettingsNavButton() {
    if (document.getElementById('p1SettingsNavBtn')) {
      updateSettingsNavLabel();
      return;
    }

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
      if (view && view.classList.contains('open')) closeSettings(true);
      else openSettings();
    });

    if (townBtn.nextSibling) navBar.insertBefore(btn, townBtn.nextSibling);
    else navBar.appendChild(btn);

    navBar.addEventListener('click', (e) => {
      const clickedBtn = (p1TargetEl(e) ? p1TargetEl(e).closest('button, a') : null);
      if (clickedBtn && clickedBtn.id !== 'p1SettingsNavBtn') {
        closeSettings(false);
        closeExtraServiceView();
        closeIslamicReader();
      }
    }, true);

    updateSettingsNavLabel();
  }


  // --- Brand Tagline & 18-Section Notice Guard ---
  function applyBrandTagline() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest('#p1SettingsView, #p1HijriProRoot, #p1FestProRoot, #p1ExtraSvcView, #p1IslamicReaderView, #p1HomeSearchPanel')) continue;
      let v = node.nodeValue;
      if (!v) continue;
      let changed = false;
      if (/நமது\s*ஊர்[\s,•\-]*பள்ளப்பட்டி/.test(v)) {
        v = v.replace(/நமது\s*ஊர்[\s,•\-]*பள்ளப்பட்டி/g, 'நம்ம ஊர் நம்ம ஆப்');
        changed = true;
      }
      if (/3D\s*Clay\s*v\d+\s*[•·\-]*\s*(?:Pallapatti\s*One|பள்ளப்பட்டி\s*ஒன்)\s*v[\d.]+\s*(?:PRO)?\s*(?:Live|நேரலை)?/i.test(v)) {
        v = v.replace(/3D\s*Clay\s*v\d+\s*[•·\-]*\s*(?:Pallapatti\s*One|பள்ளப்பட்டி\s*ஒன்)\s*v[\d.]+\s*(?:PRO)?\s*(?:Live|நேரலை)?/gi, 'Pallapatti One Live');
        changed = true;
      }
      if (/(?:PALLAPATTI\s*ONE|பள்ளப்பட்டி\s*ஒன்)\s*[•·\-]+\s*v[\d.]+(?:\s*PRO)?/i.test(v)) {
        v = v.replace(/(?:PALLAPATTI\s*ONE|பள்ளப்பட்டி\s*ஒன்)\s*[•·\-]+\s*v[\d.]+(?:\s*PRO)?/gi, 'Pallapatti One Live');
        changed = true;
      }
      if (/\b15\s*3D\s*Town\s*Sections\b/i.test(v)) {
        v = v.replace(/\b15\s*3D\s*Town\s*Sections\b/gi, '21 3D Town Sections');
        changed = true;
      }
      if (/15\s*ஊர்\s*சேவைகள்/.test(v)) {
        v = v.replace(/15\s*ஊர்\s*சேவைகள்/g, '21 ஊர் சேவைகள்');
        changed = true;
      }
      if (changed) node.nodeValue = v;
    }
  }

  // --- Install Help Modal (fallback if browser hasn't fired beforeinstallprompt) ---
  function showInstallGuideModal() {
    const old = document.getElementById('p1InstallGuideModal');
    if (old) old.remove();
    const ta = isTamilMode();
    const ios = isIosDevice();
    const iosSaf = isIosSafari();

    let headerTitle = ta ? '📲 இன்ஸ்டால் ஆப் (Install App)' : '📲 Install Pallapatti One';
    let bodyContent = '';

    if (ios && iosSaf) {
      headerTitle = ta ? '🍎 iPhone-இல் ஆப் நிறுவுக (இலவசம்)' : '🍎 Install on iPhone (Free)';
      bodyContent = ta
        ? `<div class="p1-ios-steps">
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">1</span><span>Safari கீழ்பகுதியில் உள்ள <strong>Share (⬆️)</strong> பொத்தானைத் தட்டவும்.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">2</span><span>கீழே நகர்த்தி <strong>➕ Add to Home Screen</strong> என்பதைத் தேர்ந்தெடுக்கவும்.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">3</span><span>மேல் வலதுபுறம் <strong>Add</strong> தட்டவும் — உங்கள் iPhone முகப்பில் முழுத் திரை ஆப் ஐகான் உருவாகும்!</span></div>
           </div>`
        : `<div class="p1-ios-steps">
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">1</span><span>Tap the <strong>Share (⬆️)</strong> button at the bottom of Safari.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">2</span><span>Scroll down and select <strong>➕ Add to Home Screen</strong>.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">3</span><span>Tap <strong>Add</strong> at top-right — Pallapatti One will open as a full-screen iPhone App!</span></div>
           </div>`;
    } else if (ios && !iosSaf) {
      headerTitle = ta ? '🍎 iPhone-இல் Safari வழியாக நிறுவுக' : '🍎 Open in Safari to Install';
      bodyContent = ta
        ? `<div class="p1-ios-steps">
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">1</span><span>கீழே உள்ள பொத்தானைத் தட்டி லிங்க்கை <strong>Copy</strong> செய்யவும்.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">2</span><span>உங்கள் iPhone-இல் <strong>Safari</strong> உலாவியில் இந்த லிங்க்கைத் திறக்கவும்.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">3</span><span>பிறகு <strong>Share (⬆️) → ➕ Add to Home Screen → Add</strong> தட்டினால் இலவச iPhone ஆப் தயார்!</span></div>
           </div>
           <button id="p1CopyIosLinkBtn" type="button" style="width:100%;padding:10px;border:none;border-radius:14px;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;margin-bottom:8px;">📋 லிங்க் காப்பி செய் (Safari-க்கு)</button>`
        : `<div class="p1-ios-steps">
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">1</span><span>Tap the button below to <strong>Copy Link</strong>.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">2</span><span>Open this link in <strong>Apple Safari</strong> on your iPhone.</span></div>
             <div class="p1-ios-step-row"><span class="p1-ios-step-num">3</span><span>Tap <strong>Share (⬆️) → ➕ Add to Home Screen → Add</strong> for a free full-screen iPhone App!</span></div>
           </div>
           <button id="p1CopyIosLinkBtn" type="button" style="width:100%;padding:10px;border:none;border-radius:14px;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;margin-bottom:8px;">📋 Copy Link for Safari</button>`;
    } else {
      bodyContent = `<div style="font-size:13px;line-height:1.55;text-align:left;background:#f0fdfa;border:1px solid #99f6e4;border-radius:14px;padding:11px 12px;margin-bottom:14px;">
          ${ta
            ? '1. Chrome மேல் வலது மூலையில் உள்ள <strong>⋮ (மூன்று புள்ளி)</strong> மெனுவைத் தட்டவும்.<br>2. <strong>"Install app"</strong> அல்லது <strong>"Add to Home screen"</strong> என்பதைத் தேர்ந்தெடுக்கவும்.<br>3. <strong>Install</strong> அழுத்தியதும் உங்கள் மொபைல் திரையில் ஆப் ஐகான் சேரும்.'
            : '1. Tap the <strong>⋮ (3-dots menu)</strong> at the top-right corner of Chrome.<br>2. Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.<br>3. Tap <strong>Install</strong> to add the app icon to your phone.'}
        </div>`;
    }

    const wrap = document.createElement('div');
    wrap.id = 'p1InstallGuideModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:100007;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = `
      <div style="background:#fff;border:2px solid ${ios ? '#3b82f6' : '#0f766e'};border-radius:24px;max-width:360px;width:100%;padding:20px;color:#0f172a;text-align:center;box-shadow:0 16px 40px rgba(15,23,42,.35);">
        <img src="./logo.png" alt="Pallapatti One" style="width:58px;height:58px;border-radius:16px;object-fit:cover;margin-bottom:8px;box-shadow:0 4px 12px rgba(0,0,0,.18);" />
        <div style="font-size:16px;font-weight:800;color:${ios ? '#1d4ed8' : '#0f766e'};margin-bottom:10px;">${headerTitle}</div>
        ${bodyContent}
        <button id="p1CloseInstallGuideBtn" type="button" style="width:100%;padding:11px;border:none;border-radius:14px;background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;font-size:14px;font-weight:800;cursor:pointer;">${ta ? 'புரிந்தது (Close)' : 'Got it (Close)'}</button>
      </div>
    `;
    document.body.appendChild(wrap);
    const cpBtn = document.getElementById('p1CopyIosLinkBtn');
    if (cpBtn) {
      cpBtn.addEventListener('click', () => {
        const url = APP_URL;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => showToast(ta ? '✅ லிங்க் காப்பி ஆனது — Safari-இல் ஒட்டவும்!' : '✅ Link copied — paste in Safari!')).catch(() => {});
        } else {
          try {
            const inp = document.createElement('input');
            inp.value = url;
            document.body.appendChild(inp);
            inp.select();
            document.execCommand('copy');
            inp.remove();
            showToast(ta ? '✅ லிங்க் காப்பி ஆனது — Safari-இல் ஒட்டவும்!' : '✅ Link copied — paste in Safari!');
          } catch (e) {}
        }
      });
    }
    document.getElementById('p1CloseInstallGuideBtn').addEventListener('click', () => wrap.remove());
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) wrap.remove(); });
  }

  async function triggerInstallAppAction() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          try { localStorage.setItem(INSTALLED_FLAG_KEY, '1'); } catch (e) {}
          hideInstallCardNow();
          showToast(tr().toastInstallDone);
        }
      } catch (e) {}
      return;
    }
    if (isAppInstalled()) {
      hideInstallCardNow();
      showToast(tr().toastInstalled);
      return;
    }
    showInstallGuideModal();
  }

  // --- Find Emergency SOS Bar and place 3D Clay "இன்ஸ்டால் ஆப்" Bar right BELOW it ---
  function findEmergencySosBar() {
    const byAttr = Array.from(document.querySelectorAll('[id*="sos" i], [class*="sos" i]')).filter(el => {
      if (el.closest('#p1SettingsView') || el.id === 'p1InstallSosBar') return false;
      const cls = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
      if (cls.includes('modal') || cls.includes('dialog') || cls.includes('sheet')) return false;
      if (/^(SPAN|I|SVG|PATH|IMG)$/.test(el.tagName)) return false;
      const txt = (el.textContent || '').trim();
      return txt.length > 0 && txt.length < 220;
    });
    if (byAttr.length) {
      // Pick the outermost bar-like SOS container (not a huge page wrapper)
      const best = byAttr.find(el => {
        const p = el.parentElement;
        return !p || !byAttr.includes(p);
      });
      if (best) return best;
    }

    const candidates = Array.from(document.querySelectorAll('button, a, div, section')).filter(el => {
      if (el.closest('#p1SettingsView') || el.id === 'p1InstallSosBar') return false;
      const txt = (el.textContent || '').trim();
      if (!txt || txt.length > 140) return false;
      return /(emergency\s*sos|அவசர\s*sos|\bsos\b.*108|108.*\bsos\b|அவசர\s*உதவி.*sos)/i.test(txt);
    });
    if (!candidates.length) return null;
    // Pick the tightest bar/button element
    return candidates[candidates.length - 1].closest('button, a, [class*="bar" i], [class*="card" i], [class*="banner" i], [class*="sos" i]') || candidates[candidates.length - 1];
  }

  function updateInstallBarLanguage() {
    const bar = document.getElementById('p1InstallSosBar');
    if (!bar) return;
    const ta = isTamilMode();
    const tEl = document.getElementById('p1InstBarTitle');
    const sEl = document.getElementById('p1InstBarSub');
    const bEl = document.getElementById('p1InstBarAction');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    const ios = isIosDevice();
    const titleTxt = ios
      ? (ta ? '🍎 iPhone-இல் ஆப் நிறுவுக' : '🍎 Install on iPhone')
      : (ta ? 'இன்ஸ்டால் ஆப்' : 'Install App');
    const subTxt = isStandalone
      ? (ta ? 'நம்ம ஊர் நம்ம ஆப் • நிறுவப்பட்டுள்ளது ✓' : 'Pallapatti One • Installed ✓')
      : (ios
        ? (ta ? 'Safari → Share (⬆️) → Add to Home Screen' : 'Safari → Share (⬆️) → Add to Home Screen')
        : (ta ? 'நம்ம ஊர் நம்ம ஆப் • மொபைலில் நிறுவுங்கள்' : 'Install Pallapatti One on your phone'));
    const btnTxt = isStandalone
      ? (ta ? 'நிறுவப்பட்டது ✓' : 'Installed ✓')
      : (ios ? (ta ? '📲 வழிமுறை' : '📲 Guide') : (ta ? '📲 நிறுவு' : '📲 Install'));

    if (tEl && tEl.textContent !== titleTxt) tEl.textContent = titleTxt;
    if (sEl && sEl.textContent !== subTxt) sEl.textContent = subTxt;
    if (bEl && bEl.textContent !== btnTxt) bEl.textContent = btnTxt;
  }

  function ensureInstallBarBelowSos() {
    if (isAppInstalled()) {
      const existing = document.getElementById('p1InstallSosBar');
      if (existing) existing.remove();
      return;
    }
    const sosBar = findEmergencySosBar();
    if (!sosBar || !sosBar.parentElement) return;

    let bar = document.getElementById('p1InstallSosBar');
    if (!bar) {
      bar = document.createElement('button');
      bar.id = 'p1InstallSosBar';
      bar.type = 'button';
      bar.className = 'p1-install-sos-bar';
      bar.innerHTML = `
        <span class="p1-inst-left">
          <img src="./logo.png" alt="Pallapatti One" class="p1-inst-logo" />
          <span class="p1-inst-text">
            <span id="p1InstBarTitle" class="p1-inst-title">இன்ஸ்டால் ஆப்</span>
            <span id="p1InstBarSub" class="p1-inst-sub">நம்ம ஊர் நம்ம ஆப் • மொபைலில் நிறுவுங்கள்</span>
          </span>
        </span>
        <span id="p1InstBarAction" class="p1-inst-pill">📲 நிறுவு</span>
      `;
      bar.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerInstallAppAction();
      });
    }

    if (sosBar.nextElementSibling !== bar) {
      sosBar.insertAdjacentElement('afterend', bar);
    }
    updateInstallBarLanguage();
  }


  // --- Remove Qibla Section & Qibla Shortcuts cleanly (keep Hijri, Zakat, Duas untouched) ---
  function hideQiblaSection() {
    const byId = document.getElementById('tool-qibla');
    if (byId) byId.classList.add('p1-qibla-hidden');

    const anchor = document.getElementById('qiblaRing') || document.getElementById('qiblaDial') || document.getElementById('qiblaTitle');
    if (anchor) {
      const card = anchor.closest('#tool-qibla, .card, .clay-card, section, article');
      if (card && !card.closest('#p1SettingsView')) {
        const txt = (card.textContent || '');
        const hasOtherTool = /(ஹிஜ்ரி|hijri|ஜகாத்|zakat|தஸ்பீஹ்|tasbih|துஆ|duas?\b)/i.test(txt);
        if (!hasOtherTool) {
          card.classList.add('p1-qibla-hidden');
        }
      }
    }

    document.querySelectorAll('button, a, [role="button"], [data-target], [onclick]').forEach(el => {
      if (el.closest('#p1SettingsView')) return;
      const dt = (el.getAttribute('data-target') || '').toLowerCase();
      const oc = (el.getAttribute('onclick') || '').toLowerCase();
      const hr = (el.getAttribute('href') || '').toLowerCase();
      const tx = (el.textContent || '').trim();
      if (
        dt === 'tool-qibla' ||
        hr === '#tool-qibla' ||
        oc.includes('tool-qibla') ||
        oc.includes('qibla') ||
        /^(?:🧭\s*)?(?:கிப்லா(?:\s*(?:திசைகாட்டி|திசை))?|qibla(?:\s*(?:compass|direction))?)$/i.test(tx)
      ) {
        el.classList.add('p1-qibla-hidden');
      }
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest('#p1SettingsView')) continue;
      const v = node.nodeValue;
      if (!v) continue;
      if (/Qibla\s*\/\s*Tools/i.test(v)) {
        node.nodeValue = v.replace(/Qibla\s*\/\s*Tools/gi, 'Islamic Tools');
      } else if (/கிப்லா\s*\/\s*கருவிகள்/.test(v)) {
        node.nodeValue = v.replace(/கிப்லா\s*\/\s*கருவிகள்/g, 'இஸ்லாமிய கருவிகள்');
      } else if (/கிப்லா\s*\/\s*டூல்ஸ்/.test(v)) {
        node.nodeValue = v.replace(/கிப்லா\s*\/\s*டூல்ஸ்/g, 'இஸ்லாமிய கருவிகள்');
      }
    }
  }


  // --- Ultra-Soft Gemini-Style Breathing Pastel Aurora ---
  function isAuroraEnabled() {
    const v = localStorage.getItem(AURORA_KEY);
    return v === null ? true : v === '1';
  }

  function setAuroraEnabled(on) {
    try { localStorage.setItem(AURORA_KEY, on ? '1' : '0'); } catch (e) {}
    applySoftAurora();
    renderSettingsState();
  }

  function ensureAuroraBackdrop() {
    if (!document.body) return;
    let bg = document.getElementById('p1AuroraBg');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'p1AuroraBg';
      bg.setAttribute('aria-hidden', 'true');
      bg.innerHTML =
        '<div class="p1-aurora-orb o1"></div>' +
        '<div class="p1-aurora-orb o2"></div>' +
        '<div class="p1-aurora-orb o3"></div>' +
        '<div class="p1-aurora-orb o4"></div>' +
        '<div class="p1-aurora-veil"></div>';
      document.body.insertBefore(bg, document.body.firstChild);
    }
  }

  function makeOuterShellsTransparent(enable) {
    if (!document.body) return;
    const vw = window.innerWidth || 360;
    const vh = window.innerHeight || 640;
    const candidates = Array.from(document.body.children).filter(el => {
      if (!el || el.nodeType !== 1) return false;
      const id = (el.id || '').toLowerCase();
      if (id === 'p1aurorabg' || id === 'p1settingsview' || id === 'p1alerttoast' || id === 'p1stopalertbtn') return false;
      if (/^(SCRIPT|STYLE|LINK|META|AUDIO|HEADER|NAV)$/.test(el.tagName)) return false;
      return true;
    });

    candidates.forEach(el => {
      const cls = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
      if (cls.includes('modal') || cls.includes('dialog') || cls.includes('toast') || cls.includes('nav') || cls.includes('header')) return;
      const cs = window.getComputedStyle(el);
      if (cs.position === 'fixed') return;
      const rect = el.getBoundingClientRect();
      // Only touch full-page outer app wrappers, never small cards or banners
      if (rect.width >= vw * 0.85 && rect.height >= vh * 0.5) {
        if (enable) el.classList.add('p1-aurora-transparent');
        else el.classList.remove('p1-aurora-transparent');
      }
    });
  }

  function applySoftAurora() {
    ensureAuroraBackdrop();
    const on = isAuroraEnabled();
    document.documentElement.classList.toggle('p1-aurora-on', on);
    makeOuterShellsTransparent(on);
  }


  // --- Extra Home 3D Clay Tiles (6 Extra + 15 Base = 21 Services / 7x3 Grid) ---
  const EXTRA_SVC_KEYS = ['cooks', 'halls', 'decor', 'teachers', 'advocates', 'tuition'];
  let extraSvcData = { cooks: [], halls: [], decor: [], teachers: [], advocates: [], tuition: [] };
  let activeExtraSvcKey = null;

  const EXTRA_SVC_META = {
    cooks: {
      id: 'p1TileCooks',
      ta: 'சமையல்காரர்கள்',
      en: 'Cooks',
      subTa: 'பள்ளப்பட்டி பிரியாணி & விசேஷ சமையல் கலைஞர்கள்',
      subEn: 'Pallapatti Biryani & Event Catering Cooks',
      phSearchTa: 'சமையல்காரர் பெயர் / பகுதி தேடு...',
      phSearchEn: 'Search cook name / area...',
      emptyTitleTa: 'சமையல்காரர்கள் பட்டியல் விரைவில் புதுப்பிக்கப்படும்',
      emptyTitleEn: 'Cooks directory will be updated soon',
      emptyDescTa: 'பள்ளப்பட்டி சமையல்காரர்கள் தங்கள் பெயர், மொபைல் எண் மற்றும் விசேஷ வகை (பிரியாணி / திருமண சமையல்) விவரங்களைக் கீழே அனுப்பி சேர்க்கலாம்.',
      emptyDescEn: 'Local cooks & biryani masters in Pallapatti can submit their name, phone number, and specialty below to get listed.',
      addTitleTa: '➕ உங்கள் பெயரைச் சேர்க்க (சமையல்காரர்)',
      addTitleEn: '➕ Add Your Listing (Cook / Catering)',
      phNameTa: 'சமையல்காரர் / கேட்டரிங் பெயர்',
      phNameEn: 'Cook / Catering Name',
      phPhoneTa: 'மொபைல் எண் (எ.கா. 9876543210)',
      phPhoneEn: 'Mobile Number',
      phAreaTa: 'பகுதி & சிறப்பு (எ.கா. பிரியாணி, திருமண சமையல்)',
      phAreaEn: 'Area & Specialty (e.g. Biryani, Wedding Catering)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="p1CkHat" x1="16" y1="8" x2="48" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#fde68a"/>
          </linearGradient>
          <linearGradient id="p1CkPot" x1="14" y1="34" x2="50" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fb923c"/>
            <stop offset="100%" stop-color="#ea580c"/>
          </linearGradient>
          <linearGradient id="p1CkBand" x1="18" y1="28" x2="46" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fed7aa"/>
            <stop offset="100%" stop-color="#fb923c"/>
          </linearGradient>
        </defs>
        <path d="M20 31C14.5 31 11 26.8 11 22.2C11 17.5 14.8 14 19.6 14.2C21.5 10.4 26.2 8 32 8C37.8 8 42.5 10.4 44.4 14.2C49.2 14 53 17.5 53 22.2C53 26.8 49.5 31 44 31H20Z" fill="url(#p1CkHat)"/>
        <rect x="19" y="29" width="26" height="8" rx="4" fill="url(#p1CkBand)"/>
        <rect x="15" y="38" width="34" height="17" rx="8" fill="url(#p1CkPot)"/>
        <rect x="11" y="41" width="6" height="4" rx="2" fill="#fdba74"/>
        <rect x="47" y="41" width="6" height="4" rx="2" fill="#fdba74"/>
        <ellipse cx="26" cy="44" rx="5" ry="2.2" fill="rgba(255,255,255,0.35)"/>
      </svg>`
    },
    halls: {
      id: 'p1TileHalls',
      ta: 'திருமண மண்டபங்கள்',
      en: 'Marriage Halls',
      subTa: 'பள்ளப்பட்டி திருமண மண்டபங்கள் & விழா அரங்குகள்',
      subEn: 'Pallapatti Marriage & Function Halls',
      phSearchTa: 'மண்டபம் பெயர் / பகுதி தேடு...',
      phSearchEn: 'Search hall name / area...',
      emptyTitleTa: 'திருமண மண்டபங்கள் பட்டியல் விரைவில் புதுப்பிக்கப்படும்',
      emptyTitleEn: 'Marriage Halls directory will be updated soon',
      emptyDescTa: 'பள்ளப்பட்டி திருமண மண்டபங்கள் மற்றும் விழா அரங்குகளின் பெயர், முகவரி, இருக்கை வசதி மற்றும் தொடர்பு எண்ணைக் கீழே அனுப்பி சேர்க்கலாம்.',
      emptyDescEn: 'Submit Pallapatti marriage hall name, address, seating capacity, and booking contact below to get listed.',
      addTitleTa: '➕ மண்டபம் விவரம் சேர்க்க',
      addTitleEn: '➕ Add Marriage Hall Listing',
      phNameTa: 'திருமண மண்டபம் பெயர்',
      phNameEn: 'Marriage Hall Name',
      phPhoneTa: 'புக்கிங் மொபைல் எண்',
      phPhoneEn: 'Booking Phone Number',
      phAreaTa: 'முகவரி & வசதிகள் (AC / Non-AC / Parking)',
      phAreaEn: 'Address & Facilities (AC / Non-AC / Parking)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="p1HlRoof" x1="12" y1="10" x2="52" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f472b6"/>
            <stop offset="100%" stop-color="#9333ea"/>
          </linearGradient>
          <linearGradient id="p1HlBody" x1="14" y1="26" x2="50" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#f3e8ff"/>
          </linearGradient>
          <linearGradient id="p1HlArch" x1="25" y1="35" x2="39" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
        </defs>
        <path d="M32 9C24 14 15 19 11 25C10.2 26.2 11 28 12.6 28H51.4C53 28 53.8 26.2 53 25C49 19 40 14 32 9Z" fill="url(#p1HlRoof)"/>
        <circle cx="32" cy="9" r="3.2" fill="#fbbf24"/>
        <rect x="14" y="28" width="36" height="26" rx="5" fill="url(#p1HlBody)"/>
        <rect x="10" y="51" width="44" height="5" rx="2.5" fill="#c084fc"/>
        <rect x="17" y="31" width="4.5" height="20" rx="2.2" fill="#e9d5ff"/>
        <rect x="42.5" y="31" width="4.5" height="20" rx="2.2" fill="#e9d5ff"/>
        <path d="M25 51V40C25 36.1 28.1 33 32 33C35.9 33 39 36.1 39 40V51H25Z" fill="url(#p1HlArch)"/>
        <circle cx="21" cy="24" r="1.8" fill="#fde047"/>
        <circle cx="32" cy="21" r="2" fill="#fde047"/>
        <circle cx="43" cy="24" r="1.8" fill="#fde047"/>
      </svg>`
    },
    decor: {
      id: 'p1TileDecor',
      ta: 'அலங்காரம் / கேட்டரிங்',
      en: 'Decor / Catering',
      subTa: 'பந்தல், மேடை அலங்காரம், சவுண்ட் & கேட்டரிங் சேவைகள்',
      subEn: 'Stage Decor, Shamiana, Lighting & Catering Services',
      phSearchTa: 'அலங்காரம் / கேட்டரிங் பெயர் தேடு...',
      phSearchEn: 'Search decor / catering name...',
      emptyTitleTa: 'அலங்காரம் / கேட்டரிங் பட்டியல் விரைவில் புதுப்பிக்கப்படும்',
      emptyTitleEn: 'Decor & Catering directory will be updated soon',
      emptyDescTa: 'பள்ளப்பட்டி பந்தல், மேடை அலங்காரம், லைட்டிங் மற்றும் கேட்டரிங் சேவையாளர்கள் தங்கள் பெயர், போன் எண் மற்றும் விவரங்களைக் கீழே அனுப்பி சேர்க்கலாம்.',
      emptyDescEn: 'Local stage decorators, lighting, pandhal & catering services in Pallapatti can submit their contact details below to get listed.',
      addTitleTa: '➕ உங்கள் சேவையைச் சேர்க்க (Decor / கேட்டரிங்)',
      addTitleEn: '➕ Add Your Service (Decor / Catering)',
      phNameTa: 'அலங்காரம் / கேட்டரிங் நிறுவனப் பெயர்',
      phNameEn: 'Decor / Catering Business Name',
      phPhoneTa: 'மொபைல் எண் (எ.கா. 9876543210)',
      phPhoneEn: 'Mobile Number',
      phAreaTa: 'பகுதி & சேவைகள் (மேடை அலங்காரம், பந்தல், கேட்டரிங்)',
      phAreaEn: 'Area & Services (Stage Decor, Pandhal, Catering)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="p1DcDome" x1="14" y1="22" x2="50" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#34d399"/>
            <stop offset="100%" stop-color="#0d9488"/>
          </linearGradient>
          <linearGradient id="p1DcTray" x1="10" y1="46" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
          <linearGradient id="p1DcGarland" x1="10" y1="10" x2="54" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f472b6"/>
            <stop offset="50%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <path d="M10 15C18 23 26 23 32 16C38 23 46 23 54 15" stroke="url(#p1DcGarland)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="16" cy="19" r="3" fill="#f472b6"/>
        <circle cx="32" cy="16" r="3.2" fill="#fbbf24"/>
        <circle cx="48" cy="19" r="3" fill="#38bdf8"/>
        <circle cx="32" cy="25.5" r="3.5" fill="#fbbf24"/>
        <path d="M15 45C15 35.6 22.6 28 32 28C41.4 28 49 35.6 49 45H15Z" fill="url(#p1DcDome)"/>
        <path d="M23 35C25.2 32.5 28.4 31 32 31" stroke="rgba(255,255,255,0.55)" stroke-width="3" stroke-linecap="round"/>
        <rect x="10" y="45" width="44" height="7" rx="3.5" fill="url(#p1DcTray)"/>
        <rect x="20" y="52" width="24" height="3.5" rx="1.75" fill="#d97706" opacity="0.55"/>
      </svg>`
    }
,
    teachers: {
      id: 'p1TileTeachers',
      ta: 'ஆசிரியர்கள்',
      en: 'Teachers',
      subTa: 'பள்ளப்பட்டி பள்ளி, கல்லூரி & தனிப்பட்ட பாட ஆசிரியர்கள்',
      subEn: 'Pallapatti School, College & Subject Teachers',
      phSearchTa: 'ஆசிரியர் பெயர் / பாடம் தேடு...',
      phSearchEn: 'Search teacher name / subject...',
      emptyTitleTa: 'ஆசிரியர்கள் பட்டியல் விரைவில் புதுப்பிக்கப்படும்',
      emptyTitleEn: 'Teachers directory will be updated soon',
      emptyDescTa: 'பள்ளப்பட்டி ஆசிரியர்கள் தங்கள் பெயர், பாடம் (கணிதம், ஆங்கிலம், அறிவியல், அரபி), வகுப்பு மற்றும் தொடர்பு எண்ணைக் கீழே அனுப்பி சேர்க்கலாம்.',
      emptyDescEn: 'Teachers in Pallapatti can submit their name, subject, grade levels, and contact number below to get listed.',
      addTitleTa: '➕ உங்கள் பெயரைச் சேர்க்க (ஆசிரியர்)',
      addTitleEn: '➕ Add Your Listing (Teacher)',
      phNameTa: 'ஆசிரியர் பெயர்',
      phNameEn: 'Teacher Name',
      phPhoneTa: 'மொபைல் எண் (எ.கா. 9876543210)',
      phPhoneEn: 'Mobile Number',
      phAreaTa: 'பகுதி & பாடம் (எ.கா. Maths, English, 10th/12th)',
      phAreaEn: 'Area & Subject (e.g. Maths, English, 10th/12th)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="p1TcBoard" x1="8" y1="12" x2="56" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#2563eb"/>
          </linearGradient>
          <linearGradient id="p1TcFrame" x1="10" y1="10" x2="54" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fde68a"/>
            <stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
          <linearGradient id="p1TcCap" x1="20" y1="6" x2="46" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#818cf8"/>
            <stop offset="100%" stop-color="#4338ca"/>
          </linearGradient>
        </defs>
        <rect x="9" y="16" width="46" height="32" rx="7" fill="url(#p1TcFrame)"/>
        <rect x="13" y="20" width="38" height="24" rx="4.5" fill="url(#p1TcBoard)"/>
        <path d="M19 28H37M19 34H32M19 39H28" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.95"/>
        <circle cx="43" cy="35" r="5" fill="#fde047"/>
        <path d="M32 7L48 14L32 21L16 14L32 7Z" fill="url(#p1TcCap)"/>
        <path d="M47 14V23" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="47" cy="24" r="2.4" fill="#fbbf24"/>
        <rect x="24" y="48" width="16" height="6" rx="3" fill="#f59e0b"/>
        <rect x="18" y="53" width="28" height="4" rx="2" fill="#d97706" opacity="0.65"/>
      </svg>`
    },
    advocates: {
      id: 'p1TileAdvocates',
      ta: 'வழக்கறிஞர்கள்',
      en: 'Advocates',
      subTa: 'பள்ளப்பட்டி & கரூர் வழக்கறிஞர்கள் மற்றும் சட்ட ஆலோசனை',
      subEn: 'Pallapatti & Karur Advocates & Legal Services',
      phSearchTa: 'வழக்கறிஞர் பெயர் / வழக்கு வகை தேடு...',
      phSearchEn: 'Search advocate name / legal area...',
      emptyTitleTa: 'வழக்கறிஞர்கள் பட்டியல் விரைவில் புதுப்பிக்கப்படும்',
      emptyTitleEn: 'Advocates directory will be updated soon',
      emptyDescTa: 'பள்ளப்பட்டி & கரூர் வழக்கறிஞர்கள் தங்கள் பெயர், அலுவலக முகவரி, சட்டப் பிரிவு (சிவில், கிரிமினல், பத்திரப் பதிவு) மற்றும் தொடர்பு எண்ணைக் கீழே அனுப்பி சேர்க்கலாம்.',
      emptyDescEn: 'Advocates & legal consultants serving Pallapatti can submit their name, practice area, office address, and phone below.',
      addTitleTa: '➕ உங்கள் பெயரைச் சேர்க்க (வழக்கறிஞர்)',
      addTitleEn: '➕ Add Your Listing (Advocate / Legal)',
      phNameTa: 'வழக்கறிஞர் பெயர் (Adv.)',
      phNameEn: 'Advocate Name',
      phPhoneTa: 'மொபைல் எண் (எ.கா. 9876543210)',
      phPhoneEn: 'Mobile Number',
      phAreaTa: 'அலுவலகம் & பிரிவு (சிவில், கிரிமினல், பத்திரப் பதிவு)',
      phAreaEn: 'Office & Practice Area (Civil, Criminal, Documentation)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="p1AdGold" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="55%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
          <linearGradient id="p1AdPan" x1="10" y1="30" x2="54" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#c084fc"/>
            <stop offset="100%" stop-color="#6d28d9"/>
          </linearGradient>
          <linearGradient id="p1AdBase" x1="18" y1="48" x2="46" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#475569"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
        </defs>
        <rect x="29.5" y="13" width="5" height="36" rx="2.5" fill="url(#p1AdGold)"/>
        <circle cx="32" cy="12" r="4" fill="#fde047"/>
        <rect x="13" y="17" width="38" height="4.5" rx="2.25" fill="url(#p1AdGold)"/>
        <path d="M17 21.5L11.5 34H22.5L17 21.5Z" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M47 21.5L41.5 34H52.5L47 21.5Z" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M9.5 34H24.5C24.5 38.4 21.1 41.5 17 41.5C12.9 41.5 9.5 38.4 9.5 34Z" fill="url(#p1AdPan)"/>
        <path d="M39.5 34H54.5C54.5 38.4 51.1 41.5 47 41.5C42.9 41.5 39.5 38.4 39.5 34Z" fill="url(#p1AdPan)"/>
        <rect x="22" y="48" width="20" height="5" rx="2.5" fill="url(#p1AdBase)"/>
        <rect x="16" y="52.5" width="32" height="5" rx="2.5" fill="url(#p1AdBase)"/>
      </svg>`
    },
    tuition: {
      id: 'p1TileTuition',
      ta: 'டியூஷன் / கோச்சிங்',
      en: 'Tuition / Coaching',
      subTa: 'பள்ளப்பட்டி டியூஷன், NEET / JEE / TNPSC & Spoken English மையங்கள்',
      subEn: 'Pallapatti Tuition, NEET / JEE / TNPSC & Coaching Centres',
      phSearchTa: 'டியூஷன் / கோச்சிங் மையம் தேடு...',
      phSearchEn: 'Search tuition / coaching centre...',
      emptyTitleTa: 'டியூஷன் / கோச்சிங் மையங்கள் பட்டியல் விரைவில் புதுப்பிக்கப்படும்',
      emptyTitleEn: 'Tuition & Coaching directory will be updated soon',
      emptyDescTa: 'பள்ளப்பட்டி டியூஷன் சென்டர்கள், போட்டித் தேர்வு கோச்சிங் (NEET, TNPSC, Spoken English, Computer) மையங்கள் தங்கள் விவரங்களைக் கீழே அனுப்பி சேர்க்கலாம்.',
      emptyDescEn: 'Tuition & coaching centres in Pallapatti (School Tuition, NEET, TNPSC, Spoken English, Computer) can submit their details below.',
      addTitleTa: '➕ மையத்தைச் சேர்க்க (டியூஷன் / கோச்சிங்)',
      addTitleEn: '➕ Add Your Centre (Tuition / Coaching)',
      phNameTa: 'டியூஷன் / கோச்சிங் மையத்தின் பெயர்',
      phNameEn: 'Tuition / Coaching Centre Name',
      phPhoneTa: 'மொபைல் எண் (எ.கா. 9876543210)',
      phPhoneEn: 'Mobile Number',
      phAreaTa: 'பகுதி & வகுப்புகள் (1-12th, NEET, TNPSC, Spoken English)',
      phAreaEn: 'Area & Courses (1-12th, NEET, TNPSC, Spoken English)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="p1TuB1" x1="12" y1="36" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#34d399"/>
            <stop offset="100%" stop-color="#059669"/>
          </linearGradient>
          <linearGradient id="p1TuB2" x1="14" y1="24" x2="50" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60a5fa"/>
            <stop offset="100%" stop-color="#2563eb"/>
          </linearGradient>
          <linearGradient id="p1TuB3" x1="16" y1="12" x2="48" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fb7185"/>
            <stop offset="100%" stop-color="#e11d48"/>
          </linearGradient>
        </defs>
        <rect x="11" y="42" width="42" height="12" rx="4.5" fill="url(#p1TuB1)"/>
        <rect x="16" y="45" width="32" height="4" rx="2" fill="rgba(255,255,255,0.4)"/>
        <rect x="13" y="29" width="38" height="12" rx="4.5" fill="url(#p1TuB2)"/>
        <rect x="18" y="32" width="28" height="4" rx="2" fill="rgba(255,255,255,0.4)"/>
        <rect x="15" y="16" width="34" height="12" rx="4.5" fill="url(#p1TuB3)"/>
        <rect x="20" y="19" width="24" height="4" rx="2" fill="rgba(255,255,255,0.42)"/>
        <path d="M49 7L50.8 11.4L55.5 11.8L51.9 14.9L53 19.5L49 17L45 19.5L46.1 14.9L42.5 11.8L47.2 11.4L49 7Z" fill="#fde047"/>
      </svg>`
    }
  };

  function loadExtraServicesData() {
    try {
      const cached = JSON.parse(localStorage.getItem(EXTRA_SVC_CACHE_KEY) || 'null');
      if (cached && typeof cached === 'object') {
        EXTRA_SVC_KEYS.forEach(k => {
          if (Array.isArray(cached[k])) extraSvcData[k] = cached[k];
        });
      }
    } catch (e) {}

    fetch('./extra-services.json?v=' + Date.now())
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d || typeof d !== 'object') return;
        let updated = false;
        EXTRA_SVC_KEYS.forEach(k => {
          if (Array.isArray(d[k]) && d[k].length) { extraSvcData[k] = d[k]; updated = true; }
        });
        if (updated) {
          try { localStorage.setItem(EXTRA_SVC_CACHE_KEY, JSON.stringify(extraSvcData)); } catch (e) {}
          updateDirectoryExtraStripTexts();
          if (activeExtraSvcKey) renderExtraSvcList();
        }
      })
      .catch(() => {});
  }

  function findHomeTilesGrid() {
    const keywords = [
      'water / gas', 'labs / amb', 'jobs / rentals', 'blood donors', 'auto / taxi',
      'நீர் / கேஸ்', 'தண்ணீர் / கேஸ்', 'ஆம்புலன்ஸ்', 'ரத்த தானம்', 'ஆட்டோ'
    ];
    const items = Array.from(document.querySelectorAll('button, a, div[onclick], [role="button"], .tile, .home-tile, .clay-tile')).filter(el => {
      if (el.closest('#p1SettingsView') || el.closest('#p1ExtraSvcView') || el.classList.contains('p1-extra-tile')) return false;
      const t = (el.textContent || '').trim().toLowerCase();
      if (!t || t.length > 36) return false;
      return keywords.some(k => t === k || t.includes(k));
    });

    for (const tile of items) {
      const grid = tile.parentElement;
      if (!grid || grid === document.body) continue;
      const cs = window.getComputedStyle(grid);
      const childCount = Array.from(grid.children).filter(c => !c.classList.contains('p1-extra-tile')).length;
      if ((cs.display === 'grid' || cs.display === 'flex') && childCount >= 9) {
        return { grid, templateTile: tile };
      }
    }
    return null;
  }


  // --- u25: Scope SVG gradient/clip IDs per host so Home + Directory tiles never collide ---
  function getScopedServiceSvg(key, scopeTag) {
    const raw = (EXTRA_SVC_META[key] && EXTRA_SVC_META[key].svg) || '';
    if (!scopeTag) return raw;
    const ids = [];
    const reId = /\bid="([^"]+)"/g;
    let m;
    while ((m = reId.exec(raw)) !== null) ids.push(m[1]);
    let out = raw;
    ids.forEach(id => {
      const nextId = `${id}_${scopeTag}`;
      out = out.replace(new RegExp(`id="${id}"`, 'g'), `id="${nextId}"`);
      out = out.replace(new RegExp(`url\\(#${id}\\)`, 'g'), `url(#${nextId})`);
    });
    return out;
  }

  function buildExtraTile(key, templateTile) {
    const meta = EXTRA_SVC_META[key];
    const el = document.createElement('button');
    el.id = meta.id;
    el.type = 'button';

    const tplCls = (templateTile && typeof templateTile.className === 'string') ? templateTile.className.trim() : '';
    el.className = tplCls ? `${tplCls} p1-extra-tile` : 'p1-extra-tile p1-extra-tile-fallback';

    el.innerHTML = `
      <span class="p1-extra-tile-ico">${getScopedServiceSvg(key, 'home')}</span>
      <span class="p1-extra-tile-lbl">${isTamilMode() ? meta.ta : meta.en}</span>
    `;
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openExtraServiceView(key);
    });
    return el;
  }

  function updateExtraTileLabels() {
    const ta = isTamilMode();
    EXTRA_SVC_KEYS.forEach(key => {
      const meta = EXTRA_SVC_META[key];
      const lbl = document.querySelector(`#${meta.id} .p1-extra-tile-lbl`);
      const next = ta ? meta.ta : meta.en;
      if (lbl && lbl.textContent !== next) lbl.textContent = next;
    });
  }

  function ensureExtraServiceTiles() {
    const found = findHomeTilesGrid();
    if (!found) {
      updateExtraTileLabels();
      return;
    }
    const { grid, templateTile } = found;
    EXTRA_SVC_KEYS.forEach(key => {
      const meta = EXTRA_SVC_META[key];
      let tile = document.getElementById(meta.id);
      if (!tile) {
        tile = buildExtraTile(key, templateTile);
        grid.appendChild(tile);
      } else if (tile.parentElement !== grid) {
        grid.appendChild(tile);
      }
    });
    updateExtraTileLabels();
  }

  function ensureExtraSvcView() {
    if (document.getElementById('p1ExtraSvcView')) return;
    const view = document.createElement('section');
    view.id = 'p1ExtraSvcView';
    view.setAttribute('aria-label', 'Service Directory');
    view.innerHTML = `
      <div class="p1-esvc-shell">
        <div id="p1EsvcHeader" class="p1-esvc-header cooks">
          <div class="p1-esvc-head-left">
            <span id="p1EsvcHeadIco" class="p1-esvc-head-ico"></span>
            <div>
              <div id="p1EsvcTitle" class="p1-esvc-title"></div>
              <div id="p1EsvcSub" class="p1-esvc-sub"></div>
            </div>
          </div>
          <button type="button" id="p1EsvcCloseBtn" class="p1-esvc-close" aria-label="Close">✕</button>
        </div>

        <div class="p1-esvc-search-wrap">
          <input id="p1EsvcSearch" class="p1-esvc-search" type="search" placeholder="" />
        </div>

        <div id="p1EsvcList" class="p1-esvc-list"></div>

        <div class="p1-esvc-submit-box">
          <div id="p1EsvcAddTitle" class="p1-esvc-submit-title"></div>
          <input id="p1EsvcAddName" placeholder="" />
          <input id="p1EsvcAddPhone" type="tel" placeholder="" />
          <textarea id="p1EsvcAddArea" rows="2" placeholder=""></textarea>
          <div class="p1-btn-row">
            <button type="button" id="p1EsvcAddSheetBtn" class="p1-clay-btn" style="display:none;"></button>
            <button type="button" id="p1EsvcAddWaBtn" class="p1-clay-btn teal"></button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(view);

    document.getElementById('p1EsvcCloseBtn').addEventListener('click', closeExtraServiceView);
    document.getElementById('p1EsvcSearch').addEventListener('input', renderExtraSvcList);

    document.getElementById('p1EsvcAddWaBtn').addEventListener('click', () => {
      if (!activeExtraSvcKey) return;
      const meta = EXTRA_SVC_META[activeExtraSvcKey];
      const name = (document.getElementById('p1EsvcAddName').value || '').trim();
      const phone = (document.getElementById('p1EsvcAddPhone').value || '').trim();
      const area = (document.getElementById('p1EsvcAddArea').value || '').trim();
      if (!name) {
        showToast(isTamilMode() ? 'பெயரை உள்ளிடவும்' : 'Please enter name', true);
        return;
      }
      if (LIVE_API_URL) {
        postReportPayload({
          catLabel: `New Listing: ${meta.en}`,
          itemLabel: `${name} (${phone || '-'})`,
          reasonLabel: area || '-',
          reporter: 'User App'
        }, true);
      }
      const msg = `Pallapatti One புதிய சேவை பதிவு (${meta.ta} / ${meta.en}):\nபெயர்: ${name}\nபோன்: ${phone || '-'}\nவிவரம்/பகுதி: ${area || '-'}`;
      const num = getAdminWaNumber();
      const waUrl = num ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank');
    });

    document.getElementById('p1EsvcAddSheetBtn').addEventListener('click', async () => {
      const btn = document.getElementById('p1EsvcAddSheetBtn');
      if (!activeExtraSvcKey || !LIVE_API_URL || (btn && btn.disabled)) return;
      const meta = EXTRA_SVC_META[activeExtraSvcKey];
      const name = (document.getElementById('p1EsvcAddName').value || '').trim();
      const phone = (document.getElementById('p1EsvcAddPhone').value || '').trim();
      const area = (document.getElementById('p1EsvcAddArea').value || '').trim();
      if (!name) {
        showToast(isTamilMode() ? 'பெயரை உள்ளிடவும்' : 'Please enter name', true);
        return;
      }
      if (btn) btn.disabled = true;
      try {
        const ok = await postReportPayload({
          catLabel: `New Listing: ${meta.en}`,
          itemLabel: `${name} (${phone || '-'})`,
          reasonLabel: area || '-',
          reporter: 'User App'
        }, true);
        document.getElementById('p1EsvcAddName').value = '';
        document.getElementById('p1EsvcAddPhone').value = '';
        document.getElementById('p1EsvcAddArea').value = '';
        showToast(ok ? tr().toastRepSent : (isTamilMode() ? '📶 இணையம் வந்தவுடன் Admin-க்கு அனுப்பப்படும்' : '📶 Queued for Admin when online'));
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  function renderExtraSvcList() {
    if (!activeExtraSvcKey) return;
    const meta = EXTRA_SVC_META[activeExtraSvcKey];
    const ta = isTamilMode();
    const listEl = document.getElementById('p1EsvcList');
    const q = ((document.getElementById('p1EsvcSearch') || {}).value || '').trim().toLowerCase();
    const rawItems = Array.isArray(extraSvcData[activeExtraSvcKey]) ? extraSvcData[activeExtraSvcKey] : [];

    const filtered = rawItems.filter(it => {
      if (!q) return true;
      const blob = `${it.nameTa || ''} ${it.nameEn || ''} ${it.name || ''} ${it.areaTa || ''} ${it.areaEn || ''} ${it.area || ''} ${it.specialtyTa || ''} ${it.specialtyEn || ''} ${it.specialty || ''} ${it.phone || ''}`.toLowerCase();
      return blob.includes(q);
    });

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="p1-esvc-empty">
          <div class="p1-esvc-empty-title">${escapeHtml(ta ? meta.emptyTitleTa : meta.emptyTitleEn)}</div>
          <div class="p1-esvc-empty-desc">${escapeHtml(ta ? meta.emptyDescTa : meta.emptyDescEn)}</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map(it => {
      const title = (ta ? (it.nameTa || it.name || it.nameEn) : (it.nameEn || it.name || it.nameTa)) || '-';
      const area = (ta ? (it.areaTa || it.area || it.areaEn) : (it.areaEn || it.area || it.areaTa)) || '';
      const spec = (ta ? (it.specialtyTa || it.specialty || it.specialtyEn) : (it.specialtyEn || it.specialty || it.specialtyTa)) || '';
      const phone = String(it.phone || '').trim();
      const digits = phone.replace(/\D/g, '');
      const waNum = digits.length === 10 ? '91' + digits : digits;
      const tags = (Array.isArray(it.tags) ? it.tags : (spec ? spec.split(',') : [])).map(s => s.trim()).filter(Boolean);

      return `
        <div class="p1-esvc-card">
          <div class="p1-esvc-card-name">${escapeHtml(title)}</div>
          ${area ? `<div class="p1-esvc-card-meta">📍 ${escapeHtml(area)}</div>` : ''}
          ${phone ? `<div class="p1-esvc-card-meta">📞 ${escapeHtml(phone)}</div>` : ''}
          ${tags.length ? `<div class="p1-esvc-card-tags">${tags.map(tg => `<span class="p1-esvc-tag">${escapeHtml(tg)}</span>`).join('')}</div>` : ''}
          <div class="p1-esvc-actions">
            ${digits ? `<a class="p1-esvc-act-btn" href="tel:${escapeHtml(digits)}">📞 ${ta ? 'அழைக்க' : 'Call'}</a>` : ''}
            ${waNum ? `<a class="p1-esvc-act-btn wa" target="_blank" rel="noopener" href="https://wa.me/${escapeHtml(waNum)}">💬 WhatsApp</a>` : ''}
            ${it.mapUrl ? `<a class="p1-esvc-act-btn map" target="_blank" rel="noopener" href="${escapeHtml(it.mapUrl)}">🗺️ ${ta ? 'வழி' : 'Map'}</a>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function openExtraServiceView(key) {
    closeSettings(false);
    closeIslamicReader();
    ensureExtraSvcView();
    activeExtraSvcKey = key;
    const meta = EXTRA_SVC_META[key];
    const ta = isTamilMode();

    const hdr = document.getElementById('p1EsvcHeader');
    hdr.className = `p1-esvc-header ${key}`;
    document.getElementById('p1EsvcHeadIco').innerHTML = getScopedServiceSvg(key, 'hdr');
    document.getElementById('p1EsvcTitle').textContent = ta ? meta.ta : meta.en;
    document.getElementById('p1EsvcSub').textContent = ta ? meta.subTa : meta.subEn;

    const search = document.getElementById('p1EsvcSearch');
    search.value = '';
    search.placeholder = ta ? meta.phSearchTa : meta.phSearchEn;

    document.getElementById('p1EsvcAddTitle').textContent = ta ? meta.addTitleTa : meta.addTitleEn;
    document.getElementById('p1EsvcAddName').placeholder = ta ? meta.phNameTa : meta.phNameEn;
    document.getElementById('p1EsvcAddPhone').placeholder = ta ? meta.phPhoneTa : meta.phPhoneEn;
    document.getElementById('p1EsvcAddArea').placeholder = ta ? meta.phAreaTa : meta.phAreaEn;

    const shBtn = document.getElementById('p1EsvcAddSheetBtn');
    shBtn.style.display = LIVE_API_URL ? '' : 'none';
    shBtn.textContent = ta ? 'நேரடியாக அனுப்பு (Sheet)' : 'Submit Directly (Sheet)';
    document.getElementById('p1EsvcAddWaBtn').textContent = ta ? 'WhatsApp-இல் அனுப்பு' : 'Send via WhatsApp';

    renderExtraSvcList();
    const esView = document.getElementById('p1ExtraSvcView'); esView.classList.add('open'); esView.scrollTop = 0;
  }

  function closeExtraServiceView() {
    activeExtraSvcKey = null;
    const view = document.getElementById('p1ExtraSvcView');
    if (view) view.classList.remove('open');
  }


  // --- Auto-Update Detection & Home Banner (♻️ புதிய அப்டேட் உள்ளது — தட்டி அப்டேட் செய்க) ---
  let updateAvailableInfo = null;
  let isApplyingUpdate = false;
  let swUpdateHooked = false;

  async function applyAppUpdateNow() {
    if (isApplyingUpdate) return;
    if (!navigator.onLine) {
      showToast(isTamilMode() ? '⚠️ இணைய இணைப்பு இல்லை — ஆன்லைனில் அப்டேட் செய்க' : '⚠️ You are offline — reconnect to update', true);
      return;
    }
    isApplyingUpdate = true;
    const banner = document.getElementById('p1UpdateBanner');
    const mainTxt = document.getElementById('p1UpdMainText');
    const ta = isTamilMode();
    if (banner) banner.classList.add('updating');
    if (mainTxt) mainTxt.textContent = ta ? '⏳ புதிய பதிப்பு அப்டேட் ஆகிறது...' : '⏳ Updating to latest version...';
    showToast(ta ? '♻️ புதிய பதிப்பு நிறுவப்படுகிறது...' : '♻️ Installing latest update...');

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

    const targetVer = (updateAvailableInfo && updateAvailableInfo.version) ? updateAvailableInfo.version : ('u' + Date.now());
    location.replace(location.pathname + '?v=' + encodeURIComponent(targetVer) + '&t=' + Date.now());
  }

  function updateBannerTexts() {
    const banner = document.getElementById('p1UpdateBanner');
    if (!banner) return;
    const ta = isTamilMode();
    const mainTxt = document.getElementById('p1UpdMainText');
    const subTxt = document.getElementById('p1UpdSubText');

    if (isApplyingUpdate) return;

    const label = ta
      ? 'புதிய அப்டேட் உள்ளது — தட்டி அப்டேட் செய்க'
      : 'New update available — Tap to update';
    if (mainTxt && mainTxt.textContent !== label) mainTxt.textContent = label;

    if (subTxt) {
      const note = updateAvailableInfo
        ? (ta ? (updateAvailableInfo.notesTa || '') : (updateAvailableInfo.notesEn || ''))
        : '';
      const verTag = (updateAvailableInfo && updateAvailableInfo.version) ? updateAvailableInfo.version : '';
      const subLabel = note || (verTag ? (ta ? `புதிய பதிப்பு (${verTag})` : `New version (${verTag})`) : (ta ? 'தட்டினால் உடனே புதுப்பிக்கப்படும்' : 'Tap for instant update'));
      if (subTxt.textContent !== subLabel) subTxt.textContent = subLabel;
    }

    banner.classList.toggle('open', Boolean(updateAvailableInfo));
  }

  function ensureUpdateBannerOnHome() {
    const installBar = document.getElementById('p1InstallSosBar');
    const sosBar = installBar ? null : findEmergencySosBar();
    const anchor = installBar || sosBar;
    if (!anchor || !anchor.parentElement) {
      updateBannerTexts();
      return;
    }

    let banner = document.getElementById('p1UpdateBanner');
    if (!banner) {
      banner = document.createElement('button');
      banner.id = 'p1UpdateBanner';
      banner.type = 'button';
      banner.setAttribute('aria-live', 'polite');
      banner.innerHTML = `
        <span class="p1-upd-ico-badge" aria-hidden="true">♻️</span>
        <span id="p1UpdMainText" class="p1-upd-main-text">புதிய அப்டேட் உள்ளது — தட்டி அப்டேட் செய்க</span>
        <span id="p1UpdSubText" class="p1-upd-sub-text"></span>
      `;
      banner.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        applyAppUpdateNow();
      });
    }

    if (anchor.nextElementSibling !== banner) {
      anchor.insertAdjacentElement('afterend', banner);
    }
    updateBannerTexts();
  }

  // --- u33: Live WhatsApp Group / Channel Join Bar (Synced from Admin Sheet) ---
  function getWaGroupUrl() {
    let raw = '';
    try { raw = localStorage.getItem(WA_GROUP_STORE_KEY) || ''; } catch (e) {}
    if (!raw && WA_GROUP_URL) raw = WA_GROUP_URL;
    raw = String(raw || '').trim();
    if (/^https:\/\/(?:chat\.whatsapp\.com|whatsapp\.com\/channel|wa\.me)\//i.test(raw)) {
      return raw;
    }
    return '';
  }

  function isWaChannelUrl(url) {
    return /whatsapp\.com\/channel\//i.test(String(url || ''));
  }

  function updateSettingsWaGroupBtn() {
    const btn = document.getElementById('p1WaGroupSettingsBtn');
    if (!btn) return;
    const url = getWaGroupUrl();
    if (!url) {
      btn.style.display = 'none';
      return;
    }
    btn.style.display = '';
    const ta = isTamilMode();
    const isCh = isWaChannelUrl(url);
    const lbl = isCh
      ? (ta ? '📢 WhatsApp சேனல்' : '📢 WhatsApp Channel')
      : (ta ? '💬 WhatsApp குழுவில் இணைய' : '💬 Join WhatsApp Group');
    if (btn.textContent !== lbl) btn.textContent = lbl;
  }

  function updateWaGroupBarTexts() {
    const bar = document.getElementById('p1WaGroupBar');
    if (!bar) return;
    const url = getWaGroupUrl();
    if (!url) {
      bar.remove();
      return;
    }
    const ta = isTamilMode();
    const isCh = isWaChannelUrl(url);
    const tEl = document.getElementById('p1WaGrpTitle');
    const sEl = document.getElementById('p1WaGrpSub');
    const pEl = document.getElementById('p1WaGrpPill');

    const titleVal = isCh
      ? (ta ? 'WhatsApp சேனலில் இணைய' : 'Follow WhatsApp Channel')
      : (ta ? 'WhatsApp குழுவில் இணைய' : 'Join WhatsApp Group');
    const subVal = isCh
      ? (ta ? 'பள்ளப்பட்டி நேரடி அறிவிப்புகள் & தகவல்கள்' : 'Live Pallapatti updates & announcements')
      : (ta ? 'பள்ளப்பட்டி ஊர் தகவல்கள் & நேரடி அப்டேட்கள்' : 'Pallapatti town updates & community alerts');
    const pillVal = isCh
      ? (ta ? '📢 இணை' : '📢 Follow')
      : (ta ? '💬 இணை' : '💬 Join');

    if (tEl && tEl.textContent !== titleVal) tEl.textContent = titleVal;
    if (sEl && sEl.textContent !== subVal) sEl.textContent = subVal;
    if (pEl && pEl.textContent !== pillVal) pEl.textContent = pillVal;
  }

  function ensureWaGroupBarOnHome() {
    const url = getWaGroupUrl();
    if (!url) {
      const old = document.getElementById('p1WaGroupBar');
      if (old) old.remove();
      return;
    }

    const updBar = document.getElementById('p1UpdateBanner');
    const instBar = document.getElementById('p1InstallSosBar');
    const sosBar = findEmergencySosBar();
    const anchor = (updBar && updBar.parentElement) ? updBar : ((instBar && instBar.parentElement) ? instBar : sosBar);
    if (!anchor || !anchor.parentElement) {
      updateWaGroupBarTexts();
      return;
    }

    let bar = document.getElementById('p1WaGroupBar');
    if (!bar) {
      bar = document.createElement('button');
      bar.id = 'p1WaGroupBar';
      bar.type = 'button';
      bar.className = 'p1-wa-group-bar';
      bar.innerHTML = `
        <span class="p1-wa-grp-left">
          <span class="p1-wa-grp-ico" aria-hidden="true">💬</span>
          <span class="p1-wa-grp-text">
            <span id="p1WaGrpTitle" class="p1-wa-grp-title">WhatsApp குழுவில் இணைய</span>
            <span id="p1WaGrpSub" class="p1-wa-grp-sub">பள்ளப்பட்டி ஊர் தகவல்கள் &amp; நேரடி அப்டேட்கள்</span>
          </span>
        </span>
        <span id="p1WaGrpPill" class="p1-wa-grp-pill">💬 இணை</span>
      `;
      bar.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const liveUrl = getWaGroupUrl();
        if (liveUrl) window.open(liveUrl, '_blank', 'noopener');
      });
    }

    if (anchor.nextElementSibling !== bar) {
      anchor.insertAdjacentElement('afterend', bar);
    }
    updateWaGroupBarTexts();
  }


  function markUpdateAvailable(info, manual = false) {
    const ver = (info && info.version) ? String(info.version) : 'new';
    updateAvailableInfo = {
      version: ver,
      notesTa: (info && info.notesTa) || '',
      notesEn: (info && info.notesEn) || ''
    };
    ensureUpdateBannerOnHome();
    ensureWaGroupBarOnHome();
    updateBannerTexts();

    try {
      const lastChimed = sessionStorage.getItem(UPD_CHIME_KEY) || '';
      if (lastChimed !== ver || manual) {
        sessionStorage.setItem(UPD_CHIME_KEY, ver);
        if (window.P1Sound) window.P1Sound.playNotification();
        showToast(tr().toastUpdFound);
      }
    } catch (e) {}
  }

  async function checkForAppUpdate(manual = false) {
    if (manual) showToast(tr().toastCheckingUpd);

    // 1. Trigger Service Worker update check if supported
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          if (!swUpdateHooked) {
            swUpdateHooked = true;
            reg.addEventListener('updatefound', () => {
              const nw = reg.installing;
              if (!nw) return;
              nw.addEventListener('statechange', () => {
                if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                  checkForAppUpdate(false);
                }
              });
            });
          }
          reg.update().catch(() => {});
        }
      } catch (e) {}
    }

    // 2. Live version.json check (works reliably even after skipWaiting or offline resume)
    if (!navigator.onLine) {
      if (manual) showToast(isTamilMode() ? '⚠️ இணைய இணைப்பு இல்லை' : '⚠️ You are offline', true);
      return;
    }

    try {
      const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) {
        if (manual) showToast(tr().toastUpToDate);
        return;
      }
      const data = await res.json();
      const remoteVer = (data && data.version) ? String(data.version).trim() : '';
      if (remoteVer && remoteVer !== APP_BUILD_VERSION) {
        markUpdateAvailable(data, manual);
      } else if (manual && !updateAvailableInfo) {
        showToast(tr().toastUpToDate);
      }
    } catch (e) {
      if (manual) showToast(tr().toastUpToDate);
    }
  }


  // --- Directory Tab Integration for Cooks, Marriage Halls & Decor/Catering (u22) ---
  function findDirectoryContainer() {
    const directSelectors = [
      '#view-directory', '#directoryView', '#tab-directory', '#sec-directory',
      '#directorySection', '#page-directory', '[data-view="directory"]', '[data-page="directory"]'
    ];
    for (const sel of directSelectors) {
      const el = document.querySelector(sel);
      if (el && !el.closest('#p1SettingsView') && !el.closest('#p1ExtraSvcView')) return el;
    }

    // Fallback: locate a section/div with "dir" in id that is NOT Home/Buses/Settings
    const byId = Array.from(document.querySelectorAll('section[id*="dir" i], div[id*="dir" i], main[id*="dir" i]')).filter(el => {
      if (el.closest('#p1SettingsView, #p1ExtraSvcView, #p1DirExtraBar')) return false;
      if (el.querySelector('#p1TileCooks') || el.querySelector('#p1InstallSosBar') || el.querySelector('#p1UpdateBanner')) return false;
      return true;
    });
    if (byId.length) {
      // Pick the outermost section-level directory container
      const top = byId.find(el => !el.parentElement || !byId.includes(el.parentElement));
      if (top) return top;
    }

    // Secondary fallback: find a tab panel containing a search input + directory keywords (Doctors/Shops/Masjids)
    const panels = Array.from(document.querySelectorAll('section, div[class*="view" i], div[class*="tab" i], div[class*="page" i]')).filter(el => {
      if (el.closest('#p1SettingsView, #p1ExtraSvcView, #p1DirExtraBar')) return false;
      if (el.querySelector('#p1TileCooks') || el.querySelector('#p1InstallSosBar') || el.querySelector('#p1UpdateBanner')) return false;
      if (!el.querySelector('input[type="search"], input[type="text"]')) return false;
      const txt = (el.textContent || '').toLowerCase();
      return (txt.includes('doctors') || txt.includes('மருத்துவர்')) && (txt.includes('shops') || txt.includes('கடை'));
    });
    return panels[0] || null;
  }

  function renderDirExtraMatches(queryStr) {
    const resBox = document.getElementById('p1DirExtraResults');
    if (!resBox) return;
    const q = String(queryStr || '').trim().toLowerCase();
    const ta = isTamilMode();

    const catKeywords = {
      cooks: ['cook', 'cooks', 'biryani', 'chef', 'சமையல்', 'சமையல்காரர்', 'பிரியாணி'],
      halls: ['hall', 'halls', 'marriage', 'mandapam', 'wedding', 'திருமண', 'மண்டபம்'],
      decor: ['decor', 'catering', 'pandhal', 'stage', 'light', 'அலங்காரம்', 'கேட்டரிங்', 'பந்தல்'],
      teachers: ['teacher', 'teachers', 'sir', 'mam', 'tutor', 'school', 'ஆசிரியர்', 'ஆசிரியர்கள்', 'பாடம்'],
      advocates: ['advocate', 'advocates', 'lawyer', 'legal', 'court', 'law', 'வழக்கறிஞர்', 'வழக்கறிஞர்கள்', 'சட்டம்', 'பத்திரம்'],
      tuition: ['tuition', 'tution', 'coaching', 'centre', 'center', 'neet', 'jee', 'tnpsc', 'spoken', 'டியூஷன்', 'கோச்சிங்', 'பயிற்சி']
    };

    EXTRA_SVC_KEYS.forEach(key => {
      const chip = document.getElementById('p1DirChip_' + key);
      if (!chip) return;
      const isCatHit = q.length >= 2 && catKeywords[key].some(k => k.includes(q) || q.includes(k));
      chip.classList.toggle('p1-dir-match', isCatHit);
    });

    if (q.length < 2) {
      resBox.innerHTML = '';
      resBox.style.display = 'none';
      return;
    }

    const hits = [];
    EXTRA_SVC_KEYS.forEach(key => {
      const meta = EXTRA_SVC_META[key];
      const list = Array.isArray(extraSvcData[key]) ? extraSvcData[key] : [];
      list.forEach(it => {
        const blob = `${it.nameTa || ''} ${it.nameEn || ''} ${it.name || ''} ${it.areaTa || ''} ${it.areaEn || ''} ${it.area || ''} ${it.specialtyTa || ''} ${it.specialtyEn || ''} ${it.specialty || ''} ${it.phone || ''}`.toLowerCase();
        if (blob.includes(q)) {
          hits.push({ key, meta, item: it });
        }
      });
    });

    if (!hits.length) {
      resBox.innerHTML = '';
      resBox.style.display = 'none';
      return;
    }

    resBox.style.display = 'grid';
    resBox.innerHTML = hits.slice(0, 6).map(h => {
      const it = h.item;
      const title = (ta ? (it.nameTa || it.name || it.nameEn) : (it.nameEn || it.name || it.nameTa)) || '-';
      const catLbl = ta ? h.meta.ta : h.meta.en;
      const sub = [catLbl, (ta ? (it.areaTa || it.area || it.areaEn) : (it.areaEn || it.area || it.areaTa)) || '', it.phone || ''].filter(Boolean).join(' • ');
      return `
        <button type="button" class="p1-dir-ex-hit" data-open-esvc="${h.key}">
          <div>
            <div class="p1-dir-ex-hit-name">${escapeHtml(title)}</div>
            <div class="p1-dir-ex-hit-meta">${escapeHtml(sub)}</div>
          </div>
          <span class="p1-dir-ex-hit-go">${ta ? 'திற' : 'Open'}</span>
        </button>
      `;
    }).join('');

    resBox.querySelectorAll('[data-open-esvc]').forEach(btn => {
      btn.addEventListener('click', () => openExtraServiceView(btn.getAttribute('data-open-esvc')));
    });
  }

  function updateDirectoryExtraStripTexts() {
    const bar = document.getElementById('p1DirExtraBar');
    if (!bar) return;
    const ta = isTamilMode();
    const head = document.getElementById('p1DirExHeadTitle');
    const nextHead = ta ? '✨ சிறப்பு ஊர் சேவைகள் (6)' : '✨ Special Town Services (6)';
    if (head && head.textContent !== nextHead) head.textContent = nextHead;

    EXTRA_SVC_KEYS.forEach(key => {
      const meta = EXTRA_SVC_META[key];
      const lbl = document.querySelector(`#p1DirChip_${key} .p1-dir-ex-lbl`);
      const cnt = document.querySelector(`#p1DirChip_${key} .p1-dir-ex-cnt`);
      const nextLbl = ta ? meta.ta : meta.en;
      if (lbl && lbl.textContent !== nextLbl) lbl.textContent = nextLbl;
      if (cnt) {
        const n = Array.isArray(extraSvcData[key]) ? extraSvcData[key].length : 0;
        const cntTxt = n > 0 ? String(n) : (ta ? 'புதியது' : 'New');
        if (cnt.textContent !== cntTxt) cnt.textContent = cntTxt;
      }
    });
  }

  function ensureDirectoryExtraStrip() {
    const dirContainer = findDirectoryContainer();
    if (!dirContainer) {
      updateDirectoryExtraStripTexts();
      return;
    }

    let bar = document.getElementById('p1DirExtraBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'p1DirExtraBar';
      bar.innerHTML = `
        <div class="p1-dir-ex-head">
          <span id="p1DirExHeadTitle">✨ சிறப்பு ஊர் சேவைகள் (6)</span>
        </div>
        <div class="p1-dir-ex-grid">
          ${EXTRA_SVC_KEYS.map(key => {
            const meta = EXTRA_SVC_META[key];
            return `
              <button type="button" id="p1DirChip_${key}" class="p1-dir-ex-chip" data-dir-esvc="${key}">
                <span class="p1-dir-ex-ico">${getScopedServiceSvg(key, 'dir')}</span>
                <span class="p1-dir-ex-lbl">${isTamilMode() ? meta.ta : meta.en}</span>
                <span class="p1-dir-ex-cnt">New</span>
              </button>
            `;
          }).join('')}
        </div>
        <div id="p1DirExtraResults" class="p1-dir-ex-results" style="display:none;"></div>
      `;

      bar.querySelectorAll('[data-dir-esvc]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openExtraServiceView(btn.getAttribute('data-dir-esvc'));
        });
      });
    }

    // Place cleanly right below the directory search bar if found, else near top of directory container
    const searchInput = dirContainer.querySelector('input[type="search"], input[type="text"]');
    if (searchInput && !searchInput.dataset.p1DirHooked) {
      searchInput.dataset.p1DirHooked = '1';
      searchInput.addEventListener('input', () => renderDirExtraMatches(searchInput.value));
    }

    if (!dirContainer.contains(bar)) {
      const searchWrap = searchInput ? (searchInput.closest('.search-wrap, .search-box, .input-wrap, div') || searchInput) : null;
      if (searchWrap && searchWrap.parentElement === dirContainer) {
        searchWrap.insertAdjacentElement('afterend', bar);
      } else {
        dirContainer.insertBefore(bar, dirContainer.firstChild);
      }
    }

    updateDirectoryExtraStripTexts();
  }


  // --- u24: Hide Printer Button under 3D Clay v15 Bar ---
  function hidePrinterButton() {
    document.querySelectorAll('button, a, [role="button"]').forEach(el => {
      if (el.closest('#p1SettingsView') || el.closest('#p1IslamicReaderView') || el.closest('#p1ExtraSvcView')) return;
      const txt = (el.textContent || '').trim();
      const meta = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('onclick') || '')).toLowerCase();
      if (txt.includes('🖨') || /\bprint\b|printer|window\.print/.test(meta)) {
        el.classList.add('p1-printer-hidden');
      }
    });
  }

  // --- u24: Quran & Hadith 2-Tile Bar above Islamic Calendar (Hijri) + Offline Reader ---
  let activeIslamicReaderMode = null;

  const P1_QURAN_SVG = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M10 18C18 14 26 15 32 20C38 15 46 14 54 18V46C46 42 38 43 32 48C26 43 18 42 10 46V18Z" fill="#ffffff"/>
    <path d="M32 20V48" stroke="#0f766e" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M16 25H26M16 31H26M16 37H24M38 25H48M38 31H48M38 37H46" stroke="#10b981" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M22 50L32 45L42 50L46 56H18L22 50Z" fill="#fde047"/>
  </svg>`;

  const P1_HADITH_SVG = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="14" y="10" width="36" height="44" rx="8" fill="#ffffff"/>
    <path d="M22 10V54" stroke="#6366f1" stroke-width="2.5"/>
    <path d="M28 22H43M28 29H43M28 36H39" stroke="#3b82f6" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="38" cy="45" r="5" fill="#fbbf24"/>
  </svg>`;

  const P1_QURAN_ITEMS = [
    {
      titleTa: '1. ஸூரத்துல் ஃபாத்திஹா (Al-Fatiha)',
      titleEn: '1. Surah Al-Fatiha (The Opening)',
      ref: '1:1–7',
      ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
      ta: 'அளவற்ற அருளாளனும், நிகரற்ற அன்புடையோனுமாகிய அல்லாஹ்வின் பெயரால். அகிலங்களின் இறைவனான அல்லாஹ்வுக்கே எல்லாப் புகழும். உன்னையே நாங்கள் வணங்குகிறோம்; உன்னிடமே உதவி தேடுகிறோம். எங்களை நேரான வழியில் நடத்துவாயாக.',
      en: 'In the name of Allah, the Most Gracious, the Most Merciful. All praise is due to Allah, Lord of the worlds. You alone we worship, and You alone we ask for help. Guide us to the straight path.'
    },
    {
      titleTa: '2. ஆயத்துல் குர்ஸி (Ayat al-Kursi)',
      titleEn: '2. Ayat al-Kursi (Verse of the Throne)',
      ref: '2:255',
      ar: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ',
      ta: 'அல்லாஹ் — அவனைத் தவிர வணக்கத்திற்குரிய இறைவன் யாருமில்லை. அவன் என்றென்றும் உயிரோடிருப்பவன்; அனைத்தையும் நிர்வகிப்பவன். அவனுக்குச் சிறு தூக்கமோ, ஆழ்ந்த உறக்கமோ ஏற்படாது. வானங்களிலும் பூமியிலும் உள்ளவை அனைத்தும் அவனுக்கே உரியன.',
      en: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth.'
    },
    {
      titleTa: '3. ஸூரத்துல் இக்லாஸ் (Al-Ikhlas)',
      titleEn: '3. Surah Al-Ikhlas (Sincerity)',
      ref: '112:1–4',
      ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
      ta: 'நபியே! கூறுவீராக: அவன் அல்லாஹ் ஒருவனே. அல்லாஹ் எவரிடமும் தேவையற்றவன். அவன் யாரையும் பெறவில்லை; யாராலும் பெறப்படவும் இல்லை. அவனுக்கு நிகராக எவருமில்லை.',
      en: 'Say, He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent.'
    },
    {
      titleTa: '4. ஸூரத்துல் ஃபலக் (Al-Falaq)',
      titleEn: '4. Surah Al-Falaq (The Daybreak)',
      ref: '113:1–5',
      ar: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      ta: 'அதிகாலையின் இறைவனிடம் நான் பாதுகாப்புத் தேடுகிறேன் — அவன் படைத்தவற்றின் தீங்கிலிருந்தும், இருள் சூழும் இரவின் தீங்கிலிருந்தும், பொறாமைக்காரன் பொறாமைப்படும்போது ஏற்படும் தீங்கிலிருந்தும்.',
      en: 'Say, I seek refuge in the Lord of daybreak from the evil of that which He created, from the evil of darkness when it settles, and from the evil of an envier when he envies.'
    },
    {
      titleTa: '5. ஸூரத்துன் நாஸ் (An-Nas)',
      titleEn: '5. Surah An-Nas (Mankind)',
      ref: '114:1–6',
      ar: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
      ta: 'மனிதர்களின் இறைவனிடமும், மனிதர்களின் அரசனிடமும், மனிதர்களின் வணக்கத்திற்குரியவனிடமும், மனிதர்களின் உள்ளங்களில் தீய எண்ணங்களைப் போடும் ஷைத்தானின் தீங்கிலிருந்தும் நான் பாதுகாப்புத் தேடுகிறேன்.',
      en: 'Say, I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the breasts of mankind.'
    },
    {
      titleTa: '6. ஸூரத்துல் அஸ்ர் (Al-Asr)',
      titleEn: '6. Surah Al-Asr (Time)',
      ref: '103:1–3',
      ar: 'وَالْعَصْرِ ۝ إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
      ta: 'காலத்தின் மீது சத்தியமாக! நிச்சயமாக மனிதன் நஷ்டத்தில் இருக்கிறான் — இறைநம்பிக்கை கொண்டு, நற்செயல்கள் புரிந்து, சத்தியத்தையும் பொறுமையையும் ஒருவருக்கொருவர் அறிவுறுத்திக்கொண்டவர்களைத் தவிர.',
      en: 'By time, indeed mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.'
    }
  ];

  const P1_HADITH_ITEMS = [
    {
      titleTa: '1. செயல்கள் அனைத்தும் எண்ணத்தைப் பொறுத்தே',
      titleEn: '1. Actions Are Judged by Intentions',
      ref: 'Bukhari 1',
      ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
      ta: 'செயல்கள் அனைத்தும் எண்ணங்களைப் (நிய்யத்) பொறுத்தே அமைகின்றன. ஒவ்வொரு மனிதருக்கும் அவர் எண்ணியதே கிடைக்கும்.',
      en: 'Actions are judged by intentions, and every person will be rewarded according to what they intended.'
    },
    {
      titleTa: '2. தூய்மை ஈமானின் பாதி',
      titleEn: '2. Cleanliness Is Half of Faith',
      ref: 'Muslim 223',
      ar: 'الطُّهُورُ شَطْرُ الإِيمَانِ',
      ta: 'தூய்மை என்பது இறைநம்பிக்கையின் (ஈமானின்) பாதியாகும்.',
      en: 'Purity (cleanliness) is half of faith.'
    },
    {
      titleTa: '3. புன்னகையும் ஒரு தர்மம்',
      titleEn: '3. Smiling Is Charity',
      ref: 'Tirmidhi 1956',
      ar: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
      ta: 'உங்கள் சகோதரரைப் பார்த்து நீங்கள் புன்னகைப்பது கூட உங்களுக்கு ஒரு தர்மமாகும் (ஸதகா).',
      en: 'Your smiling in the face of your brother is an act of charity.'
    },
    {
      titleTa: '4. நல்ல வார்த்தையும் தர்மமே',
      titleEn: '4. A Good Word Is Charity',
      ref: 'Bukhari 2989',
      ar: 'وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',
      ta: 'இனிமையான நல்ல வார்த்தை பேசுவதும் ஒரு தர்மமாகும்.',
      en: 'And a good word is charity.'
    },
    {
      titleTa: '5. இரக்கம் காட்டுபவர்களுக்கு இறைவன் இரக்கம் காட்டுவான்',
      titleEn: '5. Show Mercy to Be Shown Mercy',
      ref: 'Tirmidhi 1924',
      ar: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَنُ، ارْحَمُوا مَنْ فِي الأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ',
      ta: 'பூமியில் உள்ளவர்களிடம் நீங்கள் கருணை காட்டுங்கள்; வானத்தில் உள்ள (அல்லாஹ்) உங்களுக்குக் கருணை காட்டுவான்.',
      en: 'Those who are merciful will be shown mercy by the Most Merciful. Be merciful to those on the earth and the One in the heavens will have mercy upon you.'
    },
    {
      titleTa: '6. மனிதர்களில் சிறந்தவர்',
      titleEn: '6. The Best of People',
      ref: 'Al-Mu\'jam Al-Awsat',
      ar: 'خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ',
      ta: 'மனிதர்களில் மிகவும் சிறந்தவர், பிற மனிதர்களுக்கு அதிகம் பயனளிப்பவரே ஆவார்.',
      en: 'The best of people are those who are most beneficial to people.'
    }
  ];

  function p1IsCardHeaderSubElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const idCls = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
    return /(head|header|title|top|icon|badge|lbl|label)/.test(idCls);
  }

  function p1WalkUpToOuterCard(headingEl, mustNotContainRe) {
    let cur = headingEl ? headingEl.parentElement : null;
    let best = null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur.id === 'p1SettingsView' || cur.id === 'p1IslamicTopTiles' || cur.id === 'p1HijriProRoot' || cur.id === 'p1FestProRoot') break;
      const txt = (cur.textContent || '');
      if (mustNotContainRe && mustNotContainRe.test(txt)) {
        break; // Reached the multi-card Town page wrapper — stop before it!
      }
      if (!p1IsCardHeaderSubElement(cur)) {
        const cls = (typeof cur.className === 'string' ? cur.className : '').toLowerCase();
        const tag = cur.tagName;
        const looksLikeCard =
          tag === 'SECTION' ||
          tag === 'ARTICLE' ||
          /\b(?:card|clay-card|tool-card|panel|box)\b/.test(cls) ||
          (cls.includes('card') && !p1IsCardHeaderSubElement(cur)) ||
          cur.children.length >= 2;
        if (looksLikeCard) {
          best = cur;
          // If this container already wraps both the header and body siblings, we found the true outer card
          if (cur.children.length >= 2 && txt.length > 80) {
            return cur;
          }
        }
      }
      cur = cur.parentElement;
    }
    return best;
  }

  function findIslamicCalendarCard() {
    const byId = document.getElementById('tool-hijri');
    if (byId && !byId.closest('#p1SettingsView') && !p1IsCardHeaderSubElement(byId)) return byId;

    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, span')).filter(el => {
      if (el.closest('#p1SettingsView, #p1IslamicTopTiles, #p1IslamicReaderView, #p1HijriProRoot')) return false;
      if (el.children.length > 2) return false;
      const t = (el.textContent || '').trim();
      if (!t || t.length > 60) return false;
      return /(islamic\s*calendar\s*\(hijri\)|இஸ்லாமிய\s*காலண்டர்)/i.test(t);
    });
    for (const h of headings) {
      const card = p1WalkUpToOuterCard(h, /(islamic\s*festivals|holy\s*days|இஸ்லாமிய\s*பண்டிகை|zakat\s*calculator|ஜகாத்)/i);
      if (card && card.parentElement && card.id !== 'p1IslamicTopTiles') return card;
    }
    return null;
  }

  function updateIslamicTopTilesLang() {
    const wrap = document.getElementById('p1IslamicTopTiles');
    if (!wrap) return;
    const ta = isTamilMode();
    const qt = document.getElementById('p1IslTileQuranTitle');
    const qs = document.getElementById('p1IslTileQuranSub');
    const ht = document.getElementById('p1IslTileHadithTitle');
    const hs = document.getElementById('p1IslTileHadithSub');
    const qtVal = ta ? 'குர்ஆன்' : 'Quran';
    const qsVal = ta ? 'அரபி & தமிழ் பொருள்' : 'Arabic & Meaning';
    const htVal = ta ? 'ஹதீஸ்' : 'Hadith';
    const hsVal = ta ? 'நபிமொழிகள் & விளக்கம்' : 'Sahih Sayings';
    if (qt && qt.textContent !== qtVal) qt.textContent = qtVal;
    if (qs && qs.textContent !== qsVal) qs.textContent = qsVal;
    if (ht && ht.textContent !== htVal) ht.textContent = htVal;
    if (hs && hs.textContent !== hsVal) hs.textContent = hsVal;
  }

  function ensureIslamicTopTiles() {
    const calCard = findIslamicCalendarCard();
    if (!calCard || !calCard.parentElement) {
      updateIslamicTopTilesLang();
      return;
    }

    let wrap = document.getElementById('p1IslamicTopTiles');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'p1IslamicTopTiles';
      wrap.innerHTML = `
        <button type="button" id="p1IslBtnQuran" class="p1-isl-tile">
          <span class="p1-isl-tile-ico quran">${P1_QURAN_SVG}</span>
          <span id="p1IslTileQuranTitle" class="p1-isl-tile-title">குர்ஆன்</span>
          <span id="p1IslTileQuranSub" class="p1-isl-tile-sub">அரபி & தமிழ் பொருள்</span>
        </button>
        <button type="button" id="p1IslBtnHadith" class="p1-isl-tile">
          <span class="p1-isl-tile-ico hadith">${P1_HADITH_SVG}</span>
          <span id="p1IslTileHadithTitle" class="p1-isl-tile-title">ஹதீஸ்</span>
          <span id="p1IslTileHadithSub" class="p1-isl-tile-sub">நபிமொழிகள் & விளக்கம்</span>
        </button>
      `;
      wrap.querySelector('#p1IslBtnQuran').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openIslamicReader('quran');
      });
      wrap.querySelector('#p1IslBtnHadith').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openIslamicReader('hadith');
      });
    }

    if (calCard.previousElementSibling !== wrap) {
      calCard.insertAdjacentElement('beforebegin', wrap);
    }
    updateIslamicTopTilesLang();
  }

  function ensureIslamicReaderView() {
    if (document.getElementById('p1IslamicReaderView')) return;
    const view = document.createElement('section');
    view.id = 'p1IslamicReaderView';
    view.setAttribute('aria-label', 'Quran and Hadith');
    view.innerHTML = `
      <div class="p1-ir-shell">
        <div id="p1IrHeader" class="p1-ir-header quran">
          <div class="p1-esvc-head-left">
            <span id="p1IrHeadIco" class="p1-esvc-head-ico"></span>
            <div>
              <div id="p1IrTitle" class="p1-esvc-title"></div>
              <div id="p1IrSub" class="p1-esvc-sub"></div>
            </div>
          </div>
          <button type="button" id="p1IrCloseBtn" class="p1-esvc-close" aria-label="Close">✕</button>
        </div>
        <div class="p1-esvc-search-wrap">
          <input id="p1IrSearch" class="p1-esvc-search" type="search" placeholder="" />
        </div>
        <div id="p1IrList"></div>
        <a id="p1IrExtLink" class="p1-ir-ext-link" target="_blank" rel="noopener" href="#"></a>
      </div>
    `;
    document.body.appendChild(view);

    document.getElementById('p1IrCloseBtn').addEventListener('click', closeIslamicReader);
    document.getElementById('p1IrSearch').addEventListener('input', renderIslamicReaderList);
  }

  function renderIslamicReaderList() {
    if (!activeIslamicReaderMode) return;
    const ta = isTamilMode();
    const isQ = activeIslamicReaderMode === 'quran';
    const items = isQ ? P1_QURAN_ITEMS : P1_HADITH_ITEMS;
    const q = ((document.getElementById('p1IrSearch') || {}).value || '').trim().toLowerCase();

    const filtered = items.filter(it => {
      if (!q) return true;
      return `${it.titleTa} ${it.titleEn} ${it.ref} ${it.ta} ${it.en} ${it.ar}`.toLowerCase().includes(q);
    });

    const listEl = document.getElementById('p1IrList');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="p1-esvc-empty"><div class="p1-esvc-empty-title">${ta ? 'பொருந்தும் முடிவுகள் இல்லை' : 'No matching results'}</div></div>`;
      return;
    }

    listEl.innerHTML = filtered.map(it => `
      <div class="p1-ir-card">
        <div class="p1-ir-card-top">
          <div class="p1-ir-card-title">${escapeHtml(ta ? it.titleTa : it.titleEn)}</div>
          <span class="p1-ir-card-ref">${escapeHtml(it.ref)}</span>
        </div>
        <div class="p1-ir-arabic">${escapeHtml(it.ar)}</div>
        <div class="p1-ir-meaning">${escapeHtml(ta ? it.ta : it.en)}</div>
      </div>
    `).join('');
  }

  function openIslamicReader(mode) {
    closeSettings(false);
    closeExtraServiceView();
    ensureIslamicReaderView();
    activeIslamicReaderMode = mode;
    const ta = isTamilMode();
    const isQ = mode === 'quran';

    const hdr = document.getElementById('p1IrHeader');
    hdr.className = `p1-ir-header ${mode}`;
    document.getElementById('p1IrHeadIco').innerHTML = isQ ? P1_QURAN_SVG : P1_HADITH_SVG;
    document.getElementById('p1IrTitle').textContent = isQ ? (ta ? 'திருக்குர்ஆன் (Quran)' : 'Holy Quran') : (ta ? 'நபிமொழிகள் (Hadith)' : 'Sahih Hadith');
    document.getElementById('p1IrSub').textContent = isQ
      ? (ta ? 'முக்கிய அத்தியாயங்கள் • அரபி & தமிழ் பொருள்' : 'Essential Surahs • Arabic & Translation')
      : (ta ? 'தினசரி ஸஹீஹ் ஹதீஸ்கள் • அரபி & தமிழ்' : 'Daily Authentic Hadiths • Arabic & Translation');

    const search = document.getElementById('p1IrSearch');
    search.value = '';
    search.placeholder = isQ
      ? (ta ? 'ஸூரா / வசனம் தேடு...' : 'Search Surah / Ayah...')
      : (ta ? 'ஹதீஸ் / தலைப்பு தேடு...' : 'Search Hadith / Topic...');

    const ext = document.getElementById('p1IrExtLink');
    if (isQ) {
      ext.href = 'https://quranenc.com/en/browse/tamil_baqavi';
      ext.textContent = ta ? '📖 முழு திருக்குர்ஆன் (QuranEnc தமிழ்)' : '📖 Read Full Quran (QuranEnc Tamil)';
    } else {
      ext.href = 'https://hadeethenc.com/ta';
      ext.textContent = ta ? '📚 முழு ஹதீஸ் தொகுப்பு (HadeethEnc தமிழ்)' : '📚 Browse Full Hadith (HadeethEnc Tamil)';
    }

    renderIslamicReaderList();
    const irView = document.getElementById('p1IslamicReaderView'); irView.classList.add('open'); irView.scrollTop = 0;
  }

  function closeIslamicReader() {
    activeIslamicReaderMode = null;
    const view = document.getElementById('p1IslamicReaderView');
    if (view) view.classList.remove('open');
  }


  // --- u28: Verified Zero-Bug 3D Clay Hijri Calendar + Moon Adjust (-1 / 0 / +1) + 3D Clay Festivals ---
  const P1_HIJRI_MONTHS_EN = [
    '', 'Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani",
    'Jumada al-Ula', 'Jumada al-Thani', 'Rajab', "Sha'ban",
    'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'
  ];
  const P1_HIJRI_MONTHS_TA = [
    '', 'முஹர்ரம்', 'ஸஃபர்', 'ரபீஉல் அவ்வல்', 'ரபீஉல் ஆகிர்',
    'ஜுமாதல் ஊலா', 'ஜுமாதல் ஆகிரா', 'ரஜப்', 'ஷஅபான்',
    'ரமலான்', 'ஷவ்வால்', 'துல்கஅதா', 'துல்ஹஜ்'
  ];
  const P1_GREG_MONTHS_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const P1_GREG_MONTHS_TA = ['ஜன','பிப்','மார்','ஏப்','மே','ஜூன்','ஜூலை','ஆக','செப்','அக்','நவ','டிச'];

  const P1_HOLY_DAYS = [
    { m: 1, d: 1, ico: '🌙', ta: 'இஸ்லாமியப் புத்தாண்டு', en: 'Islamic New Year', descTa: '1 முஹர்ரம் — ஹிஜ்ரி புத்தாண்டு தொடக்கம்', descEn: '1st Muharram — Beginning of Hijri Year' },
    { m: 1, d: 10, ico: '✨', ta: 'ஆஷூரா நாள்', en: 'Day of Ashura', descTa: '10 முஹர்ரம் — ஆஷூரா நோன்பு நாள்', descEn: '10th Muharram — Day of Fasting & Reflection' },
    { m: 3, d: 12, ico: '🕌', ta: 'மீலாதுன் நபி', en: 'Mawlid al-Nabi', descTa: '12 ரபீஉல் அவ்வல் — நபிகள் நாயகம் ﷺ பிறந்த நாள்', descEn: "12th Rabi' al-Awwal — Birth of Prophet ﷺ" },
    { m: 7, d: 27, ico: '✨', ta: 'இஸ்ரா & மிஅராஜ்', en: "Isra & Mi'raj", descTa: '27 ரஜப் — விண்ணுலகப் பயணம்', descEn: '27th Rajab — Night Journey' },
    { m: 8, d: 15, ico: '🌟', ta: 'ஷபே பராஅத் (பராஅத் இரவு)', en: "Laylat al-Bara'ah (Mid-Sha'ban)", descTa: '15 ஷஅபான் — பாவமன்னிப்பு இரவு', descEn: "15th Sha'ban — Night of Forgiveness" },
    { m: 9, d: 1, ico: '🌙', ta: 'ரமலான் ஆரம்பம்', en: 'Start of Ramadan', descTa: 'புனித நோன்பு மாதத்தின் ஆரம்பம்', descEn: 'Beginning of blessed fasting month' },
    { m: 9, d: 27, ico: '✨', ta: 'லைலத்துல் கத்ர் (27-ஆம் இரவு)', en: 'Laylat al-Qadr (27th Night)', descTa: 'ஆயிரம் மாதங்களை விடச் சிறந்த இரவு', descEn: 'Night of Power — Better than 1,000 months' },
    { m: 10, d: 1, ico: '🎉', ta: 'நோன்புப் பெருநாள் (ஈதுல் ஃபித்ர்)', en: 'Eid al-Fitr', descTa: '1 ஷவ்வால் — ரமலான் பெருநாள்', descEn: '1st Shawwal — Festival of Breaking the Fast' },
    { m: 12, d: 9, ico: '🤲', ta: 'அரஃபா நாள்', en: 'Day of Arafah', descTa: '9 துல்ஹஜ் — புனித ஹஜ் & அரஃபா நோன்பு', descEn: '9th Dhu al-Hijjah — Day of Arafah' },
    { m: 12, d: 10, ico: '🕌', ta: 'ஹஜ் பெருநாள் (ஈதுல் அள்ஹா)', en: 'Eid al-Adha', descTa: '10 துல்ஹஜ் — தியாகத் திருநாள் (பக்ரீத்)', descEn: '10th Dhu al-Hijjah — Festival of Sacrifice' }
  ];

  let p1HijriAdjMem = null;
  let p1HijriViewYear = null;
  let p1HijriViewMonth = null;
  let p1HijriLastRenderSig = '';
  let p1FestFilterMode = 'upcoming';
  let p1FestLastSig = '';

  function p1GregToJd(y, m, d) {
    let yy = y, mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    const A = Math.floor(yy / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524;
  }

  function p1JdToGreg(jd) {
    const Z = jd;
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    const A = Z + 1 + alpha - Math.floor(alpha / 4);
    const B = A + 1524;
    const C = Math.floor((B - 122.1) / 365.25);
    const D = Math.floor(365.25 * C);
    const E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E);
    const month = E < 14 ? E - 1 : E - 13;
    const year = month > 2 ? C - 4716 : C - 4715;
    return { y: year, m: month, d: day, dow: (jd + 1) % 7 };
  }

  function p1JdToHijri(jd) {
    let l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    const j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719)) + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238));
    l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    const hm = Math.floor((24 * l) / 709);
    const hd = l - Math.floor((709 * hm) / 24);
    const hy = 30 * n + j - 30;
    return { y: hy, m: hm, d: hd };
  }

  function p1HijriToJd(y, m, d) {
    return Math.floor((11 * y + 3) / 30) + 354 * y + 30 * m - Math.floor((m - 1) / 2) + d + 1948440 - 385;
  }

  function p1HijriMonthLen(y, m) {
    if (m < 12) return p1HijriToJd(y, m + 1, 1) - p1HijriToJd(y, m, 1);
    return p1HijriToJd(y + 1, 1, 1) - p1HijriToJd(y, 12, 1);
  }

  function p1ClampAdj(v) {
    const n = parseInt(String(v).trim(), 10);
    if (isNaN(n)) return 0;
    return n < -1 ? -1 : (n > 1 ? 1 : n);
  }

  function p1GetHijriAdj() {
    if (p1HijriAdjMem === -1 || p1HijriAdjMem === 0 || p1HijriAdjMem === 1) {
      return p1HijriAdjMem;
    }
    try {
      const raw = localStorage.getItem(HIJRI_ADJ_KEY);
      if (raw !== null && raw !== '') {
        p1HijriAdjMem = p1ClampAdj(raw);
        return p1HijriAdjMem;
      }
    } catch (e) {}
    p1HijriAdjMem = 0;
    return 0;
  }

  function p1SetHijriAdj(val) {
    const clean = p1ClampAdj(val);
    p1HijriAdjMem = clean;
    try { localStorage.setItem(HIJRI_ADJ_KEY, String(clean)); } catch (e) {}
    const now = new Date();
    const todayJd = p1GregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const hToday = p1JdToHijri(todayJd + clean);
    p1HijriViewYear = hToday.y;
    p1HijriViewMonth = hToday.m;
    p1HijriLastRenderSig = '';
    p1FestLastSig = '';
    renderHijriCalendarPro(true);
    renderFestivalsPro(true);

    const ta = isTamilMode();
    const mName = ta ? P1_HIJRI_MONTHS_TA[hToday.m] : P1_HIJRI_MONTHS_EN[hToday.m];
    const adjTxt = clean > 0 ? `+${clean}` : String(clean);
    showToast(ta
      ? `🌙 பிறை திருத்தம்: ${adjTxt} (${hToday.d} ${mName} ${hToday.y})`
      : `🌙 Moon Adjust: ${adjTxt} (${hToday.d} ${mName} ${hToday.y} AH)`);
  }

  function p1FmtGregShort(g, ta) {
    const mn = ta ? P1_GREG_MONTHS_TA[g.m - 1] : P1_GREG_MONTHS_EN[g.m - 1];
    return `${g.d} ${mn}`;
  }

  function p1FmtGregFull(g, ta) {
    const mn = ta ? P1_GREG_MONTHS_TA[g.m - 1] : P1_GREG_MONTHS_EN[g.m - 1];
    return `${g.d} ${mn} ${g.y}`;
  }

  function p1FindHolyDay(hm, hd) {
    return P1_HOLY_DAYS.find(x => x.m === hm && x.d === hd) || null;
  }

  function findFestivalsCard() {
    const byId = document.getElementById('tool-festivals');
    if (byId && !byId.closest('#p1SettingsView') && !p1IsCardHeaderSubElement(byId)) return byId;

    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, span')).filter(el => {
      if (el.closest('#p1SettingsView, #p1IslamicTopTiles, #p1IslamicReaderView, #p1HijriProRoot, #p1FestProRoot')) return false;
      if (el.children.length > 2) return false;
      const t = (el.textContent || '').trim();
      if (!t || t.length > 70) return false;
      return /(islamic\s*festivals|holy\s*days|இஸ்லாமிய\s*பண்டிகை|புனித\s*நாட்கள்)/i.test(t);
    });
    for (const h of headings) {
      const card = p1WalkUpToOuterCard(h, /(islamic\s*calendar\s*\(hijri\)|இஸ்லாமிய\s*காலண்டர்|zakat\s*calculator|ஜகாத்)/i);
      if (card && card.parentElement && card.id !== 'p1HijriProRoot' && !card.querySelector('#p1HijriProRoot')) {
        return card;
      }
    }
    return null;
  }

  function renderHijriCalendarPro(force = false) {
    const calCard = findIslamicCalendarCard();
    if (!calCard) return;

    const now = new Date();
    const todayJd = p1GregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const adj = p1GetHijriAdj();
    const hToday = p1JdToHijri(todayJd + adj);
    const gToday = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };

    if (p1HijriViewYear === null || p1HijriViewMonth === null) {
      p1HijriViewYear = hToday.y;
      p1HijriViewMonth = hToday.m;
    }

    const ta = isTamilMode();
    const sig = `${todayJd}|${adj}|${p1HijriViewYear}|${p1HijriViewMonth}|${ta ? 'ta' : 'en'}`;

    const kids = Array.from(calCard.children);
    const headEl = kids.find(ch => {
      if (ch.id === 'p1HijriProRoot') return false;
      const t = (ch.textContent || '').trim();
      return t.length > 0 && t.length < 75 && /(islamic\s*calendar|இஸ்லாமிய\s*காலண்டர்)/i.test(t);
    }) || kids.find(ch => ch.id !== 'p1HijriProRoot');

    kids.forEach(ch => {
      if (ch !== headEl && ch.id !== 'p1HijriProRoot' && ch.id !== 'p1IslamicTopTiles') {
        if (!ch.classList.contains('p1-hj-orig-hidden')) ch.classList.add('p1-hj-orig-hidden');
        if (ch.style.display !== 'none') ch.style.setProperty('display', 'none', 'important');
      }
    });

    let root = document.getElementById('p1HijriProRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'p1HijriProRoot';
      if (headEl && headEl.parentElement === calCard) headEl.insertAdjacentElement('afterend', root);
      else calCard.appendChild(root);
      force = true;
    } else if (root.parentElement !== calCard) {
      if (headEl && headEl.parentElement === calCard) headEl.insertAdjacentElement('afterend', root);
      else calCard.appendChild(root);
      force = true;
    }

    // Attach ONE persistent delegated click listener on #p1HijriProRoot (never lost on re-render!)
    if (!root.dataset.p1HjBound) {
      root.dataset.p1HjBound = '1';
      root.addEventListener('click', (e) => {
        const adjBtn = (p1TargetEl(e) ? p1TargetEl(e).closest('[data-p1-adj]') : null);
        if (adjBtn) {
          e.preventDefault();
          e.stopPropagation();
          if (window.P1Sound) window.P1Sound.playSoftClick();
          p1SetHijriAdj(adjBtn.getAttribute('data-p1-adj'));
          return;
        }
        const navBtn = (p1TargetEl(e) ? p1TargetEl(e).closest('#p1HjPrevBtn, #p1HjNextBtn, #p1HjTodayBtn') : null);
        if (navBtn) {
          e.preventDefault();
          e.stopPropagation();
          if (window.P1Sound) window.P1Sound.playSoftClick();
          if (navBtn.id === 'p1HjPrevBtn') {
            p1HijriViewMonth -= 1;
            if (p1HijriViewMonth < 1) { p1HijriViewMonth = 12; p1HijriViewYear -= 1; }
          } else if (navBtn.id === 'p1HjNextBtn') {
            p1HijriViewMonth += 1;
            if (p1HijriViewMonth > 12) { p1HijriViewMonth = 1; p1HijriViewYear += 1; }
          } else {
            const n = new Date();
            const tJd = p1GregToJd(n.getFullYear(), n.getMonth() + 1, n.getDate());
            const curH = p1JdToHijri(tJd + p1GetHijriAdj());
            p1HijriViewYear = curH.y;
            p1HijriViewMonth = curH.m;
          }
          renderHijriCalendarPro(true);
          return;
        }
        const cell = (p1TargetEl(e) ? p1TargetEl(e).closest('[data-hj-d]') : null);
        if (cell) {
          e.preventDefault();
          e.stopPropagation();
          if (window.P1Sound) window.P1Sound.playSoftClick();
          const dNum = parseInt(cell.getAttribute('data-hj-d'), 10);
          const jdNum = parseInt(cell.getAttribute('data-hj-jd'), 10);
          const g = p1JdToGreg(jdNum);
          const isTa = isTamilMode();
          const mNm = isTa ? P1_HIJRI_MONTHS_TA[p1HijriViewMonth] : P1_HIJRI_MONTHS_EN[p1HijriViewMonth];
          const era = isTa ? 'ஹிஜ்ரி' : 'AH';
          const holy = p1FindHolyDay(p1HijriViewMonth, dNum);
          const holySuffix = holy ? ` • ⭐ ${isTa ? holy.ta : holy.en}` : '';
          showToast(`${dNum} ${mNm} ${p1HijriViewYear} ${era} · ${p1FmtGregFull(g, isTa)}${holySuffix}`);
        }
      });
    }

    if (!force && p1HijriLastRenderSig === sig && root.children.length > 0) return;
    p1HijriLastRenderSig = sig;

    const mTodayName = ta ? P1_HIJRI_MONTHS_TA[hToday.m] : P1_HIJRI_MONTHS_EN[hToday.m];
    const mViewName = ta ? P1_HIJRI_MONTHS_TA[p1HijriViewMonth] : P1_HIJRI_MONTHS_EN[p1HijriViewMonth];
    const eraLbl = ta ? 'ஹிஜ்ரி' : 'AH';
    const wkLabels = ta ? ['ஞா','தி','செ','பு','வி','வெ','ச'] : ['Su','Mo','Tu','We','Th','Fr','Sa'];
    const adjBadgeTxt = adj > 0 ? `+${adj}` : String(adj);

    const firstJd = p1HijriToJd(p1HijriViewYear, p1HijriViewMonth, 1) - adj;
    const firstGreg = p1JdToGreg(firstJd);
    const startDow = firstGreg.dow;
    const daysInMonth = p1HijriMonthLen(p1HijriViewYear, p1HijriViewMonth);

    let cellsHtml = '';
    for (let i = 0; i < startDow; i++) {
      cellsHtml += '<div class="p1-hj-cell empty" aria-hidden="true"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cellJd = firstJd + (d - 1);
      const g = p1JdToGreg(cellJd);
      const isToday = (cellJd === todayJd);
      const isFri = (g.dow === 5);
      const holy = p1FindHolyDay(p1HijriViewMonth, d);
      const cls = ['p1-hj-cell', isFri ? 'fri' : '', isToday ? 'today' : ''].filter(Boolean).join(' ');
      cellsHtml += `
        <button type="button" class="${cls}" data-hj-d="${d}" data-hj-jd="${cellJd}">
          ${holy ? '<span class="p1-hj-holy-dot" aria-hidden="true"></span>' : ''}
          <span class="p1-hj-day">${d}</span>
          <span class="p1-hj-greg">${escapeHtml(p1FmtGregShort(g, ta))}</span>
        </button>
      `;
    }

    root.innerHTML = `
      <div class="p1-hj-hero">
        <div class="p1-hj-hero-left">
          <div class="p1-hj-today-title">${hToday.d} ${escapeHtml(mTodayName)} ${hToday.y} ${eraLbl}</div>
          <div class="p1-hj-today-greg">${escapeHtml(p1FmtGregFull(gToday, ta))}</div>
        </div>
        <div class="p1-hj-adj-wrap">
          <div class="p1-hj-adj-lbl">${ta ? 'பிறை திருத்தம்' : 'Moon Adjust'}: ${adjBadgeTxt}</div>
          <div class="p1-hj-adj-track" role="group" aria-label="Moon Adjust">
            <button type="button" class="p1-hj-adj-btn${adj === -1 ? ' active' : ''}" data-p1-adj="-1">-1</button>
            <button type="button" class="p1-hj-adj-btn${adj === 0 ? ' active' : ''}" data-p1-adj="0">0</button>
            <button type="button" class="p1-hj-adj-btn${adj === 1 ? ' active' : ''}" data-p1-adj="1">+1</button>
          </div>
        </div>
      </div>

      <div class="p1-hj-nav">
        <button type="button" id="p1HjPrevBtn" class="p1-hj-nav-btn" aria-label="Previous Month">◀</button>
        <div class="p1-hj-nav-title">${escapeHtml(mViewName)} ${p1HijriViewYear} ${eraLbl}</div>
        <div class="p1-hj-nav-right">
          <button type="button" id="p1HjTodayBtn" class="p1-hj-today-btn">${ta ? 'இன்று' : 'Today'}</button>
          <button type="button" id="p1HjNextBtn" class="p1-hj-nav-btn" aria-label="Next Month">▶</button>
        </div>
      </div>

      <div class="p1-hj-wk">
        ${wkLabels.map((w, idx) => `<span class="${idx === 5 ? 'fri' : ''}">${w}</span>`).join('')}
      </div>

      <div class="p1-hj-grid">${cellsHtml}</div>

      <div class="p1-hj-legend">
        <span class="p1-hj-leg-item"><span class="p1-hj-dot today"></span>${ta ? 'இன்று' : 'Today'}</span>
        <span class="p1-hj-leg-item"><span class="p1-hj-dot fri"></span>${ta ? 'ஜும்ஆ' : 'Jummah'}</span>
        <span class="p1-hj-leg-item"><span class="p1-hj-dot holy"></span>${ta ? 'புனித நாள்' : 'Holy Day'}</span>
      </div>
    `;
  }

  function renderFestivalsPro(force = false) {
    const festCard = findFestivalsCard();
    if (!festCard) return;

    if (!festCard.classList.contains('p1-fest-outer-clay')) {
      festCard.classList.add('p1-fest-outer-clay');
    }

    const now = new Date();
    const todayJd = p1GregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const adj = p1GetHijriAdj();
    const hToday = p1JdToHijri(todayJd + adj);
    const ta = isTamilMode();
    const sig = `${todayJd}|${adj}|${p1FestFilterMode}|${ta ? 'ta' : 'en'}`;

    const kids = Array.from(festCard.children);
    const headEl = kids.find(ch => {
      if (ch.id === 'p1FestProRoot') return false;
      const t = (ch.textContent || '').trim();
      return t.length > 0 && t.length < 110 && /(islamic\s*festivals|holy\s*days|இஸ்லாமிய\s*பண்டிகை|புனித\s*நாட்கள்)/i.test(t);
    }) || kids.find(ch => ch.id !== 'p1FestProRoot');

    // Hide any old Upcoming / All filter buttons (and their empty tab wrapper) inside headEl
    if (headEl) {
      headEl.querySelectorAll('button, a, [role="button"]').forEach(b => {
        const bt = (b.textContent || '').trim().toLowerCase();
        if (bt === 'upcoming' || bt === 'all' || bt === 'வரவிருப்பவை' || bt === 'அனைத்தும்') {
          if (!b.classList.contains('p1-hj-orig-hidden')) b.classList.add('p1-hj-orig-hidden');
          if (b.style.display !== 'none') b.style.setProperty('display', 'none', 'important');
          const p = b.parentElement;
          if (p && p !== headEl && p !== festCard && Array.from(p.children).every(c => c.classList.contains('p1-hj-orig-hidden'))) {
            p.classList.add('p1-hj-orig-hidden');
            p.style.setProperty('display', 'none', 'important');
          }
        }
      });
    }

    kids.forEach(ch => {
      if (ch !== headEl && ch.id !== 'p1FestProRoot') {
        if (!ch.classList.contains('p1-hj-orig-hidden')) ch.classList.add('p1-hj-orig-hidden');
        if (ch.style.display !== 'none') ch.style.setProperty('display', 'none', 'important');
      }
    });

    let root = document.getElementById('p1FestProRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'p1FestProRoot';
      if (headEl && headEl.parentElement === festCard) headEl.insertAdjacentElement('afterend', root);
      else festCard.appendChild(root);
      force = true;
    } else if (root.parentElement !== festCard) {
      if (headEl && headEl.parentElement === festCard) headEl.insertAdjacentElement('afterend', root);
      else festCard.appendChild(root);
      force = true;
    }

    if (!root.dataset.p1FestBound) {
      root.dataset.p1FestBound = '1';
      root.addEventListener('click', (e) => {
        const tabBtn = (p1TargetEl(e) ? p1TargetEl(e).closest('[data-p1-ftab]') : null);
        if (!tabBtn) return;
        e.preventDefault();
        e.stopPropagation();
        if (window.P1Sound) window.P1Sound.playSoftClick();
        p1FestFilterMode = tabBtn.getAttribute('data-p1-ftab') === 'all' ? 'all' : 'upcoming';
        p1FestLastSig = '';
        renderFestivalsPro(true);
      });
    }

    if (!force && p1FestLastSig === sig && root.children.length > 0) return;
    p1FestLastSig = sig;

    let rows = [];
    if (p1FestFilterMode === 'all') {
      rows = P1_HOLY_DAYS.map(f => {
        const fjd = p1HijriToJd(hToday.y, f.m, f.d) - adj;
        const diff = fjd - todayJd;
        return { diff, yr: hToday.y, f, g: p1JdToGreg(fjd) };
      });
    } else {
      P1_HOLY_DAYS.forEach(f => {
        for (let yr = hToday.y; yr <= hToday.y + 1; yr++) {
          const fjd = p1HijriToJd(yr, f.m, f.d) - adj;
          const diff = fjd - todayJd;
          if (diff >= 0) {
            rows.push({ diff, yr, f, g: p1JdToGreg(fjd) });
            break;
          }
        }
      });
      rows.sort((a, b) => a.diff - b.diff);
    }

    const nextIdx = rows.findIndex(r => r.diff >= 0);

    const cardsHtml = rows.map((u, idx) => {
      const mName = ta ? P1_HIJRI_MONTHS_TA[u.f.m] : P1_HIJRI_MONTHS_EN[u.f.m];
      const name = ta ? u.f.ta : u.f.en;
      const desc = ta ? u.f.descTa : u.f.descEn;
      let pill = '';
      let pillCls = '';
      if (u.diff < 0) {
        pill = ta ? 'முடிந்தது' : 'Passed';
        pillCls = ' passed';
      } else if (u.diff === 0) {
        pill = ta ? 'இன்று!' : 'Today!';
        pillCls = ' soon';
      } else if (u.diff === 1) {
        pill = ta ? 'நாளை' : 'Tomorrow';
        pillCls = ' soon';
      } else {
        pill = ta ? `இன்னும் ${u.diff} நாட்கள்` : `In ${u.diff} days left`;
      }
      const isNext = (idx === nextIdx && u.diff >= 0);
      return `
        <div class="p1-fest-item${isNext ? ' is-next' : ''}">
          <div class="p1-fest-info">
            <div class="p1-fest-name">${u.f.ico ? u.f.ico + ' ' : ''}${escapeHtml(name)}</div>
            <div class="p1-fest-date">${u.f.d} ${escapeHtml(mName)} ${u.yr} • ${escapeHtml(p1FmtGregFull(u.g, ta))}</div>
            <div class="p1-fest-desc">${escapeHtml(desc)}</div>
          </div>
          <span class="p1-fest-pill${pillCls}">${escapeHtml(pill)}</span>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="p1-fest-tabs" role="tablist">
        <button type="button" class="p1-fest-tab-btn${p1FestFilterMode === 'upcoming' ? ' active' : ''}" data-p1-ftab="upcoming">${ta ? 'வரவிருப்பவை' : 'Upcoming'}</button>
        <button type="button" class="p1-fest-tab-btn${p1FestFilterMode === 'all' ? ' active' : ''}" data-p1-ftab="all">${ta ? 'அனைத்தும்' : 'All'} (${hToday.y})</button>
      </div>
      <div class="p1-fest-list">${cardsHtml}</div>
    `;
  }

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
        if (btn.id === 'addNoticeBtn' || t === '+ add' || t === 'add' || t.includes('+ add') || t === '+ சேர்' || t === 'சேர்') {
          btn.style.setProperty('display', 'none', 'important');
        }
      });
    });

    applySoftAurora();
    applyHeaderLogo();
    applyBrandTagline();
    hydrateCachedLiveNoticesNow();
    ensureInstallBarBelowSos();
    ensureUpdateBannerOnHome();
    ensureWaGroupBarOnHome();
    ensureHomeGlobalSearchWired();
    hidePrinterButton();
    hideQiblaSection();
    ensureIslamicTopTiles();
    renderHijriCalendarPro(false);
    renderFestivalsPro(false);
    ensureExtraServiceTiles();
    ensureDirectoryExtraStrip();
    injectSettingsNavButton();

    const view = document.getElementById('p1SettingsView');
    if (view && view.classList.contains('open')) {
      applySettingsLanguage();
    }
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
    document.addEventListener('DOMContentLoaded', () => {
      runPatchSafe();
      initBackGuard();
      syncWakeLock();
      loadExtraServicesData();
      syncLiveNotices();
    }, { once: true });
  } else {
    runPatchSafe();
    initBackGuard();
    syncWakeLock();
    loadExtraServicesData();
    syncLiveNotices();
  }
  window.addEventListener('load', () => {
    runPatchSafe();
    initBackGuard();
    checkDueAlerts();
    syncWakeLock();
    syncLiveNotices();
    setTimeout(() => checkForAppUpdate(false), 1800);
  }, { once: true });

  setInterval(syncLiveNotices, 180000);
  setInterval(() => checkForAppUpdate(false), 300000);
  setTimeout(() => { try { syncNativeApkPushConfig(); } catch (e) {} }, 2500);
  setTimeout(() => { try { ensureTopHeaderShield(); if (p1LastLiveNoticesList.length) renderLiveNoticeBanner(p1LastLiveNoticesList[0].msg, p1LastLiveNoticesList[0].ts, p1LastLiveNoticesList); } catch (e) {} }, 1200);
})();


/* P1_MASJID_LIVE_SYNC_START */
(function initP1LiveMasjidSync() {
  if (window.__p1LiveMasjidSyncLoaded) return;
  window.__p1LiveMasjidSyncLoaded = true;

  const MASJID_CACHE_KEY = 'p1_live_masjids_v1';
  const SVC_CACHE_KEYS   = ['p1_live_services_cache_v1', 'p1_shop_subcats_cache_v1'];
  let syncedMasjidsList  = [];

  function getLang() {
    try {
      const l = localStorage.getItem('p1_lang') || localStorage.getItem('lang') || document.documentElement.lang || 'ta';
      return String(l).toLowerCase().startsWith('en') ? 'en' : 'ta';
    } catch (e) { return 'ta'; }
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function extractTime(txt, keys, fallback) {
    const src = String(txt || '');
    for (let i = 0; i < keys.length; i++) {
      const rx = new RegExp(keys[i] + '\\s*[:=-]?\\s*([0-9]{1,2}:[0-9]{2}(?:\\s*[AaPp][Mm])?)', 'i');
      const m = src.match(rx);
      if (m && m[1]) return m[1].trim().toUpperCase();
    }
    return fallback;
  }

  function extractSpecialField(txt, keys) {
    const src = String(txt || '');
    for (let i = 0; i < keys.length; i++) {
      const rx = new RegExp(keys[i] + '\\s*[:=-]\\s*([^|\\n]+)', 'i');
      const m = src.match(rx);
      if (m && m[1] && m[1].trim()) return m[1].trim();
    }
    return '';
  }

  function detectBuiltInMasjidId(svc, infoText) {
    const refMatch = String(infoText || '').match(/Ref\s*:\s*([a-zA-Z0-9_-]+)/i);
    if (refMatch && refMatch[1]) return refMatch[1].trim();

    const hay = `${svc.id || ''} ${svc.nameEn || ''} ${svc.nameTa || ''}`.toLowerCase();
    if (hay.includes('m-periya') || hay.includes('periya pallivasal') || hay.includes('பெரிய பள்ளிவாசல்')) return 'm-periya';
    if (hay.includes('m-bazaar') || hay.includes('bazaar street jummah') || hay.includes('கடைவீதி ஜும்ஆ')) return 'm-bazaar';
    if (hay.includes('m-new') || hay.includes('new town masjid') || hay.includes('புது பள்ளிவாசல்')) return 'm-new';
    return 'live-m-' + String(svc.id || (svc.nameEn || svc.nameTa || 'masjid').toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  }

  function serviceToMasjid(svc) {
    if (!svc || typeof svc !== 'object') return null;
    const cat = String(svc.category || svc.cat || '').trim().toLowerCase();
    if (cat !== 'masjids' && cat !== 'masjid') return null;

    const info = [svc.infoTa || '', svc.infoEn || '', svc.timings || ''].join(' | ');
    const id = detectBuiltInMasjidId(svc, info);

    return {
      id: id,
      nameTa: svc.nameTa || svc.nameEn || 'பள்ளிவாசல்',
      nameEn: svc.nameEn || svc.nameTa || 'Masjid',
      areaTa: svc.areaTa || svc.area || 'பள்ளப்பட்டி',
      areaEn: svc.areaEn || svc.area || 'Pallapatti',
      fajr:    svc.fajr    || extractTime(info, ['fajr', 'fajar', 'பஜ்ர்'], '05:45 AM'),
      dhuhr:   svc.dhuhr   || extractTime(info, ['dhuhr', 'zuhr', 'luhar', 'லுஹர்'], '01:00 PM'),
      asr:     svc.asr     || extractTime(info, ['asr', 'asar', 'அஸர்'], '04:30 PM'),
      maghrib: svc.maghrib || extractTime(info, ['maghrib', 'magrib', 'மக்ரிப்'], '06:05 PM'),
      isha:    svc.isha    || extractTime(info, ['isha', 'esha', 'இஷா'], '08:00 PM'),
      jummah:  svc.jummah  || extractTime(info, ['jummah', 'jumma', 'juma', 'friday', 'ஜும்ஆ'], '01:15 PM'),
      qadr:    svc.qadr    || extractSpecialField(info, ['qadr', 'laylatul qadr', 'lailatul qadr', 'லைலத்துல் கதர்']),
      ramadan: svc.ramadan || extractSpecialField(info, ['ramadan', 'ramzan', 'ரமலான்']),
      bakrid:  svc.bakrid  || extractSpecialField(info, ['bakrid', 'bakreed', 'eid-ul-adha', 'பக்ரீத்']),
      phone:   svc.phone   || '',
      mapUrl:  svc.mapUrl  || ''
    };
  }

  function extractMasjidsFromServices(services) {
    if (!Array.isArray(services)) return [];
    const byId = new Map();
    services.forEach(s => {
      const m = serviceToMasjid(s);
      if (m) byId.set(m.id, m);
    });
    return Array.from(byId.values());
  }

  function saveMasjidCache(list) {
    if (!Array.isArray(list)) return;
    syncedMasjidsList = list;
    try { localStorage.setItem(MASJID_CACHE_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function loadMasjidCache() {
    try {
      const c = JSON.parse(localStorage.getItem(MASJID_CACHE_KEY) || 'null');
      if (Array.isArray(c) && c.length) {
        syncedMasjidsList = c;
        return c;
      }
    } catch (e) {}
    for (let i = 0; i < SVC_CACHE_KEYS.length; i++) {
      try {
        const raw = JSON.parse(localStorage.getItem(SVC_CACHE_KEYS[i]) || 'null');
        const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.services) ? raw.services : null);
        if (arr && arr.length) {
          const parsed = extractMasjidsFromServices(arr);
          if (parsed.length) {
            syncedMasjidsList = parsed;
            return parsed;
          }
        }
      } catch (e) {}
    }
    return [];
  }

  function mergeMasjidLists(existingMasjids, fromServices) {
    const byId = new Map();
    (Array.isArray(existingMasjids) ? existingMasjids : []).forEach(m => {
      if (m && m.id) byId.set(m.id, m);
    });
    (Array.isArray(fromServices) ? fromServices : []).forEach(m => {
      if (m && m.id) byId.set(m.id, m);
    });
    return Array.from(byId.values());
  }

  // Inject Laylatul Qadr, Ramadan & Bakrid timings cleanly into each rendered Masjid card
  function enhanceRenderedMasjidCards() {
    if (!syncedMasjidsList.length) return;
    const withSpecial = syncedMasjidsList.filter(m => m && (m.qadr || m.ramadan || m.bakrid));
    if (!withSpecial.length) return;

    const lang = getLang();
    // Locate cards that contain Fajr + Jummah prayer grids
    const allNodes = document.querySelectorAll('div, article, section');
    for (let i = 0; i < allNodes.length; i++) {
      const card = allNodes[i];
      if (!card || card.children.length < 2 || card.children.length > 10) continue;
      const txt = card.textContent || '';
      if (txt.length > 900 || txt.length < 30) continue;
      if (!/Fajr/i.test(txt) || !/Isha/i.test(txt)) continue;
      // Skip wrapper containers that enclose multiple masjid cards
      if ((txt.match(/Fajr/gi) || []).length > 1) continue;

      const lowTxt = txt.toLowerCase();
      const matched = withSpecial.find(m => {
        const en = String(m.nameEn || '').trim().toLowerCase();
        const ta = String(m.nameTa || '').trim().toLowerCase();
        return (en && lowTxt.includes(en)) || (ta && lowTxt.includes(ta));
      });
      if (!matched) continue;

      const tiles = [];
      if (matched.qadr) {
        tiles.push(`<div class="p1-masjid-sp-tile"><div class="p1-masjid-sp-lbl">✨ ${lang === 'ta' ? 'லைலத்துல் கதர்' : 'Laylatul Qadr'}</div><div class="p1-masjid-sp-val">${esc(matched.qadr)}</div></div>`);
      }
      if (matched.ramadan) {
        tiles.push(`<div class="p1-masjid-sp-tile"><div class="p1-masjid-sp-lbl">🌙 ${lang === 'ta' ? 'ரமலான்' : 'Ramadan'}</div><div class="p1-masjid-sp-val">${esc(matched.ramadan)}</div></div>`);
      }
      if (matched.bakrid) {
        tiles.push(`<div class="p1-masjid-sp-tile"><div class="p1-masjid-sp-lbl">🕋 ${lang === 'ta' ? 'பக்ரீத்' : 'Bakrid'}</div><div class="p1-masjid-sp-val">${esc(matched.bakrid)}</div></div>`);
      }
      if (!tiles.length) continue;

      const sig = `${lang}|${matched.qadr}|${matched.ramadan}|${matched.bakrid}`;
      let wrap = card.querySelector(':scope > .p1-masjid-special-wrap');
      if (wrap && wrap.getAttribute('data-sig') === sig) continue;
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'p1-masjid-special-wrap';
        card.appendChild(wrap);
      }
      wrap.setAttribute('data-sig', sig);
      wrap.innerHTML = tiles.join('');
    }
  }

  function scheduleCardEnhance() {
    setTimeout(enhanceRenderedMasjidCards, 60);
    setTimeout(enhanceRenderedMasjidCards, 260);
  }

  function attachSyncHook() {
    if (typeof window.p1SyncLiveCatalog !== 'function' || window.p1SyncLiveCatalog.__p1MasjidWrapped) {
      return false;
    }
    const origSync = window.p1SyncLiveCatalog;
    const wrapped = function (data) {
      if (data && typeof data === 'object') {
        const fromSvc = Array.isArray(data.services) ? extractMasjidsFromServices(data.services) : [];
        if (fromSvc.length) {
          const merged = mergeMasjidLists(data.masjids, fromSvc);
          saveMasjidCache(merged);
          const cloned = Object.assign({}, data, { masjids: merged });
          const res = origSync.call(this, cloned);
          scheduleCardEnhance();
          return res;
        }
      }
      const res = origSync.apply(this, arguments);
      scheduleCardEnhance();
      return res;
    };
    wrapped.__p1MasjidWrapped = true;
    window.p1SyncLiveCatalog = wrapped;
    return true;
  }

  function wrapFetchForMasjids() {
    if (typeof window.fetch !== 'function' || window.__p1MasjidFetchWrapped) return;
    window.__p1MasjidFetchWrapped = true;
    const origFetch = window.fetch;
    window.fetch = function (input, init) {
      const p = origFetch.apply(this, arguments);
      try {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.includes('script.google.com') && (!init || !init.method || String(init.method).toUpperCase() === 'GET')) {
          p.then(resp => {
            if (!resp || !resp.ok) return;
            resp.clone().json().then(json => {
              if (json && Array.isArray(json.services)) {
                const list = extractMasjidsFromServices(json.services);
                if (list.length) {
                  saveMasjidCache(list);
                  if (typeof window.p1SyncLiveCatalog === 'function') {
                    window.p1SyncLiveCatalog({ masjids: list });
                  }
                  scheduleCardEnhance();
                }
              }
            }).catch(() => {});
          }).catch(() => {});
        }
      } catch (e) {}
      return p;
    };
  }

  function hydrateCachedMasjids() {
    const cached = loadMasjidCache();
    if (cached.length && typeof window.p1SyncLiveCatalog === 'function') {
      window.p1SyncLiveCatalog({ masjids: cached });
      scheduleCardEnhance();
    }
  }

  function bindModalObserver() {
    document.addEventListener('click', () => scheduleCardEnhance(), true);
    if (typeof MutationObserver !== 'undefined' && document.body) {
      let tm = null;
      const obs = new MutationObserver(() => {
        if (tm) return;
        tm = setTimeout(() => {
          tm = null;
          enhanceRenderedMasjidCards();
        }, 120);
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  function boot() {
    wrapFetchForMasjids();
    bindModalObserver();
    if (!attachSyncHook()) {
      setTimeout(() => { attachSyncHook(); hydrateCachedMasjids(); }, 300);
      setTimeout(() => { attachSyncHook(); hydrateCachedMasjids(); }, 1000);
    } else {
      hydrateCachedMasjids();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
/* P1_MASJID_LIVE_SYNC_END */

/* P1_13_SHOP_SUBCATS_JS_START */
(function initP1ShopSubCategories() {
  if (window.__p1ShopSubcatsLoaded) return;
  window.__p1ShopSubcatsLoaded = true;

  const SHOP_CACHE_KEY = 'p1_shop_subcats_cache_v1';
  const LIVE_SVC_KEY   = 'p1_live_services_cache_v1';

  const SHOP_SUBCATS = [
    { key: 'all',              ico: '🛍️', ta: 'அனைத்து கடைகள்',                   en: 'All Shops',              kw: [] },
    { key: 'salon',            ico: '💇', ta: 'சலூன் கடைகள்',                      en: 'Salons',                 kw: ['salon', 'saloon', 'barber', 'hair', 'beauty', 'சலூன்', 'முடி'] },
    { key: 'tea_shop',         ico: '☕', ta: 'டீக்கடைகள்',                        en: 'Tea Shops',              kw: ['tea', 'coffee', 'cafe', 'chai', 'டீக்கடை', 'டீ', 'காபி'] },
    { key: 'electrical',       ico: '⚡', ta: 'எலக்ட்ரீசியன் கடைகள்',              en: 'Electrical Shops',       kw: ['electric', 'electrical', 'winding', 'hardware', 'எலக்ட்ரி', 'மின்'] },
    { key: 'vadai_shop',       ico: '🍩', ta: 'வடைகடைகள்',                        en: 'Vadai & Snacks',         kw: ['vadai', 'vada', 'bonda', 'bajji', 'snack', 'வடை', 'பஜ்ஜி', 'போண்டா'] },
    { key: 'fruits',           ico: '🍎', ta: 'பழக்கடைகள்',                        en: 'Fruit Shops',            kw: ['fruit', 'fruits', 'juice', 'பழம்', 'பழக்கடை', 'ஜூஸ்'] },
    { key: 'hotels',           ico: '🍽️', ta: 'உணவகங்கள்',                        en: 'Hotels & Food',          kw: ['hotel', 'restaurant', 'mess', 'biryani', 'briyani', 'food', 'parotta', 'உணவகம்', 'ஹோட்டல்', 'மெஸ்', 'பிரியாணி'] },
    { key: 'bike_repair',      ico: '🏍️', ta: 'இருசக்கர வாகன ரிப்பேர்',            en: 'Bike Repair',            kw: ['bike', 'two wheeler', 'puncture', 'mechanic', 'motor', 'workshop', 'இருசக்கர', 'பைக்', 'மெக்கானிக்', 'பஞ்சர்'] },
    { key: 'fish',             ico: '🐟', ta: 'மீன் கடைகள்',                       en: 'Fish Shops',             kw: ['fish', 'seafood', 'dry fish', 'மீன்', 'கருவாடு'] },
    { key: 'furniture',        ico: '🛋️', ta: 'பர்னிச்சர் கடைகள்',                 en: 'Furniture Shops',        kw: ['furniture', 'wood', 'sofa', 'cot', 'mattress', 'பர்னிச்சர்', 'மரக்கடை', 'சோபா'] },
    { key: 'milk',             ico: '🥛', ta: 'பால் கடைகள்',                       en: 'Milk & Dairy',           kw: ['milk', 'dairy', 'curd', 'ghee', 'aavin', 'பால்', 'தயிர்', 'நெய்'] },
    { key: 'footwear',         ico: '👟', ta: 'செப்பல் கடைகள்',                    en: 'Footwear Shops',         kw: ['footwear', 'chappal', 'slipper', 'shoe', 'sandal', 'செப்பல்', 'காலணி', 'ஷூ'] },
    { key: 'vegetables',       ico: '🥬', ta: 'காய்கறி கடைகள்',                    en: 'Vegetable Shops',        kw: ['veg', 'vegetable', 'vegetables', 'greens', 'காய்கறி', 'கீரை'] },
    { key: 'sweets',           ico: '🍬', ta: 'இனிப்பகங்கள்',                      en: 'Sweet Stalls',           kw: ['sweet', 'sweets', 'bakery', 'cake', 'halwa', 'laddu', 'இனிப்பகம்', 'இனிப்பு', 'பேக்கரி'] },
    { key: 'meat_shop',        ico: '🍖', ta: 'கறிக்கடைகள்',                       en: 'Meat & Chicken Shops',   kw: ['meat', 'mutton', 'chicken', 'beef', 'broiler', 'butcher', 'halal', 'கறி', 'மட்டன்', 'சிக்கன்', 'இறைச்சி'] },
    { key: 'cap_shop',         ico: '🧢', ta: 'தொப்பி கடைகள்',                     en: 'Cap & Topi Shops',       kw: ['cap', 'topi', 'skullcap', 'kufi', 'hat', 'தொப்பி'] },
    { key: 'attar_shop',       ico: '🧴', ta: 'அத்தர் கடைகள்',                     en: 'Attar & Perfume Shops',  kw: ['attar', 'athar', 'perfume', 'oud', 'oudh', 'bakhoor', 'scent', 'அத்தர்', 'வாசனை'] },
    { key: 'mobile_shop',      ico: '📱', ta: 'மொபைல் கடைகள்',                     en: 'Mobile Shops',           kw: ['mobile', 'phone', 'smartphone', 'recharge', 'sim', 'cell', 'display', 'மொபைல்', 'போன்', 'செல்போன்'] },
    { key: 'tailor_shop',      ico: '🧵', ta: 'டைலர் கடைகள்',                      en: 'Tailor Shops',           kw: ['tailor', 'tailoring', 'stitching', 'blouse', 'garment', 'alteration', 'டைலர்', 'தையல்', 'தையலகம்'] },
    { key: 'appliance_repair', ico: '🔧', ta: 'வீட்டு உபயோகப் பொருள் ரிப்பேர்',   en: 'Home Appliance Repair',  kw: ['appliance', 'mixie', 'mixer', 'grinder', 'fridge', 'washing', 'ac repair', 'tv repair', 'fan', 'stove', 'வீட்டு உபயோக', 'மிக்ஸி', 'கிரைண்டர்', 'பிரிட்ஜ்', 'வாஷிங்', 'ரிப்பேர்'] }
  ];

  const SHOP_KEY_SET = new Set(SHOP_SUBCATS.filter(x => x.key !== 'all').map(x => x.key));

  let activeSubKey = 'all';
  let isShopsViewActive = false;
  let allLiveServices = [];
  let hiddenNativeListEl = null;

  function getLang() {
    try {
      const l = localStorage.getItem('p1_lang') || localStorage.getItem('lang') || document.documentElement.lang || 'ta';
      return String(l).toLowerCase().startsWith('en') ? 'en' : 'ta';
    } catch (e) { return 'ta'; }
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function classifyShopService(svc) {
    const rawCat = String(svc.category || svc.cat || '').trim().toLowerCase();
    if (SHOP_KEY_SET.has(rawCat)) return rawCat;
    if (rawCat !== 'shops' && rawCat !== 'shop') return null;

    const hay = `${svc.nameTa || ''} ${svc.nameEn || ''} ${svc.infoTa || ''} ${svc.infoEn || ''} ${svc.area || ''}`.toLowerCase();
    for (let i = 1; i < SHOP_SUBCATS.length; i++) {
      const sc = SHOP_SUBCATS[i];
      if (sc.kw.some(k => hay.includes(k))) return sc.key;
    }
    return 'shops';
  }

  function getShopItemsForKey(subKey) {
    const out = [];
    const seen = new Set();
    allLiveServices.forEach((s, idx) => {
      const matched = classifyShopService(s);
      if (!matched) return;
      if (subKey === 'all') {
        const rawCat = String(s.category || s.cat || '').trim().toLowerCase();
        if (!SHOP_KEY_SET.has(rawCat)) return;
      } else {
        if (matched !== subKey) return;
      }
      const key = String(s.id || '') + '::' + String(s.nameEn || s.nameTa || idx);
      if (seen.has(key)) return;
      seen.add(key);
      out.push(Object.assign({}, s, { _subKey: matched }));
    });
    return out;
  }

  function countForKey(subKey) {
    if (subKey === 'all') {
      return allLiveServices.filter(s => Boolean(classifyShopService(s))).length;
    }
    return allLiveServices.filter(s => classifyShopService(s) === subKey).length;
  }

  function loadCachedServices() {
    try {
      const c1 = JSON.parse(localStorage.getItem(SHOP_CACHE_KEY) || 'null');
      if (Array.isArray(c1) && c1.length) {
        allLiveServices = c1;
        return;
      }
    } catch (e) {}
    try {
      const c2 = JSON.parse(localStorage.getItem(LIVE_SVC_KEY) || 'null');
      if (Array.isArray(c2) && c2.length) {
        allLiveServices = c2;
      } else if (c2 && Array.isArray(c2.services)) {
        allLiveServices = c2.services;
      }
    } catch (e) {}
  }

  function ingestServicesArray(arr) {
    if (!Array.isArray(arr)) return;
    allLiveServices = arr;
    try { localStorage.setItem(SHOP_CACHE_KEY, JSON.stringify(arr)); } catch (e) {}
    renderShopSubUI();
  }

  function hookLiveSync() {
    const origSync = window.p1SyncLiveCatalog;
    window.p1SyncLiveCatalog = function (data) {
      if (data && Array.isArray(data.services)) {
        ingestServicesArray(data.services);
      }
      if (typeof origSync === 'function') {
        return origSync.apply(this, arguments);
      }
    };

    if (typeof window.fetch === 'function' && !window.__p1ShopFetchWrapped) {
      window.__p1ShopFetchWrapped = true;
      const origFetch = window.fetch;
      window.fetch = function (input, init) {
        const p = origFetch.apply(this, arguments);
        try {
          const url = typeof input === 'string' ? input : (input && input.url) || '';
          if (url.includes('script.google.com') && (!init || !init.method || String(init.method).toUpperCase() === 'GET')) {
            p.then(resp => {
              if (!resp || !resp.ok) return;
              resp.clone().json().then(json => {
                if (json && Array.isArray(json.services)) ingestServicesArray(json.services);
              }).catch(() => {});
            }).catch(() => {});
          }
        } catch (e) {}
        return p;
      };
    }
  }

  function findNativeDirList(anchorEl) {
    const known = document.querySelector('#dirList, #directoryList, #dirCards, .dir-list');
    if (known) return known;
    const sec = anchorEl && anchorEl.closest('section, .screen, .view, main');
    if (!sec) return null;
    const candidates = sec.querySelectorAll('[id*="dir" i][id*="list" i], [class*="dir" i][class*="list" i]');
    return candidates.length ? candidates[0] : null;
  }

  function ensureDomContainers() {
    const dfSh = document.getElementById('dfSh') || document.querySelector('[data-action="dir-filter"][data-filter="shops"]');
    if (!dfSh || !dfSh.parentElement) return null;

    let wrap = document.getElementById('p1ShopSubWrap');
    let panel = document.getElementById('p1ShopSubPanel');

    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'p1ShopSubWrap';
      wrap.className = 'p1-shop-subwrap';

      panel = document.createElement('div');
      panel.id = 'p1ShopSubPanel';
      panel.className = 'p1-shop-panel';

      let insertAfter = dfSh.parentElement;
      if (insertAfter.nextElementSibling && insertAfter.nextElementSibling.querySelector && insertAfter.nextElementSibling.querySelector('[data-action="blood-filter"]')) {
        insertAfter = insertAfter.nextElementSibling;
      }
      insertAfter.insertAdjacentElement('afterend', wrap);
      wrap.insertAdjacentElement('afterend', panel);
    }

    return { dfSh, wrap, panel };
  }

  function openSuggestShop(subCatObj) {
    const addBtn = document.querySelector('[data-action="open-add-contact"], #addContactBtn, [data-action="open-report"]');
    if (addBtn) {
      addBtn.click();
      setTimeout(() => {
        const catSel = document.getElementById('contactCat');
        if (catSel) catSel.value = 'shops';
        const noteEl = document.querySelector('#contactInfo, #reportReason, textarea');
        if (noteEl && subCatObj && !noteEl.value) {
          noteEl.value = (getLang() === 'ta' ? subCatObj.ta : subCatObj.en) + ' — ';
        }
      }, 120);
      return;
    }
    const label = subCatObj ? `${subCatObj.ta} (${subCatObj.en})` : 'Shop';
    const msg = encodeURIComponent(`பள்ளப்பட்டி ஒன் ஆப்பில் புதிய கடை சேர்க்க:\nவகை: ${label}\nகடை பெயர்:\nபகுதி:\nதொலைபேசி எண்:`);
    window.open('https://wa.me/?text=' + msg, '_blank');
  }

  function renderShopSubUI() {
    const refs = ensureDomContainers();
    if (!refs) return;
    const { dfSh, wrap, panel } = refs;
    const lang = getLang();

    if (!isShopsViewActive) {
      wrap.classList.remove('show');
      panel.classList.remove('show');
      if (hiddenNativeListEl) {
        hiddenNativeListEl.style.display = '';
        hiddenNativeListEl = null;
      }
      return;
    }

    wrap.classList.add('show');

    const totalTypes = SHOP_SUBCATS.length - 1;
    const titleTxt = lang === 'ta'
      ? `🛍️ கடை வகைகள் (${totalTypes} பிரிவுகள்)`
      : `🛍️ Shop Categories (${totalTypes} Types)`;
    const chipsHtml = SHOP_SUBCATS.map(sc => {
      const cnt = countForKey(sc.key);
      const isAct = activeSubKey === sc.key;
      const lbl = lang === 'ta' ? sc.ta : sc.en;
      return `<button type="button" class="p1-shop-chip${isAct ? ' active' : ''}" data-shop-sub="${sc.key}">
        <span>${sc.ico}</span><span>${esc(lbl)}</span>${cnt > 0 ? `<span class="p1-shop-cnt">${cnt}</span>` : ''}
      </button>`;
    }).join('');

    wrap.innerHTML = `<div class="p1-shop-subhdr"><span>${titleTxt}</span></div><div class="p1-shop-subscroll">${chipsHtml}</div>`;

    wrap.querySelectorAll('.p1-shop-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSubKey = btn.getAttribute('data-shop-sub') || 'all';
        renderShopSubUI();
      });
    });

    const nativeList = findNativeDirList(dfSh);
    if (activeSubKey === 'all') {
      if (hiddenNativeListEl) {
        hiddenNativeListEl.style.display = '';
        hiddenNativeListEl = null;
      }
    } else if (nativeList) {
      nativeList.style.display = 'none';
      hiddenNativeListEl = nativeList;
    }

    const items = getShopItemsForKey(activeSubKey);
    const activeObj = SHOP_SUBCATS.find(x => x.key === activeSubKey) || SHOP_SUBCATS[0];

    if (activeSubKey === 'all' && !items.length) {
      panel.classList.remove('show');
      panel.innerHTML = '';
      return;
    }

    panel.classList.add('show');

    if (!items.length) {
      const catLabel = lang === 'ta' ? activeObj.ta : activeObj.en;
      panel.innerHTML = `
        <div class="p1-shop-empty">
          <div style="font-size:26px;margin-bottom:4px;">${activeObj.ico}</div>
          <div style="font-weight:800;margin-bottom:3px;">${esc(catLabel)}</div>
          <div>${lang === 'ta'
            ? 'இந்தப் பிரிவில் இன்னும் கடைகள் சேர்க்கப்படவில்லை. உங்கள் கடையைச் சேர்க்க கீழே தட்டவும்.'
            : 'No shops added in this category yet. Tap below to suggest a shop.'}</div>
          <button type="button" class="p1-shop-suggest-btn" id="p1ShopSuggestBtn">
            ${lang === 'ta' ? '➕ இந்தப் பிரிவில் கடை சேர்' : '➕ Add Shop to This Category'}
          </button>
        </div>`;
      const sBtn = document.getElementById('p1ShopSuggestBtn');
      if (sBtn) sBtn.addEventListener('click', () => openSuggestShop(activeObj));
      return;
    }

    panel.innerHTML = items.map(s => {
      const catObj = SHOP_SUBCATS.find(x => x.key === s._subKey) || activeObj;
      const name = lang === 'ta' ? (s.nameTa || s.nameEn || 'கடை') : (s.nameEn || s.nameTa || 'Shop');
      const info = lang === 'ta' ? (s.infoTa || s.infoEn || '') : (s.infoEn || s.infoTa || '');
      const area = s.area || (lang === 'ta' ? 'பள்ளப்பட்டி' : 'Pallapatti');
      const phoneClean = String(s.phone || '').replace(/[^\d+]/g, '');
      const mapHref = (s.mapUrl && String(s.mapUrl).startsWith('http'))
        ? s.mapUrl
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((s.nameEn || s.nameTa || '') + ', Pallapatti, Tamil Nadu')}`;
      const shareTxt = encodeURIComponent(`${name}\n${area}${s.phone ? '\n📞 ' + s.phone : ''}\n${mapHref}`);

      return `
        <div class="p1-shop-card">
          <div class="p1-shop-card-top">
            <div class="p1-shop-name">${esc(name)}</div>
            <span class="p1-shop-badge">${catObj.ico} ${esc(lang === 'ta' ? catObj.ta : catObj.en)}</span>
          </div>
          <div class="p1-shop-meta">
            📍 ${esc(area)}${info ? ' • ' + esc(info) : ''}${s.phone ? '<br/>📞 ' + esc(s.phone) : ''}
          </div>
          <div class="p1-shop-acts">
            ${phoneClean.length >= 6 ? `<a class="p1-shop-btn p1-shop-btn-call" href="tel:${esc(phoneClean)}">📞 ${lang === 'ta' ? 'அழை' : 'Call'}</a>` : ''}
            <a class="p1-shop-btn p1-shop-btn-map" href="${esc(mapHref)}" target="_blank" rel="noopener">🧭 ${lang === 'ta' ? 'வழி' : 'Map'}</a>
            <a class="p1-shop-btn p1-shop-btn-wa" href="https://wa.me/?text=${shareTxt}" target="_blank" rel="noopener">📤 ${lang === 'ta' ? 'பகிர்' : 'Share'}</a>
          </div>
        </div>`;
    }).join('');
  }

  function syncShopsActiveState() {
    const dfSh = document.getElementById('dfSh') || document.querySelector('[data-action="dir-filter"][data-filter="shops"]');
    if (!dfSh) return;
    const nowActive = dfSh.classList.contains('active') || dfSh.classList.contains('is-active') || dfSh.getAttribute('aria-pressed') === 'true';
    if (nowActive !== isShopsViewActive) {
      isShopsViewActive = nowActive;
      if (!nowActive) activeSubKey = 'all';
      renderShopSubUI();
    }
  }

  function bindObservers() {
    document.addEventListener('click', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('[data-tile], [data-action="dir-filter"], #langBtn, [data-action="toggle-lang"]') : null;
      if (!t) return;
      if (t.getAttribute('data-tile') === 'shops' || t.getAttribute('data-filter') === 'shops') {
        isShopsViewActive = true;
        setTimeout(renderShopSubUI, 40);
      } else if (t.hasAttribute('data-filter') && t.getAttribute('data-filter') !== 'shops') {
        isShopsViewActive = false;
        activeSubKey = 'all';
        renderShopSubUI();
      } else {
        setTimeout(() => { syncShopsActiveState(); renderShopSubUI(); }, 80);
      }
    }, true);

    const dfSh = document.getElementById('dfSh') || document.querySelector('[data-action="dir-filter"][data-filter="shops"]');
    if (dfSh && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => syncShopsActiveState());
      obs.observe(dfSh, { attributes: true, attributeFilter: ['class', 'aria-pressed'] });
    }
  }

  function boot() {
    loadCachedServices();
    hookLiveSync();
    bindObservers();
    syncShopsActiveState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
/* P1_13_SHOP_SUBCATS_JS_END */
