(function () {
  'use strict';

  const APP_VERSION = 'v1.10.1 PRO';
  const BUILD_TAG = '3D Clay v7';
  const STORAGE_KEY = 'pallapatti_one_v4_state';
  const LIVE_URL = 'https://sheikktj.github.io/pallapatti-one/';
  const QIBLA_DEG = 291;
  const REAL_QR_PATH = 'M4,4h7v1h-7zM16,4h4v1h-4zM22,4h2v1h-2zM26,4h7v1h-7zM4,5h1v1h-1zM10,5h1v1h-1zM12,5h3v1h-3zM16,5h2v1h-2zM19,5h1v1h-1zM23,5h2v1h-2zM26,5h1v1h-1zM32,5h1v1h-1zM4,6h1v1h-1zM6,6h3v1h-3zM10,6h1v1h-1zM14,6h3v1h-3zM22,6h1v1h-1zM26,6h1v1h-1zM28,6h3v1h-3zM32,6h1v1h-1zM4,7h1v1h-1zM6,7h3v1h-3zM10,7h1v1h-1zM13,7h2v1h-2zM16,7h1v1h-1zM19,7h2v1h-2zM23,7h2v1h-2zM26,7h1v1h-1zM28,7h3v1h-3zM32,7h1v1h-1zM4,8h1v1h-1zM6,8h3v1h-3zM10,8h1v1h-1zM12,8h2v1h-2zM17,8h3v1h-3zM21,8h3v1h-3zM26,8h1v1h-1zM28,8h3v1h-3zM32,8h1v1h-1zM4,9h1v1h-1zM10,9h1v1h-1zM15,9h5v1h-5zM22,9h2v1h-2zM26,9h1v1h-1zM32,9h1v1h-1zM4,10h7v1h-7zM12,10h1v1h-1zM14,10h1v1h-1zM16,10h1v1h-1zM18,10h1v1h-1zM20,10h1v1h-1zM22,10h1v1h-1zM24,10h1v1h-1zM26,10h7v1h-7zM13,11h1v1h-1zM15,11h7v1h-7zM23,11h1v1h-1zM4,12h1v1h-1zM6,12h1v1h-1zM8,12h1v1h-1zM10,12h1v1h-1zM13,12h1v1h-1zM16,12h2v1h-2zM21,12h1v1h-1zM23,12h2v1h-2zM28,12h1v1h-1zM31,12h1v1h-1zM7,13h1v1h-1zM9,13h1v1h-1zM12,13h1v1h-1zM15,13h2v1h-2zM20,13h1v1h-1zM24,13h3v1h-3zM29,13h1v1h-1zM32,13h1v1h-1zM4,14h4v1h-4zM9,14h2v1h-2zM12,14h1v1h-1zM14,14h2v1h-2zM17,14h1v1h-1zM22,14h1v1h-1zM24,14h1v1h-1zM27,14h2v1h-2zM30,14h3v1h-3zM4,15h1v1h-1zM9,15h1v1h-1zM11,15h1v1h-1zM15,15h1v1h-1zM17,15h3v1h-3zM21,15h4v1h-4zM26,15h3v1h-3zM31,15h1v1h-1zM4,16h4v1h-4zM9,16h3v1h-3zM13,16h1v1h-1zM15,16h1v1h-1zM17,16h1v1h-1zM20,16h2v1h-2zM25,16h2v1h-2zM29,16h1v1h-1zM31,16h2v1h-2zM4,17h1v1h-1zM11,17h1v1h-1zM15,17h2v1h-2zM20,17h1v1h-1zM24,17h3v1h-3zM29,17h1v1h-1zM32,17h1v1h-1zM4,18h1v1h-1zM6,18h2v1h-2zM9,18h3v1h-3zM14,18h4v1h-4zM20,18h2v1h-2zM27,18h3v1h-3zM31,18h2v1h-2zM4,19h3v1h-3zM9,19h1v1h-1zM11,19h2v1h-2zM15,19h3v1h-3zM19,19h1v1h-1zM21,19h3v1h-3zM26,19h1v1h-1zM29,19h1v1h-1zM31,19h1v1h-1zM4,20h1v1h-1zM6,20h5v1h-5zM13,20h2v1h-2zM17,20h1v1h-1zM21,20h6v1h-6zM29,20h1v1h-1zM31,20h2v1h-2zM5,21h4v1h-4zM14,21h1v1h-1zM16,21h2v1h-2zM20,21h1v1h-1zM24,21h1v1h-1zM26,21h1v1h-1zM29,21h2v1h-2zM32,21h1v1h-1zM4,22h1v1h-1zM7,22h4v1h-4zM13,22h1v1h-1zM16,22h1v1h-1zM21,22h1v1h-1zM25,22h2v1h-2zM28,22h1v1h-1zM31,22h2v1h-2zM5,23h2v1h-2zM9,23h1v1h-1zM11,23h1v1h-1zM16,23h4v1h-4zM21,23h2v1h-2zM24,23h2v1h-2zM27,23h3v1h-3zM31,23h1v1h-1zM4,24h1v1h-1zM6,24h2v1h-2zM9,24h5v1h-5zM16,24h3v1h-3zM20,24h2v1h-2zM24,24h5v1h-5zM12,25h1v1h-1zM20,25h5v1h-5zM28,25h1v1h-1zM30,25h3v1h-3zM4,26h7v1h-7zM15,26h1v1h-1zM17,26h1v1h-1zM20,26h1v1h-1zM22,26h3v1h-3zM26,26h1v1h-1zM28,26h2v1h-2zM31,26h2v1h-2zM4,27h1v1h-1zM10,27h1v1h-1zM13,27h1v1h-1zM16,27h6v1h-6zM24,27h1v1h-1zM28,27h2v1h-2zM31,27h2v1h-2zM4,28h1v1h-1zM6,28h3v1h-3zM10,28h1v1h-1zM12,28h1v1h-1zM14,28h1v1h-1zM18,28h4v1h-4zM24,28h5v1h-5zM4,29h1v1h-1zM6,29h3v1h-3zM10,29h1v1h-1zM14,29h2v1h-2zM20,29h2v1h-2zM23,29h2v1h-2zM27,29h2v1h-2zM30,29h3v1h-3zM4,30h1v1h-1zM6,30h3v1h-3zM10,30h1v1h-1zM12,30h1v1h-1zM14,30h2v1h-2zM17,30h2v1h-2zM20,30h1v1h-1zM22,30h2v1h-2zM27,30h3v1h-3zM32,30h1v1h-1zM4,31h1v1h-1zM10,31h1v1h-1zM14,31h2v1h-2zM19,31h8v1h-8zM28,31h1v1h-1zM31,31h1v1h-1zM4,32h7v1h-7zM12,32h1v1h-1zM15,32h2v1h-2zM19,32h3v1h-3zM24,32h1v1h-1zM28,32h2v1h-2zM31,32h2v1h-2z';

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
      busSearchPlaceholder: 'வழித்தடம் தேடுங்கள் (கரூர், மதுரை, சென்னை)...',
      dirSearchPlaceholder: 'மருத்துவர், கடை, சங்கம் தேடுங்கள்...',
      buses: 'பேருந்துகள்',
      emergency: 'அவசரம்',
      assocs: 'சங்கங்கள்',
      shops: 'கடைகள்',
      doctors: 'மருத்துவர்கள்',
      tools: 'கிப்லா / கருவிகள்',
      noticeTitle: 'முகப்பு அறிவிப்பு பலகை',
      addNotice: '+ சேர்',
      noticeBody: '3D Clay UI, நேரடி கிப்லா, தினசரி தொழுகை, Scan QR, தொடர்புகள் & PIN பூட்டு',
      todayBuses: 'இன்றைய பேருந்துகள்',
      viewAll: 'அனைத்தும் →',
      busesPageTitle: 'பேருந்து நேரங்கள்',
      exportCsv: '📥 CSV',
      addBus: '+ பேருந்து',
      bfAll: 'அனைத்தும்',
      bfOut: 'பள்ளப்பட்டியிலிருந்து',
      bfRet: 'திரும்பும் பேருந்து',
      bfFav: '★ சேமித்தவை',
      dirPageTitle: 'ஊர் தொடர்புப் பட்டியல்',
      addContact: '+ தொடர்பு',
      dfAll: 'அனைத்தும்',
      dfEmergency: '🚨 அவசரம்',
      dfDoctors: '🩺 மருத்துவர்கள்',
      dfShops: '🏪 கடைகள்',
      dfAssocs: '🤝 சங்கங்கள்',
      townPageTitle: 'பள்ளப்பட்டி & கருவிகள்',
      townAbout: 'பள்ளப்பட்டி (கரூர் மாவட்டம், தமிழ்நாடு) — அஞ்சல் குறியீடு 639205 & 639207. பேருந்துகள், அவசர உதவிகள், மருத்துவமனைகள், தினசரி தொழுகை நேரங்கள் மற்றும் உள்ளூர் அறிவிப்புகள் ஒரே செயலியில்.',
      qiblaTitle: '🧭 கிப்லா திசை (Qibla)',
      qiblaInfo: '291° WNW • பள்ளப்பட்டி (கரூர்)',
      compassBtn: '🧭 நேரடி திசைகாட்டி',
      compassActive: '🧭 திசைகாட்டி இயங்குகிறது',
      compassAligned: '✓ கிப்லா திசை சரியாக உள்ளது (291°)',
      compassNoSensor: 'இந்த சாதனத்தில் Compass சென்சார் இல்லை. 291° WNW திசையைப் பார்க்கவும்.',
      tasbeehTitle: '📿 தஸ்பீஹ் கவுண்டர்',
      tasbeehInc: '+1 எண்ணு',
      tasbeehReset: 'மீட்டமை',
      prayerCardTitle: 'இன்றைய தொழுகை நேரங்கள்',
      nextPrayerTag: 'அடுத்து',
      adminPageTitle: 'நிர்வாகம் & அமைப்புகள்',
      adminLockTitle: '🔒 நிர்வாக PIN பூட்டு',
      adminLockHint: 'நிர்வாகக் கருவிகளைத் திறக்க PIN-ஐ உள்ளிடவும் (இயல்பு PIN: 639205).',
      adminUnlock: 'திற',
      adminWrongPin: 'தவறான PIN! இயல்பு PIN: 639205',
      adminUnlockedMsg: 'நிர்வாகப் பகுதி திறக்கப்பட்டது',
      adminLockedMsg: 'நிர்வாகப் பகுதி பூட்டப்பட்டது',
      adminDesc: 'இங்கிருந்து புதிய அறிவிப்புகள், பேருந்து நேரங்கள், ஊர் தொடர்புகள் சேர்க்கலாம், CSV பதிவிறக்கம் மற்றும் PIN மாற்றம் செய்யலாம்.',
      adminAddNotice: '+ அறிவிப்பு சேர்',
      adminAddBus: '+ பேருந்து சேர்',
      adminAddContact: '+ தொடர்பு சேர்',
      adminCsv: '📥 பேருந்து CSV',
      adminPrint: '🖨️ A4 அச்சு',
      adminChangePin: '🔑 PIN மாற்று',
      adminLockBtn: '🔒 பூட்டு',
      adminClearCache: '♻️ Cache அழி',
      adminReset: '🗑️ தரவு மீட்டமை',
      pinChanged: 'புதிய PIN சேமிக்கப்பட்டது',
      navHome: 'முகப்பு',
      navBuses: 'பேருந்து',
      navDirectory: 'பட்டியல்',
      navTown: 'ஊர்',
      navAdmin: 'அமைப்பு',
      dockRibbon: 'உடனடி தேடல்',
      quickSearchTitle: '🔎 உடனடி தேடல் (பேருந்து, கடை, மருத்துவர்)',
      quickSearchHint: 'கரூர், மதுரை, 108, மருத்துவமனை எனத் தட்டச்சு செய்யவும்...',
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
      shareWa: 'WhatsApp பகிர்',
      copied: 'இணைப்பு நகலெடுக்கப்பட்டது',
      cacheCleared: 'Cache அழிக்கப்பட்டது! புதுப்பிக்கப்படுகிறது...',
      noticeAdded: 'அறிவிப்பு சேர்க்கப்பட்டது',
      noticeDeleted: 'அறிவிப்பு நீக்கப்பட்டது',
      busAdded: 'புதிய பேருந்து சேர்க்கப்பட்டது',
      contactAdded: 'புதிய தொடர்பு சேர்க்கப்பட்டது',
      contactDeleted: 'தொடர்பு நீக்கப்பட்டது',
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
      busSearchPlaceholder: 'Search routes (Karur, Madurai, Chennai)...',
      dirSearchPlaceholder: 'Search doctors, shops, associations...',
      buses: 'Buses',
      emergency: 'Emergency',
      assocs: 'Assocs',
      shops: 'Shops',
      doctors: 'Doctors',
      tools: 'Qibla / Tools',
      noticeTitle: 'Dashboard Notice Board',
      addNotice: '+ Add',
      noticeBody: '3D Clay UI, Live Qibla, Daily Prayer Times, Real QR, Contacts & Admin PIN',
      todayBuses: "Today's Buses",
      viewAll: 'All →',
      busesPageTitle: 'Bus Timings',
      exportCsv: '📥 CSV',
      addBus: '+ Add Bus',
      bfAll: 'All',
      bfOut: 'From Pallapatti',
      bfRet: 'Return Bus',
      bfFav: '★ Saved',
      dirPageTitle: 'Town Directory',
      addContact: '+ Contact',
      dfAll: 'All',
      dfEmergency: '🚨 Emergency',
      dfDoctors: '🩺 Doctors',
      dfShops: '🏪 Shops',
      dfAssocs: '🤝 Assocs',
      townPageTitle: 'Pallapatti & Tools',
      townAbout: 'Pallapatti (Karur District, Tamil Nadu) — PIN 639205 & 639207. Buses, emergency SOS, hospitals, daily prayer times, and local announcements in one app.',
      qiblaTitle: '🧭 Qibla Direction',
      qiblaInfo: '291° WNW • Pallapatti (Karur)',
      compassBtn: '🧭 Enable Live Compass',
      compassActive: '🧭 Live Compass Active',
      compassAligned: '✓ Aligned to Qibla (291° WNW)',
      compassNoSensor: 'Compass sensor unavailable on this device. Face 291° WNW.',
      tasbeehTitle: '📿 Tasbeeh Counter',
      tasbeehInc: '+1 Count',
      tasbeehReset: 'Reset',
      prayerCardTitle: "Today's Prayer Times",
      nextPrayerTag: 'Next',
      adminPageTitle: 'Admin & Settings',
      adminLockTitle: '🔒 Admin PIN Lock',
      adminLockHint: 'Enter Admin PIN to unlock controls (Default PIN: 639205).',
      adminUnlock: 'Unlock',
      adminWrongPin: 'Incorrect PIN! Default PIN: 639205',
      adminUnlockedMsg: 'Admin unlocked',
      adminLockedMsg: 'Admin locked',
      adminDesc: 'Add notices, bus timings, or local contacts, export CSV, print A4 sheets, or change Admin PIN.',
      adminAddNotice: '+ Add Notice',
      adminAddBus: '+ Add Bus',
      adminAddContact: '+ Add Contact',
      adminCsv: '📥 Export CSV',
      adminPrint: '🖨️ A4 Print',
      adminChangePin: '🔑 Change PIN',
      adminLockBtn: '🔒 Lock',
      adminClearCache: '♻️ Clear Cache',
      adminReset: '🗑️ Reset Data',
      pinChanged: 'New PIN saved',
      navHome: 'Home',
      navBuses: 'Buses',
      navDirectory: 'Directory',
      navTown: 'Town',
      navAdmin: 'Settings',
      dockRibbon: 'Quick Search',
      quickSearchTitle: '🔎 Quick Search (Buses, Shops, Doctors)',
      quickSearchHint: 'Type Karur, Madurai, 108, hospital...',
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
      shareWa: 'WhatsApp',
      copied: 'Link copied to clipboard',
      cacheCleared: 'Cache cleared! Reloading...',
      noticeAdded: 'Notice added',
      noticeDeleted: 'Notice removed',
      busAdded: 'Bus added successfully',
      contactAdded: 'Contact added successfully',
      contactDeleted: 'Contact removed',
      csvReady: 'CSV exported',
      resetDone: 'All local data reset'
    }
  };

  const DEFAULT_BUSES = [
    {
      id: 'bus-karur-ret',
      type: 'return',
      chipTa: 'கரூர் → பள்ளப்பட்டி • அரவக்குறிச்சி வழி',
      chipEn: 'Karur → Pallapatti • Via Aravakurichi',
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
      chipTa: 'பள்ளப்பட்டி → சென்னை • கிளாம்பாக்கம்',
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
      id: 'bus-madurai',
      type: 'out',
      chipTa: 'பள்ளப்பட்டி → மதுரை • திண்டுக்கல் வழி',
      chipEn: 'Pallapatti → Madurai • Via Dindigul',
      titleTa: 'பள்ளப்பட்டி → மதுரை',
      titleEn: 'Pallapatti → Madurai',
      subTa: 'அரவக்குறிச்சி, திண்டுக்கல் வழி',
      subEn: 'Via Aravakurichi & Dindigul',
      time: '07:00 AM'
    },
    {
      id: 'bus-dindigul',
      type: 'out',
      chipTa: 'பள்ளப்பட்டி → திண்டுக்கல் • வேடசந்தூர் வழி',
      chipEn: 'Pallapatti → Dindigul • Via Vedasandur',
      titleTa: 'பள்ளப்பட்டி → திண்டுக்கல்',
      titleEn: 'Pallapatti → Dindigul',
      subTa: 'தினசரி காலை சேவை',
      subEn: 'Daily Morning Service',
      time: '08:15 AM'
    },
    {
      id: 'bus-erode',
      type: 'out',
      chipTa: 'பள்ளப்பட்டி → ஈரோடு • காங்கேயம் வழி',
      chipEn: 'Pallapatti → Erode • Via Kangeyam',
      titleTa: 'பள்ளப்பட்டி → ஈரோடு',
      titleEn: 'Pallapatti → Erode',
      subTa: 'காங்கேயம், வெள்ளகோவில் வழி',
      subEn: 'Via Kangeyam & Vellakovil',
      time: '10:00 AM'
    },
    {
      id: 'bus-aravakurichi',
      type: 'out',
      chipTa: 'பள்ளப்பட்டி → அரவக்குறிச்சி • உள்ளூர் சேவை',
      chipEn: 'Pallapatti → Aravakurichi • Local Shuttle',
      titleTa: 'பள்ளப்பட்டி → அரவக்குறிச்சி',
      titleEn: 'Pallapatti → Aravakurichi',
      subTa: 'ஒவ்வொரு 20 நிமிடமும் நகரப் பேருந்து',
      subEn: 'Town Bus Every 20 Mins',
      time: '06:00 AM'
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

  const DEFAULT_DIRECTORY = [
    { id: 'dir-108', cat: 'emergency', nameTa: 'அவசர ஆம்புலன்ஸ் (108)', nameEn: 'Emergency Ambulance (108)', subTa: '24 மணி நேர அவசர உதவி', subEn: '24x7 Medical Emergency', phone: '108' },
    { id: 'dir-100', cat: 'emergency', nameTa: 'காவல்துறை உதவி (100)', nameEn: 'Police Helpline (100)', subTa: 'அரவக்குறிச்சி / பள்ளப்பட்டி சரகம்', subEn: 'Aravakurichi / Pallapatti Range', phone: '100' },
    { id: 'dir-101', cat: 'emergency', nameTa: 'தீயணைப்பு & மீட்பு (101)', nameEn: 'Fire & Rescue (101)', subTa: 'அவசர தீயணைப்பு சேவை', subEn: 'Emergency Fire Service', phone: '101' },
    { id: 'dir-gh', cat: 'doctors', nameTa: 'பள்ளப்பட்டி அரசு மருத்துவமனை', nameEn: 'Pallapatti Govt Hospital', subTa: 'பொது மருத்துவம் & அவசர சிகிச்சை (639205)', subEn: 'General & Emergency Care (639205)', phone: '104' },
    { id: 'dir-clinic', cat: 'doctors', nameTa: 'குழந்தைகள் & பொது நல மருத்துவமனை', nameEn: 'Town Family & Child Clinic', subTa: 'மெயின் ரோடு, பள்ளப்பட்டி', subEn: 'Main Road, Pallapatti', phone: '104' },
    { id: 'dir-med', cat: 'shops', nameTa: '24 மணி நேர மெடிக்கல் & பார்மசி', nameEn: '24x7 Town Medical & Pharmacy', subTa: 'பஸ் ஸ்டாண்ட் அருகில், 639205', subEn: 'Near Bus Stand, 639205', phone: '104' },
    { id: 'dir-mart', cat: 'shops', nameTa: 'பள்ளப்பட்டி மளிகை & அத்தியாவசியம்', nameEn: 'Pallapatti Mart & Essentials', subTa: 'கடைவீதி, பள்ளப்பட்டி', subEn: 'Bazaar Street, Pallapatti', phone: '108' },
    { id: 'dir-welf', cat: 'assocs', nameTa: 'பள்ளப்பட்டி ஊர் நலச் சங்கம்', nameEn: 'Pallapatti Town Welfare Association', subTa: 'சமூக & கல்வி உதவிகள் (639205)', subEn: 'Community & Education Support', phone: '100' },
    { id: 'dir-blood', cat: 'assocs', nameTa: 'இரத்ததானம் & இளைஞர் நற்பணி மன்றம்', nameEn: 'Youth Blood Donors & Welfare', subTa: 'அவசர இரத்த உதவி', subEn: 'Emergency Blood Support', phone: '108' }
  ];

  const defaultState = {
    lang: 'ta',
    dark: false,
    fontScale: 16,
    tab: 'home',
    search: '',
    busSearch: '',
    dirSearch: '',
    busFilter: 'all',
    dirFilter: 'all',
    favorites: [],
    alerts: [],
    notices: [],
    customBuses: [],
    customContacts: [],
    tasbeeh: 0,
    adminPin: '639205'
  };

  let state = loadState();
  let adminUnlocked = false;
  let compassActive = false;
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
        customContacts: state.customContacts,
        tasbeeh: state.tasbeeh,
        adminPin: state.adminPin
      }));
    } catch (e) {}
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

  function getAllContacts() {
    return (state.customContacts || []).concat(DEFAULT_DIRECTORY);
  }

  // Dynamic Astronomical Prayer Time Calculation for Pallapatti (10.7204 N, 77.8936 E, IST +5.5)
  function computeDailyPrayers(now) {
    const d = now || new Date();
    let y = d.getFullYear();
    let m = d.getMonth() + 1;
    const day = d.getDate();
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
    const D = jd - 2451545.0;
    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;
    const lat = 10.7204;
    const lng = 77.8936;
    const tz = 5.5;

    const g = ((357.529 + 0.98560028 * D) % 360 + 360) % 360;
    const q = ((280.459 + 0.98564736 * D) % 360 + 360) % 360;
    const L = ((q + 1.915 * Math.sin(g * rad) + 0.020 * Math.sin(2 * g * rad)) % 360 + 360) % 360;
    const e = 23.439 - 0.00000036 * D;
    let RA = (Math.atan2(Math.cos(e * rad) * Math.sin(L * rad), Math.cos(L * rad)) * deg) / 15;
    RA = ((RA % 24) + 24) % 24;
    const decl = Math.asin(Math.sin(e * rad) * Math.sin(L * rad)) * deg;
    let eqt = q / 15 - RA;
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;

    const noon = 12 + tz - lng / 15 - eqt;
    const sunAngle = function (angle) {
      let v = (-Math.sin(angle * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
              (Math.cos(lat * rad) * Math.cos(decl * rad));
      v = Math.max(-1, Math.min(1, v));
      return (Math.acos(v) * deg) / 15;
    };
    const asrDelta = function () {
      const alt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * rad))) * deg;
      let v = (Math.sin(alt * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
              (Math.cos(lat * rad) * Math.cos(decl * rad));
      v = Math.max(-1, Math.min(1, v));
      return (Math.acos(v) * deg) / 15;
    };
    const toMins = function (h) {
      return Math.round((((h % 24) + 24) % 24) * 60) % 1440;
    };
    const fmt = function (mins) {
      const hh24 = Math.floor(mins / 60) % 24;
      const mm = mins % 60;
      const ampm = hh24 < 12 ? 'AM' : 'PM';
      const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
      return (hh12 < 10 ? '0' : '') + hh12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ampm;
    };

    const items = [
      { key: 'fajr', nameTa: 'ஃபஜ்ர் (Fajr)', nameEn: 'Fajr', mins: toMins(noon - sunAngle(18)) },
      { key: 'sunrise', nameTa: 'சூரிய உதயம் (Sunrise)', nameEn: 'Sunrise', mins: toMins(noon - sunAngle(0.833)), infoOnly: true },
      { key: 'dhuhr', nameTa: 'லுஹர் (Dhuhr)', nameEn: 'Dhuhr', mins: toMins(noon + 2 / 60) },
      { key: 'asr', nameTa: 'அஸர் (Asr)', nameEn: 'Asr', mins: toMins(noon + asrDelta()) },
      { key: 'maghrib', nameTa: 'மஃக்ரிப் (Maghrib)', nameEn: 'Maghrib', mins: toMins(noon + sunAngle(0.833)) },
      { key: 'isha', nameTa: 'இஷா (Isha)', nameEn: 'Isha', mins: toMins(noon + sunAngle(18)) }
    ];

    const nowMins = d.getHours() * 60 + d.getMinutes();
    let nextKey = 'fajr';
    for (let i = 0; i < items.length; i++) {
      if (!items[i].infoOnly && items[i].mins > nowMins) {
        nextKey = items[i].key;
        break;
      }
    }
    return items.map(function (it) {
      return {
        nameTa: it.nameTa,
        nameEn: it.nameEn,
        time: fmt(it.mins),
        isNext: it.key === nextKey
      };
    });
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

    if (state.tab === 'admin') renderAdminState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAdminState() {
    const locked = document.getElementById('adminLockedBox');
    const unlocked = document.getElementById('adminUnlockedBox');
    if (locked) locked.style.display = adminUnlocked ? 'none' : 'flex';
    if (unlocked) unlocked.style.display = adminUnlocked ? 'block' : 'none';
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
    const q = (state.dirSearch || '').trim().toLowerCase();
    const items = getAllContacts().filter(function (item) {
      if (state.dirFilter !== 'all' && item.cat !== state.dirFilter) return false;
      if (!q) return true;
      return (
        (item.nameTa || '').toLowerCase().indexOf(q) !== -1 ||
        (item.nameEn || '').toLowerCase().indexOf(q) !== -1 ||
        (item.subTa || '').toLowerCase().indexOf(q) !== -1 ||
        (item.subEn || '').toLowerCase().indexOf(q) !== -1 ||
        (item.phone || '').toLowerCase().indexOf(q) !== -1
      );
    });

    el.innerHTML = items.length
      ? items.map(function (item) {
          const delBtn = item.custom
            ? '<button class="btn-sm danger" type="button" data-action="delete-contact" data-id="' + escapeHtml(item.id) + '" aria-label="Delete">✕</button>'
            : '';
          return (
            '<div class="dir-item">' +
              '<div>' +
                '<strong>' + escapeHtml(isTa ? (item.nameTa || item.nameEn) : (item.nameEn || item.nameTa)) + '</strong>' +
                '<div style="font-size:0.82rem;color:var(--muted);">' + escapeHtml(isTa ? (item.subTa || item.subEn) : (item.subEn || item.subTa)) + '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
                '<a class="dir-call" href="tel:' + escapeHtml(item.phone) + '">📞 ' + escapeHtml(t('callNow')) + '</a>' +
                delBtn +
              '</div>' +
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
    const dateBadge = document.getElementById('prayerDateBadge');
    const now = new Date();
    if (dateBadge) {
      try {
        dateBadge.textContent = now.toLocaleDateString(state.lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short' });
      } catch (e) {
        dateBadge.textContent = '639205';
      }
    }
    if (!el) return;
    const isTa = state.lang === 'ta';
    const prayers = computeDailyPrayers(now);
    el.innerHTML = prayers.map(function (p) {
      return (
        '<div class="dir-item' + (p.isNext ? ' next-prayer' : '') + '">' +
          '<div><strong>' + escapeHtml(isTa ? p.nameTa : p.nameEn) + '</strong>' +
          (p.isNext ? '<span class="next-tag">' + escapeHtml(t('nextPrayerTag')) + '</span>' : '') +
          '</div>' +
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
    setText('addContactBtn', t('addContact'));
    setText('dfAll', t('dfAll'));
    setText('dfEmergency', t('dfEmergency'));
    setText('dfDoctors', t('dfDoctors'));
    setText('dfShops', t('dfShops'));
    setText('dfAssocs', t('dfAssocs'));

    setText('townPageTitle', t('townPageTitle'));
    setText('townAboutText', t('townAbout'));
    setText('qiblaTitle', t('qiblaTitle'));
    if (!compassActive) setText('qiblaInfo', t('qiblaInfo'));
    setText('compassBtn', compassActive ? t('compassActive') : t('compassBtn'));
    setText('tasbeehTitle', t('tasbeehTitle'));
    setText('tasbeehCount', String(state.tasbeeh || 0));
    setText('tasbeehIncBtn', t('tasbeehInc'));
    setText('tasbeehResetBtn', t('tasbeehReset'));
    setText('prayerCardTitle', t('prayerCardTitle'));

    setText('adminPageTitle', t('adminPageTitle'));
    setText('adminVersionBadge', APP_VERSION);
    setText('adminLockTitle', t('adminLockTitle'));
    setText('adminLockHint', t('adminLockHint'));
    setText('adminUnlockBtn', t('adminUnlock'));
    setText('adminDesc', t('adminDesc'));
    setText('adminAddNoticeBtn', t('adminAddNotice'));
    setText('adminAddBusBtn', t('adminAddBus'));
    setText('adminAddContactBtn', t('adminAddContact'));
    setText('adminCsvBtn', t('adminCsv'));
    setText('adminPrintBtn', t('adminPrint'));
    setText('adminChangePinBtn', t('adminChangePin'));
    setText('adminLockBtn', t('adminLockBtn'));
    setText('adminClearCacheBtn', t('adminClearCache'));
    setText('adminResetBtn', t('adminReset'));
    setText('dockRibbonLabel', t('dockRibbon'));

    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.placeholder = t('searchPlaceholder');
    const busSearchInput = document.getElementById('busSearchInput');
    if (busSearchInput) busSearchInput.placeholder = t('busSearchPlaceholder');
    const dirSearchInput = document.getElementById('dirSearchInput');
    if (dirSearchInput) dirSearchInput.placeholder = t('dirSearchPlaceholder');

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
    renderAdminState();
  }

  function startCompassListener() {
    const onOrient = function (ev) {
      let heading = null;
      if (typeof ev.webkitCompassHeading === 'number') {
        heading = ev.webkitCompassHeading;
      } else if (typeof ev.alpha === 'number') {
        heading = (360 - ev.alpha) % 360;
      }
      if (heading === null || isNaN(heading)) return;
      const dial = document.getElementById('qiblaDial');
      const ring = document.getElementById('qiblaRing');
      const info = document.getElementById('qiblaInfo');
      if (dial) dial.style.transform = 'rotate(' + (-heading).toFixed(1) + 'deg)';
      const diff = Math.abs((((heading - QIBLA_DEG) % 360) + 540) % 360 - 180);
      const aligned = diff <= 10;
      if (ring) ring.classList.toggle('aligned', aligned);
      if (info) {
        info.textContent = aligned
          ? t('compassAligned')
          : Math.round(heading) + '° → Qibla ' + QIBLA_DEG + '° WNW';
      }
    };
    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute', onOrient, true);
    } else if ('ondeviceorientation' in window) {
      window.addEventListener('deviceorientation', onOrient, true);
    } else {
      showToast(t('compassNoSensor'));
      return;
    }
    compassActive = true;
    const btn = document.getElementById('compassBtn');
    if (btn) btn.textContent = t('compassActive');
    showToast(t('compassActive'));
  }

  function enableLiveCompass() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(function (res) {
        if (res === 'granted') {
          startCompassListener();
        } else {
          showToast(t('compassNoSensor'));
        }
      }).catch(function () {
        showToast(t('compassNoSensor'));
      });
    } else {
      startCompassListener();
    }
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
      '<svg width="196" height="196" viewBox="0 0 37 37" shape-rendering="crispEdges" style="display:block;margin:8px auto;background:#ffffff;border-radius:16px;box-shadow:0 6px 18px rgba(90,104,155,0.22);" aria-label="Pallapatti One Scannable QR Code">' +
        '<rect width="37" height="37" fill="#ffffff"/>' +
        '<path fill="#1b2238" d="' + REAL_QR_PATH + '"/>' +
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

    const dirMatches = getAllContacts().filter(function (d) {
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
        return '<div class="dir-item"><div><strong>' + escapeHtml(isTa ? (d.nameTa || d.nameEn) : (d.nameEn || d.nameTa)) + '</strong><div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? (d.subTa || d.subEn) : (d.subEn || d.subTa)) + '</div></div><a class="dir-call" href="tel:' + escapeHtml(d.phone) + '">📞 ' + escapeHtml(t('callNow')) + '</a></div>';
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
        const waText = encodeURIComponent('Pallapatti One (639205 • 639207) - Buses, SOS, Prayer Times & Directory: ' + LIVE_URL);
        openModal(
          'Pallapatti One QR (' + APP_VERSION + ')',
          buildQrSvg() +
          '<p style="text-align:center;margin:6px 0;font-size:0.86rem;"><strong>PIN: 639205 • 639207</strong></p>' +
          '<p style="text-align:center;word-break:break-all;font-size:0.78rem;color:var(--muted);">' + escapeHtml(LIVE_URL) + '</p>' +
          '<div style="display:flex;justify-content:center;gap:8px;margin-top:10px;flex-wrap:wrap;">' +
            '<button class="btn-sm primary" type="button" data-action="copy-url">📋 ' + escapeHtml(t('copyLink')) + '</button>' +
            '<a class="btn-sm wa" href="https://wa.me/?text=' + waText + '" target="_blank" rel="noopener">💬 ' + escapeHtml(t('shareWa')) + '</a>' +
          '</div>'
        );
        break;
      }
      case 'copy-url': {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(LIVE_URL).then(function () {
            showToast(t('copied'));
          }).catch(function () {
            showToast(LIVE_URL);
          });
        } else {
          showToast(LIVE_URL);
        }
        break;
      }
      case 'prayer': {
        const isTa = state.lang === 'ta';
        const prayers = computeDailyPrayers(new Date());
        const listHtml = prayers.map(function (p) {
          return '<div class="dir-item' + (p.isNext ? ' next-prayer' : '') + '"><div><strong>' + escapeHtml(isTa ? p.nameTa : p.nameEn) + '</strong>' + (p.isNext ? '<span class="next-tag">' + escapeHtml(t('nextPrayerTag')) + '</span>' : '') + '</div><span class="bus-time-badge">' + escapeHtml(p.time) + '</span></div>';
        }).join('');
        openModal('🕌 ' + t('prayerCardTitle'), listHtml);
        break;
      }
      case 'enable-compass': {
        enableLiveCompass();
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
            const mapLink = 'https://maps.google.com/?q=' + lat + ',' + lng;
            const waSos = encodeURIComponent('🚨 SOS Emergency Location (Pallapatti One): ' + mapLink);
            openModal(
              '📍 Live GPS',
              '<p>Latitude: <strong>' + lat + '</strong><br>Longitude: <strong>' + lng + '</strong></p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
                '<a class="dir-call" href="' + mapLink + '" target="_blank" rel="noopener">🗺️ Google Maps</a>' +
                '<a class="btn-sm wa" href="https://wa.me/?text=' + waSos + '" target="_blank" rel="noopener">💬 SOS WhatsApp</a>' +
              '</div>'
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
            '<input id="busTo" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'சேரும் ஊர் (எ.கா. சேலம்)' : 'To (e.g. Salem)') + '" />' +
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
      case 'add-contact': {
        openModal(
          t('adminAddContact'),
          '<form id="contactForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<select id="contactCat" class="search-input">' +
              '<option value="shops">' + escapeHtml(t('dfShops')) + '</option>' +
              '<option value="doctors">' + escapeHtml(t('dfDoctors')) + '</option>' +
              '<option value="assocs">' + escapeHtml(t('dfAssocs')) + '</option>' +
              '<option value="emergency">' + escapeHtml(t('dfEmergency')) + '</option>' +
            '</select>' +
            '<input id="contactName" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'பெயர் (எ.கா. நூர் மெடிக்கல்)' : 'Name (e.g. Noor Medical)') + '" />' +
            '<input id="contactSub" class="search-input" placeholder="' + (state.lang === 'ta' ? 'முகவரி / விவரம் (எ.கா. கடைவீதி, 639205)' : 'Address / Details') + '" />' +
            '<input id="contactPhone" class="search-input" type="tel" required placeholder="' + (state.lang === 'ta' ? 'தொலைபேசி எண் (எ.கா. 9876543210)' : 'Phone number') + '" />' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'சேமி' : 'Save') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'delete-contact': {
        const id = target.getAttribute('data-id');
        state.customContacts = (state.customContacts || []).filter(function (c) { return c.id !== id; });
        saveState();
        renderDirectory();
        showToast(t('contactDeleted'));
        break;
      }
      case 'change-pin': {
        openModal(
          t('adminChangePin'),
          '<form id="changePinForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<input id="newPinInput" class="search-input" type="password" inputmode="numeric" minlength="4" maxlength="6" required placeholder="' + (state.lang === 'ta' ? 'புதிய 4-6 இலக்க PIN' : 'New 4-6 digit PIN') + '" />' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'சேமி' : 'Save') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'lock-admin': {
        adminUnlocked = false;
        renderAdminState();
        showToast(t('adminLockedMsg'));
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
        const waMsg = encodeURIComponent('🚌 ' + title + ' (' + sub + ') — ⏰ ' + bus.time + '\nPallapatti One: ' + LIVE_URL);
        openModal(
          t('posterBtn'),
          '<div style="background:linear-gradient(145deg,#8ab0f8,#688de6);color:#fff;padding:18px;border-radius:22px;text-align:center;box-shadow:inset 4px 4px 10px rgba(255,255,255,0.45),inset -4px -6px 12px rgba(56,82,163,0.35),0 12px 24px rgba(104,141,230,0.35);">' +
            '<div style="font-size:0.75rem;opacity:0.9;">PALLAPATTI ONE • ' + APP_VERSION + '</div>' +
            '<h3 style="margin:8px 0 4px 0;">🚌 ' + escapeHtml(title) + '</h3>' +
            '<div style="font-size:0.86rem;opacity:0.95;">' + escapeHtml(sub) + '</div>' +
            '<div style="margin:10px auto 0 auto;display:inline-block;background:linear-gradient(145deg,#fde082,#f2bf49);color:#3b2d0a;box-shadow:inset 2px 2px 5px rgba(255,255,255,0.65),0 5px 12px rgba(0,0,0,0.16);font-weight:800;padding:6px 14px;border-radius:999px;">⏰ ' + escapeHtml(bus.time) + '</div>' +
          '</div>' +
          '<div style="display:flex;justify-content:center;gap:8px;margin-top:10px;flex-wrap:wrap;">' +
            '<button class="btn-sm primary" type="button" data-action="print-a4">🖨️ A4 Print</button>' +
            '<a class="btn-sm wa" href="https://wa.me/?text=' + waMsg + '" target="_blank" rel="noopener">💬 ' + escapeHtml(t('shareWa')) + '</a>' +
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
        state.customContacts = [];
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
      } else if (e.target.id === 'dirSearchInput') {
        state.dirSearch = e.target.value;
        renderDirectory();
      } else if (e.target.id === 'quickSearchInput') {
        renderQuickSearchResults(e.target.value);
      }
    });

    document.addEventListener('submit', function (e) {
      if (!e.target) return;
      if (e.target.id === 'adminPinForm') {
        e.preventDefault();
        const pinEl = document.getElementById('adminPinInput');
        const entered = pinEl ? pinEl.value.trim() : '';
        if (entered === (state.adminPin || '639205')) {
          adminUnlocked = true;
          if (pinEl) pinEl.value = '';
          renderAdminState();
          showToast(t('adminUnlockedMsg'));
        } else {
          showToast(t('adminWrongPin'));
        }
      } else if (e.target.id === 'changePinForm') {
        e.preventDefault();
        const np = document.getElementById('newPinInput');
        const val = np ? np.value.trim() : '';
        if (val.length >= 4) {
          state.adminPin = val;
          saveState();
          closeModal();
          showToast(t('pinChanged'));
        }
      } else if (e.target.id === 'noticeForm') {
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
      } else if (e.target.id === 'contactForm') {
        e.preventDefault();
        const catEl = document.getElementById('contactCat');
        const nameEl = document.getElementById('contactName');
        const subEl = document.getElementById('contactSub');
        const phoneEl = document.getElementById('contactPhone');
        const catVal = catEl ? catEl.value : 'shops';
        const nameVal = nameEl ? nameEl.value.trim() : '';
        const subVal = subEl ? subEl.value.trim() : 'பள்ளப்பட்டி • 639205';
        const phoneVal = phoneEl ? phoneEl.value.trim() : '';
        if (nameVal && phoneVal) {
          state.customContacts = state.customContacts || [];
          state.customContacts.unshift({
            id: 'dir-custom-' + Date.now(),
            cat: catVal,
            nameTa: nameVal,
            nameEn: nameVal,
            subTa: subVal || 'பள்ளப்பட்டி • 639205',
            subEn: subVal || 'Pallapatti • 639205',
            phone: phoneVal,
            custom: true
          });
          saveState();
          renderDirectory();
          closeModal();
          showToast(t('contactAdded'));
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
