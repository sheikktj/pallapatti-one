(function () {
  'use strict';

  const APP_VERSION = 'v1.10.1 PRO';
  const BUILD_TAG = '3D Clay v6';
  const STORAGE_KEY = 'pallapatti_one_v4_state';

  const I18N = {
    ta: {
      appTitle: 'பள்ளப்பட்டி ஒன்',
      appSub: 'பள்ளப்பட்டி ஒன்',
      statusText: BUILD_TAG + ' • பள்ளப்பட்டி ஒன் ' + APP_VERSION + ' நேரலை',
      qr: 'QR',
      townTitle: 'நமது ஊர் பள்ளப்பட்டி',
      townSub: 'கரூர் மாவட்டம் • 639205 • 639207',
      prayer: '🕌 தொழுகை',
      sosTitle: '🚨 அவசர SOS & நேரடி GPS',
      searchPlaceholder: 'தேடுங்கள் (பேருந்துகள், மருத்துவமனை, கடைகள்)...',
      busSearchPlaceholder: 'வழித்தடம் தேடுங்கள் (கரூர், வேலூர், சென்னை)...',
      buses: 'பேருந்துகள்',
      emergency: 'அவசரம்',
      assocs: 'சங்கங்கள்',
      shops: 'கடைகள்',
      doctors: 'மருத்துவர்கள்',
      tools: 'கிப்லா / கருவிகள்',
      noticeTitle: '📋 முகப்பு அறிவிப்பு பலகை',
      addNotice: '+ சேர்',
      noticeBody: 'கிப்லா, தஸ்பீஹ், பேருந்து ★/🔔, QR, A4 அச்சு, CSV & PIN சேர்க்கப்பட்டுள்ளன',
      todayBuses: '🚌 இன்றைய பேருந்துகள்',
      viewAll: 'அனைத்தும் →',
      busesPageTitle: '🚌 பேருந்து நேரங்கள்',
      exportCsv: '📥 CSV',
      addBus: '+ பேருந்து',
      bfAll: 'அனைத்தும்',
      bfOut: 'பள்ளப்பட்டியிலிருந்து',
      bfRet: 'திரும்பும் பேருந்து',
      bfFav: '★ சேமித்தவை',
      dirPageTitle: '📞 ஊர் தொடர்புப் பட்டியல்',
      dfAll: 'அனைத்தும்',
      dfEmergency: '🚨 அவசரம்',
      dfDoctors: '🩺 மருத்துவர்கள்',
      dfShops: '🏪 கடைகள்',
      dfAssocs: '🤝 சங்கங்கள்',
      townPageTitle: '🌐 பள்ளப்பட்டி & கருவிகள்',
      townAbout: 'பள்ளப்பட்டி (கரூர் மாவட்டம், தமிழ்நாடு) — அஞ்சல் குறியீடு 639205 & 639207. பேருந்துகள், அவசர உதவிகள், மருத்துவமனைகள் மற்றும் உள்ளூர் அறிவிப்புகள் ஒரே செயலியில்.',
      qiblaTitle: '🧭 கிப்லா திசை (Qibla)',
      qiblaInfo: '291° WNW • பள்ளப்பட்டி (கரூர்)',
      tasbeehTitle: '📿 தஸ்பீஹ் கவுண்டர்',
      tasbeehInc: '+1 எண்ணு',
      tasbeehReset: 'மீட்டமை',
      prayerCardTitle: '🕌 இன்றைய தொழுகை நேரங்கள்',
      adminPageTitle: '👤 நிர்வாகம் & அமைப்புகள்',
      adminDesc: 'இங்கிருந்து புதிய அறிவிப்புகள், பேருந்து நேரங்கள் சேர்க்கலாம், CSV பதிவிறக்கம் செய்யலாம் மற்றும் Cache அழிக்கலாம்.',
      adminAddNotice: '+ அறிவிப்பு சேர்',
      adminAddBus: '+ பேருந்து சேர்',
      adminCsv: '📥 பேருந்து CSV',
      adminPrint: '🖨️ A4 அச்சு',
      adminClearCache: '♻️ Cache அழி',
      adminReset: '🗑️ தரவு மீட்டமை',
      navHome: 'முகப்பு',
      navBuses: 'பேருந்து',
      navDirectory: 'பட்டியல்',
      navTown: 'ஊர்',
      navAdmin: 'அமைப்பு',
      dockRibbon: 'உடனடி தேடல்',
      quickSearchTitle: '🔎 உடனடி தேடல் (பேருந்து, கடை, மருத்துவர்)',
      quickSearchHint: 'கரூர், வேலூர், 108, மருத்துவமனை எனத் தட்டச்சு செய்யவும்...',
      langToggle: 'EN',
      close: 'மூடு',
      save: '☆ சேமி',
      saved: '★ சேமிக்கப்பட்டது',
      alertBtn: '🔔 நினைவூட்டல்',
      alertSet: '🔔 அமைக்கப்பட்டது',
      posterBtn: '🖼️ போஸ்டர்',
      reportBtn: '🚩 புகார்',
      callNow: 'அழை',
      noBuses: 'பொருத்தமான பேருந்துகள் இல்லை.',
      noDir: 'தொடர்புகள் எதுவும் இல்லை.',
      copyLink: 'இணைப்பை நகலெடு',
      copied: 'இணைப்பு நகலெடுக்கப்பட்டது',
      cacheCleared: 'Cache அழிக்கப்பட்டது! புதுப்பிக்கப்படுகிறது...',
      noticeAdded: 'அறிவிப்பு சேர்க்கப்பட்டது',
      noticeDeleted: 'அறிவிப்பு நீக்கப்பட்டது',
      busAdded: 'புதிய பேருந்து சேர்க்கப்பட்டது',
      csvReady: 'CSV கோப்பு பதிவிறக்கப்பட்டது',
      resetDone: 'அனைத்து தரவும் மீட்டமைக்கப்பட்டது'
    },
    en: {
      appTitle: 'Pallapatti One',
      appSub: 'PALLAPATTI ONE',
      statusText: BUILD_TAG + ' • Pallapatti One ' + APP_VERSION + ' Live',
      qr: 'QR',
      townTitle: 'Our Town Pallapatti',
      townSub: 'Karur District • 639205 • 639207',
      prayer: '🕌 Prayer',
      sosTitle: '🚨 Emergency SOS & Live GPS',
      searchPlaceholder: 'Search buses, shops, doctors, associations...',
      busSearchPlaceholder: 'Search routes (Karur, Vellore, Chennai)...',
      buses: 'Buses',
      emergency: 'Emergency',
      assocs: 'Assocs',
      shops: 'Shops',
      doctors: 'Doctors',
      tools: 'Qibla / Tools',
      noticeTitle: '📋 Dashboard Notice Board',
      addNotice: '+ Add',
      noticeBody: 'Qibla, Tasbeeh, Bus ★/🔔, QR, A4 Print, CSV & PIN added',
      todayBuses: "🚌 Today's Buses",
      viewAll: 'All →',
      busesPageTitle: '🚌 Bus Timings',
      exportCsv: '📥 CSV',
      addBus: '+ Add Bus',
      bfAll: 'All',
      bfOut: 'From Pallapatti',
      bfRet: 'Return Bus',
      bfFav: '★ Saved',
      dirPageTitle: '📞 Town Directory',
      dfAll: 'All',
      dfEmergency: '🚨 Emergency',
      dfDoctors: '🩺 Doctors',
      dfShops: '🏪 Shops',
      dfAssocs: '🤝 Assocs',
      townPageTitle: '🌐 Pallapatti & Tools',
      townAbout: 'Pallapatti (Karur District, Tamil Nadu) — PIN 639205 & 639207. Buses, emergency SOS, hospitals, shops and local announcements in one app.',
      qiblaTitle: '🧭 Qibla Direction',
      qiblaInfo: '291° WNW • Pallapatti (Karur)',
      tasbeehTitle: '📿 Tasbeeh Counter',
      tasbeehInc: '+1 Count',
      tasbeehReset: 'Reset',
      prayerCardTitle: "🕌 Today's Prayer Times",
      adminPageTitle: '👤 Admin & Settings',
      adminDesc: 'Add local notices or bus schedules, export CSV data, print A4 sheets, or clear cached files.',
      adminAddNotice: '+ Add Notice',
      adminAddBus: '+ Add Bus',
      adminCsv: '📥 Export CSV',
      adminPrint: '🖨️ A4 Print',
      adminClearCache: '♻️ Clear Cache',
      adminReset: '🗑️ Reset Data',
      navHome: 'Home',
      navBuses: 'Buses',
      navDirectory: 'Directory',
      navTown: 'Town',
      navAdmin: 'Settings',
      dockRibbon: 'Quick Search',
      quickSearchTitle: '🔎 Quick Search (Buses, Shops, Doctors)',
      quickSearchHint: 'Type Karur, Vellore, 108, hospital...',
      langToggle: 'தமிழ்',
      close: 'Close',
      save: '☆ Save',
      saved: '★ Saved',
      alertBtn: '🔔 Alert',
      alertSet: '🔔 Alert On',
      posterBtn: '🖼️ Poster',
      reportBtn: '🚩 Report',
      callNow: 'Call',
      noBuses: 'No matching buses found.',
      noDir: 'No matching contacts found.',
      copyLink: 'Copy Link',
      copied: 'Link copied to clipboard',
      cacheCleared: 'Cache cleared! Reloading...',
      noticeAdded: 'Notice added',
      noticeDeleted: 'Notice removed',
      busAdded: 'Bus added successfully',
      csvReady: 'CSV exported',
      resetDone: 'All local data reset'
    }
  };

  const DEFAULT_BUSES = [
    {
      id: 'bus-karur-ret',
      type: 'return',
      chipTa: 'கரூர் → பள்ளப்பட்டி • கரூர் மாவட்டம்',
      chipEn: 'Karur → Pallapatti • Karur Dist',
      titleTa: 'கரூர் → பள்ளப்பட்டி',
      titleEn: 'Karur → Pallapatti',
      subTa: 'திரும்பும் பேருந்து • அரவக்குறிச்சி வழி',
      subEn: 'Return Bus • Via Aravakurichi',
      time: '08:30 PM'
    },
    {
      id: 'bus-vellore',
      type: 'out',
      chipTa: 'பள்ளப்பட்டி → வேலூர் • திருப்பத்தூர் வழி',
      chipEn: 'Pallapatti → Vellore • Via Tirupattur',
      titleTa: 'பள்ளப்பட்டி → வேலூர்',
      titleEn: 'Pallapatti → Vellore',
      subTa: 'இரவு விரைவுப் பேருந்து',
      subEn: 'Night Express Service',
      time: '09:00 PM'
    },
    {
      id: 'bus-chennai',
      type: 'out',
      chipTa: 'பள்ளப்பட்டி → சென்னை • கோயம்பேடு / கிளாம்பாக்கம்',
      chipEn: 'Pallapatti → Chennai • Kilambakkam',
      titleTa: 'பள்ளப்பட்டி → சென்னை',
      titleEn: 'Pallapatti → Chennai',
      subTa: 'சேலம், விழுப்புரம் வழி',
      subEn: 'Via Salem & Villupuram',
      time: '09:30 PM'
    },
    {
      id: 'bus-cbe',
      type: 'out',
      chipTa: 'பள்ளப்பட்டி → கோயம்புத்தூர் • காங்கேயம் வழி',
      chipEn: 'Pallapatti → Coimbatore • Via Kangeyam',
      titleTa: 'பள்ளப்பட்டி → கோயம்புத்தூர்',
      titleEn: 'Pallapatti → Coimbatore',
      subTa: 'காலை நேரடிப் பேருந்து',
      subEn: 'Morning Direct Bus',
      time: '06:15 AM'
    },
    {
      id: 'bus-trichy-ret',
      type: 'return',
      chipTa: 'திருச்சி → பள்ளப்பட்டி • கரூர் வழி',
      chipEn: 'Trichy → Pallapatti • Via Karur',
      titleTa: 'திருச்சி → பள்ளப்பட்டி',
      titleEn: 'Trichy → Pallapatti',
      subTa: 'திரும்பும் பேருந்து',
      subEn: 'Return Bus',
      time: '05:45 PM'
    }
  ];

  const DIRECTORY = [
    { cat: 'emergency', nameTa: 'அவசர ஆம்புலன்ஸ் (108)', nameEn: 'Emergency Ambulance (108)', subTa: '24 மணி நேர அவசர உதவி', subEn: '24x7 Medical Emergency', phone: '108' },
    { cat: 'emergency', nameTa: 'காவல்துறை உதவி (100)', nameEn: 'Police Helpline (100)', subTa: 'அரவக்குறிச்சி / பள்ளப்பட்டி சரகம்', subEn: 'Aravakurichi / Pallapatti Range', phone: '100' },
    { cat: 'emergency', nameTa: 'தீயணைப்பு & மீட்பு (101)', nameEn: 'Fire & Rescue (101)', subTa: 'அவசர தீயணைப்பு சேவை', subEn: 'Emergency Fire Service', phone: '101' },
    { cat: 'doctors', nameTa: 'பள்ளப்பட்டி அரசு மருத்துவமனை', nameEn: 'Pallapatti Govt Hospital', subTa: 'பொது மருத்துவம் & அவசர சிகிச்சை (639205)', subEn: 'General & Emergency Care (639205)', phone: '104' },
    { cat: 'doctors', nameTa: 'குழந்தைகள் & பொது நல மருத்துவமனை', nameEn: 'Town Family & Child Clinic', subTa: 'மெயின் ரோடு, பள்ளப்பட்டி', subEn: 'Main Road, Pallapatti', phone: '104' },
    { cat: 'shops', nameTa: '24 மணி நேர மெடிக்கல் & பார்மசி', nameEn: '24x7 Town Medical & Pharmacy', subTa: 'பஸ் ஸ்டாண்ட் அருகில், 639205', subEn: 'Near Bus Stand, 639205', phone: '104' },
    { cat: 'shops', nameTa: 'பள்ளப்பட்டி மளிகை & அத்தியாவசியம்', nameEn: 'Pallapatti Mart & Essentials', subTa: 'கடைவீதி, பள்ளப்பட்டி', subEn: 'Bazaar Street, Pallapatti', phone: '108' },
    { cat: 'assocs', nameTa: 'பள்ளப்பட்டி ஊர் நலச் சங்கம்', nameEn: 'Pallapatti Town Welfare Association', subTa: 'சமூக & கல்வி உதவிகள் (639205)', subEn: 'Community & Education Support', phone: '100' },
    { cat: 'assocs', nameTa: 'இரத்ததானம் & இளைஞர் நற்பணி மன்றம்', nameEn: 'Youth Blood Donors & Welfare', subTa: 'அவசர இரத்த உதவி', subEn: 'Emergency Blood Support', phone: '108' }
  ];

  const PRAYER_TIMES = [
    { nameTa: 'ஃபஜ்ர் (Fajr)', nameEn: 'Fajr', time: '05:12 AM' },
    { nameTa: 'லுஹர் (Dhuhr)', nameEn: 'Dhuhr', time: '12:24 PM' },
    { nameTa: 'அஸர் (Asr)', nameEn: 'Asr', time: '03:45 PM' },
    { nameTa: 'மஃக்ரிப் (Maghrib)', nameEn: 'Maghrib', time: '06:06 PM' },
    { nameTa: 'இஷா (Isha)', nameEn: 'Isha', time: '07:22 PM' }
  ];

  const defaultState = {
    lang: 'ta',
    dark: false,
    fontScale: 16,
    tab: 'home',
    search: '',
    busSearch: '',
    busFilter: 'all',
    dirFilter: 'all',
    favorites: [],
    alerts: [],
    notices: [],
    customBuses: [],
    tasbeeh: 0
  };

  let state = loadState();
  let toastTimer = null;

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign({}, defaultState, parsed);
    } catch (e) {
      return Object.assign({}, defaultState);
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        lang: state.lang,
        dark: state.dark,
        fontScale: state.fontScale,
        favorites: state.favorites,
        alerts: state.alerts,
        notices: state.notices,
        customBuses: state.customBuses,
        tasbeeh: state.tasbeeh
      }));
    } catch (e) {
      // Safe no-op in restricted storage environments
    }
  }

  function t(key) {
    const dict = I18N[state.lang] || I18N.ta;
    return dict[key] || I18N.en[key] || key;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAllBuses() {
    return (state.customBuses || []).concat(DEFAULT_BUSES);
  }

  function showToast(msg) {
    const el = document.getElementById('toastBox');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2400);
  }

  function openModal(title, bodyHtml) {
    const backdrop = document.getElementById('modalBackdrop');
    if (!backdrop) return;
    const titleEl = document.getElementById('modalTitle');
    const bodyEl = document.getElementById('modalBody');
    const closeEl = document.getElementById('modalCloseBtn');
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.innerHTML = bodyHtml;
    if (closeEl) closeEl.textContent = t('close');
    backdrop.classList.add('open');
  }

  function closeModal() {
    const backdrop = document.getElementById('modalBackdrop');
    if (backdrop) backdrop.classList.remove('open');
  }

  function switchTab(tabName) {
    const valid = ['home', 'buses', 'directory', 'town', 'admin'];
    state.tab = valid.indexOf(tabName) !== -1 ? tabName : 'home';

    valid.forEach(function (name) {
      const panel = document.getElementById('view-' + name);
      if (panel) panel.classList.toggle('active', name === state.tab);
    });

    document.querySelectorAll('.nav-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === state.tab);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderBusCard(b) {
    const isTa = state.lang === 'ta';
    const isFav = state.favorites.indexOf(b.id) !== -1;
    const isAlert = state.alerts.indexOf(b.id) !== -1;
    const chip = isTa ? (b.chipTa || b.chipEn) : (b.chipEn || b.chipTa);
    const title = isTa ? (b.titleTa || b.titleEn) : (b.titleEn || b.titleTa);
    const sub = isTa ? (b.subTa || b.subEn) : (b.subEn || b.subTa);

    return (
      '<div class="bus-item" data-bus-id="' + escapeHtml(b.id) + '">' +
        '<span class="bus-route-chip">' + escapeHtml(chip) + '</span>' +
        '<div class="bus-row">' +
          '<div>' +
            '<strong>' + escapeHtml(title) + '</strong>' +
            '<div style="font-size:0.82rem;color:var(--muted);">' + escapeHtml(sub) + '</div>' +
          '</div>' +
          '<span class="bus-time-badge">' + escapeHtml(b.time) + '</span>' +
        '</div>' +
        '<div class="bus-meta">' +
          '<button class="btn-sm ' + (isFav ? 'saved' : '') + '" type="button" data-action="fav-bus" data-id="' + escapeHtml(b.id) + '">' + (isFav ? t('saved') : t('save')) + '</button>' +
          '<button class="btn-sm ' + (isAlert ? 'primary' : '') + '" type="button" data-action="alert-bus" data-id="' + escapeHtml(b.id) + '">' + (isAlert ? t('alertSet') : t('alertBtn')) + '</button>' +
          '<button class="btn-sm" type="button" data-action="poster-bus" data-id="' + escapeHtml(b.id) + '">' + t('posterBtn') + '</button>' +
          '<button class="btn-sm" type="button" data-action="report-bus" data-id="' + escapeHtml(b.id) + '">' + t('reportBtn') + '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderBuses() {
    const allBuses = getAllBuses();

    // Home list (filtered by global home search, max 3 unless searching)
    const homeEl = document.getElementById('homeBusList');
    if (homeEl) {
      const q = state.search.trim().toLowerCase();
      const matched = allBuses.filter(function (b) {
        if (!q) return true;
        return (
          (b.titleTa || '').toLowerCase().indexOf(q) !== -1 ||
          (b.titleEn || '').toLowerCase().indexOf(q) !== -1 ||
          (b.chipTa || '').toLowerCase().indexOf(q) !== -1 ||
          (b.chipEn || '').toLowerCase().indexOf(q) !== -1 ||
          (b.time || '').toLowerCase().indexOf(q) !== -1
        );
      });
      const shown = q ? matched : matched.slice(0, 3);
      homeEl.innerHTML = shown.length
        ? shown.map(renderBusCard).join('')
        : '<p style="color:var(--muted);margin:8px 0;">' + escapeHtml(t('noBuses')) + '</p>';
    }

    // Full bus page list
    const fullEl = document.getElementById('fullBusList');
    if (fullEl) {
      const q2 = state.busSearch.trim().toLowerCase();
      const filtered = allBuses.filter(function (b) {
        if (state.busFilter === 'out' && b.type !== 'out') return false;
        if (state.busFilter === 'return' && b.type !== 'return') return false;
        if (state.busFilter === 'fav' && state.favorites.indexOf(b.id) === -1) return false;
        if (!q2) return true;
        return (
          (b.titleTa || '').toLowerCase().indexOf(q2) !== -1 ||
          (b.titleEn || '').toLowerCase().indexOf(q2) !== -1 ||
          (b.chipTa || '').toLowerCase().indexOf(q2) !== -1 ||
          (b.chipEn || '').toLowerCase().indexOf(q2) !== -1 ||
          (b.time || '').toLowerCase().indexOf(q2) !== -1
        );
      });
      fullEl.innerHTML = filtered.length
        ? filtered.map(renderBusCard).join('')
        : '<p style="color:var(--muted);margin:8px 0;">' + escapeHtml(t('noBuses')) + '</p>';
    }

    document.querySelectorAll('[data-action="bus-filter"]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-filter') === state.busFilter);
    });
  }

  function renderDirectory() {
    const el = document.getElementById('directoryList');
    if (!el) return;
    const isTa = state.lang === 'ta';
    const items = DIRECTORY.filter(function (item) {
      return state.dirFilter === 'all' || item.cat === state.dirFilter;
    });

    el.innerHTML = items.length
      ? items.map(function (item) {
          return (
            '<div class="dir-item">' +
              '<div>' +
                '<strong>' + escapeHtml(isTa ? item.nameTa : item.nameEn) + '</strong>' +
                '<div style="font-size:0.82rem;color:var(--muted);">' + escapeHtml(isTa ? item.subTa : item.subEn) + '</div>' +
              '</div>' +
              '<a class="dir-call" href="tel:' + escapeHtml(item.phone) + '">📞 ' + escapeHtml(t('callNow')) + '</a>' +
            '</div>'
          );
        }).join('')
      : '<p style="color:var(--muted);margin:8px 0;">' + escapeHtml(t('noDir')) + '</p>';

    document.querySelectorAll('[data-action="dir-filter"]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-filter') === state.dirFilter);
    });
  }

  function renderNotices() {
    const el = document.getElementById('customNotices');
    if (!el) return;
    el.innerHTML = (state.notices || []).map(function (n, idx) {
      return (
        '<div class="notice-box" style="margin-top:8px;">' +
          '<div>' +
            '<strong>' + escapeHtml(n.title) + '</strong>' +
            '<p style="margin:4px 0 0 0;font-size:0.84rem;color:var(--muted);">' + escapeHtml(n.body) + '</p>' +
          '</div>' +
          '<button class="btn-sm danger" type="button" data-action="delete-notice" data-index="' + idx + '" aria-label="Delete">✕</button>' +
        '</div>'
      );
    }).join('');
  }

  function renderPrayers() {
    const el = document.getElementById('prayerList');
    if (!el) return;
    const isTa = state.lang === 'ta';
    el.innerHTML = PRAYER_TIMES.map(function (p) {
      return (
        '<div class="dir-item">' +
          '<strong>' + escapeHtml(isTa ? p.nameTa : p.nameEn) + '</strong>' +
          '<span class="bus-time-badge">' + escapeHtml(p.time) + '</span>' +
        '</div>'
      );
    }).join('');
  }

  function renderAll() {
    document.documentElement.lang = state.lang === 'ta' ? 'ta' : 'en';
    document.body.classList.toggle('dark', Boolean(state.dark));
    document.documentElement.style.setProperty('--font-scale', state.fontScale + 'px');

    const setText = function (id, val) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('appTitle', t('appTitle'));
    setText('appSubLabel', t('appSub') + ' • ' + APP_VERSION);
    setText('statusLabel', t('statusText'));
    setText('qrLabel', t('qr'));
    setText('langBtn', t('langToggle'));
    setText('themeBtn', state.dark ? '☀️' : '🌙');
    setText('townTitle', t('townTitle'));
    setText('townSub', t('townSub'));
    setText('prayerBtn', t('prayer'));
    setText('sosTitle', t('sosTitle'));
    setText('noticeTitle', t('noticeTitle'));
    setText('addNoticeBtn', t('addNotice'));
    setText('appVersionLabel', BUILD_TAG + ' • ' + APP_VERSION);
    setText('noticeDefaultText', APP_VERSION + ' — ' + t('noticeBody'));
    setText('todayBusesTitle', t('todayBuses'));
    setText('viewAllBusesBtn', t('viewAll'));

    setText('busesPageTitle', t('busesPageTitle'));
    setText('exportCsvBtn', t('exportCsv'));
    setText('addBusBtn', t('addBus'));
    setText('bfAll', t('bfAll'));
    setText('bfOut', t('bfOut'));
    setText('bfRet', t('bfRet'));
    setText('bfFav', t('bfFav'));

    setText('dirPageTitle', t('dirPageTitle'));
    setText('dfAll', t('dfAll'));
    setText('dfEmergency', t('dfEmergency'));
    setText('dfDoctors', t('dfDoctors'));
    setText('dfShops', t('dfShops'));
    setText('dfAssocs', t('dfAssocs'));

    setText('townPageTitle', t('townPageTitle'));
    setText('townAboutText', t('townAbout'));
    setText('qiblaTitle', t('qiblaTitle'));
    setText('qiblaInfo', t('qiblaInfo'));
    setText('tasbeehTitle', t('tasbeehTitle'));
    setText('tasbeehCount', String(state.tasbeeh || 0));
    setText('tasbeehIncBtn', t('tasbeehInc'));
    setText('tasbeehResetBtn', t('tasbeehReset'));
    setText('prayerCardTitle', t('prayerCardTitle'));

    setText('adminPageTitle', t('adminPageTitle'));
    setText('adminVersionBadge', APP_VERSION);
    setText('adminDesc', t('adminDesc'));
    setText('adminAddNoticeBtn', t('adminAddNotice'));
    setText('adminAddBusBtn', t('adminAddBus'));
    setText('adminCsvBtn', t('adminCsv'));
    setText('adminPrintBtn', t('adminPrint'));
    setText('adminClearCacheBtn', t('adminClearCache'));
    setText('adminResetBtn', t('adminReset'));
    setText('dockRibbonLabel', t('dockRibbon'));

    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.placeholder = t('searchPlaceholder');
    const busSearchInput = document.getElementById('busSearchInput');
    if (busSearchInput) busSearchInput.placeholder = t('busSearchPlaceholder');

    const tileLabels = {
      buses: t('buses'),
      emergency: t('emergency'),
      assocs: t('assocs'),
      shops: t('shops'),
      doctors: t('doctors'),
      tools: t('tools')
    };
    document.querySelectorAll('[data-tile]').forEach(function (tileEl) {
      const k = tileEl.getAttribute('data-tile');
      const txt = tileEl.querySelector('.tile-text');
      if (txt && tileLabels[k]) txt.textContent = tileLabels[k];
    });

    const navLabels = {
      home: t('navHome'),
      buses: t('navBuses'),
      directory: t('navDirectory'),
      town: t('navTown'),
      admin: t('navAdmin')
    };
    document.querySelectorAll('.nav-btn').forEach(function (btn) {
      const tab = btn.getAttribute('data-tab');
      const lbl = btn.querySelector('.nav-label');
      if (lbl && navLabels[tab]) lbl.textContent = navLabels[tab];
    });

    renderNotices();
    renderBuses();
    renderDirectory();
    renderPrayers();
  }

  function exportBusesCsv() {
    const rows = [['Route (TA)', 'Route (EN)', 'Details', 'Time', 'Direction']];
    getAllBuses().forEach(function (b) {
      rows.push([
        b.titleTa || '',
        b.titleEn || '',
        b.subEn || b.subTa || '',
        b.time || '',
        b.type === 'return' ? 'Return' : 'Outgoing'
      ]);
    });
    const csv = rows.map(function (r) {
      return r.map(function (cell) {
        return '"' + String(cell).replace(/"/g, '""') + '"';
      }).join(',');
    }).join('\r\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pallapatti-one-buses-' + APP_VERSION.replace(/\s+/g, '-') + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast(t('csvReady'));
  }

  function buildQrSvg() {
    return (
      '<svg width="150" height="150" viewBox="0 0 21 21" style="display:block;margin:8px auto;background:#fff;padding:8px;border-radius:12px;border:1px solid #d5e2db;" aria-label="QR Code">' +
      '<rect width="21" height="21" fill="#ffffff"/>' +
      '<path fill="#0f5132" d="M1,1h7v7h-7zM2,2v5h5v-5zM3,3h3v3h-3zM13,1h7v7h-7zM14,2v5h5v-5zM15,3h3v3h-3zM1,13h7v7h-7zM2,14v5h5v-5zM3,15h3v3h-3zM9,2h2v2h-2zM9,6h2v3h-2zM2,9h3v2h-3zM7,9h5v2h-5zM14,9h2v2h-2zM18,9h2v3h-2zM10,12h3v2h-3zM15,12h2v3h-2zM10,16h2v4h-2zM13,15h3v2h-3zM17,15h3v2h-3zM14,18h6v2h-6z"/>' +
      '</svg>'
    );
  }

  function renderQuickSearchResults(query) {
    const box = document.getElementById('quickSearchResults');
    if (!box) return;
    const q = (query || '').trim().toLowerCase();
    const isTa = state.lang === 'ta';
    const busMatches = getAllBuses().filter(function (b) {
      if (!q) return true;
      return (
        (b.titleTa || '').toLowerCase().indexOf(q) !== -1 ||
        (b.titleEn || '').toLowerCase().indexOf(q) !== -1 ||
        (b.chipTa || '').toLowerCase().indexOf(q) !== -1 ||
        (b.chipEn || '').toLowerCase().indexOf(q) !== -1 ||
        (b.time || '').toLowerCase().indexOf(q) !== -1
      );
    }).slice(0, 4);

    const dirMatches = DIRECTORY.filter(function (d) {
      if (!q) return true;
      return (
        (d.nameTa || '').toLowerCase().indexOf(q) !== -1 ||
        (d.nameEn || '').toLowerCase().indexOf(q) !== -1 ||
        (d.subTa || '').toLowerCase().indexOf(q) !== -1 ||
        (d.subEn || '').toLowerCase().indexOf(q) !== -1 ||
        (d.phone || '').toLowerCase().indexOf(q) !== -1
      );
    }).slice(0, 4);

    let out = '';
    if (busMatches.length) {
      out += '<div style="font-size:0.78rem;font-weight:800;color:var(--primary);margin:8px 0 4px 0;">🚌 ' + escapeHtml(t('buses')) + '</div>';
      out += busMatches.map(function (b) {
        return '<div class="dir-item"><div><strong>' + escapeHtml(isTa ? b.titleTa : b.titleEn) + '</strong><div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? b.subTa : b.subEn) + '</div></div><span class="bus-time-badge">' + escapeHtml(b.time) + '</span></div>';
      }).join('');
    }
    if (dirMatches.length) {
      out += '<div style="font-size:0.78rem;font-weight:800;color:var(--primary);margin:10px 0 4px 0;">📞 ' + escapeHtml(t('navDirectory')) + '</div>';
      out += dirMatches.map(function (d) {
        return '<div class="dir-item"><div><strong>' + escapeHtml(isTa ? d.nameTa : d.nameEn) + '</strong><div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? d.subTa : d.subEn) + '</div></div><a class="dir-call" href="tel:' + escapeHtml(d.phone) + '">📞 ' + escapeHtml(t('callNow')) + '</a></div>';
      }).join('');
    }
    if (!out) {
      out = '<p style="color:var(--muted);margin:10px 0;">' + escapeHtml(t('noBuses')) + '</p>';
    }
    box.innerHTML = out;
  }

  function handleAction(action, target) {
    switch (action) {
      case 'toggle-lang': {
        state.lang = state.lang === 'ta' ? 'en' : 'ta';
        saveState();
        renderAll();
        showToast(state.lang === 'ta' ? 'தமிழ் பயன்முறை' : 'English mode');
        break;
      }
      case 'toggle-font': {
        state.fontScale = state.fontScale >= 19 ? 15 : state.fontScale + 1;
        saveState();
        renderAll();
        showToast('Font: ' + state.fontScale + 'px');
        break;
      }
      case 'toggle-theme': {
        state.dark = !state.dark;
        saveState();
        renderAll();
        showToast(state.dark ? 'Dark mode' : 'Light mode');
        break;
      }
      case 'print-a4': {
        window.print();
        break;
      }
      case 'refresh': {
        const cleanUrl = window.location.href.split('?')[0];
        window.location.href = cleanUrl + '?v=' + Date.now();
        break;
      }
      case 'clear-cache': {
        showToast(t('cacheCleared'));
        const tasks = [];
        if ('caches' in window) {
          tasks.push(
            caches.keys().then(function (keys) {
              return Promise.all(keys.map(function (k) { return caches.delete(k); }));
            }).catch(function () {})
          );
        }
        if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
          tasks.push(
            navigator.serviceWorker.getRegistrations().then(function (regs) {
              return Promise.all(regs.map(function (r) { return r.unregister(); }));
            }).catch(function () {})
          );
        }
        Promise.all(tasks).finally(function () {
          setTimeout(function () {
            const cleanUrl = window.location.href.split('?')[0];
            window.location.href = cleanUrl + '?v=' + Date.now();
          }, 500);
        });
        break;
      }
      case 'qr': {
        const shareUrl = window.location.href.split('?')[0];
        openModal(
          'Pallapatti One QR (' + APP_VERSION + ')',
          buildQrSvg() +
          '<p style="text-align:center;margin:6px 0;font-size:0.86rem;"><strong>PIN: 639205 • 639207</strong></p>' +
          '<p style="text-align:center;word-break:break-all;font-size:0.78rem;color:var(--muted);">' + escapeHtml(shareUrl) + '</p>' +
          '<div style="display:flex;justify-content:center;gap:8px;margin-top:10px;">' +
            '<button class="btn-sm primary" type="button" data-action="copy-url">📋 ' + escapeHtml(t('copyLink')) + '</button>' +
          '</div>'
        );
        break;
      }
      case 'copy-url': {
        const url = window.location.href.split('?')[0];
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            showToast(t('copied'));
          }).catch(function () {
            showToast(url);
          });
        } else {
          showToast(url);
        }
        break;
      }
      case 'prayer': {
        const isTa = state.lang === 'ta';
        const listHtml = PRAYER_TIMES.map(function (p) {
          return '<div class="dir-item"><strong>' + escapeHtml(isTa ? p.nameTa : p.nameEn) + '</strong><span class="bus-time-badge">' + escapeHtml(p.time) + '</span></div>';
        }).join('');
        openModal(t('prayerCardTitle'), listHtml);
        break;
      }
      case 'gps': {
        if (!navigator.geolocation) {
          openModal('📍 GPS', 'Geolocation is not supported on this browser.');
          break;
        }
        showToast('GPS...');
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            const lat = pos.coords.latitude.toFixed(5);
            const lng = pos.coords.longitude.toFixed(5);
            openModal(
              '📍 Live GPS',
              '<p>Latitude: <strong>' + lat + '</strong><br>Longitude: <strong>' + lng + '</strong></p>' +
              '<a class="dir-call" style="display:inline-block;margin-top:6px;" href="https://maps.google.com/?q=' + lat + ',' + lng + '" target="_blank" rel="noopener">Google Maps</a>'
            );
          },
          function () {
            openModal('📍 GPS', state.lang === 'ta' ? 'இருப்பிட அனுமதி (GPS Permission) வழங்கவும்.' : 'Unable to fetch location. Please allow GPS permission.');
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
        break;
      }
      case 'sos-108': {
        showToast('108...');
        window.location.href = 'tel:108';
        break;
      }
      case 'tile': {
        const tile = target.getAttribute('data-tile');
        if (tile === 'buses') {
          switchTab('buses');
        } else if (tile === 'emergency' || tile === 'assocs' || tile === 'shops' || tile === 'doctors') {
          state.dirFilter = tile;
          renderDirectory();
          switchTab('directory');
        } else if (tile === 'tools') {
          switchTab('town');
        }
        break;
      }
      case 'view-all-buses': {
        state.busFilter = 'all';
        state.busSearch = '';
        const bInput = document.getElementById('busSearchInput');
        if (bInput) bInput.value = '';
        renderBuses();
        switchTab('buses');
        break;
      }
      case 'bus-filter': {
        state.busFilter = target.getAttribute('data-filter') || 'all';
        renderBuses();
        break;
      }
      case 'dir-filter': {
        state.dirFilter = target.getAttribute('data-filter') || 'all';
        renderDirectory();
        break;
      }
      case 'add-notice': {
        openModal(
          t('adminAddNotice'),
          '<form id="noticeForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<input id="noticeInputTitle" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'தலைப்பு (எ.கா. ஜும்ஆ அறிவிப்பு)' : 'Title (e.g. Town Notice)') + '" />' +
            '<textarea id="noticeInputBody" class="search-input" rows="3" required placeholder="' + (state.lang === 'ta' ? 'அறிவிப்பு விவரம்...' : 'Announcement details...') + '"></textarea>' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'சேமி' : 'Save') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'delete-notice': {
        const idx = parseInt(target.getAttribute('data-index'), 10);
        if (!isNaN(idx) && idx >= 0 && idx < state.notices.length) {
          state.notices.splice(idx, 1);
          saveState();
          renderNotices();
          showToast(t('noticeDeleted'));
        }
        break;
      }
      case 'add-bus': {
        openModal(
          t('adminAddBus'),
          '<form id="busForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<input id="busFrom" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'புறப்படும் ஊர் (எ.கா. பள்ளப்பட்டி)' : 'From (e.g. Pallapatti)') + '" />' +
            '<input id="busTo" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'சேரும் ஊர் (எ.கா. மதுரை)' : 'To (e.g. Madurai)') + '" />' +
            '<input id="busTime" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'நேரம் (எ.கா. 07:30 AM)' : 'Time (e.g. 07:30 AM)') + '" />' +
            '<select id="busType" class="search-input">' +
              '<option value="out">' + escapeHtml(t('bfOut')) + '</option>' +
              '<option value="return">' + escapeHtml(t('bfRet')) + '</option>' +
            '</select>' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'சேமி' : 'Save') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'fav-bus': {
        const id = target.getAttribute('data-id');
        const pos = state.favorites.indexOf(id);
        if (pos !== -1) {
          state.favorites.splice(pos, 1);
          showToast(t('save'));
        } else {
          state.favorites.push(id);
          showToast(t('saved'));
        }
        saveState();
        renderBuses();
        break;
      }
      case 'alert-bus': {
        const id = target.getAttribute('data-id');
        const bus = getAllBuses().find(function (b) { return b.id === id; });
        const pos = state.alerts.indexOf(id);
        if (pos !== -1) {
          state.alerts.splice(pos, 1);
          showToast(t('alertBtn'));
        } else {
          state.alerts.push(id);
          showToast((bus ? (state.lang === 'ta' ? bus.titleTa : bus.titleEn) + ' ' : '') + t('alertSet'));
        }
        saveState();
        renderBuses();
        break;
      }
      case 'poster-bus': {
        const id = target.getAttribute('data-id');
        const bus = getAllBuses().find(function (b) { return b.id === id; });
        if (!bus) break;
        const title = state.lang === 'ta' ? bus.titleTa : bus.titleEn;
        const sub = state.lang === 'ta' ? bus.subTa : bus.subEn;
        openModal(
          t('posterBtn'),
          '<div style="background:linear-gradient(145deg,#8ab0f8,#688de6);color:#fff;padding:18px;border-radius:22px;text-align:center;box-shadow:inset 4px 4px 10px rgba(255,255,255,0.45),inset -4px -6px 12px rgba(56,82,163,0.35),0 12px 24px rgba(104,141,230,0.35);">' +
            '<div style="font-size:0.75rem;opacity:0.9;">PALLAPATTI ONE • ' + APP_VERSION + '</div>' +
            '<h3 style="margin:8px 0 4px 0;">🚌 ' + escapeHtml(title) + '</h3>' +
            '<div style="font-size:0.86rem;opacity:0.95;">' + escapeHtml(sub) + '</div>' +
            '<div style="margin:10px auto 0 auto;display:inline-block;background:linear-gradient(145deg,#fde082,#f2bf49);color:#3b2d0a;box-shadow:inset 2px 2px 5px rgba(255,255,255,0.65),0 5px 12px rgba(0,0,0,0.16);font-weight:800;padding:6px 14px;border-radius:999px;">⏰ ' + escapeHtml(bus.time) + '</div>' +
          '</div>' +
          '<div style="display:flex;justify-content:center;gap:8px;margin-top:10px;">' +
            '<button class="btn-sm primary" type="button" data-action="print-a4">🖨️ A4 Print</button>' +
          '</div>'
        );
        break;
      }
      case 'report-bus': {
        const id = target.getAttribute('data-id');
        const bus = getAllBuses().find(function (b) { return b.id === id; });
        const title = bus ? (state.lang === 'ta' ? bus.titleTa : bus.titleEn) : 'Bus';
        openModal(
          t('reportBtn') + ' — ' + title,
          '<form id="reportForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<select id="reportReason" class="search-input">' +
              '<option>' + (state.lang === 'ta' ? 'நேரம் மாறியுள்ளது' : 'Timing changed') + '</option>' +
              '<option>' + (state.lang === 'ta' ? 'பேருந்து ரத்து செய்யப்பட்டது' : 'Bus cancelled today') + '</option>' +
              '<option>' + (state.lang === 'ta' ? 'தாமதமாக வருகிறது' : 'Running delayed') + '</option>' +
            '</select>' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'அனுப்பு' : 'Submit') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'tasbeeh-inc': {
        state.tasbeeh = (state.tasbeeh || 0) + 1;
        saveState();
        const el = document.getElementById('tasbeehCount');
        if (el) el.textContent = String(state.tasbeeh);
        break;
      }
      case 'tasbeeh-reset': {
        state.tasbeeh = 0;
        saveState();
        const el = document.getElementById('tasbeehCount');
        if (el) el.textContent = '0';
        showToast(t('tasbeehReset'));
        break;
      }
      case 'export-csv': {
        exportBusesCsv();
        break;
      }
      case 'reset-data': {
        state.favorites = [];
        state.alerts = [];
        state.notices = [];
        state.customBuses = [];
        state.tasbeeh = 0;
        saveState();
        renderAll();
        showToast(t('resetDone'));
        break;
      }
      case 'quick-search': {
        openModal(
          t('quickSearchTitle'),
          '<input id="quickSearchInput" class="search-input" type="search" placeholder="' + escapeHtml(t('quickSearchHint')) + '" autofocus />' +
          '<div id="quickSearchResults" style="margin-top:8px;"></div>'
        );
        renderQuickSearchResults('');
        setTimeout(function () {
          const inp = document.getElementById('quickSearchInput');
          if (inp) inp.focus();
        }, 60);
        break;
      }
      case 'close-modal': {
        closeModal();
        break;
      }
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (e) {
      const target = e.target.closest('[data-action], [data-tile], .nav-btn');
      if (!target) {
        if (e.target && e.target.id === 'modalBackdrop') {
          closeModal();
        }
        return;
      }

      if (target.classList.contains('nav-btn')) {
        switchTab(target.getAttribute('data-tab'));
        return;
      }

      if (target.hasAttribute('data-tile')) {
        handleAction('tile', target);
        return;
      }

      const action = target.getAttribute('data-action');
      if (action) {
        handleAction(action, target);
      }
    });

    document.addEventListener('input', function (e) {
      if (!e.target) return;
      if (e.target.id === 'searchInput') {
        state.search = e.target.value;
        renderBuses();
      } else if (e.target.id === 'busSearchInput') {
        state.busSearch = e.target.value;
        renderBuses();
      } else if (e.target.id === 'quickSearchInput') {
        renderQuickSearchResults(e.target.value);
      }
    });

    document.addEventListener('submit', function (e) {
      if (!e.target) return;
      if (e.target.id === 'noticeForm') {
        e.preventDefault();
        const titleEl = document.getElementById('noticeInputTitle');
        const bodyEl = document.getElementById('noticeInputBody');
        const title = titleEl ? titleEl.value.trim() : '';
        const body = bodyEl ? bodyEl.value.trim() : '';
        if (title && body) {
          state.notices.unshift({ title: title, body: body });
          saveState();
          renderNotices();
          closeModal();
          showToast(t('noticeAdded'));
        }
      } else if (e.target.id === 'busForm') {
        e.preventDefault();
        const fromEl = document.getElementById('busFrom');
        const toEl = document.getElementById('busTo');
        const timeEl = document.getElementById('busTime');
        const typeEl = document.getElementById('busType');
        const fromVal = fromEl ? fromEl.value.trim() : '';
        const toVal = toEl ? toEl.value.trim() : '';
        const timeVal = timeEl ? timeEl.value.trim() : '';
        const typeVal = typeEl ? typeEl.value : 'out';
        if (fromVal && toVal && timeVal) {
          const route = fromVal + ' → ' + toVal;
          state.customBuses.unshift({
            id: 'bus-custom-' + Date.now(),
            type: typeVal,
            chipTa: route,
            chipEn: route,
            titleTa: route,
            titleEn: route,
            subTa: typeVal === 'return' ? 'திரும்பும் பேருந்து' : 'பள்ளப்பட்டி சேவை',
            subEn: typeVal === 'return' ? 'Return Bus' : 'Pallapatti Service',
            time: timeVal
          });
          saveState();
          renderBuses();
          closeModal();
          showToast(t('busAdded'));
        }
      } else if (e.target.id === 'reportForm') {
        e.preventDefault();
        closeModal();
        showToast(state.lang === 'ta' ? 'புகார் பதிவு செய்யப்பட்டது' : 'Report submitted');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  function init() {
    bindEvents();
    renderAll();
    switchTab('home');

    if ('serviceWorker' in navigator && window.location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
