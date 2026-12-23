(function () {
  'use strict';

  const APP_VERSION = 'v1.10.1 PRO';
  const BUILD_TAG = '3D Clay v15';
  const STORAGE_KEY = 'pallapatti_one_v4_state';
  const LIVE_URL = 'https://sheikktj.github.io/pallapatti-one/';
  



















let QIBLA_DEG = 288.3;
let QIBLA_DIR = 'WNW';
let QIBLA_DIST_KM = 4389;
let QIBLA_PLACE_TA = 'கோவளம், சென்னை';
let QIBLA_PLACE_EN = 'Kovalam, Chennai';
let QIBLA_LOC_SOURCE = 'default';
let QIBLA_PRESET_ID = 'kovalam_chennai';
let QIBLA_GPS_STATUS = '';
let QIBLA_SENSOR_STATUS = '';
let QIBLA_LAST_RAW_H = null;

const P1_QIBLA_CITIES = [
  { id: 'kovalam_chennai', ta: 'கோவளம், சென்னை', en: 'Kovalam, Chennai', lat: 12.7870, lon: 80.2500 },
  { id: 'chennai', ta: 'சென்னை', en: 'Chennai', lat: 13.0827, lon: 80.2707 },
  { id: 'pallapatti', ta: 'பள்ளப்பட்டி (கரூர்)', en: 'Pallapatti (Karur)', lat: 10.7220, lon: 77.8950 },
  { id: 'karur', ta: 'கரூர்', en: 'Karur', lat: 10.9601, lon: 78.0766 },
  { id: 'coimbatore', ta: 'கோயம்புத்தூர்', en: 'Coimbatore', lat: 11.0168, lon: 76.9558 },
  { id: 'trichy', ta: 'திருச்சி', en: 'Trichy', lat: 10.7905, lon: 78.7047 },
  { id: 'madurai', ta: 'மதுரை', en: 'Madurai', lat: 9.9252, lon: 78.1198 },
  { id: 'erode', ta: 'ஈரோடு', en: 'Erode', lat: 11.3410, lon: 77.7172 },
  { id: 'salem', ta: 'சேலம்', en: 'Salem', lat: 11.6643, lon: 78.1460 },
  { id: 'bengaluru', ta: 'பெங்களூரு', en: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { id: 'hyderabad', ta: 'ஹைதராபாத்', en: 'Hyderabad', lat: 17.3850, lon: 78.4867 },
  { id: 'mumbai', ta: 'மும்பை', en: 'Mumbai', lat: 19.0760, lon: 72.8777 },
  { id: 'delhi', ta: 'டெல்லி', en: 'New Delhi', lat: 28.6139, lon: 77.2090 },
  { id: 'dubai', ta: 'துபாய் (UAE)', en: 'Dubai (UAE)', lat: 25.2048, lon: 55.2708 },
  { id: 'abudhabi', ta: 'அபுதாபி (UAE)', en: 'Abu Dhabi (UAE)', lat: 24.4539, lon: 54.3773 },
  { id: 'riyadh', ta: 'ரியாத் (Saudi)', en: 'Riyadh (Saudi)', lat: 24.7136, lon: 46.6753 },
  { id: 'doha', ta: 'தோஹா (Qatar)', en: 'Doha (Qatar)', lat: 25.2854, lon: 51.5310 },
  { id: 'kuwait', ta: 'குவைத்', en: 'Kuwait City', lat: 29.3759, lon: 47.9774 },
  { id: 'singapore', ta: 'சிங்கப்பூர்', en: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { id: 'kualalumpur', ta: 'கோலாலம்பூர்', en: 'Kuala Lumpur', lat: 3.1390, lon: 101.6869 },
  { id: 'london', ta: 'லண்டன் (UK)', en: 'London (UK)', lat: 51.5074, lon: -0.1278 },
  { id: 'newyork', ta: 'நியூயார்க் (USA)', en: 'New York (USA)', lat: 40.7128, lon: -74.0060 }
];

function p1GetQiblaOffset() {
  const v = parseFloat(localStorage.getItem('p1_qibla_offset_v1') || '0');
  return isNaN(v) ? 0 : v;
}

function p1SetQiblaOffset(val) {
  const norm = Math.round(((((val % 360) + 540) % 360) - 180) * 10) / 10;
  try { localStorage.setItem('p1_qibla_offset_v1', String(norm)); } catch (e) {}
  p1RenderQiblaTools();
}

function p1GetSensorMode() {
  const m = localStorage.getItem('p1_qibla_smode_v1') || 'std';
  return (m === 'inv' || m === 'fusion') ? m : 'std';
}

function p1SetSensorMode(mode) {
  try { localStorage.setItem('p1_qibla_smode_v1', mode); } catch (e) {}
  p1SetQiblaOffset(0);
  if (typeof startCompassListener === 'function') startCompassListener();
  p1RenderQiblaTools();
}

function p1CalcQiblaFromCoords(lat, lon) {
  const kLat = 21.422487 * Math.PI / 180;
  const kLon = 39.826206 * Math.PI / 180;
  const uLat = lat * Math.PI / 180;
  const uLon = lon * Math.PI / 180;
  const dLon = kLon - uLon;
  const y = Math.sin(dLon) * Math.cos(kLat);
  const x = Math.cos(uLat) * Math.sin(kLat) - Math.sin(uLat) * Math.cos(kLat) * Math.cos(dLon);
  const deg = Math.round((((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360) * 10) / 10;
  const dLat = kLat - uLat;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(uLat) * Math.cos(kLat) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const km = Math.round(2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a))));
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return { deg: deg, dir: dirs[Math.round(deg / 22.5) % 16], km: km };
}

function p1UpdateQiblaTopBadge() {
  document.documentElement.style.setProperty('--qibla-deg', QIBLA_DEG + 'deg');
  const titleEl = document.getElementById('qiblaTitle');
  const card = titleEl ? (titleEl.closest('.card, .clay-card, section, div[id*="qibla" i]') || titleEl.parentElement && titleEl.parentElement.parentElement) : null;
  if (!card) return;
  const badgeText = QIBLA_DEG + '° ' + QIBLA_DIR;
  let badge = document.getElementById('p1DynamicQiblaBadge');
  if (!badge) {
    const candidates = Array.from(card.querySelectorAll('span, div, b, strong'));
    badge = candidates.find(function (el) {
      if (el.id === 'qiblaInfo' || el.closest('#p1QiblaToolsBox') || el.children.length > 0) return false;
      const t = (el.textContent || '').trim();
      return /^\d+(?:\.\d+)?°\s*(?:N|NNE|NE|ENE|E|ESE|SE|SSE|S|SSW|SW|WSW|W|WNW|NW|NNW)$/i.test(t);
    });
    if (badge) badge.id = 'p1DynamicQiblaBadge';
  }
  if (badge && badge.textContent !== badgeText) {
    badge.textContent = badgeText;
  }
}

function p1SyncQiblaVar() {
  p1UpdateQiblaTopBadge();
}

function p1ApplyQiblaLocation(lat, lon, source, placeTa, placeEn, presetId) {
  const r = p1CalcQiblaFromCoords(lat, lon);
  QIBLA_DEG = r.deg;
  QIBLA_DIR = r.dir;
  QIBLA_DIST_KM = r.km;
  QIBLA_LOC_SOURCE = source;
  QIBLA_PLACE_TA = placeTa;
  QIBLA_PLACE_EN = placeEn;
  QIBLA_PRESET_ID = presetId || '';
  const ta = (typeof state !== 'undefined' && state.lang === 'ta');
  const place = ta ? QIBLA_PLACE_TA : QIBLA_PLACE_EN;
  QIBLA_GPS_STATUS = (source === 'gps' ? '📍 ' : '🌍 ') + place + ' (' + r.deg + '° ' + r.dir + ' • ' + r.km.toLocaleString() + ' km)';
  try {
    localStorage.setItem('p1_qibla_gps_v2', JSON.stringify({
      lat: lat, lon: lon, source: source, placeTa: placeTa, placeEn: placeEn, presetId: QIBLA_PRESET_ID
    }));
  } catch (e) {}
  p1UpdateQiblaTopBadge();
  const info = document.getElementById('qiblaInfo');
  if (info && !compassActive) {
    info.textContent = QIBLA_DEG + '° ' + QIBLA_DIR + ' · ' + place;
  }
  p1RenderQiblaTools();
}

function p1ReverseGeocodePlace(lat, lon) {
  const url = 'https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&localityLanguage=en';
  fetch(url).then(function (res) { return res.ok ? res.json() : null; }).then(function (data) {
    if (!data) return;
    const parts = [];
    const loc = (data.locality || '').trim();
    const city = (data.city || '').trim();
    const region = (data.principalSubdivision || '').trim();
    if (loc) parts.push(loc);
    if (city && city.toLowerCase() !== loc.toLowerCase()) parts.push(city);
    else if (!city && region && region.toLowerCase() !== loc.toLowerCase()) parts.push(region);
    if (!parts.length && data.countryName) parts.push(data.countryName);
    const name = parts.join(', ');
    if (name && QIBLA_LOC_SOURCE === 'gps') {
      p1ApplyQiblaLocation(lat, lon, 'gps', name, name, '');
    }
  }).catch(function () {});
}

function p1LoadSavedQiblaGPS() {
  try {
    const raw = localStorage.getItem('p1_qibla_gps_v2');
    if (raw) {
      const saved = JSON.parse(raw);
      if (typeof saved.lat === 'number' && typeof saved.lon === 'number') {
        p1ApplyQiblaLocation(
          saved.lat, saved.lon,
          saved.source || 'gps',
          saved.placeTa || (saved.lat.toFixed(3) + '°, ' + saved.lon.toFixed(3) + '°'),
          saved.placeEn || (saved.lat.toFixed(3) + '°, ' + saved.lon.toFixed(3) + '°'),
          saved.presetId || ''
        );
        return;
      }
    }
  } catch (e) {}
  p1ApplyQiblaLocation(12.7870, 80.2500, 'preset', 'கோவளம், சென்னை', 'Kovalam, Chennai', 'kovalam_chennai');
}

function p1RenderQiblaTools() {
  const info = document.getElementById('qiblaInfo');
  if (!info || !info.parentElement) return;
  const ta = (typeof state !== 'undefined' && state.lang === 'ta');

  const oldLine = document.getElementById('p1QiblaStatusLine');
  if (oldLine) oldLine.remove();

  let wrap = document.getElementById('p1QiblaToolsBox');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'p1QiblaToolsBox';
    wrap.className = 'p1-qibla-tools';
    wrap.innerHTML =
      '<div id="p1QiblaStatusText" class="p1-qibla-status-line"></div>' +
      '<div class="p1-qibla-loc-row">' +
        '<button type="button" id="p1QiblaGpsBtn" class="p1-qibla-mini-btn"></button>' +
        '<select id="p1QiblaCitySel" class="p1-qibla-city-sel"></select>' +
      '</div>' +
      '<div class="p1-qibla-action-row">' +
        '<button type="button" id="p1QiblaCalBtn" class="p1-qibla-mini-btn amber"></button>' +
        '<button type="button" id="p1QiblaGMapBtn" class="p1-qibla-mini-btn blue"></button>' +
      '</div>' +
      '<div id="p1QiblaOffBox" class="p1-qibla-offset-box">' +
        '<div id="p1QiblaOffTip"></div>' +
        '<div id="p1QiblaModeLbl" style="margin-top:8px;font-size:11px;font-weight:800;"></div>' +
        '<div class="p1-qibla-offset-controls">' +
          '<button type="button" id="p1QModeStd" class="p1-qibla-off-btn">Std (360-α)</button>' +
          '<button type="button" id="p1QModeInv" class="p1-qibla-off-btn">Direct (α)</button>' +
          '<button type="button" id="p1QModeFus" class="p1-qibla-off-btn">3D Fusion</button>' +
        '</div>' +
        '<div class="p1-qibla-offset-controls">' +
          '<button type="button" id="p1QOffM5" class="p1-qibla-off-btn">-5°</button>' +
          '<button type="button" id="p1QOffM1" class="p1-qibla-off-btn">-1°</button>' +
          '<span id="p1QOffVal" style="min-width:52px;font-weight:900;">0°</span>' +
          '<button type="button" id="p1QOffP1" class="p1-qibla-off-btn">+1°</button>' +
          '<button type="button" id="p1QOffP5" class="p1-qibla-off-btn">+5°</button>' +
        '</div>' +
        '<div class="p1-qibla-offset-controls">' +
          '<button type="button" id="p1QOffReset" class="p1-qibla-off-btn" style="background:#475569;"></button>' +
          '<button type="button" id="p1QOffRestart" class="p1-qibla-off-btn" style="background:#0d9488;"></button>' +
        '</div>' +
      '</div>';
    info.insertAdjacentElement('afterend', wrap);

    document.getElementById('p1QiblaGpsBtn').addEventListener('click', function () {
      updateQiblaAngleFromGPS(true);
    });
    document.getElementById('p1QiblaCitySel').addEventListener('change', function (e) {
      const id = e.target.value;
      if (!id) {
        updateQiblaAngleFromGPS(true);
        return;
      }
      const c = P1_QIBLA_CITIES.find(function (x) { return x.id === id; });
      if (c) p1ApplyQiblaLocation(c.lat, c.lon, 'preset', c.ta, c.en, c.id);
    });
    document.getElementById('p1QiblaCalBtn').addEventListener('click', function () {
      const box = document.getElementById('p1QiblaOffBox');
      if (box) box.classList.toggle('open');
    });
    document.getElementById('p1QiblaGMapBtn').addEventListener('click', function () {
      window.open('https://qiblafinder.withgoogle.com/', '_blank');
    });
    document.getElementById('p1QModeStd').addEventListener('click', function () { p1SetSensorMode('std'); });
    document.getElementById('p1QModeInv').addEventListener('click', function () { p1SetSensorMode('inv'); });
    document.getElementById('p1QModeFus').addEventListener('click', function () { p1SetSensorMode('fusion'); });
    document.getElementById('p1QOffM5').addEventListener('click', function () { p1SetQiblaOffset(p1GetQiblaOffset() - 5); });
    document.getElementById('p1QOffM1').addEventListener('click', function () { p1SetQiblaOffset(p1GetQiblaOffset() - 1); });
    document.getElementById('p1QOffP1').addEventListener('click', function () { p1SetQiblaOffset(p1GetQiblaOffset() + 1); });
    document.getElementById('p1QOffP5').addEventListener('click', function () { p1SetQiblaOffset(p1GetQiblaOffset() + 5); });
    document.getElementById('p1QOffReset').addEventListener('click', function () { p1SetQiblaOffset(0); });
    document.getElementById('p1QOffRestart').addEventListener('click', function () {
      if (typeof startCompassListener === 'function') startCompassListener();
    });
  }

  p1UpdateQiblaTopBadge();

  const stEl = document.getElementById('p1QiblaStatusText');
  const off = p1GetQiblaOffset();
  const parts = [];
  const place = ta ? QIBLA_PLACE_TA : QIBLA_PLACE_EN;
  parts.push((QIBLA_LOC_SOURCE === 'gps' ? '📍 ' : '🌍 ') + place + ' · ' + QIBLA_DEG + '° ' + QIBLA_DIR + ' (' + QIBLA_DIST_KM.toLocaleString() + ' km)');
  if (QIBLA_SENSOR_STATUS) parts.push(QIBLA_SENSOR_STATUS);
  if (off !== 0) parts.push((ta ? 'திருத்தம்: ' : 'Offset: ') + (off > 0 ? '+' : '') + off + '°');
  if (stEl) stEl.textContent = parts.join(' • ');

  const gpsBtn = document.getElementById('p1QiblaGpsBtn');
  if (gpsBtn) gpsBtn.textContent = ta ? '📍 என் இடம் (GPS)' : '📍 My GPS';

  const sel = document.getElementById('p1QiblaCitySel');
  if (sel) {
    const langTag = ta ? 'ta' : 'en';
    if (sel.dataset.lang !== langTag) {
      sel.innerHTML = '<option value="">' + (ta ? '🌍 GPS (எந்த ஊரும்)' : '🌍 GPS (Worldwide)') + '</option>' +
        P1_QIBLA_CITIES.map(function (c) {
          return '<option value="' + c.id + '">' + (ta ? c.ta : c.en) + '</option>';
        }).join('');
      sel.dataset.lang = langTag;
    }
    if (sel.value !== (QIBLA_PRESET_ID || '')) sel.value = QIBLA_PRESET_ID || '';
  }

  const calBtn = document.getElementById('p1QiblaCalBtn');
  if (calBtn) calBtn.textContent = ta ? '🔄 Calibrate / திருத்தம்' : '🔄 Calibrate / Offset';
  const gBtn = document.getElementById('p1QiblaGMapBtn');
  if (gBtn) gBtn.textContent = '🕋 Google Qibla (100%)';
  const tipEl = document.getElementById('p1QiblaOffTip');
  if (tipEl) {
    tipEl.textContent = ta
      ? 'காந்த உறை அகற்றி போனை 8 வடிவத்தில் சுழற்றவும். திசை அதிகம் விலகினால் கீழே சென்சார் முறையை (Direct / 3D Fusion) மாற்றிப் பார்க்கவும்:'
      : 'Remove magnetic case & wave phone in a figure-8. If direction is far off, try switching Sensor Mode below:';
  }
  const modeLbl = document.getElementById('p1QiblaModeLbl');
  const sm = p1GetSensorMode();
  if (modeLbl) modeLbl.textContent = (ta ? 'சென்சார் முறை: ' : 'Sensor Mode: ') + (sm === 'inv' ? 'Direct (α)' : (sm === 'fusion' ? '3D Fusion' : 'Std (360-α)'));
  ['p1QModeStd', 'p1QModeInv', 'p1QModeFus'].forEach(function (id) {
    const b = document.getElementById(id);
    if (!b) return;
    const active = (id === 'p1QModeStd' && sm === 'std') || (id === 'p1QModeInv' && sm === 'inv') || (id === 'p1QModeFus' && sm === 'fusion');
    b.style.background = active ? '#16a34a' : '#64748b';
  });

  const valEl = document.getElementById('p1QOffVal');
  if (valEl) valEl.textContent = (off > 0 ? '+' : '') + off + '°';
  const rBtn = document.getElementById('p1QOffReset');
  if (rBtn) rBtn.textContent = ta ? '0° மீட்டமை' : 'Reset 0°';
  const reBtn = document.getElementById('p1QOffRestart');
  if (reBtn) reBtn.textContent = ta ? 'சென்சார் மறுதொடக்கம்' : 'Restart Sensor';
}

function updateQiblaAngleFromGPS(forceUser) {
  if (!forceUser) p1LoadSavedQiblaGPS();
  p1RenderQiblaTools();
  if (!navigator.geolocation) return;
  const gpsBtn = document.getElementById('p1QiblaGpsBtn');
  const ta = (typeof state !== 'undefined' && state.lang === 'ta');
  if (forceUser && gpsBtn) gpsBtn.textContent = ta ? '⏳ GPS...' : '⏳ GPS...';

  navigator.geolocation.getCurrentPosition(function (pos) {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    const coordLbl = lat.toFixed(3) + '°, ' + lon.toFixed(3) + '°';
    p1ApplyQiblaLocation(lat, lon, 'gps', 'GPS (' + coordLbl + ')', 'GPS (' + coordLbl + ')', '');
    p1ReverseGeocodePlace(lat, lon);
    if (forceUser && window.P1Sound) window.P1Sound.playNotification();
  }, function (err) {
    if (err && err.code === 1) {
      QIBLA_SENSOR_STATUS = ta ? '⚠️ GPS அனுமதி இல்லை' : '⚠️ Location blocked';
    }
    p1RenderQiblaTools();
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}

if (typeof window !== 'undefined') {
  window.addEventListener('load', function () {
    p1LoadSavedQiblaGPS();
    p1RenderQiblaTools();
    updateQiblaAngleFromGPS(false);
  }, { once: true });
}




  const REAL_QR_PATH = 'M4,4h7v1h-7zM16,4h4v1h-4zM22,4h2v1h-2zM26,4h7v1h-7zM4,5h1v1h-1zM10,5h1v1h-1zM12,5h3v1h-3zM16,5h2v1h-2zM19,5h1v1h-1zM23,5h2v1h-2zM26,5h1v1h-1zM32,5h1v1h-1zM4,6h1v1h-1zM6,6h3v1h-3zM10,6h1v1h-1zM14,6h3v1h-3zM22,6h1v1h-1zM26,6h1v1h-1zM28,6h3v1h-3zM32,6h1v1h-1zM4,7h1v1h-1zM6,7h3v1h-3zM10,7h1v1h-1zM13,7h2v1h-2zM16,7h1v1h-1zM19,7h2v1h-2zM23,7h2v1h-2zM26,7h1v1h-1zM28,7h3v1h-3zM32,7h1v1h-1zM4,8h1v1h-1zM6,8h3v1h-3zM10,8h1v1h-1zM12,8h2v1h-2zM17,8h3v1h-3zM21,8h3v1h-3zM26,8h1v1h-1zM28,8h3v1h-3zM32,8h1v1h-1zM4,9h1v1h-1zM10,9h1v1h-1zM15,9h5v1h-5zM22,9h2v1h-2zM26,9h1v1h-1zM32,9h1v1h-1zM4,10h7v1h-7zM12,10h1v1h-1zM14,10h1v1h-1zM16,10h1v1h-1zM18,10h1v1h-1zM20,10h1v1h-1zM22,10h1v1h-1zM24,10h1v1h-1zM26,10h7v1h-7zM13,11h1v1h-1zM15,11h7v1h-7zM23,11h1v1h-1zM4,12h1v1h-1zM6,12h1v1h-1zM8,12h1v1h-1zM10,12h1v1h-1zM13,12h1v1h-1zM16,12h2v1h-2zM21,12h1v1h-1zM23,12h2v1h-2zM28,12h1v1h-1zM31,12h1v1h-1zM7,13h1v1h-1zM9,13h1v1h-1zM12,13h1v1h-1zM15,13h2v1h-2zM20,13h1v1h-1zM24,13h3v1h-3zM29,13h1v1h-1zM32,13h1v1h-1zM4,14h4v1h-4zM9,14h2v1h-2zM12,14h1v1h-1zM14,14h2v1h-2zM17,14h1v1h-1zM22,14h1v1h-1zM24,14h1v1h-1zM27,14h2v1h-2zM30,14h3v1h-3zM4,15h1v1h-1zM9,15h1v1h-1zM11,15h1v1h-1zM15,15h1v1h-1zM17,15h3v1h-3zM21,15h4v1h-4zM26,15h3v1h-3zM31,15h1v1h-1zM4,16h4v1h-4zM9,16h3v1h-3zM13,16h1v1h-1zM15,16h1v1h-1zM17,16h1v1h-1zM20,16h2v1h-2zM25,16h2v1h-2zM29,16h1v1h-1zM31,16h2v1h-2zM4,17h1v1h-1zM11,17h1v1h-1zM15,17h2v1h-2zM20,17h1v1h-1zM24,17h3v1h-3zM29,17h1v1h-1zM32,17h1v1h-1zM4,18h1v1h-1zM6,18h2v1h-2zM9,18h3v1h-3zM14,18h4v1h-4zM20,18h2v1h-2zM27,18h3v1h-3zM31,18h2v1h-2zM4,19h3v1h-3zM9,19h1v1h-1zM11,19h2v1h-2zM15,19h3v1h-3zM19,19h1v1h-1zM21,19h3v1h-3zM26,19h1v1h-1zM29,19h1v1h-1zM31,19h1v1h-1zM4,20h1v1h-1zM6,20h5v1h-5zM13,20h2v1h-2zM17,20h1v1h-1zM21,20h6v1h-6zM29,20h1v1h-1zM31,20h2v1h-2zM5,21h4v1h-4zM14,21h1v1h-1zM16,21h2v1h-2zM20,21h1v1h-1zM24,21h1v1h-1zM26,21h1v1h-1zM29,21h2v1h-2zM32,21h1v1h-1zM4,22h1v1h-1zM7,22h4v1h-4zM13,22h1v1h-1zM16,22h1v1h-1zM21,22h1v1h-1zM25,22h2v1h-2zM28,22h1v1h-1zM31,22h2v1h-2zM5,23h2v1h-2zM9,23h1v1h-1zM11,23h1v1h-1zM16,23h4v1h-4zM21,23h2v1h-2zM24,23h2v1h-2zM27,23h3v1h-3zM31,23h1v1h-1zM4,24h1v1h-1zM6,24h2v1h-2zM9,24h5v1h-5zM16,24h3v1h-3zM20,24h2v1h-2zM24,24h5v1h-5zM12,25h1v1h-1zM20,25h5v1h-5zM28,25h1v1h-1zM30,25h3v1h-3zM4,26h7v1h-7zM15,26h1v1h-1zM17,26h1v1h-1zM20,26h1v1h-1zM22,26h3v1h-3zM26,26h1v1h-1zM28,26h2v1h-2zM31,26h2v1h-2zM4,27h1v1h-1zM10,27h1v1h-1zM13,27h1v1h-1zM16,27h6v1h-6zM24,27h1v1h-1zM28,27h2v1h-2zM31,27h2v1h-2zM4,28h1v1h-1zM6,28h3v1h-3zM10,28h1v1h-1zM12,28h1v1h-1zM14,28h1v1h-1zM18,28h4v1h-4zM24,28h5v1h-5zM4,29h1v1h-1zM6,29h3v1h-3zM10,29h1v1h-1zM14,29h2v1h-2zM20,29h2v1h-2zM23,29h2v1h-2zM27,29h2v1h-2zM30,29h3v1h-3zM4,30h1v1h-1zM6,30h3v1h-3zM10,30h1v1h-1zM12,30h1v1h-1zM14,30h2v1h-2zM17,30h2v1h-2zM20,30h1v1h-1zM22,30h2v1h-2zM27,30h3v1h-3zM32,30h1v1h-1zM4,31h1v1h-1zM10,31h1v1h-1zM14,31h2v1h-2zM19,31h8v1h-8zM28,31h1v1h-1zM31,31h1v1h-1zM4,32h7v1h-7zM12,32h1v1h-1zM15,32h2v1h-2zM19,32h3v1h-3zM24,32h1v1h-1zM28,32h2v1h-2zM31,32h2v1h-2z';

  const I18N = {
    ta: {
      appTitle: 'பள்ளப்பட்டி ஒன்',
      appSub: 'பள்ளப்பட்டி ஒன்',
      statusText: BUILD_TAG + ' • பள்ளப்பட்டி ஒன் ' + APP_VERSION + ' நேரலை',
      qr: 'QR',
      townTitle: 'நம்ம ஊர் நம்ம ஆப்',
      townSub: 'கரூர் மாவட்டம் • 639205 • 639207',
      prayer: '🕌 தொழுகை',
      sosTitle: '🚨 அவசர SOS & நேரடி GPS',
      searchPlaceholder: 'தேடுங்கள் (பேருந்து, பள்ளிவாசல், இரத்த தானம், ஆட்டோ)...',
      busSearchPlaceholder: 'வழித்தடம் தேடுங்கள் (கரூர், மதுரை, சென்னை)...',
      dirSearchPlaceholder: 'மருத்துவர், இரத்த வகை (O+), ஆட்டோ, EB தேடுங்கள்...',
      buses: 'பேருந்துகள்',
      emergency: 'அவசரம்',
      assocs: 'சங்கங்கள்',
      shops: 'கடைகள்',
      doctors: 'மருத்துவர்கள்',
      tools: 'கிப்லா / கருவிகள்',
      masjids: 'பள்ளிவாசல்கள்',
      blood: 'இரத்த தானம்',
      auto: 'ஆட்டோ / டாக்ஸி',
      services: 'சேவைகள்',
      education: 'கல்வி',
      govt: 'நகராட்சி / EB',
      jobs: 'வேலை / வாடகை',
      labs: 'ஆம்புலன்ஸ் / லேப்',
      water: 'குடிநீர் / கேஸ்',
      noticeTitle: 'முகப்பு அறிவிப்பு பலகை',
      addNotice: '+ சேர்',
      noticeBody: 'இஸ்லாமிய ஹிஜ்ரி காலண்டர், பண்டிகை நாட்கள், அன்றாட துஆக்கள், ஸகாத் கணிப்பான் & 15 3D பிரிவுகள்',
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
      dfBlood: '🩸 இரத்த தானம்',
      dfDoctors: '🩺 மருத்துவர்கள்',
      dfLabs: '🏥 லேப் / ஆம்புலன்ஸ்',
      dfAuto: '🛺 ஆட்டோ / டாக்ஸி',
      dfServices: '🛠️ சேவைகள்',
      dfShops: '🏪 கடைகள்',
      dfEducation: '🏫 கல்வி',
      dfGovt: '🏛️ நகராட்சி / EB',
      dfWater: '💧 குடிநீர் / கேஸ்',
      dfAssocs: '🤝 சங்கங்கள்',
      bloodBarTitle: '🩸 இரத்த வகை தேர்வு',
      addBloodBtn: '+ இரத்த தானம் பதிவு',
      bgAll: 'அனைத்தும்',
      masjidsModalTitle: '🕌 பள்ளப்பட்டி பள்ளிவாசல் நேரங்கள்',
      addMasjidBtn: '+ பள்ளிவாசல் சேர்',
      masjidAdded: 'பள்ளிவாசல் சேர்க்கப்பட்டது',
      masjidDeleted: 'பள்ளிவாசல் நீக்கப்பட்டது',
      jobsModalTitle: '💼 உள்ளூர் வேலை & வாடகை அறிவிப்புகள்',
      addJobBtn: '+ விளம்பரம் சேர்',
      jobFilterAll: 'அனைத்தும்',
      jobFilterJob: '💼 வேலை',
      jobFilterRent: '🏠 வாடகை',
      jobTag: 'வேலை வாய்ப்பு',
      rentTag: 'வாடகைக்கு',
      jobAdded: 'விளம்பரம் சேர்க்கப்பட்டது',
      jobDeleted: 'விளம்பரம் நீக்கப்பட்டது',
      townPageTitle: 'பள்ளப்பட்டி & கருவிகள்',
      townAbout: 'பள்ளப்பட்டி (கரூர் மாவட்டம், தமிழ்நாடு) — அஞ்சல் குறியீடு 639205 & 639207. பேருந்துகள், பள்ளிவாசல் நேரங்கள், இரத்த தானம், ஆட்டோ/டாக்ஸி, சேவைகள் மற்றும் அவசர உதவிகள் ஒரே செயலியில்.',
      qiblaTitle: 'கிப்லா திசை (Qibla)',
      qiblaInfo: 'GPS / ஊர் தேர்ந்தெடுக்கவும்',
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
      adminDesc: 'இங்கிருந்து அறிவிப்புகள், பேருந்து நேரங்கள், தொடர்புகள், பள்ளிவாசல்கள் மற்றும் வேலை/வாடகை விளம்பரங்களைச் சேர்க்கலாம்.',
      adminAddNotice: '+ அறிவிப்பு சேர்',
      adminAddBus: '+ பேருந்து சேர்',
      adminAddContact: '+ தொடர்பு சேர்',
      adminAddMasjid: '+ பள்ளிவாசல் சேர்',
      adminAddJob: '+ வேலை / வாடகை',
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
      hijriCardTitle: 'இஸ்லாமிய காலண்டர் (ஹிஜ்ரி)',
      piraiLabel: 'பிறை சரிசெய்தல்',
      calToday: 'இன்று',
      legToday: 'இன்று',
      legFri: 'ஜும்ஆ',
      legFest: 'முக்கிய நாள்',
      festCardTitle: 'இஸ்லாமிய பண்டிகை & முக்கிய நாட்கள்',
      ffUpcoming: 'வரவிருப்பவை',
      ffAll: 'அனைத்தும்',
      festNoteText: '* பிறை தெரிவதைப் பொறுத்து தேதிகள் ±1 நாள் மாறுபடலாம்.',
      daysLeft: 'நாட்கள்',
      todayTag: 'இன்று!',
      passedTag: 'முடிந்தது',
      openMasjidsBtn: '🕌 ஜமாஅத்',
      duasCardTitle: 'அன்றாட துஆக்கள்',
      zakatCardTitle: 'ஸகாத் கணிப்பான் (2.5%)',
      zakatResetBtn: 'மீட்டமை',
      zCashLbl: 'ரொக்கம் & வங்கி இருப்பு (₹)',
      zGoldLbl: 'தங்கம் / வெள்ளி மதிப்பு (₹)',
      zStockLbl: 'வியாபார சரக்கு / முதலீடு (₹)',
      zDebtLbl: 'கழிக்க வேண்டிய கடன்கள் (₹)',
      zNetPrefix: 'நிகர சொத்து: ',
      zDueTitle: 'செலுத்த வேண்டிய ஸகாத் (2.5%)',
      tasbeehDone: 'மாஷா அல்லாஹ்! இலக்கு முடிந்தது',
      inHoursMins: 'இன்னும் {h} மணி {m} நிமிடம்',
      inMins: 'இன்னும் {m} நிமிடம்',
      departingNow: 'இப்போது புறப்படுகிறது',
      tomorrowBus: 'நாளை',
      quickSearchTitle: '🔎 உடனடி தேடல் (பேருந்து, பள்ளிவாசல், தொடர்பு)',
      quickSearchHint: 'கரூர், O+, ஆட்டோ, EB, பள்ளிவாசல் எனத் தட்டச்சு செய்யவும்...',
      langToggle: 'EN',
      close: 'மூடு',
      save: '☆ சேமி',
      saved: '★ சேமிக்கப்பட்டது',
      alertBtn: '🔔 நினைவூட்டல்',
      alertSet: '🔔 அமைக்கப்பட்டது',
      posterBtn: '🖼️ போஸ்டர்',
      reportBtn: '🚩 புகார்',
      reportTopLabel: 'புகார்',
      reportModalTitle: '🚩 புகார் / தகவல் திருத்தம்',
      reportSubtitle: 'சேவையைத் திறந்து (▾) தேர்ந்தெடுத்து, என்ன மாறி உள்ளது என்று தெளிவாக எழுதுங்கள்.',
      reportStep1: 'சேவையைத் தேர்ந்தெடுக்கவும்',
      reportStep2: 'என்ன வகையான மாற்றம்?',
      reportStep3: 'என்ன மாறி உள்ளது?',
      reportNoSel: 'எந்தச் சேவையும் தேர்ந்தெடுக்கப்படவில்லை',
      reportTapPick: 'கீழே ஒரு சேவையைத் தட்டித் தேர்வு செய்யவும்',
      reportShowList: 'அனைத்து சேவைகள் ▾',
      reportHideList: 'பட்டியலை மூடு ▴',
      reportExpandAll: 'அனைத்தையும் திற',
      reportCollapseAll: 'அனைத்தையும் மூடு',
      reportOtherItem: 'மற்றவை / பொதுவான தகவல்',
      reportDetailPh: 'எ.கா: 07:00 AM பேருந்து இப்போது 07:30 AM-க்கு மாறியுள்ளது, அல்லது புதிய தொலைபேசி எண் / முகவரி...',
      reportNewValLbl: 'சரியான புதிய தகவல் (விருப்பத்திற்குரியது)',
      reportNewValPh: 'எ.கா: புதிய நேரம் 07:30 AM / புதிய எண் 9876543210',
      reportContactLbl: 'உங்கள் பெயர் / மொபைல் (விருப்பத்திற்குரியது)',
      reportContactPh: 'எ.கா: முஹம்மது • 98xxxxxxxx',
      reportSubmitBtn: '✅ புகார் பதிவு செய்',
      reportWaBtn: '💬 WhatsApp',
      reportNeedService: 'முதலில் ஒரு சேவையைத் தேர்ந்தெடுக்கவும்',
      reportNeedDetail: 'என்ன மாறி உள்ளது என்பதை எழுதுங்கள்',
      reportSavedOk: 'புகார் பதிவு செய்யப்பட்டது',
      reportSavedNote: 'இந்தப் புகார் உங்கள் சாதனத்தின் (அமைப்பு → புகார்கள்) பகுதியில் சேமிக்கப்பட்டுள்ளது. நிர்வாகிக்கு நேரடியாக அனுப்ப WhatsApp பொத்தானைப் பயன்படுத்தலாம்.',
      reportNewBtn: '+ மற்றொரு புகார்',
      reportAdminBtn: '📋 புகார்கள்',
      reportAdminTitle: '📋 பதிவு செய்யப்பட்ட புகார்கள்',
      reportEmpty: 'தற்போது புகார்கள் எதுவும் இல்லை.',
      reportPending: 'புதியது',
      reportResolved: 'தீர்க்கப்பட்டது',
      reportMarkDone: '✓ தீர்வு',
      reportReopen: '↺ மீண்டும் திற',
      reportDeleted: 'புகார் நீக்கப்பட்டது',
      callNow: 'அழை',
      noBuses: 'பொருத்தமான பேருந்துகள் இல்லை.',
      noDir: 'தொடர்புகள் எதுவும் இல்லை.',
      copyLink: 'இணைப்பை நகலெடு',
      shareWa: 'WhatsApp பகிர்',
      copied: 'இணைப்பு நகலெடுக்கப்பட்டது',
      cacheCleared: 'Cache அழிக்கப்பட்டது! புதுப்பிக்கப்படுகிறது...',
      noticeAdded: 'அறிவிப்பு சேர்க்கப்பட்டது',
      noticeDeleted: 'அறிவிப்பு நீக்கப்பட்டது',
      noticePaused: 'அறிவிப்பு நகர்வு நிறுத்தப்பட்டது',
      noticeResumed: 'அறிவிப்பு நகர்வு மீண்டும் தொடங்கியது',
      busAdded: 'புதிய பேருந்து சேர்க்கப்பட்டது',
      contactAdded: 'புதிய தொடர்பு சேர்க்கப்பட்டது',
      contactDeleted: 'தொடர்பு நீக்கப்பட்டது',
      bloodAdded: 'இரத்த தானம் பதிவு சேர்க்கப்பட்டது',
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
      searchPlaceholder: 'Search buses, masjids, blood donors, auto, EB...',
      busSearchPlaceholder: 'Search routes (Karur, Madurai, Chennai)...',
      dirSearchPlaceholder: 'Search doctors, blood (O+), auto, EB...',
      buses: 'Buses',
      emergency: 'Emergency',
      assocs: 'Assocs',
      shops: 'Shops',
      doctors: 'Doctors',
      tools: 'Qibla / Tools',
      masjids: 'Masjids',
      blood: 'Blood Donors',
      auto: 'Auto / Taxi',
      services: 'Services',
      education: 'Education',
      govt: 'Govt / EB',
      jobs: 'Jobs / Rentals',
      labs: 'Labs / Amb',
      water: 'Water / Gas',
      noticeTitle: 'Dashboard Notice Board',
      addNotice: '+ Add',
      noticeBody: 'Islamic Hijri Calendar, Festivals, Daily Duas, Zakat Calculator & 15 3D Town Sections',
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
      dfBlood: '🩸 Blood Donors',
      dfDoctors: '🩺 Doctors',
      dfLabs: '🏥 Labs / Amb',
      dfAuto: '🛺 Auto / Taxi',
      dfServices: '🛠️ Services',
      dfShops: '🏪 Shops',
      dfEducation: '🏫 Education',
      dfGovt: '🏛️ Govt / EB',
      dfWater: '💧 Water / Gas',
      dfAssocs: '🤝 Assocs',
      bloodBarTitle: '🩸 Filter by Blood Group',
      addBloodBtn: '+ Register Donor',
      bgAll: 'All',
      masjidsModalTitle: '🕌 Pallapatti Masjid Jamaat Timings',
      addMasjidBtn: '+ Add Masjid',
      masjidAdded: 'Masjid added successfully',
      masjidDeleted: 'Masjid removed',
      jobsModalTitle: '💼 Local Jobs & Rentals Board',
      addJobBtn: '+ Post Listing',
      jobFilterAll: 'All',
      jobFilterJob: '💼 Jobs',
      jobFilterRent: '🏠 Rentals',
      jobTag: 'Job Vacancy',
      rentTag: 'For Rent',
      jobAdded: 'Listing posted',
      jobDeleted: 'Listing removed',
      townPageTitle: 'Pallapatti & Tools',
      townAbout: 'Pallapatti (Karur District, Tamil Nadu) — PIN 639205 & 639207. Buses, Masjid timings, blood donors, auto/taxi, services, and emergency contacts in one app.',
      qiblaTitle: 'Qibla Direction',
      qiblaInfo: 'Tap GPS or select city',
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
      adminDesc: 'Add notices, bus timings, contacts, masjids, or jobs/rentals, export CSV, print A4 sheets, or change Admin PIN.',
      adminAddNotice: '+ Add Notice',
      adminAddBus: '+ Add Bus',
      adminAddContact: '+ Add Contact',
      adminAddMasjid: '+ Add Masjid',
      adminAddJob: '+ Job / Rental',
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
      hijriCardTitle: 'Islamic Calendar (Hijri)',
      piraiLabel: 'Moon Adjust',
      calToday: 'Today',
      legToday: 'Today',
      legFri: 'Jummah',
      legFest: 'Holy Day',
      festCardTitle: 'Islamic Festivals & Holy Days',
      ffUpcoming: 'Upcoming',
      ffAll: 'All',
      festNoteText: '* Dates are approximate and may vary by ±1 day based on moon sighting.',
      daysLeft: 'days left',
      todayTag: 'Today!',
      passedTag: 'Passed',
      openMasjidsBtn: '🕌 Jamaat',
      duasCardTitle: 'Daily Duas',
      zakatCardTitle: 'Zakat Calculator (2.5%)',
      zakatResetBtn: 'Reset',
      zCashLbl: 'Cash & Bank Savings (₹)',
      zGoldLbl: 'Gold / Silver Value (₹)',
      zStockLbl: 'Business Stock / Assets (₹)',
      zDebtLbl: 'Debts to Deduct (₹)',
      zNetPrefix: 'Net Wealth: ',
      zDueTitle: 'Zakat Payable (2.5%)',
      tasbeehDone: 'MashaAllah! Target reached',
      inHoursMins: 'In {h}h {m}m',
      inMins: 'In {m}m',
      departingNow: 'Departing now',
      tomorrowBus: 'Tomorrow',
      quickSearchTitle: '🔎 Quick Search (Buses, Masjids, Directory)',
      quickSearchHint: 'Type Karur, O+, Auto, EB, Masjid...',
      langToggle: 'தமிழ்',
      close: 'Close',
      save: '☆ Save',
      saved: '★ Saved',
      alertBtn: '🔔 Alert',
      alertSet: '🔔 Alert On',
      posterBtn: '🖼️ Poster',
      reportBtn: '🚩 Report',
      reportTopLabel: 'Report',
      reportModalTitle: '🚩 Report / Update Info',
      reportSubtitle: 'Open a service below (▾), select the item, and write clearly what has changed.',
      reportStep1: 'Select Service',
      reportStep2: 'Type of Change',
      reportStep3: 'What has changed?',
      reportNoSel: 'No service selected yet',
      reportTapPick: 'Open a service group below to pick an item',
      reportShowList: 'All Services ▾',
      reportHideList: 'Hide List ▴',
      reportExpandAll: 'Expand All',
      reportCollapseAll: 'Collapse All',
      reportOtherItem: 'Other / General Update',
      reportDetailPh: 'e.g. 07:00 AM bus now departs at 07:30 AM, or phone number / address has changed...',
      reportNewValLbl: 'Correct New Value (Optional)',
      reportNewValPh: 'e.g. New time 07:30 AM / New number 9876543210',
      reportContactLbl: 'Your Name / Mobile (Optional)',
      reportContactPh: 'e.g. Name • 98xxxxxxxx',
      reportSubmitBtn: '✅ Submit Report',
      reportWaBtn: '💬 WhatsApp',
      reportNeedService: 'Please select a service first',
      reportNeedDetail: 'Please write what has changed',
      reportSavedOk: 'Report saved successfully',
      reportSavedNote: 'Saved on this device under Settings → Reports. Tap WhatsApp below to send it directly to the town admin.',
      reportNewBtn: '+ New Report',
      reportAdminBtn: '📋 Reports',
      reportAdminTitle: '📋 Submitted Reports',
      reportEmpty: 'No reports submitted yet.',
      reportPending: 'Pending',
      reportResolved: 'Resolved',
      reportMarkDone: '✓ Resolve',
      reportReopen: '↺ Reopen',
      reportDeleted: 'Report removed',
      callNow: 'Call',
      noBuses: 'No matching buses found.',
      noDir: 'No matching contacts found.',
      copyLink: 'Copy Link',
      shareWa: 'WhatsApp',
      copied: 'Link copied to clipboard',
      cacheCleared: 'Cache cleared! Reloading...',
      noticeAdded: 'Notice added',
      noticeDeleted: 'Notice removed',
      noticePaused: 'Notice scrolling paused',
      noticeResumed: 'Notice scrolling resumed',
      busAdded: 'Bus added successfully',
      contactAdded: 'Contact added successfully',
      contactDeleted: 'Contact removed',
      bloodAdded: 'Blood donor registered',
      csvReady: 'CSV exported',
      resetDone: 'All local data reset'
    }
  };

  const DEFAULT_BUSES = [
    { id: 'bus-karur-ret', type: 'return', chipTa: 'கரூர் → பள்ளப்பட்டி • அரவக்குறிச்சி வழி', chipEn: 'Karur → Pallapatti • Via Aravakurichi', titleTa: 'கரூர் → பள்ளப்பட்டி', titleEn: 'Karur → Pallapatti', subTa: 'திரும்பும் பேருந்து • அரவக்குறிச்சி வழி', subEn: 'Return Bus • Via Aravakurichi', time: '08:30 PM' },
    { id: 'bus-vellore', type: 'out', chipTa: 'பள்ளப்பட்டி → வேலூர் • திருப்பத்தூர் வழி', chipEn: 'Pallapatti → Vellore • Via Tirupattur', titleTa: 'பள்ளப்பட்டி → வேலூர்', titleEn: 'Pallapatti → Vellore', subTa: 'இரவு விரைவுப் பேருந்து', subEn: 'Night Express Service', time: '09:00 PM' },
    { id: 'bus-chennai', type: 'out', chipTa: 'பள்ளப்பட்டி → சென்னை • கிளாம்பாக்கம்', chipEn: 'Pallapatti → Chennai • Kilambakkam', titleTa: 'பள்ளப்பட்டி → சென்னை', titleEn: 'Pallapatti → Chennai', subTa: 'சேலம், விழுப்புரம் வழி', subEn: 'Via Salem & Villupuram', time: '09:30 PM' },
    { id: 'bus-cbe', type: 'out', chipTa: 'பள்ளப்பட்டி → கோயம்புத்தூர் • காங்கேயம் வழி', chipEn: 'Pallapatti → Coimbatore • Via Kangeyam', titleTa: 'பள்ளப்பட்டி → கோயம்புத்தூர்', titleEn: 'Pallapatti → Coimbatore', subTa: 'காலை நேரடிப் பேருந்து', subEn: 'Morning Direct Bus', time: '06:15 AM' },
    { id: 'bus-madurai', type: 'out', chipTa: 'பள்ளப்பட்டி → மதுரை • திண்டுக்கல் வழி', chipEn: 'Pallapatti → Madurai • Via Dindigul', titleTa: 'பள்ளப்பட்டி → மதுரை', titleEn: 'Pallapatti → Madurai', subTa: 'அரவக்குறிச்சி, திண்டுக்கல் வழி', subEn: 'Via Aravakurichi & Dindigul', time: '07:00 AM' },
    { id: 'bus-dindigul', type: 'out', chipTa: 'பள்ளப்பட்டி → திண்டுக்கல் • வேடசந்தூர் வழி', chipEn: 'Pallapatti → Dindigul • Via Vedasandur', titleTa: 'பள்ளப்பட்டி → திண்டுக்கல்', titleEn: 'Pallapatti → Dindigul', subTa: 'தினசரி காலை சேவை', subEn: 'Daily Morning Service', time: '08:15 AM' },
    { id: 'bus-erode', type: 'out', chipTa: 'பள்ளப்பட்டி → ஈரோடு • காங்கேயம் வழி', chipEn: 'Pallapatti → Erode • Via Kangeyam', titleTa: 'பள்ளப்பட்டி → ஈரோடு', titleEn: 'Pallapatti → Erode', subTa: 'காங்கேயம், வெள்ளகோவில் வழி', subEn: 'Via Kangeyam & Vellakovil', time: '10:00 AM' },
    { id: 'bus-aravakurichi', type: 'out', chipTa: 'பள்ளப்பட்டி → அரவக்குறிச்சி • உள்ளூர் சேவை', chipEn: 'Pallapatti → Aravakurichi • Local Shuttle', titleTa: 'பள்ளப்பட்டி → அரவக்குறிச்சி', titleEn: 'Pallapatti → Aravakurichi', subTa: 'ஒவ்வொரு 20 நிமிடமும் நகரப் பேருந்து', subEn: 'Town Bus Every 20 Mins', time: '06:00 AM' },
    { id: 'bus-trichy-ret', type: 'return', chipTa: 'திருச்சி → பள்ளப்பட்டி • கரூர் வழி', chipEn: 'Trichy → Pallapatti • Via Karur', titleTa: 'திருச்சி → பள்ளப்பட்டி', titleEn: 'Trichy → Pallapatti', subTa: 'திரும்பும் பேருந்து', subEn: 'Return Bus', time: '05:45 PM' }
  ];

  const DEFAULT_MASJIDS = [
    {
      id: 'm-periya',
      nameTa: 'பள்ளப்பட்டி பெரிய பள்ளிவாசல்',
      nameEn: 'Pallapatti Periya Pallivasal',
      areaTa: 'மெயின் பஜார், 639205',
      areaEn: 'Main Bazaar, 639205',
      jummah: '01:15 PM',
      fajr: '05:45 AM',
      dhuhr: '01:00 PM',
      asr: '04:30 PM',
      maghrib: '06:05 PM',
      isha: '08:00 PM'
    },
    {
      id: 'm-bazaar',
      nameTa: 'கடைவீதி ஜும்ஆ பள்ளிவாசல்',
      nameEn: 'Bazaar Street Jummah Masjid',
      areaTa: 'கடைவீதி, பள்ளப்பட்டி 639205',
      areaEn: 'Bazaar Street, Pallapatti',
      jummah: '01:30 PM',
      fajr: '05:50 AM',
      dhuhr: '01:15 PM',
      asr: '04:35 PM',
      maghrib: '06:05 PM',
      isha: '08:15 PM'
    },
    {
      id: 'm-new',
      nameTa: 'புது பள்ளிவாசல் (New Masjid)',
      nameEn: 'New Town Masjid',
      areaTa: 'பஸ் ஸ்டாண்ட் பகுதி, 639205',
      areaEn: 'Near Bus Stand, 639205',
      jummah: '01:15 PM',
      fajr: '05:45 AM',
      dhuhr: '01:00 PM',
      asr: '04:30 PM',
      maghrib: '06:05 PM',
      isha: '08:00 PM'
    }
  ];

  const DEFAULT_JOBS = [
    {
      id: 'job-1',
      kind: 'job',
      titleTa: 'துணிக்கடை விற்பனையாளர் தேவை',
      titleEn: 'Textile Shop Sales Staff Needed',
      subTa: 'கடைவீதி, பள்ளப்பட்டி • முழு நேரம் (10 AM - 9 PM)',
      subEn: 'Bazaar Street, Pallapatti • Full Time',
      phone: '108'
    },
    {
      id: 'rent-1',
      kind: 'rent',
      titleTa: '2BHK குடும்ப வீடு வாடகைக்கு',
      titleEn: '2BHK Family House for Rent',
      subTa: 'பஸ் ஸ்டாண்ட் அருகில், 639205 • 24 மணி நேர தண்ணீர் வசதி',
      subEn: 'Near Bus Stand, 639205 • 24x7 Water',
      phone: '108'
    },
    {
      id: 'job-2',
      kind: 'job',
      titleTa: 'கணினி & பில்லிங் ஆபரேட்டர்',
      titleEn: 'Computer & Billing Operator',
      subTa: 'மெயின் ரோடு, பள்ளப்பட்டி • தமிழ் & ஆங்கிலம் தட்டச்சு',
      subEn: 'Main Road, Pallapatti • Tamil & English Typing',
      phone: '108'
    }
  ];

  const DEFAULT_DIRECTORY = [
    // Emergency
    { id: 'dir-108', cat: 'emergency', nameTa: 'அவசர ஆம்புலன்ஸ் (108)', nameEn: 'Emergency Ambulance (108)', subTa: '24 மணி நேர அவசர உதவி', subEn: '24x7 Medical Emergency', phone: '108' },
    { id: 'dir-100', cat: 'emergency', nameTa: 'காவல்துறை உதவி (100)', nameEn: 'Police Helpline (100)', subTa: 'அரவக்குறிச்சி / பள்ளப்பட்டி சரகம்', subEn: 'Aravakurichi / Pallapatti Range', phone: '100' },
    { id: 'dir-101', cat: 'emergency', nameTa: 'தீயணைப்பு & மீட்பு (101)', nameEn: 'Fire & Rescue (101)', subTa: 'அவசர தீயணைப்பு சேவை', subEn: 'Emergency Fire Service', phone: '101' },
    // Blood Donors
    { id: 'dir-bld-1', cat: 'blood', bloodGroup: 'O+', nameTa: 'பள்ளப்பட்டி இரத்ததான குழு (O+)', nameEn: 'Pallapatti Blood Helpline (O+)', subTa: 'அவசர இரத்த உதவி • 639205', subEn: 'Emergency Blood Help • 639205', phone: '104' },
    { id: 'dir-bld-2', cat: 'blood', bloodGroup: 'B+', nameTa: 'இளைஞர் நற்பணி இரத்ததானம் (B+)', nameEn: 'Youth Donors Group (B+)', subTa: 'கரூர் & பள்ளப்பட்டி மருத்துவமனைகள்', subEn: 'Karur & Pallapatti Hospitals', phone: '104' },
    { id: 'dir-bld-3', cat: 'blood', bloodGroup: 'A+', nameTa: 'ஊர் நல இரத்ததான மையம் (A+)', nameEn: 'Town Welfare Blood Support (A+)', subTa: '24 மணி நேர அவசர தொடர்பு', subEn: '24x7 Emergency Support', phone: '104' },
    // Doctors
    { id: 'dir-gh', cat: 'doctors', nameTa: 'பள்ளப்பட்டி அரசு மருத்துவமனை', nameEn: 'Pallapatti Govt Hospital', subTa: 'பொது மருத்துவம் & அவசர சிகிச்சை (639205)', subEn: 'General & Emergency Care (639205)', phone: '104' },
    { id: 'dir-clinic', cat: 'doctors', nameTa: 'குழந்தைகள் & பொது நல மருத்துவமனை', nameEn: 'Town Family & Child Clinic', subTa: 'மெயின் ரோடு, பள்ளப்பட்டி', subEn: 'Main Road, Pallapatti', phone: '104' },
    // Labs & Ambulance
    { id: 'dir-lab1', cat: 'labs', nameTa: 'பள்ளப்பட்டி ஸ்கேன் & இரத்தப் பரிசோதனை மையம்', nameEn: 'Pallapatti Clinical Lab & ECG', subTa: 'அரசு மருத்துவமனை அருகில் • வீட்டிற்கே வந்து பரிசோதனை', subEn: 'Near Govt Hospital • Home Sample Collection', phone: '104' },
    { id: 'dir-amb1', cat: 'labs', nameTa: '24x7 தனியார் ஆம்புலன்ஸ் சேவை', nameEn: '24x7 Private Ambulance Service', subTa: 'பள்ளப்பட்டி → கரூர் / கோவை / மதுரை', subEn: 'Pallapatti → Karur / CBE / Madurai', phone: '108' },
    // Auto & Taxi
    { id: 'dir-auto1', cat: 'auto', nameTa: 'பஸ் ஸ்டாண்ட் ஆட்டோ ஸ்டாண்ட்', nameEn: 'Pallapatti Bus Stand Auto', subTa: 'உள்ளூர் & அரவக்குறிச்சி சவாரி • 639205', subEn: 'Local & Aravakurichi Rides • 639205', phone: '108' },
    { id: 'dir-taxi1', cat: 'auto', nameTa: '24x7 கால் டாக்ஸி & டிராவல்ஸ்', nameEn: '24x7 Call Taxi & Travels', subTa: 'கரூர், திருச்சி, கோவை ஏர்போர்ட் டிராப்', subEn: 'Karur, Trichy & CBE Airport Drop', phone: '108' },
    // Services
    { id: 'dir-srv1', cat: 'services', nameTa: 'எலக்ட்ரீஷியன் & பிளம்பர் சேவை', nameEn: 'Electrician & Plumber Service', subTa: 'வீட்டு வயரிங், மோட்டார் & குழாய் பழுதுபார்ப்பு', subEn: 'Home Wiring, Motor & Plumbing Repair', phone: '108' },
    { id: 'dir-srv2', cat: 'services', nameTa: 'ஏசி, பிரிட்ஜ் & வாஷிங் மெஷின் மெக்கானிக்', nameEn: 'AC, Fridge & Washing Machine Tech', subTa: 'பள்ளப்பட்டி & சுற்றுவட்டாரம் • வீட்டு சேவை', subEn: 'Pallapatti & Nearby • Doorstep Service', phone: '108' },
    // Shops
    { id: 'dir-med', cat: 'shops', nameTa: '24 மணி நேர மெடிக்கல் & பார்மசி', nameEn: '24x7 Town Medical & Pharmacy', subTa: 'பஸ் ஸ்டாண்ட் அருகில், 639205', subEn: 'Near Bus Stand, 639205', phone: '104' },
    { id: 'dir-mart', cat: 'shops', nameTa: 'பள்ளப்பட்டி மளிகை & அத்தியாவசியம்', nameEn: 'Pallapatti Mart & Essentials', subTa: 'கடைவீதி, பள்ளப்பட்டி', subEn: 'Bazaar Street, Pallapatti', phone: '108' },
    // Education
    { id: 'dir-edu1', cat: 'education', nameTa: 'பள்ளப்பட்டி மேல்நிலைப் பள்ளிகள்', nameEn: 'Pallapatti Hr. Sec. Schools', subTa: 'அரசு & உதவிபெறும் பள்ளிகள் • 639205', subEn: 'Govt & Aided Schools • 639205', phone: '14417' },
    { id: 'dir-edu2', cat: 'education', nameTa: 'அரபிக் கல்லூரி & மதரஸாக்கள்', nameEn: 'Arabic College & Madrasas', subTa: 'மார்க்கக் கல்வி & ஹிஃப்ழ் வகுப்புகள்', subEn: 'Islamic Studies & Hifz Classes', phone: '14417' },
    // Govt & EB
    { id: 'dir-eb', cat: 'govt', nameTa: 'தமிழ்நாடு மின்சார வாரியம் (TANGEDCO EB)', nameEn: 'TANGEDCO EB Fault Helpline', subTa: 'மின் தடை புகார் • 24x7 மின்னகம் (94987 94987)', subEn: 'Power Cut Complaint • 24x7 Minnagam', phone: '9498794987' },
    { id: 'dir-muni', cat: 'govt', nameTa: 'பள்ளப்பட்டி நகராட்சி அலுவலகம்', nameEn: 'Pallapatti Municipality Office', subTa: 'குடிநீர், தெருவிளக்கு & சுகாதாரப் புகார்கள் (639205)', subEn: 'Water, Streetlight & Sanitation (639205)', phone: '1913' },
    { id: 'dir-taluk', cat: 'govt', nameTa: 'அரவக்குறிச்சி தாலுகா & அஞ்சல் அலுவலகம்', nameEn: 'Aravakurichi Taluk & Post Office', subTa: 'வருவாய் சேவை & PIN 639205 / 639207', subEn: 'Revenue Services & PIN 639205 / 639207', phone: '18002666868' },
    // Water & Gas
    { id: 'dir-gas', cat: 'water', nameTa: 'எல்.பி.ஜி கேஸ் கசிவு அவசரம் (1906)', nameEn: 'LPG Gas Leak Emergency (1906)', subTa: 'Indane / HP / Bharat Gas 24x7 அவசர எண்', subEn: 'Indane / HP / Bharat Gas 24x7 Helpline', phone: '1906' },
    { id: 'dir-water1', cat: 'water', nameTa: 'RO குடிநீர் கேன் & டேங்கர் சப்ளை', nameEn: 'RO Drinking Water Can Delivery', subTa: 'வீடு & விசேஷங்களுக்கு தினசரி விநியோகம்', subEn: 'Daily Home & Function Water Supply', phone: '1913' },
    // Assocs
    { id: 'dir-welf', cat: 'assocs', nameTa: 'பள்ளப்பட்டி ஊர் நலச் சங்கம்', nameEn: 'Pallapatti Town Welfare Association', subTa: 'சமூக & கல்வி உதவிகள் (639205)', subEn: 'Community & Education Support', phone: '100' },
    { id: 'dir-blood', cat: 'assocs', nameTa: 'இரத்ததானம் & இளைஞர் நற்பணி மன்றம்', nameEn: 'Youth Blood Donors & Welfare', subTa: 'அவசர இரத்த உதவி', subEn: 'Emergency Blood Support', phone: '108' }
  ];

  const HIJRI_MONTHS_TA = [
    '', 'முஹர்ரம்', 'ஸஃபர்', 'ரபீஉல் அவ்வல்', 'ரபீஉல் ஆகிர்',
    'ஜமாதுல் அவ்வல்', 'ஜமாதுல் ஆகிர்', 'ரஜப்', 'ஷஃபான்',
    'ரமலான்', 'ஷவ்வால்', 'துல்கஃதா', 'துல்ஹஜ்'
  ];

  const HIJRI_MONTHS_EN = [
    '', 'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
    'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban",
    'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'
  ];

  const GREG_MONTHS_TA = [
    'ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்',
    'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச'
  ];

  const GREG_MONTHS_EN = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const ISLAMIC_FESTIVALS = [
    { m: 1, d: 1, icon: '🌙', nameTa: 'இஸ்லாமியப் புத்தாண்டு', nameEn: 'Islamic New Year (1 Muharram)', subTa: 'ஹிஜ்ரி புத்தாண்டு தொடக்கம்', subEn: 'Start of the new Hijri year' },
    { m: 1, d: 10, icon: '🤲', nameTa: 'ஆஷூரா தினம்', nameEn: 'Day of Ashura', subTa: 'முஹர்ரம் 10 — சுன்னத் நோன்பு', subEn: '10th Muharram — Recommended fast' },
    { m: 3, d: 12, icon: '🕌', nameTa: 'மீலாதுன் நபி', nameEn: 'Mawlid al-Nabi (PBUH)', subTa: 'நபிகள் நாயகம் (ஸல்) பிறந்த தினம்', subEn: '12th Rabi al-Awwal' },
    { m: 7, d: 27, icon: '✨', nameTa: 'மிஃராஜ் இரவு', nameEn: "Isra & Mi'raj", subTa: 'ரஜப் 27 — விண்ணேற்றப் பயணம்', subEn: '27th Rajab — Night Journey' },
    { m: 8, d: 15, icon: '🌟', nameTa: 'பராஅத் இரவு (ஷஃபான் 15)', nameEn: "Laylat al-Bara'ah (Mid-Sha'ban)", subTa: 'மன்னிப்புத் தேடும் புனித இரவு', subEn: "15th Sha'ban — Night of Forgiveness" },
    { m: 9, d: 1, icon: '🌙', nameTa: 'ரமலான் மாத ஆரம்பம்', nameEn: 'Start of Ramadan', subTa: 'புனித ரமலான் நோன்பு தொடக்கம்', subEn: 'Beginning of blessed fasting month' },
    { m: 9, d: 27, icon: '✨', nameTa: 'லைலத்துல் கத்ர் இரவு', nameEn: 'Laylat al-Qadr (27th Night)', subTa: 'ஆயிரம் மாதங்களை விடச் சிறந்த இரவு', subEn: 'Night of Power (last 10 odd nights)' },
    { m: 10, d: 1, icon: '🎉', nameTa: 'ஈதுல் ஃபித்ர் (நோன்புப் பெருநாள்)', nameEn: 'Eid al-Fitr', subTa: 'ஷவ்வால் 1 — ரமலான் பெருநாள்', subEn: '1st Shawwal — Festival of Breaking Fast' },
    { m: 12, d: 9, icon: '🕋', nameTa: 'அரஃபா தினம்', nameEn: 'Day of Arafah', subTa: 'துல்ஹஜ் 9 — ஹஜ்ஜின் முக்கிய நாள் & நோன்பு', subEn: '9th Dhu al-Hijjah — Recommended fast' },
    { m: 12, d: 10, icon: '🐑', nameTa: 'ஈதுல் அழ்ஹா (பக்ரீத் பெருநாள்)', nameEn: 'Eid al-Adha', subTa: 'துல்ஹஜ் 10 — தியாகத் திருநாள்', subEn: '10th Dhu al-Hijjah — Festival of Sacrifice' }
  ];

  const TASBEEH_PRESETS = [
    { labelTa: 'சுப்ஹானல்லாஹ் (33)', labelEn: 'SubhanAllah (33)', target: 33 },
    { labelTa: 'அல்ஹம்துலில்லாஹ் (33)', labelEn: 'Alhamdulillah (33)', target: 33 },
    { labelTa: 'அல்லாஹு அக்பர் (34)', labelEn: 'Allahu Akbar (34)', target: 34 },
    { labelTa: 'இஸ்திஃபார் (100)', labelEn: 'Astaghfirullah (100)', target: 100 }
  ];

  const DAILY_DUAS = [
    {
      titleTa: '🌅 காலை / மாலை பாதுகாப்பு துஆ',
      titleEn: '🌅 Morning & Evening Protection',
      arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      meaningTa: 'எவனுடைய பெயருடன் பூமியிலோ வானத்திலோ எதுவும் தீங்கிழைக்க முடியாதோ அந்த அல்லாஹ்வின் பெயரால் (காலை/மாலை 3 முறை).',
      meaningEn: 'In the name of Allah with whose name nothing on earth or in heaven can harm, and He is the All-Hearing, All-Knowing.'
    },
    {
      titleTa: '🍽️ உணவுக்கு முன் துஆ',
      titleEn: '🍽️ Before Eating',
      arabic: 'بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ',
      meaningTa: 'அல்லாஹ்வின் பெயராலும், அல்லாஹ்வின் பரக்கத்தைக் கொண்டும் (உண்கிறேன்).',
      meaningEn: 'In the name of Allah and with the blessings of Allah.'
    },
    {
      titleTa: '🚌 பயணத்திற்கான துஆ',
      titleEn: '🚌 Dua for Travel',
      arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
      meaningTa: 'இதை எங்களுக்கு வசப்படுத்தித் தந்த இறைவன் தூயவன்; நாங்கள் இதை வசப்படுத்த சக்தி பெற்றிருக்கவில்லை. நிச்சயமாக நாங்கள் எங்கள் இறைவனிடமே திரும்புவோம்.',
      meaningEn: 'Glory be to Him who has subjected this to us, and we could never have done it by ourselves. Truly, to our Lord we shall return.'
    },
    {
      titleTa: '🕌 பள்ளிவாசலில் நுழையும் துஆ',
      titleEn: '🕌 Entering the Masjid',
      arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
      meaningTa: 'யா அல்லாஹ்! உனது அருளின் வாயில்களை எனக்குத் திறந்து விடுவாயாக!',
      meaningEn: 'O Allah, open the doors of Your mercy for me.'
    },
    {
      titleTa: '🌙 தூங்கும் முன் துஆ',
      titleEn: '🌙 Before Sleeping',
      arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
      meaningTa: 'யா அல்லாஹ்! உனது பெயராலேயே மரணிக்கிறேன் (தூங்குகிறேன்), உனது பெயராலேயே உயிர் பெறுகிறேன் (விழிக்கிறேன்).',
      meaningEn: 'In Your name, O Allah, I die and I live.'
    }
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
    bloodFilter: 'all',
    jobFilter: 'all',
    favorites: [],
    alerts: [],
    notices: [],
    customBuses: [],
    customContacts: [],
    customMasjids: [],
    customJobs: [],
    tasbeeh: 0,
    tasbeehPreset: 0,
    hijriOffset: 0,
    festFilter: 'upcoming',
    reports: [],
    adminPin: '639205'
  };

  let state = loadState();
  let adminUnlocked = false;
  const VALID_TABS = ['home', 'buses', 'directory', 'town', 'admin'];
  let remoteBuses = null;
  let modalHistoryPushed = false;
  let hasHomeInHistory = false;
  let reportDraft = null;
  const REPORT_REASONS = [
    { key: 'time', ta: 'நேரம் மாறியுள்ளது', en: 'Timing changed' },
    { key: 'phone', ta: 'தொலைபேசி எண் தவறு', en: 'Wrong phone number' },
    { key: 'addr', ta: 'முகவரி / வழித்தடம் மாற்றம்', en: 'Address / route changed' },
    { key: 'closed', ta: 'ரத்து / மூடப்பட்டுள்ளது', en: 'Cancelled / closed' },
    { key: 'wrong', ta: 'தவறான தகவல்', en: 'Incorrect details' },
    { key: 'new', ta: 'புதிய விவரம் சேர்க்க', en: 'Add new info' },
    { key: 'other', ta: 'மற்றவை', en: 'Other' }
  ];
  let compassActive = false;
  let viewHijriYear = null;
  let viewHijriMonth = null;
  let toastTimer = null;
  let noticePaused = false;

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
        customMasjids: state.customMasjids,
        customJobs: state.customJobs,
        tasbeeh: state.tasbeeh,
        tasbeehPreset: state.tasbeehPreset,
        hijriOffset: state.hijriOffset,
        reports: state.reports,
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
    const base = Array.isArray(remoteBuses) && remoteBuses.length ? remoteBuses : DEFAULT_BUSES;
    return (state.customBuses || []).concat(base);
  }

  function parseBusTimeToMinutes(timeStr) {
    if (!timeStr) return 9999;
    const m = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return 9999;
    let h = parseInt(m[1], 10) % 12;
    const min = parseInt(m[2], 10);
    if (m[3].toUpperCase() === 'PM') h += 12;
    return h * 60 + min;
  }

  function getSortedBusesWithCountdown(now) {
    const d = now || new Date();
    const nowMins = d.getHours() * 60 + d.getMinutes();
    return getAllBuses().map(function (b) {
      const busMins = parseBusTimeToMinutes(b.time);
      const isTomorrow = busMins < nowMins;
      const diffMins = isTomorrow ? (1440 - nowMins + busMins) : (busMins - nowMins);
      let cdText = '';
      if (diffMins === 0) {
        cdText = t('departingNow');
      } else if (isTomorrow) {
        cdText = t('tomorrowBus');
      } else if (diffMins >= 60) {
        const hrs = Math.floor(diffMins / 60);
        const rem = diffMins % 60;
        cdText = t('inHoursMins').replace('{h}', String(hrs)).replace('{m}', String(rem));
      } else {
        cdText = t('inMins').replace('{m}', String(diffMins));
      }
      return { bus: b, isTomorrow: isTomorrow, diffMins: diffMins, cdText: cdText };
    }).sort(function (a, b) {
      if (a.isTomorrow !== b.isTomorrow) return a.isTomorrow ? 1 : -1;
      return a.diffMins - b.diffMins;
    });
  }

  function getAllContacts() {
    return (state.customContacts || []).concat(DEFAULT_DIRECTORY);
  }

  function getAllMasjids() {
    return (state.customMasjids || []).concat(DEFAULT_MASJIDS);
  }

  function getAllJobs() {
    return (state.customJobs || []).concat(DEFAULT_JOBS);
  }

  // --- Tabular Islamic (Hijri) Calendar Engine (100% Offline & Accurate) ---
  function gregToJd(y, m, d) {
    let yy = y;
    let mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    const A = Math.floor(yy / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524;
  }

  function jdToGreg(jd) {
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
    return { y: year, m: month, d: day };
  }

  function jdToHijri(jd) {
    let l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
              Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
        Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    const m = Math.floor((24 * l) / 709);
    const d = l - Math.floor((709 * m) / 24);
    const y = 30 * n + j - 30;
    return { y: y, m: m, d: d };
  }

  function hijriToJd(y, m, d) {
    return Math.floor((11 * y + 3) / 30) + 354 * y + 30 * m - Math.floor((m - 1) / 2) + d + 1948440 - 385;
  }

  function getTodayHijri() {
    const now = new Date();
    const jdToday = gregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const offset = parseInt(state.hijriOffset, 10) || 0;
    const h = jdToHijri(jdToday + offset);
    return { y: h.y, m: h.m, d: h.d, jdToday: jdToday, offset: offset, now: now };
  }

  function getHijriMonthLength(hy, hm) {
    return hijriToJd(hm === 12 ? hy + 1 : hy, hm === 12 ? 1 : hm + 1, 1) - hijriToJd(hy, hm, 1);
  }

  function renderHijriCalendar() {
    const info = getTodayHijri();
    if (viewHijriYear === null || viewHijriMonth === null) {
      viewHijriYear = info.y;
      viewHijriMonth = info.m;
    }

    const isTa = state.lang === 'ta';
    const hMonths = isTa ? HIJRI_MONTHS_TA : HIJRI_MONTHS_EN;
    const gMonths = isTa ? GREG_MONTHS_TA : GREG_MONTHS_EN;

    const todayEl = document.getElementById('hijriTodayText');
    if (todayEl) {
      todayEl.textContent = info.d + ' ' + hMonths[info.m] + ' ' + info.y + (isTa ? ' ஹிஜ்ரி' : ' AH');
    }
    const gregEl = document.getElementById('gregTodayText');
    if (gregEl) {
      gregEl.textContent = info.now.getDate() + ' ' + gMonths[info.now.getMonth()] + ' ' + info.now.getFullYear();
    }

    document.querySelectorAll('[data-action="hijri-offset"]').forEach(function (btn) {
      btn.classList.toggle('active', parseInt(btn.getAttribute('data-offset'), 10) === info.offset);
    });

    const lblEl = document.getElementById('calMonthLabel');
    if (lblEl) {
      lblEl.textContent = hMonths[viewHijriMonth] + ' ' + viewHijriYear + (isTa ? ' ஹிஜ்ரி' : ' AH');
    }

    const wdEl = document.getElementById('calWeekdays');
    if (wdEl) {
      const wds = isTa ? ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
      wdEl.innerHTML = wds.map(function (w, idx) {
        return '<div class="cal-wd' + (idx === 5 ? ' fri' : '') + '">' + w + '</div>';
      }).join('');
    }

    const gridEl = document.getElementById('calGrid');
    if (!gridEl) return;

    const firstJd = hijriToJd(viewHijriYear, viewHijriMonth, 1) - info.offset;
    const daysInMonth = getHijriMonthLength(viewHijriYear, viewHijriMonth);
    const startDow = (firstJd + 1) % 7; // 0 = Sun, 5 = Fri

    const festMap = {};
    ISLAMIC_FESTIVALS.forEach(function (f) {
      if (f.m === viewHijriMonth) festMap[f.d] = f;
    });

    let cells = '';
    for (let i = 0; i < startDow; i++) {
      cells += '<div class="cal-cell empty" aria-hidden="true"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const jd = firstJd + (d - 1);
      const dow = (jd + 1) % 7;
      const g = jdToGreg(jd);
      const isToday = (viewHijriYear === info.y && viewHijriMonth === info.m && d === info.d);
      const fest = festMap[d];
      const cls = ['cal-cell'];
      if (dow === 5) cls.push('friday');
      if (isToday) cls.push('today');
      if (fest) cls.push('festival');
      const festNote = fest ? escapeHtml(isTa ? fest.nameTa : fest.nameEn) : '';
      cells +=
        '<button class="' + cls.join(' ') + '" type="button" data-action="cal-day" data-hday="' + d + '" data-gdate="' + g.d + ' ' + gMonths[g.m - 1] + ' ' + g.y + '" data-fest="' + festNote + '">' +
          '<span class="cal-h">' + d + '</span>' +
          '<span class="cal-g">' + g.d + ' ' + gMonths[g.m - 1] + '</span>' +
        '</button>';
    }
    gridEl.innerHTML = cells;
  }

  function renderIslamicFestivals() {
    const el = document.getElementById('festivalsList');
    if (!el) return;
    const info = getTodayHijri();
    const isTa = state.lang === 'ta';
    const hMonths = isTa ? HIJRI_MONTHS_TA : HIJRI_MONTHS_EN;
    const gMonths = isTa ? GREG_MONTHS_TA : GREG_MONTHS_EN;

    const list = ISLAMIC_FESTIVALS.map(function (f) {
      let targetYear = info.y;
      let jd = hijriToJd(targetYear, f.m, f.d) - info.offset;
      let diff = jd - info.jdToday;
      if (state.festFilter === 'upcoming' && diff < 0) {
        targetYear = info.y + 1;
        jd = hijriToJd(targetYear, f.m, f.d) - info.offset;
        diff = jd - info.jdToday;
      }
      const g = jdToGreg(jd);
      return {
        f: f,
        hy: targetYear,
        jd: jd,
        diff: diff,
        gLabel: g.d + ' ' + gMonths[g.m - 1] + ' ' + g.y,
        hLabel: f.d + ' ' + hMonths[f.m] + ' ' + targetYear
      };
    });

    if (state.festFilter === 'upcoming') {
      list.sort(function (a, b) { return a.diff - b.diff; });
    }

    el.innerHTML = list.map(function (item, idx) {
      const f = item.f;
      let badgeText = '';
      let badgeCls = 'fest-badge';
      if (item.diff === 0) {
        badgeText = t('todayTag');
      } else if (item.diff > 0) {
        badgeText = isTa ? ('இன்னும் ' + item.diff + ' ' + t('daysLeft')) : ('In ' + item.diff + ' ' + t('daysLeft'));
      } else {
        badgeText = t('passedTag');
        badgeCls += ' past';
      }
      const isNextUp = (state.festFilter === 'upcoming' && idx === 0);
      return (
        '<div class="fest-item' + (isNextUp ? ' upcoming-next' : '') + '">' +
          '<div>' +
            '<strong>' + f.icon + ' ' + escapeHtml(isTa ? f.nameTa : f.nameEn) + '</strong>' +
            '<div style="font-size:0.78rem;color:var(--primary);font-weight:800;margin-top:2px;">' + escapeHtml(item.hLabel) + ' • ' + escapeHtml(item.gLabel) + '</div>' +
            '<div style="font-size:0.76rem;color:var(--muted);">' + escapeHtml(isTa ? f.subTa : f.subEn) + '</div>' +
          '</div>' +
          '<span class="' + badgeCls + '">' + escapeHtml(badgeText) + '</span>' +
        '</div>'
      );
    }).join('');

    document.querySelectorAll('[data-action="fest-filter"]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-filter') === state.festFilter);
    });
  }

  function renderTasbeeh() {
    const idx = Math.max(0, Math.min(TASBEEH_PRESETS.length - 1, parseInt(state.tasbeehPreset, 10) || 0));
    const preset = TASBEEH_PRESETS[idx];
    const isTa = state.lang === 'ta';
    const count = state.tasbeeh || 0;
    const pct = Math.min(100, Math.round((count / preset.target) * 100));

    const cntEl = document.getElementById('tasbeehCount');
    if (cntEl) cntEl.textContent = String(count);
    const tgtEl = document.getElementById('tasbeehTargetLabel');
    if (tgtEl) tgtEl.textContent = count + ' / ' + preset.target;
    const fillEl = document.getElementById('tasbeehProgFill');
    if (fillEl) fillEl.style.width = pct + '%';

    document.querySelectorAll('[data-action="tasbeeh-preset"]').forEach(function (btn) {
      const i = parseInt(btn.getAttribute('data-preset'), 10);
      btn.classList.toggle('active', i === idx);
      if (TASBEEH_PRESETS[i]) {
        btn.textContent = isTa ? TASBEEH_PRESETS[i].labelTa : TASBEEH_PRESETS[i].labelEn;
      }
    });
  }

  function renderDuas() {
    const el = document.getElementById('duasList');
    if (!el) return;
    const isTa = state.lang === 'ta';
    el.innerHTML = DAILY_DUAS.map(function (d) {
      const title = isTa ? d.titleTa : d.titleEn;
      const meaning = isTa ? d.meaningTa : d.meaningEn;
      const waText = encodeURIComponent(title + '\n\n' + d.arabic + '\n\n' + meaning + '\n\nPallapatti One: ' + LIVE_URL);
      return (
        '<div class="dua-item">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<strong>' + escapeHtml(title) + '</strong>' +
            '<a class="btn-sm wa" href="https://wa.me/?text=' + waText + '" target="_blank" rel="noopener">💬 ' + escapeHtml(t('shareWa')) + '</a>' +
          '</div>' +
          '<div class="dua-arabic">' + escapeHtml(d.arabic) + '</div>' +
          '<div style="font-size:0.82rem;color:var(--muted);">' + escapeHtml(meaning) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function updateZakat() {
    const num = function (id) {
      const el = document.getElementById(id);
      const v = el ? parseFloat(el.value) : 0;
      return isNaN(v) || v < 0 ? 0 : v;
    };
    const net = Math.max(0, num('zCash') + num('zGold') + num('zStock') - num('zDebt'));
    const due = Math.round(net * 0.025);
    const fmt = function (n) {
      try { return '₹' + n.toLocaleString('en-IN'); } catch (e) { return '₹' + n; }
    };
    const netEl = document.getElementById('zNetLabel');
    const dueEl = document.getElementById('zDueAmount');
    if (netEl) netEl.textContent = t('zNetPrefix') + fmt(net);
    if (dueEl) dueEl.textContent = fmt(due);
  }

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
      return { nameTa: it.nameTa, nameEn: it.nameEn, time: fmt(it.mins), isNext: it.key === nextKey };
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

  function getTabFromHash() {
    const h = String(window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    return VALID_TABS.indexOf(h) !== -1 ? h : 'home';
  }

  function safePushState(obj, hash) {
    try {
      if (window.history && typeof window.history.pushState === 'function') {
        window.history.pushState(obj, '', hash || window.location.hash || '#home');
      }
    } catch (e) {}
  }

  function safeReplaceState(obj, hash) {
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(obj, '', hash || window.location.hash || '#home');
      }
    } catch (e) {}
  }

  function hideModalDom() {
    const backdrop = document.getElementById('modalBackdrop');
    if (backdrop) backdrop.classList.remove('open');
  }

  function openModal(title, bodyHtml) {
    const backdrop = document.getElementById('modalBackdrop');
    if (!backdrop) return;
    const wasOpen = backdrop.classList.contains('open');
    const titleEl = document.getElementById('modalTitle');
    const bodyEl = document.getElementById('modalBody');
    const closeEl = document.getElementById('modalCloseBtn');
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.innerHTML = bodyHtml;
    if (closeEl) closeEl.textContent = t('close');
    backdrop.classList.add('open');

    if (!wasOpen && !modalHistoryPushed) {
      modalHistoryPushed = true;
      safePushState({ tab: state.tab, modal: true }, '#' + state.tab);
    }
  }

  function closeModal(fromPopState) {
    const backdrop = document.getElementById('modalBackdrop');
    const wasOpen = Boolean(backdrop && backdrop.classList.contains('open'));
    hideModalDom();

    if (fromPopState) {
      modalHistoryPushed = false;
      return;
    }

    if (wasOpen && modalHistoryPushed) {
      modalHistoryPushed = false;
      try {
        if (window.history && window.history.state && window.history.state.modal) {
          window.history.back();
        }
      } catch (e) {}
    } else {
      modalHistoryPushed = false;
    }
  }

  function applyTabUI(tabName) {
    state.tab = VALID_TABS.indexOf(tabName) !== -1 ? tabName : 'home';

    VALID_TABS.forEach(function (name) {
      const panel = document.getElementById('view-' + name);
      if (panel) panel.classList.toggle('active', name === state.tab);
    });

    document.querySelectorAll('.nav-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === state.tab);
    });

    if (state.tab === 'admin') renderAdminState();
    if (state.tab === 'home' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(syncNoticeTicker);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchTab(tabName, opts) {
    const nextTab = VALID_TABS.indexOf(tabName) !== -1 ? tabName : 'home';
    const fromHistory = Boolean(opts && opts.fromHistory);
    const prevTab = state.tab;

    if (fromHistory) {
      applyTabUI(nextTab);
      return;
    }

    if (modalHistoryPushed) {
      modalHistoryPushed = false;
      hideModalDom();
    }

    if (nextTab === prevTab) {
      applyTabUI(nextTab);
      return;
    }

    if (nextTab === 'home') {
      if (hasHomeInHistory && window.history && window.history.state && window.history.state.tab !== 'home') {
        hasHomeInHistory = false;
        try {
          window.history.back();
          return;
        } catch (e) {}
      }
      hasHomeInHistory = false;
      applyTabUI('home');
      safeReplaceState({ tab: 'home', modal: false }, '#home');
      return;
    }

    if (prevTab === 'home' && !hasHomeInHistory) {
      hasHomeInHistory = true;
      applyTabUI(nextTab);
      safePushState({ tab: nextTab, modal: false }, '#' + nextTab);
    } else {
      applyTabUI(nextTab);
      safeReplaceState({ tab: nextTab, modal: false }, '#' + nextTab);
    }
  }

  function renderAdminState() {
    const locked = document.getElementById('adminLockedBox');
    const unlocked = document.getElementById('adminUnlockedBox');
    if (locked) locked.style.display = adminUnlocked ? 'none' : 'flex';
    if (unlocked) unlocked.style.display = adminUnlocked ? 'block' : 'none';
    const rptBtn = document.getElementById('adminReportsBtn');
    if (rptBtn) {
      const cnt = (state.reports || []).filter(function (r) { return !r.resolved; }).length;
      const tot = (state.reports || []).length;
      rptBtn.textContent = t('reportAdminBtn') + ' (' + (cnt || tot) + ')';
    }
  }

  function renderMasjidsModal() {
    const isTa = state.lang === 'ta';
    const cards = getAllMasjids().map(function (m) {
      const del = m.custom
        ? '<button class="btn-sm danger" type="button" data-action="delete-masjid" data-id="' + escapeHtml(m.id) + '" aria-label="Delete">✕</button>'
        : '';
      return (
        '<div class="v8-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
            '<div>' +
              '<strong>🕌 ' + escapeHtml(isTa ? (m.nameTa || m.nameEn) : (m.nameEn || m.nameTa)) + '</strong>' +
              '<div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? (m.areaTa || m.areaEn) : (m.areaEn || m.areaTa)) + '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:5px;">' +
              '<span class="v8-tag jummah">ஜும்ஆ ' + escapeHtml(m.jummah) + '</span>' +
              del +
            '</div>' +
          '</div>' +
          '<div class="v8-times-grid">' +
            '<div class="v8-time-cell">Fajr<b>' + escapeHtml(m.fajr) + '</b></div>' +
            '<div class="v8-time-cell">Dhuhr<b>' + escapeHtml(m.dhuhr) + '</b></div>' +
            '<div class="v8-time-cell">Asr<b>' + escapeHtml(m.asr) + '</b></div>' +
            '<div class="v8-time-cell">Maghrib<b>' + escapeHtml(m.maghrib) + '</b></div>' +
            '<div class="v8-time-cell">Isha<b>' + escapeHtml(m.isha) + '</b></div>' +
            '<div class="v8-time-cell">Jummah<b>' + escapeHtml(m.jummah) + '</b></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    openModal(
      t('masjidsModalTitle'),
      '<div style="display:flex;justify-content:flex-end;margin-bottom:6px;">' +
        '<button class="btn-sm primary" type="button" data-action="add-masjid">' + escapeHtml(t('addMasjidBtn')) + '</button>' +
      '</div>' + cards
    );
  }

  function renderJobsModal() {
    const isTa = state.lang === 'ta';
    const items = getAllJobs().filter(function (j) {
      return state.jobFilter === 'all' || j.kind === state.jobFilter;
    });
    const cards = items.length ? items.map(function (j) {
      const title = isTa ? (j.titleTa || j.titleEn) : (j.titleEn || j.titleTa);
      const sub = isTa ? (j.subTa || j.subEn) : (j.subEn || j.subTa);
      const tagClass = j.kind === 'rent' ? 'v8-tag rent' : 'v8-tag';
      const tagText = j.kind === 'rent' ? t('rentTag') : t('jobTag');
      const waText = encodeURIComponent((j.kind === 'rent' ? '🏠 ' : '💼 ') + title + ' — ' + sub + ' (' + j.phone + ')\nPallapatti One: ' + LIVE_URL);
      const del = j.custom
        ? '<button class="btn-sm danger" type="button" data-action="delete-job" data-id="' + escapeHtml(j.id) + '" aria-label="Delete">✕</button>'
        : '';
      return (
        '<div class="v8-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
            '<span class="' + tagClass + '">' + escapeHtml(tagText) + '</span>' +
            del +
          '</div>' +
          '<div><strong>' + escapeHtml(title) + '</strong></div>' +
          '<div style="font-size:0.8rem;color:var(--muted);margin-top:3px;">' + escapeHtml(sub) + '</div>' +
          '<div style="display:flex;gap:8px;margin-top:9px;flex-wrap:wrap;">' +
            '<a class="dir-call" href="tel:' + escapeHtml(j.phone) + '">📞 ' + escapeHtml(t('callNow')) + '</a>' +
            '<a class="btn-sm wa" href="https://wa.me/?text=' + waText + '" target="_blank" rel="noopener">💬 ' + escapeHtml(t('shareWa')) + '</a>' +
          '</div>' +
        '</div>'
      );
    }).join('') : '<p style="color:var(--muted);margin:10px 0;">' + escapeHtml(t('noDir')) + '</p>';

    openModal(
      t('jobsModalTitle'),
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
        '<div class="chip-row" style="margin:0;padding:0;">' +
          '<button class="filter-chip ' + (state.jobFilter === 'all' ? 'active' : '') + '" type="button" data-action="job-filter" data-filter="all">' + escapeHtml(t('jobFilterAll')) + '</button>' +
          '<button class="filter-chip ' + (state.jobFilter === 'job' ? 'active' : '') + '" type="button" data-action="job-filter" data-filter="job">' + escapeHtml(t('jobFilterJob')) + '</button>' +
          '<button class="filter-chip ' + (state.jobFilter === 'rent' ? 'active' : '') + '" type="button" data-action="job-filter" data-filter="rent">' + escapeHtml(t('jobFilterRent')) + '</button>' +
        '</div>' +
        '<button class="btn-sm primary" type="button" data-action="add-job">' + escapeHtml(t('addJobBtn')) + '</button>' +
      '</div>' + cards
    );
  }

  function getReportServicesCatalog() {
    const isTa = state.lang === 'ta';
    const busItems = getAllBuses().map(function (b) {
      const label = (isTa ? (b.titleTa || b.titleEn) : (b.titleEn || b.titleTa)) + ' (' + b.time + ')';
      return { id: b.id, label: label };
    });
    const masjidItems = getAllMasjids().map(function (m) {
      return { id: m.id, label: isTa ? (m.nameTa || m.nameEn) : (m.nameEn || m.nameTa) };
    });
    const jobItems = getAllJobs().map(function (j) {
      return { id: j.id, label: isTa ? (j.titleTa || j.titleEn) : (j.titleEn || j.titleTa) };
    });
    const dirItems = function (cat) {
      return getAllContacts().filter(function (c) { return c.cat === cat; }).map(function (c) {
        const prefix = c.bloodGroup ? ('[' + c.bloodGroup + '] ') : '';
        return { id: c.id, label: prefix + (isTa ? (c.nameTa || c.nameEn) : (c.nameEn || c.nameTa)) };
      });
    };
    const toolItems = isTa
      ? [
          { id: 'tool-qibla', label: 'கிப்லா திசைகாட்டி' },
          { id: 'tool-hijri', label: 'இஸ்லாமிய காலண்டர் (ஹிஜ்ரி)' },
          { id: 'tool-fest', label: 'பண்டிகை நாட்கள்' },
          { id: 'tool-prayer', label: 'தொழுகை நேரங்கள்' },
          { id: 'tool-tasbeeh', label: 'தஸ்பீஹ் கவுண்டர்' },
          { id: 'tool-duas', label: 'அன்றாட துஆக்கள்' },
          { id: 'tool-zakat', label: 'ஸகாத் கணிப்பான்' }
        ]
      : [
          { id: 'tool-qibla', label: 'Qibla Compass' },
          { id: 'tool-hijri', label: 'Islamic Calendar (Hijri)' },
          { id: 'tool-fest', label: 'Islamic Festivals' },
          { id: 'tool-prayer', label: 'Prayer Times' },
          { id: 'tool-tasbeeh', label: 'Tasbeeh Counter' },
          { id: 'tool-duas', label: 'Daily Duas' },
          { id: 'tool-zakat', label: 'Zakat Calculator' }
        ];

    const otherItem = { id: 'other', label: t('reportOtherItem') };
    return [
      { key: 'buses', icon: '🚌', label: t('buses'), items: busItems.concat([otherItem]) },
      { key: 'masjids', icon: '🕌', label: t('masjids'), items: masjidItems.concat([otherItem]) },
      { key: 'emergency', icon: '🚨', label: t('emergency'), items: dirItems('emergency').concat([otherItem]) },
      { key: 'blood', icon: '🩸', label: t('blood'), items: dirItems('blood').concat([otherItem]) },
      { key: 'doctors', icon: '🩺', label: t('doctors'), items: dirItems('doctors').concat([otherItem]) },
      { key: 'labs', icon: '🏥', label: t('labs'), items: dirItems('labs').concat([otherItem]) },
      { key: 'auto', icon: '🛺', label: t('auto'), items: dirItems('auto').concat([otherItem]) },
      { key: 'services', icon: '🛠️', label: t('services'), items: dirItems('services').concat([otherItem]) },
      { key: 'shops', icon: '🏪', label: t('shops'), items: dirItems('shops').concat([otherItem]) },
      { key: 'education', icon: '🏫', label: t('education'), items: dirItems('education').concat([otherItem]) },
      { key: 'govt', icon: '🏛️', label: t('govt'), items: dirItems('govt').concat([otherItem]) },
      { key: 'water', icon: '💧', label: t('water'), items: dirItems('water').concat([otherItem]) },
      { key: 'jobs', icon: '💼', label: t('jobs'), items: jobItems.concat([otherItem]) },
      { key: 'assocs', icon: '🤝', label: t('assocs'), items: dirItems('assocs').concat([otherItem]) },
      { key: 'tools', icon: '🧭', label: t('tools'), items: toolItems.concat([otherItem]) }
    ];
  }

  function initReportDraft(catKey, itemId, itemLabel) {
    reportDraft = {
      catKey: catKey || '',
      itemId: itemId || '',
      itemLabel: itemLabel || '',
      reasonKey: 'time',
      details: '',
      newValue: '',
      reporter: '',
      drawerOpen: !itemLabel,
      openCats: catKey ? [catKey] : []
    };
  }

  function captureReportInputs() {
    if (!reportDraft) return;
    const dEl = document.getElementById('reportDetails');
    const nEl = document.getElementById('reportNewValue');
    const cEl = document.getElementById('reportContact');
    if (dEl) reportDraft.details = dEl.value;
    if (nEl) reportDraft.newValue = nEl.value;
    if (cEl) reportDraft.reporter = cEl.value;
  }

  function buildReportWaText(r) {
    const lines = [
      '🚩 Pallapatti One — ' + (state.lang === 'ta' ? 'புகார் / தகவல் திருத்தம்' : 'Report / Update'),
      'Ref: ' + (r.ref || '-'),
      'சேவை: ' + (r.catLabel || r.catKey || '-') + (r.itemLabel ? ' → ' + r.itemLabel : ''),
      'மாற்றம்: ' + (r.reasonLabel || '-'),
      'விவரம்: ' + (r.details || '-')
    ];
    if (r.newValue) lines.push('புதிய தகவல்: ' + r.newValue);
    if (r.reporter) lines.push('தொடர்பு: ' + r.reporter);
    lines.push('App: ' + LIVE_URL);
    return encodeURIComponent(lines.join('\n'));
  }

  function renderReportModal() {
    if (!reportDraft) initReportDraft('', '', '');
    const isTa = state.lang === 'ta';
    const catalog = getReportServicesCatalog();
    const selCat = catalog.find(function (c) { return c.key === reportDraft.catKey; });

    const selBoxHtml = selCat && reportDraft.itemLabel
      ? '<div class="rpt-selected-box">' +
          '<div class="rpt-selected-info">' +
            '<span class="rpt-selected-cat">' + escapeHtml(selCat.icon + ' ' + selCat.label) + '</span>' +
            '<span class="rpt-selected-item">' + escapeHtml(reportDraft.itemLabel) + '</span>' +
          '</div>' +
          '<button class="rpt-drawer-toggle" type="button" data-action="rpt-toggle-drawer">' +
            escapeHtml(reportDraft.drawerOpen ? t('reportHideList') : t('reportShowList')) +
          '</button>' +
        '</div>'
      : '<div class="rpt-selected-box empty">' +
          '<div class="rpt-selected-info">' +
            '<span class="rpt-selected-cat" style="color:var(--muted);">' + escapeHtml(t('reportNoSel')) + '</span>' +
            '<span class="rpt-selected-item" style="font-weight:700;color:var(--muted);font-size:0.75rem;">' + escapeHtml(t('reportTapPick')) + '</span>' +
          '</div>' +
          '<button class="rpt-drawer-toggle" type="button" data-action="rpt-toggle-drawer">' +
            escapeHtml(reportDraft.drawerOpen ? t('reportHideList') : t('reportShowList')) +
          '</button>' +
        '</div>';

    const allExpanded = reportDraft.openCats.length >= catalog.length;
    const accHtml = catalog.map(function (cat) {
      const isOpen = reportDraft.openCats.indexOf(cat.key) !== -1;
      const isHasSel = reportDraft.catKey === cat.key && Boolean(reportDraft.itemLabel);
      const itemBtns = cat.items.map(function (it) {
        const isSel = isHasSel && reportDraft.itemId === it.id;
        return (
          '<button class="rpt-item-chip' + (isSel ? ' selected' : '') + '" type="button" ' +
            'data-action="rpt-pick-item" data-cat="' + escapeHtml(cat.key) + '" ' +
            'data-item-id="' + escapeHtml(it.id) + '" data-item-label="' + escapeHtml(it.label) + '">' +
            (isSel ? '✓ ' : '') + escapeHtml(it.label) +
          '</button>'
        );
      }).join('');
      return (
        '<div class="rpt-acc' + (isOpen ? ' open' : '') + (isHasSel ? ' has-selected' : '') + '">' +
          '<button class="rpt-acc-head" type="button" data-action="rpt-toggle-cat" data-cat="' + escapeHtml(cat.key) + '">' +
            '<span class="rpt-acc-title"><span>' + cat.icon + '</span><span>' + escapeHtml(cat.label) + '</span>' +
            '<span class="rpt-acc-count">' + cat.items.length + '</span></span>' +
            '<span class="rpt-acc-arrow" aria-hidden="true">▾</span>' +
          '</button>' +
          '<div class="rpt-acc-body">' + itemBtns + '</div>' +
        '</div>'
      );
    }).join('');

    const reasonsHtml = REPORT_REASONS.map(function (r) {
      const lbl = isTa ? r.ta : r.en;
      return (
        '<button class="rpt-reason-chip' + (reportDraft.reasonKey === r.key ? ' active' : '') + '" ' +
          'type="button" data-action="rpt-pick-reason" data-reason="' + escapeHtml(r.key) + '">' +
          escapeHtml(lbl) +
        '</button>'
      );
    }).join('');

    const bodyHtml =
      '<form id="reportForm" class="rpt-form" novalidate>' +
        '<p class="rpt-subtitle">' + escapeHtml(t('reportSubtitle')) + '</p>' +

        '<div class="rpt-step-box">' +
          '<div class="rpt-step-head">' +
            '<span class="rpt-step-title"><span class="rpt-step-num">1</span>' + escapeHtml(t('reportStep1')) + '</span>' +
            (reportDraft.drawerOpen
              ? '<button class="rpt-drawer-toggle" type="button" data-action="rpt-expand-all">' +
                  escapeHtml(allExpanded ? t('reportCollapseAll') : t('reportExpandAll')) +
                '</button>'
              : '') +
          '</div>' +
          selBoxHtml +
          '<div class="rpt-services-wrap' + (reportDraft.drawerOpen ? ' open' : '') + '">' + accHtml + '</div>' +
        '</div>' +

        '<div class="rpt-step-box">' +
          '<span class="rpt-step-title"><span class="rpt-step-num">2</span>' + escapeHtml(t('reportStep2')) + '</span>' +
          '<div class="rpt-reasons">' + reasonsHtml + '</div>' +
        '</div>' +

        '<div class="rpt-step-box">' +
          '<span class="rpt-step-title"><span class="rpt-step-num">3</span>' + escapeHtml(t('reportStep3')) + '</span>' +
          '<textarea id="reportDetails" class="rpt-textarea" rows="3" placeholder="' + escapeHtml(t('reportDetailPh')) + '">' + escapeHtml(reportDraft.details) + '</textarea>' +
          '<label class="rpt-label" for="reportNewValue">' + escapeHtml(t('reportNewValLbl')) + '</label>' +
          '<input id="reportNewValue" class="search-input" type="text" placeholder="' + escapeHtml(t('reportNewValPh')) + '" value="' + escapeHtml(reportDraft.newValue) + '" />' +
          '<label class="rpt-label" for="reportContact">' + escapeHtml(t('reportContactLbl')) + '</label>' +
          '<input id="reportContact" class="search-input" type="text" placeholder="' + escapeHtml(t('reportContactPh')) + '" value="' + escapeHtml(reportDraft.reporter) + '" />' +
        '</div>' +

        '<div class="rpt-actions">' +
          '<button class="prayer-btn" type="submit">' + escapeHtml(t('reportSubmitBtn')) + '</button>' +
          '<button class="btn-sm wa" type="button" data-action="rpt-send-wa">' + escapeHtml(t('reportWaBtn')) + '</button>' +
        '</div>' +
      '</form>';

    const modalCardEl = document.querySelector('.modal-card');
    const prevCardScroll = modalCardEl ? modalCardEl.scrollTop : 0;
    const prevWrapEl = document.querySelector('.rpt-services-wrap');
    const prevWrapScroll = prevWrapEl ? prevWrapEl.scrollTop : 0;

    openModal(t('reportModalTitle'), bodyHtml);

    const newCardEl = document.querySelector('.modal-card');
    if (newCardEl && prevCardScroll) newCardEl.scrollTop = prevCardScroll;
    const newWrapEl = document.querySelector('.rpt-services-wrap');
    if (newWrapEl && prevWrapScroll) newWrapEl.scrollTop = prevWrapScroll;
  }

  function renderReportConfirm(rec) {
    const waHref = 'https://wa.me/?text=' + buildReportWaText(rec);
    const html =
      '<div class="rpt-confirm-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
          '<strong>✅ ' + escapeHtml(t('reportSavedOk')) + '</strong>' +
          '<span class="rpt-ref-badge">' + escapeHtml(rec.ref) + '</span>' +
        '</div>' +
        '<div class="rpt-summary-row"><strong>' + escapeHtml(t('reportStep1')) + ':</strong> ' + escapeHtml(rec.catLabel + ' → ' + rec.itemLabel) + '</div>' +
        '<div class="rpt-summary-row"><strong>' + escapeHtml(t('reportStep2')) + ':</strong> ' + escapeHtml(rec.reasonLabel) + '</div>' +
        '<div class="rpt-summary-row"><strong>' + escapeHtml(t('reportStep3')) + ':</strong> ' + escapeHtml(rec.details) + '</div>' +
        (rec.newValue ? '<div class="rpt-summary-row"><strong>' + escapeHtml(t('reportNewValLbl')) + ':</strong> ' + escapeHtml(rec.newValue) + '</div>' : '') +
        (rec.reporter ? '<div class="rpt-summary-row"><strong>' + escapeHtml(t('reportContactLbl')) + ':</strong> ' + escapeHtml(rec.reporter) + '</div>' : '') +
        '<p style="margin:4px 0 0 0;font-size:0.76rem;color:var(--muted);">' + escapeHtml(t('reportSavedNote')) + '</p>' +
        '<div class="rpt-actions" style="margin-top:6px;">' +
          '<a class="btn-sm wa" href="' + waHref + '" target="_blank" rel="noopener">' + escapeHtml(t('reportWaBtn')) + '</a>' +
          '<button class="btn-sm primary" type="button" data-action="open-report">' + escapeHtml(t('reportNewBtn')) + '</button>' +
        '</div>' +
      '</div>';
    openModal(t('reportModalTitle'), html);
  }

  function renderReportsAdminModal() {
    const list = state.reports || [];
    if (!list.length) {
      openModal(t('reportAdminTitle'), '<p style="color:var(--muted);margin:6px 0;">' + escapeHtml(t('reportEmpty')) + '</p>');
      return;
    }
    const cards = list.map(function (r) {
      const done = Boolean(r.resolved);
      const waHref = 'https://wa.me/?text=' + buildReportWaText(r);
      return (
        '<div class="rpt-admin-card' + (done ? ' resolved' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
            '<span class="rpt-ref-badge">' + escapeHtml(r.ref) + '</span>' +
            '<span class="rpt-status-pill' + (done ? ' done' : '') + '">' + escapeHtml(done ? t('reportResolved') : t('reportPending')) + '</span>' +
          '</div>' +
          '<div class="rpt-summary-row"><strong>' + escapeHtml((r.catLabel || '') + (r.itemLabel ? ' → ' + r.itemLabel : '')) + '</strong></div>' +
          '<div class="rpt-summary-row" style="color:var(--primary);font-weight:700;">' + escapeHtml(r.reasonLabel || '') + '</div>' +
          '<div class="rpt-summary-row">' + escapeHtml(r.details || '') + '</div>' +
          (r.newValue ? '<div class="rpt-summary-row" style="font-size:0.76rem;color:var(--muted);">→ ' + escapeHtml(r.newValue) + '</div>' : '') +
          '<div style="font-size:0.7rem;color:var(--muted);">' + escapeHtml(r.createdAt || '') + (r.reporter ? ' • ' + escapeHtml(r.reporter) : '') + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' +
            '<button class="btn-sm primary" type="button" data-action="rpt-toggle-resolve" data-id="' + escapeHtml(r.id) + '">' + escapeHtml(done ? t('reportReopen') : t('reportMarkDone')) + '</button>' +
            '<a class="btn-sm wa" href="' + waHref + '" target="_blank" rel="noopener">💬</a>' +
            '<button class="btn-sm danger" type="button" data-action="rpt-delete" data-id="' + escapeHtml(r.id) + '" aria-label="Delete">✕</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    openModal(t('reportAdminTitle'), cards);
  }

  function buildValidatedReportRecord() {
    captureReportInputs();
    if (!reportDraft || !reportDraft.catKey || !reportDraft.itemLabel) {
      if (reportDraft) {
        reportDraft.drawerOpen = true;
        renderReportModal();
      }
      showToast(t('reportNeedService'));
      return null;
    }
    const details = (reportDraft.details || '').trim();
    if (!details) {
      showToast(t('reportNeedDetail'));
      const dEl = document.getElementById('reportDetails');
      if (dEl) dEl.focus();
      return null;
    }
    const catalog = getReportServicesCatalog();
    const cat = catalog.find(function (c) { return c.key === reportDraft.catKey; });
    const reasonObj = REPORT_REASONS.find(function (r) { return r.key === reportDraft.reasonKey; }) || REPORT_REASONS[0];
    const now = new Date();
    let ts = '';
    try {
      ts = now.toLocaleString(state.lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      ts = now.toDateString();
    }
    return {
      id: 'rpt-' + Date.now(),
      ref: 'RPT-' + String(now.getTime()).slice(-4),
      catKey: reportDraft.catKey,
      catLabel: cat ? (cat.icon + ' ' + cat.label) : reportDraft.catKey,
      itemId: reportDraft.itemId,
      itemLabel: reportDraft.itemLabel,
      reasonKey: reasonObj.key,
      reasonLabel: state.lang === 'ta' ? reasonObj.ta : reasonObj.en,
      details: details,
      newValue: (reportDraft.newValue || '').trim(),
      reporter: (reportDraft.reporter || '').trim(),
      createdAt: ts,
      resolved: false
    };
  }

  function renderBusCard(entry, isHighlight) {
    const b = entry.bus || entry;
    const isTa = state.lang === 'ta';
    const isFav = state.favorites.indexOf(b.id) !== -1;
    const isAlert = state.alerts.indexOf(b.id) !== -1;
    const chip = isTa ? (b.chipTa || b.chipEn) : (b.chipEn || b.chipTa);
    const title = isTa ? (b.titleTa || b.titleEn) : (b.titleEn || b.titleTa);
    const sub = isTa ? (b.subTa || b.subEn) : (b.subEn || b.subTa);
    const cdHtml = entry.cdText
      ? '<span class="bus-cd-pill' + (entry.isTomorrow ? ' tomorrow' : '') + '">' + escapeHtml(entry.cdText) + '</span>'
      : '';

    return (
      '<div class="bus-item' + (isHighlight ? ' next-bus' : '') + '" data-bus-id="' + escapeHtml(b.id) + '">' +
        '<span class="bus-route-chip">' + escapeHtml(chip) + '</span>' +
        '<div class="bus-row">' +
          '<div>' +
            '<strong>' + escapeHtml(title) + '</strong>' + cdHtml +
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
    const sorted = getSortedBusesWithCountdown(new Date());

    const homeEl = document.getElementById('homeBusList');
    if (homeEl) {
      const q = state.search.trim().toLowerCase();
      const matched = sorted.filter(function (entry) {
        const b = entry.bus;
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
        ? shown.map(function (entry, i) { return renderBusCard(entry, i === 0 && !entry.isTomorrow); }).join('')
        : '<p style="color:var(--muted);margin:8px 0;">' + escapeHtml(t('noBuses')) + '</p>';
    }

    const fullEl = document.getElementById('fullBusList');
    if (fullEl) {
      const q2 = state.busSearch.trim().toLowerCase();
      const filtered = sorted.filter(function (entry) {
        const b = entry.bus;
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
        ? filtered.map(function (entry, i) { return renderBusCard(entry, i === 0 && !entry.isTomorrow); }).join('')
        : '<p style="color:var(--muted);margin:8px 0;">' + escapeHtml(t('noBuses')) + '</p>';
    }

    document.querySelectorAll('[data-action="bus-filter"]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-filter') === state.busFilter);
    });
  }

  function renderDirectory() {
    const el = document.getElementById('directoryList');
    const bloodBar = document.getElementById('bloodGroupBar');
    if (bloodBar) {
      bloodBar.classList.toggle('open', state.dirFilter === 'blood');
    }
    if (!el) return;
    const isTa = state.lang === 'ta';
    const q = (state.dirSearch || '').trim().toLowerCase();
    const items = getAllContacts().filter(function (item) {
      if (state.dirFilter !== 'all' && item.cat !== state.dirFilter) return false;
      if (state.dirFilter === 'blood' && state.bloodFilter !== 'all' && item.bloodGroup !== state.bloodFilter) return false;
      if (!q) return true;
      return (
        (item.nameTa || '').toLowerCase().indexOf(q) !== -1 ||
        (item.nameEn || '').toLowerCase().indexOf(q) !== -1 ||
        (item.subTa || '').toLowerCase().indexOf(q) !== -1 ||
        (item.subEn || '').toLowerCase().indexOf(q) !== -1 ||
        (item.bloodGroup || '').toLowerCase().indexOf(q) !== -1 ||
        (item.phone || '').toLowerCase().indexOf(q) !== -1
      );
    });

    el.innerHTML = items.length
      ? items.map(function (item) {
          const delBtn = item.custom
            ? '<button class="btn-sm danger" type="button" data-action="delete-contact" data-id="' + escapeHtml(item.id) + '" aria-label="Delete">✕</button>'
            : '';
          const bgBadge = item.bloodGroup
            ? '<span class="blood-pill">' + escapeHtml(item.bloodGroup) + '</span>'
            : '';
          return (
            '<div class="dir-item">' +
              '<div>' +
                '<div>' + bgBadge + '<strong>' + escapeHtml(isTa ? (item.nameTa || item.nameEn) : (item.nameEn || item.nameTa)) + '</strong></div>' +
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
    document.querySelectorAll('[data-action="blood-filter"]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-group') === state.bloodFilter);
    });
  }

  function buildNoticeItemHtml(title, body, opts) {
    const o = opts || {};
    const titleIdAttr = o.isPrimaryDefault ? ' id="appVersionLabel"' : '';
    const bodyIdAttr = o.isPrimaryDefault ? ' id="noticeDefaultText"' : '';
    const bodyStyle = o.isDefault
      ? 'margin:4px 0 0 0;font-size:0.86rem;color:var(--muted);'
      : 'margin:4px 0 0 0;font-size:0.84rem;color:var(--muted);';
    const rightHtml = o.isDefault
      ? '<span class="pin-badge">639205</span>'
      : '<button class="btn-sm danger" type="button" data-action="delete-notice" data-index="' + o.index + '" aria-label="Delete">✕</button>';

    return (
      '<div class="notice-box">' +
        '<div>' +
          '<strong' + titleIdAttr + '>' + escapeHtml(title) + '</strong>' +
          '<p' + bodyIdAttr + ' style="' + bodyStyle + '">' + escapeHtml(body) + '</p>' +
        '</div>' +
        rightHtml +
      '</div>'
    );
  }

  function syncNoticeTicker() {
    const vp = document.getElementById('noticeTickerViewport');
    const track = document.getElementById('noticeTickerTrack');
    const primary = document.getElementById('noticeTickerPrimary');
    const toggleBtn = document.getElementById('noticeScrollToggleBtn');
    if (!vp || !track || !primary) return;

    vp.classList.toggle('paused', Boolean(noticePaused));
    if (toggleBtn) {
      toggleBtn.textContent = noticePaused ? '▶️' : '⏸️';
      toggleBtn.setAttribute('aria-pressed', noticePaused ? 'true' : 'false');
    }

    const totalItems = (state.notices || []).length + 1;
    const h = primary.offsetHeight || 0;
    const duration = h > 20
      ? Math.max(7, Math.round(h / 22))
      : Math.max(7, totalItems * 6);
    track.style.setProperty('--notice-duration', duration + 's');
  }

  function renderNotices() {
    const primary = document.getElementById('noticeTickerPrimary');
    const clone = document.getElementById('noticeTickerClone');
    if (!primary || !clone) return;

    const defTitle = BUILD_TAG + ' • ' + APP_VERSION;
    const defBody = APP_VERSION + ' — ' + t('noticeBody');
    const customList = state.notices || [];

    const buildGroup = function (isClone) {
      const customHtml = customList.map(function (n, idx) {
        return buildNoticeItemHtml(n.title, n.body, { isDefault: false, index: idx });
      }).join('');
      const defHtml = buildNoticeItemHtml(defTitle, defBody, {
        isDefault: true,
        isPrimaryDefault: !isClone
      });
      return customHtml + defHtml;
    };

    primary.innerHTML = buildGroup(false);
    clone.innerHTML = buildGroup(true);
    syncNoticeTicker();
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(syncNoticeTicker);
    }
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
    setText('reportTopLabel', t('reportTopLabel'));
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
    setText('dfBlood', t('dfBlood'));
    setText('dfDoctors', t('dfDoctors'));
    setText('dfLabs', t('dfLabs'));
    setText('dfAuto', t('dfAuto'));
    setText('dfServices', t('dfServices'));
    setText('dfShops', t('dfShops'));
    setText('dfEducation', t('dfEducation'));
    setText('dfGovt', t('dfGovt'));
    setText('dfWater', t('dfWater'));
    setText('dfAssocs', t('dfAssocs'));
    setText('bloodBarTitle', t('bloodBarTitle'));
    setText('addBloodBtn', t('addBloodBtn'));
    setText('bgAll', t('bgAll'));

    setText('townPageTitle', t('townPageTitle'));
    setText('townAboutText', t('townAbout'));
    setText('qiblaTitle', t('qiblaTitle'));
    if (!compassActive) { const _p = state.lang === 'ta' ? QIBLA_PLACE_TA : QIBLA_PLACE_EN; setText('qiblaInfo', QIBLA_DEG + '° ' + QIBLA_DIR + ' · ' + _p); } p1RenderQiblaTools();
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
    setText('adminAddMasjidBtn', t('adminAddMasjid'));
    setText('adminAddJobBtn', t('adminAddJob'));
    setText('adminCsvBtn', t('adminCsv'));
    setText('adminPrintBtn', t('adminPrint'));
    setText('adminChangePinBtn', t('adminChangePin'));
    setText('adminLockBtn', t('adminLockBtn'));
    setText('adminClearCacheBtn', t('adminClearCache'));
    setText('adminResetBtn', t('adminReset'));

    setText('hijriCardTitle', t('hijriCardTitle'));
    setText('piraiLabel', t('piraiLabel'));
    setText('calTodayBtn', t('calToday'));
    setText('legToday', t('legToday'));
    setText('legFri', t('legFri'));
    setText('legFest', t('legFest'));
    setText('festCardTitle', t('festCardTitle'));
    setText('ffUpcoming', t('ffUpcoming'));
    setText('ffAll', t('ffAll'));
    setText('festNoteText', t('festNoteText'));
    setText('openMasjidsBtn', t('openMasjidsBtn'));
    setText('duasCardTitle', t('duasCardTitle'));
    setText('zakatCardTitle', t('zakatCardTitle'));
    setText('zakatResetBtn', t('zakatResetBtn'));
    setText('zCashLbl', t('zCashLbl'));
    setText('zGoldLbl', t('zGoldLbl'));
    setText('zStockLbl', t('zStockLbl'));
    setText('zDebtLbl', t('zDebtLbl'));
    setText('zDueTitle', t('zDueTitle'));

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
      tools: t('tools'),
      masjids: t('masjids'),
      blood: t('blood'),
      auto: t('auto'),
      services: t('services'),
      education: t('education'),
      govt: t('govt'),
      jobs: t('jobs'),
      labs: t('labs'),
      water: t('water')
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
    renderHijriCalendar();
    renderIslamicFestivals();
    renderTasbeeh();
    renderDuas();
    updateZakat();
    renderAdminState();
  }

  function startCompassListener() {
  updateQiblaAngleFromGPS(false);
  p1UpdateQiblaTopBadge();
  p1RenderQiblaTools();

  if (window._p1AbsOrientFn) {
    window.removeEventListener('deviceorientationabsolute', window._p1AbsOrientFn, true);
    window._p1AbsOrientFn = null;
  }
  if (window._p1RelOrientFn) {
    window.removeEventListener('deviceorientation', window._p1RelOrientFn, true);
    window._p1RelOrientFn = null;
  }
  if (window._p1OrientFn) {
    window.removeEventListener('deviceorientationabsolute', window._p1OrientFn, true);
    window.removeEventListener('deviceorientation', window._p1OrientFn, true);
    window._p1OrientFn = null;
  }
  if (window._p1AbsSensor) {
    try { window._p1AbsSensor.stop(); } catch (e) {}
    window._p1AbsSensor = null;
  }

  let smoothH = null;
  let wasAligned = false;
  let lastChimeAt = 0;

  const getScreenAngle = function () {
    if (screen.orientation && typeof screen.orientation.angle === 'number') return screen.orientation.angle;
    if (typeof window.orientation === 'number') return window.orientation;
    return 0;
  };

  const applyReading = function (raw, isAbs, kind) {
    if (raw === null || isNaN(raw)) return;
    QIBLA_LAST_RAW_H = raw;

    const adjRaw = (raw + p1GetQiblaOffset() + 360) % 360;
    if (smoothH === null) {
      smoothH = adjRaw;
    } else {
      const cur = ((smoothH % 360) + 360) % 360;
      const step = ((adjRaw - cur + 540) % 360) - 180;
      smoothH += step * 0.25;
    }
    const heading = ((smoothH % 360) + 360) % 360;

    QIBLA_SENSOR_STATUS = '🧭 ' + kind;
    p1UpdateQiblaTopBadge();

    const dial = document.getElementById('qiblaDial');
    const kaaba = document.getElementById('qiblaKaabaIcon');
    const ring = document.getElementById('qiblaRing');
    const info = document.getElementById('qiblaInfo');

    if (dial) dial.style.transform = 'rotate(' + (-smoothH).toFixed(1) + 'deg)';
    if (kaaba) kaaba.style.transform = 'rotate(' + (smoothH - QIBLA_DEG).toFixed(1) + 'deg)';

    const signedDiff = (((QIBLA_DEG - heading) % 360) + 540) % 360 - 180;
    const diff = Math.abs(signedDiff);
    const aligned = isAbs && diff <= 5;
    if (ring) ring.classList.toggle('aligned', aligned);

    if (aligned && !wasAligned) {
      const now = Date.now();
      if (now - lastChimeAt > 4000) {
        lastChimeAt = now;
        if (window.P1Sound) window.P1Sound.playNotification();
      }
    }
    wasAligned = aligned;

    if (info) {
      const ta = (typeof state !== 'undefined' && state.lang === 'ta');
      if (aligned) {
        info.textContent = ta
          ? '✓ கிப்லா திசை சரியாக உள்ளது (' + QIBLA_DEG + '° ' + QIBLA_DIR + ')'
          : '✓ Aligned to Qibla (' + QIBLA_DEG + '° ' + QIBLA_DIR + ')';
      } else {
        const turnTa = signedDiff > 0 ? 'வலது ' + Math.round(diff) + '°' : 'இடது ' + Math.round(diff) + '°';
        const turnEn = signedDiff > 0 ? 'Right ' + Math.round(diff) + '°' : 'Left ' + Math.round(diff) + '°';
        info.textContent = ta
          ? Math.round(heading) + '° → ' + turnTa + ' (கிப்லா ' + QIBLA_DEG + '° ' + QIBLA_DIR + ')'
          : Math.round(heading) + '° → Turn ' + turnEn + ' (Qibla ' + QIBLA_DEG + '° ' + QIBLA_DIR + ')';
      }
    }
    p1RenderQiblaTools();
  };

  const mode = p1GetSensorMode();

  if (mode === 'fusion' && 'AbsoluteOrientationSensor' in window) {
    try {
      const s = new AbsoluteOrientationSensor({ frequency: 25, referenceFrame: 'screen' });
      s.addEventListener('reading', function () {
        const q = s.quaternion;
        if (!q || q.length < 4) return;
        const x = q[0], y = q[1], z = q[2], w = q[3];
        const r01 = 2 * (x * y - z * w);
        const r11 = 1 - 2 * (x * x + z * z);
        let h;
        if (Math.hypot(r01, r11) >= 0.2) {
          h = (Math.atan2(r01, r11) * 180 / Math.PI + 360) % 360;
        } else {
          const r02 = 2 * (x * z + y * w);
          const r12 = 2 * (y * z - x * w);
          h = (Math.atan2(-r02, -r12) * 180 / Math.PI + 360) % 360;
        }
        applyReading(h, true, '3D Fusion ✓');
      });
      s.start();
      window._p1AbsSensor = s;
      return;
    } catch (e) {}
  }

  const onOrient = function (ev) {
    let raw = null;
    let isAbs = false;
    let kind = '';

    if (typeof ev.webkitCompassHeading === 'number' && !isNaN(ev.webkitCompassHeading)) {
      raw = ev.webkitCompassHeading;
      isAbs = true;
      kind = 'iOS Compass ✓';
    } else if (typeof ev.alpha === 'number' && !isNaN(ev.alpha)) {
      const base = (p1GetSensorMode() === 'inv') ? ev.alpha : (360 - ev.alpha);
      raw = (base + getScreenAngle() + 360) % 360;
      isAbs = (ev.absolute === true || ev.type === 'deviceorientationabsolute');
      kind = isAbs ? (p1GetSensorMode() === 'inv' ? 'Direct α ✓' : 'Absolute ✓') : 'Relative ⚠️';
    }
    applyReading(raw, isAbs, kind);
  };

  window._p1OrientFn = onOrient;
  if ('ondeviceorientationabsolute' in window) {
    window.addEventListener('deviceorientationabsolute', onOrient, true);
  } else if ('ondeviceorientation' in window) {
    window.addEventListener('deviceorientation', onOrient, true);
  }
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
    }).slice(0, 3);

    const masjidMatches = getAllMasjids().filter(function (m) {
      if (!q) return false;
      return (
        (m.nameTa || '').toLowerCase().indexOf(q) !== -1 ||
        (m.nameEn || '').toLowerCase().indexOf(q) !== -1 ||
        (m.areaTa || '').toLowerCase().indexOf(q) !== -1 ||
        'masjid'.indexOf(q) !== -1 || 'பள்ளிவாசல்'.indexOf(q) !== -1 || 'jummah'.indexOf(q) !== -1
      );
    }).slice(0, 3);

    const dirMatches = getAllContacts().filter(function (d) {
      if (!q) return true;
      return (
        (d.nameTa || '').toLowerCase().indexOf(q) !== -1 ||
        (d.nameEn || '').toLowerCase().indexOf(q) !== -1 ||
        (d.subTa || '').toLowerCase().indexOf(q) !== -1 ||
        (d.subEn || '').toLowerCase().indexOf(q) !== -1 ||
        (d.bloodGroup || '').toLowerCase().indexOf(q) !== -1 ||
        (d.phone || '').toLowerCase().indexOf(q) !== -1
      );
    }).slice(0, 5);

    const jobMatches = getAllJobs().filter(function (j) {
      if (!q) return false;
      return (
        (j.titleTa || '').toLowerCase().indexOf(q) !== -1 ||
        (j.titleEn || '').toLowerCase().indexOf(q) !== -1 ||
        (j.subTa || '').toLowerCase().indexOf(q) !== -1 ||
        'job'.indexOf(q) !== -1 || 'rent'.indexOf(q) !== -1 || 'வேலை'.indexOf(q) !== -1 || 'வாடகை'.indexOf(q) !== -1
      );
    }).slice(0, 3);

    let out = '';
    if (busMatches.length) {
      out += '<div style="font-size:0.78rem;font-weight:800;color:var(--primary);margin:8px 0 4px 0;">🚌 ' + escapeHtml(t('buses')) + '</div>';
      out += busMatches.map(function (b) {
        return '<div class="dir-item"><div><strong>' + escapeHtml(isTa ? b.titleTa : b.titleEn) + '</strong><div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? b.subTa : b.subEn) + '</div></div><span class="bus-time-badge">' + escapeHtml(b.time) + '</span></div>';
      }).join('');
    }
    if (masjidMatches.length) {
      out += '<div style="font-size:0.78rem;font-weight:800;color:var(--primary);margin:10px 0 4px 0;">🕌 ' + escapeHtml(t('masjids')) + '</div>';
      out += masjidMatches.map(function (m) {
        return '<div class="dir-item"><div><strong>' + escapeHtml(isTa ? m.nameTa : m.nameEn) + '</strong><div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? m.areaTa : m.areaEn) + '</div></div><span class="bus-time-badge">ஜும்ஆ ' + escapeHtml(m.jummah) + '</span></div>';
      }).join('');
    }
    if (dirMatches.length) {
      out += '<div style="font-size:0.78rem;font-weight:800;color:var(--primary);margin:10px 0 4px 0;">📞 ' + escapeHtml(t('navDirectory')) + '</div>';
      out += dirMatches.map(function (d) {
        const bg = d.bloodGroup ? '<span class="blood-pill">' + escapeHtml(d.bloodGroup) + '</span>' : '';
        return '<div class="dir-item"><div>' + bg + '<strong>' + escapeHtml(isTa ? (d.nameTa || d.nameEn) : (d.nameEn || d.nameTa)) + '</strong><div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? (d.subTa || d.subEn) : (d.subEn || d.subTa)) + '</div></div><a class="dir-call" href="tel:' + escapeHtml(d.phone) + '">📞 ' + escapeHtml(t('callNow')) + '</a></div>';
      }).join('');
    }
    if (jobMatches.length) {
      out += '<div style="font-size:0.78rem;font-weight:800;color:var(--primary);margin:10px 0 4px 0;">💼 ' + escapeHtml(t('jobs')) + '</div>';
      out += jobMatches.map(function (j) {
        return '<div class="dir-item"><div><strong>' + escapeHtml(isTa ? j.titleTa : j.titleEn) + '</strong><div style="font-size:0.78rem;color:var(--muted);">' + escapeHtml(isTa ? j.subTa : j.subEn) + '</div></div><a class="dir-call" href="tel:' + escapeHtml(j.phone) + '">📞 ' + escapeHtml(t('callNow')) + '</a></div>';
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
        const cleanUrl = window.location.href.split('#')[0].split('?')[0];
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
            const cleanUrl = window.location.href.split('#')[0].split('?')[0];
            window.location.href = cleanUrl + '?v=' + Date.now();
          }, 500);
        });
        break;
      }
      case 'qr': {
        const waText = encodeURIComponent('Pallapatti One (639205 • 639207) - Buses, Masjids, Blood Donors, SOS & Directory: ' + LIVE_URL);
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
        const dirCats = ['emergency', 'blood', 'doctors', 'labs', 'auto', 'services', 'shops', 'education', 'govt', 'water', 'assocs'];
        if (tile === 'buses') {
          switchTab('buses');
        } else if (tile === 'tools') {
          switchTab('town');
        } else if (tile === 'masjids') {
          renderMasjidsModal();
        } else if (tile === 'jobs') {
          state.jobFilter = 'all';
          renderJobsModal();
        } else if (dirCats.indexOf(tile) !== -1) {
          state.dirFilter = tile;
          if (tile === 'blood') state.bloodFilter = 'all';
          renderDirectory();
          switchTab('directory');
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
        if (state.dirFilter !== 'blood') state.bloodFilter = 'all';
        renderDirectory();
        break;
      }
      case 'blood-filter': {
        state.bloodFilter = target.getAttribute('data-group') || 'all';
        renderDirectory();
        break;
      }
      case 'job-filter': {
        state.jobFilter = target.getAttribute('data-filter') || 'all';
        renderJobsModal();
        break;
      }
      case 'toggle-notice-scroll': {
        noticePaused = !noticePaused;
        syncNoticeTicker();
        showToast(noticePaused ? t('noticePaused') : t('noticeResumed'));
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
              '<option value="labs">' + escapeHtml(t('dfLabs')) + '</option>' +
              '<option value="blood">' + escapeHtml(t('dfBlood')) + '</option>' +
              '<option value="auto">' + escapeHtml(t('dfAuto')) + '</option>' +
              '<option value="services">' + escapeHtml(t('dfServices')) + '</option>' +
              '<option value="education">' + escapeHtml(t('dfEducation')) + '</option>' +
              '<option value="govt">' + escapeHtml(t('dfGovt')) + '</option>' +
              '<option value="water">' + escapeHtml(t('dfWater')) + '</option>' +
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
      case 'add-blood': {
        openModal(
          t('addBloodBtn'),
          '<form id="bloodForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<select id="bloodGroupInput" class="search-input">' +
              '<option value="O+">O+</option><option value="O-">O-</option>' +
              '<option value="A+">A+</option><option value="A-">A-</option>' +
              '<option value="B+">B+</option><option value="B-">B-</option>' +
              '<option value="AB+">AB+</option><option value="AB-">AB-</option>' +
            '</select>' +
            '<input id="bloodDonorName" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'கொடையாளர் பெயர்' : 'Donor Name') + '" />' +
            '<input id="bloodDonorArea" class="search-input" placeholder="' + (state.lang === 'ta' ? 'பகுதி (எ.கா. மெயின் ரோடு, 639205)' : 'Area (e.g. Main Road, 639205)') + '" />' +
            '<input id="bloodDonorPhone" class="search-input" type="tel" required placeholder="' + (state.lang === 'ta' ? 'மொபைல் எண்' : 'Mobile Number') + '" />' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'பதிவு செய்' : 'Register') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'add-masjid': {
        openModal(
          t('addMasjidBtn'),
          '<form id="masjidForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<input id="masjidName" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'பள்ளிவாசல் பெயர்' : 'Masjid Name') + '" />' +
            '<input id="masjidArea" class="search-input" placeholder="' + (state.lang === 'ta' ? 'பகுதி (எ.கா. தெற்குத் தெரு, 639205)' : 'Area') + '" />' +
            '<input id="masjidJummah" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'ஜும்ஆ நேரம் (எ.கா. 01:15 PM)' : 'Jummah Time (e.g. 01:15 PM)') + '" />' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
              '<input id="masjidFajr" class="search-input" placeholder="Fajr (05:45 AM)" />' +
              '<input id="masjidDhuhr" class="search-input" placeholder="Dhuhr (01:00 PM)" />' +
              '<input id="masjidAsr" class="search-input" placeholder="Asr (04:30 PM)" />' +
              '<input id="masjidIsha" class="search-input" placeholder="Isha (08:00 PM)" />' +
            '</div>' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'சேமி' : 'Save') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'delete-masjid': {
        const id = target.getAttribute('data-id');
        state.customMasjids = (state.customMasjids || []).filter(function (m) { return m.id !== id; });
        saveState();
        renderMasjidsModal();
        showToast(t('masjidDeleted'));
        break;
      }
      case 'add-job': {
        openModal(
          t('addJobBtn'),
          '<form id="jobForm" style="display:flex;flex-direction:column;gap:8px;">' +
            '<select id="jobKind" class="search-input">' +
              '<option value="job">' + escapeHtml(t('jobFilterJob')) + '</option>' +
              '<option value="rent">' + escapeHtml(t('jobFilterRent')) + '</option>' +
            '</select>' +
            '<input id="jobTitle" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'தலைப்பு (எ.கா. 2BHK வீடு வாடகைக்கு)' : 'Title (e.g. Shop Staff / 2BHK Rent)') + '" />' +
            '<input id="jobSub" class="search-input" required placeholder="' + (state.lang === 'ta' ? 'விவரம் / வாடகை / சம்பளம்' : 'Details / Salary / Rent') + '" />' +
            '<input id="jobPhone" class="search-input" type="tel" required placeholder="' + (state.lang === 'ta' ? 'தொடர்பு எண்' : 'Contact Phone') + '" />' +
            '<button class="prayer-btn" type="submit">' + (state.lang === 'ta' ? 'பதிவிடு' : 'Post') + '</button>' +
          '</form>'
        );
        break;
      }
      case 'delete-job': {
        const id = target.getAttribute('data-id');
        state.customJobs = (state.customJobs || []).filter(function (j) { return j.id !== id; });
        saveState();
        renderJobsModal();
        showToast(t('jobDeleted'));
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
      case 'open-report': {
        initReportDraft('', '', '');
        renderReportModal();
        break;
      }
      case 'report-bus': {
        const id = target.getAttribute('data-id');
        const bus = getAllBuses().find(function (b) { return b.id === id; });
        const isTa = state.lang === 'ta';
        const busLabel = bus
          ? (isTa ? (bus.titleTa || bus.titleEn) : (bus.titleEn || bus.titleTa)) + ' (' + bus.time + ')'
          : t('reportOtherItem');
        initReportDraft('buses', id || 'other', busLabel);
        renderReportModal();
        break;
      }
      case 'rpt-toggle-drawer': {
        captureReportInputs();
        if (!reportDraft) initReportDraft('', '', '');
        reportDraft.drawerOpen = !reportDraft.drawerOpen;
        renderReportModal();
        break;
      }
      case 'rpt-toggle-cat': {
        captureReportInputs();
        const cat = target.getAttribute('data-cat');
        if (!reportDraft) initReportDraft('', '', '');
        const idx = reportDraft.openCats.indexOf(cat);
        if (idx !== -1) {
          reportDraft.openCats.splice(idx, 1);
        } else {
          reportDraft.openCats = [cat];
        }
        renderReportModal();
        if (reportDraft.openCats.length) {
          setTimeout(function () {
            const opened = document.querySelector('.rpt-acc.open');
            if (opened && typeof opened.scrollIntoView === 'function') {
              opened.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          }, 20);
        }
        break;
      }
      case 'rpt-expand-all': {
        captureReportInputs();
        if (!reportDraft) initReportDraft('', '', '');
        const catalog = getReportServicesCatalog();
        if (reportDraft.openCats.length >= catalog.length) {
          reportDraft.openCats = [];
        } else {
          reportDraft.openCats = catalog.map(function (c) { return c.key; });
        }
        renderReportModal();
        break;
      }
      case 'rpt-pick-item': {
        captureReportInputs();
        if (!reportDraft) initReportDraft('', '', '');
        reportDraft.catKey = target.getAttribute('data-cat') || '';
        reportDraft.itemId = target.getAttribute('data-item-id') || '';
        reportDraft.itemLabel = target.getAttribute('data-item-label') || '';
        reportDraft.drawerOpen = false;
        renderReportModal();
        break;
      }
      case 'rpt-pick-reason': {
        captureReportInputs();
        if (!reportDraft) initReportDraft('', '', '');
        reportDraft.reasonKey = target.getAttribute('data-reason') || 'time';
        renderReportModal();
        break;
      }
      case 'rpt-send-wa': {
        const rec = buildValidatedReportRecord();
        if (!rec) break;
        const waUrl = 'https://wa.me/?text=' + buildReportWaText(rec);
        window.open(waUrl, '_blank', 'noopener');
        break;
      }
      case 'view-reports': {
        renderReportsAdminModal();
        break;
      }
      case 'rpt-toggle-resolve': {
        const id = target.getAttribute('data-id');
        state.reports = (state.reports || []).map(function (r) {
          if (r.id === id) return Object.assign({}, r, { resolved: !r.resolved });
          return r;
        });
        saveState();
        renderAdminState();
        renderReportsAdminModal();
        break;
      }
      case 'rpt-delete': {
        const id = target.getAttribute('data-id');
        state.reports = (state.reports || []).filter(function (r) { return r.id !== id; });
        saveState();
        renderAdminState();
        renderReportsAdminModal();
        showToast(t('reportDeleted'));
        break;
      }
      case 'tasbeeh-inc': {
        state.tasbeeh = (state.tasbeeh || 0) + 1;
        saveState();
        renderTasbeeh();
        if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) {} }
        const pIdx = Math.max(0, Math.min(TASBEEH_PRESETS.length - 1, parseInt(state.tasbeehPreset, 10) || 0));
        if (state.tasbeeh === TASBEEH_PRESETS[pIdx].target) {
          showToast(t('tasbeehDone'));
        }
        break;
      }
      case 'tasbeeh-reset': {
        state.tasbeeh = 0;
        saveState();
        renderTasbeeh();
        showToast(t('tasbeehReset'));
        break;
      }
      case 'tasbeeh-preset': {
        state.tasbeehPreset = parseInt(target.getAttribute('data-preset'), 10) || 0;
        state.tasbeeh = 0;
        saveState();
        renderTasbeeh();
        break;
      }
      case 'hijri-offset': {
        state.hijriOffset = parseInt(target.getAttribute('data-offset'), 10) || 0;
        saveState();
        const todayH = getTodayHijri();
        viewHijriYear = todayH.y;
        viewHijriMonth = todayH.m;
        renderHijriCalendar();
        renderIslamicFestivals();
        showToast(t('piraiLabel') + ': ' + (state.hijriOffset > 0 ? '+' : '') + state.hijriOffset);
        break;
      }
      case 'cal-prev': {
        if (viewHijriMonth <= 1) { viewHijriMonth = 12; viewHijriYear -= 1; }
        else { viewHijriMonth -= 1; }
        renderHijriCalendar();
        break;
      }
      case 'cal-next': {
        if (viewHijriMonth >= 12) { viewHijriMonth = 1; viewHijriYear += 1; }
        else { viewHijriMonth += 1; }
        renderHijriCalendar();
        break;
      }
      case 'cal-today': {
        const todayH = getTodayHijri();
        viewHijriYear = todayH.y;
        viewHijriMonth = todayH.m;
        renderHijriCalendar();
        break;
      }
      case 'cal-day': {
        const hday = target.getAttribute('data-hday');
        const gdate = target.getAttribute('data-gdate');
        const fest = target.getAttribute('data-fest');
        const hMonths = state.lang === 'ta' ? HIJRI_MONTHS_TA : HIJRI_MONTHS_EN;
        const msg = hday + ' ' + hMonths[viewHijriMonth] + ' ' + viewHijriYear + ' (' + gdate + ')' + (fest ? ' — ' + fest : '');
        showToast(msg);
        break;
      }
      case 'fest-filter': {
        state.festFilter = target.getAttribute('data-filter') || 'upcoming';
        renderIslamicFestivals();
        break;
      }
      case 'open-masjids': {
        renderMasjidsModal();
        break;
      }
      case 'zakat-reset': {
        ['zCash', 'zGold', 'zStock', 'zDebt'].forEach(function (id) {
          const inp = document.getElementById(id);
          if (inp) inp.value = '';
        });
        updateZakat();
        showToast(t('zakatResetBtn'));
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
        state.customMasjids = [];
        state.customJobs = [];
        state.reports = [];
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
      } else if (e.target.id === 'zCash' || e.target.id === 'zGold' || e.target.id === 'zStock' || e.target.id === 'zDebt') {
        updateZakat();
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
      } else if (e.target.id === 'bloodForm') {
        e.preventDefault();
        const bgEl = document.getElementById('bloodGroupInput');
        const nEl = document.getElementById('bloodDonorName');
        const aEl = document.getElementById('bloodDonorArea');
        const pEl = document.getElementById('bloodDonorPhone');
        const bg = bgEl ? bgEl.value : 'O+';
        const nameVal = nEl ? nEl.value.trim() : '';
        const areaVal = aEl ? aEl.value.trim() : 'பள்ளப்பட்டி • 639205';
        const phoneVal = pEl ? pEl.value.trim() : '';
        if (nameVal && phoneVal) {
          state.customContacts = state.customContacts || [];
          state.customContacts.unshift({
            id: 'dir-blood-' + Date.now(),
            cat: 'blood',
            bloodGroup: bg,
            nameTa: nameVal,
            nameEn: nameVal,
            subTa: areaVal || 'பள்ளப்பட்டி • 639205',
            subEn: areaVal || 'Pallapatti • 639205',
            phone: phoneVal,
            custom: true
          });
          saveState();
          state.dirFilter = 'blood';
          renderDirectory();
          closeModal();
          showToast(t('bloodAdded'));
        }
      } else if (e.target.id === 'masjidForm') {
        e.preventDefault();
        const nEl = document.getElementById('masjidName');
        const aEl = document.getElementById('masjidArea');
        const jEl = document.getElementById('masjidJummah');
        const fEl = document.getElementById('masjidFajr');
        const dEl = document.getElementById('masjidDhuhr');
        const asEl = document.getElementById('masjidAsr');
        const iEl = document.getElementById('masjidIsha');
        const nameVal = nEl ? nEl.value.trim() : '';
        const jVal = jEl ? jEl.value.trim() : '01:15 PM';
        if (nameVal) {
          state.customMasjids = state.customMasjids || [];
          state.customMasjids.unshift({
            id: 'm-custom-' + Date.now(),
            nameTa: nameVal,
            nameEn: nameVal,
            areaTa: (aEl && aEl.value.trim()) || 'பள்ளப்பட்டி • 639205',
            areaEn: (aEl && aEl.value.trim()) || 'Pallapatti • 639205',
            jummah: jVal,
            fajr: (fEl && fEl.value.trim()) || '05:45 AM',
            dhuhr: (dEl && dEl.value.trim()) || '01:00 PM',
            asr: (asEl && asEl.value.trim()) || '04:30 PM',
            maghrib: '06:05 PM',
            isha: (iEl && iEl.value.trim()) || '08:00 PM',
            custom: true
          });
          saveState();
          renderMasjidsModal();
          showToast(t('masjidAdded'));
        }
      } else if (e.target.id === 'jobForm') {
        e.preventDefault();
        const kEl = document.getElementById('jobKind');
        const tEl = document.getElementById('jobTitle');
        const sEl = document.getElementById('jobSub');
        const pEl = document.getElementById('jobPhone');
        const titleVal = tEl ? tEl.value.trim() : '';
        const subVal = sEl ? sEl.value.trim() : '';
        const phoneVal = pEl ? pEl.value.trim() : '';
        if (titleVal && phoneVal) {
          state.customJobs = state.customJobs || [];
          state.customJobs.unshift({
            id: 'job-custom-' + Date.now(),
            kind: kEl ? kEl.value : 'job',
            titleTa: titleVal,
            titleEn: titleVal,
            subTa: subVal || 'பள்ளப்பட்டி • 639205',
            subEn: subVal || 'Pallapatti • 639205',
            phone: phoneVal,
            custom: true
          });
          saveState();
          renderJobsModal();
          showToast(t('jobAdded'));
        }
      } else if (e.target.id === 'reportForm') {
        e.preventDefault();
        const rec = buildValidatedReportRecord();
        if (!rec) return;
        state.reports = state.reports || [];
        state.reports.unshift(rec);
        saveState();
        renderAdminState();
        renderReportConfirm(rec);
        showToast(t('reportSavedOk'));
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });

    window.addEventListener('popstate', function (e) {
      const st = e.state;
      const backdrop = document.getElementById('modalBackdrop');
      const modalCurrentlyOpen = Boolean(backdrop && backdrop.classList.contains('open'));

      if (modalCurrentlyOpen || modalHistoryPushed) {
        closeModal(true);
      }

      if (st && st.modal) {
        const fwdTab = (st.tab && VALID_TABS.indexOf(st.tab) !== -1) ? st.tab : state.tab;
        safeReplaceState({ tab: fwdTab, modal: false }, '#' + fwdTab);
        applyTabUI(fwdTab);
        return;
      }

      const targetTab = (st && VALID_TABS.indexOf(st.tab) !== -1)
        ? st.tab
        : getTabFromHash();

      if (targetTab === 'home') {
        hasHomeInHistory = false;
      }
      applyTabUI(targetTab);
    });

    window.addEventListener('resize', syncNoticeTicker);
    const tickerVp = document.getElementById('noticeTickerViewport');
    if (tickerVp) {
      tickerVp.addEventListener('touchstart', function () {
        if (!noticePaused) tickerVp.classList.add('paused');
      }, { passive: true });
      tickerVp.addEventListener('touchend', function () {
        if (!noticePaused) tickerVp.classList.remove('paused');
      }, { passive: true });
      tickerVp.addEventListener('touchcancel', function () {
        if (!noticePaused) tickerVp.classList.remove('paused');
      }, { passive: true });
    }
  }

  function syncRemoteBuses() {
    if (typeof fetch !== 'function' || window.location.protocol.indexOf('http') !== 0) return;
    fetch('./buses.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.buses) && data.buses.length) {
          remoteBuses = data.buses;
          renderBuses();
        }
      })
      .catch(function () {});
  }

  function init() {
    bindEvents();
    renderAll();
    const initialTab = getTabFromHash();
    hasHomeInHistory = false;
    modalHistoryPushed = false;
    safeReplaceState({ tab: initialTab, modal: false }, '#' + initialTab);
    applyTabUI(initialTab);
    syncRemoteBuses();

    setInterval(function () {
      renderBuses();
      renderPrayers();
    }, 60000);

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
