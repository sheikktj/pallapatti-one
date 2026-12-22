// Pallapatti One — Pure User App (Zero Admin Code)
// Optional: paste your deployed Apps Script Web App URL below for live Sheet sync
const LIVE_API_URL = '';

const SECTIONS = [
  { id: 'buses', icon: '🚌', ta: 'பேருந்து', en: 'Buses' },
  { id: 'emergency', icon: '🚨', ta: 'அவசரம்', en: 'Emergency' },
  { id: 'assocs', icon: '🤝', ta: 'சங்கங்கள்', en: 'Assocs' },
  { id: 'shops', icon: '🏪', ta: 'கடைகள்', en: 'Shops' },
  { id: 'doctors', icon: '🩺', ta: 'மருத்துவர்', en: 'Doctors' },
  { id: 'qibla', icon: '🧭', ta: 'கிப்லா', en: 'Qibla' },
  { id: 'masjids', icon: '🕌', ta: 'பள்ளிவாசல்', en: 'Masjids' },
  { id: 'blood', icon: '🩸', ta: 'ரத்த தானம்', en: 'Blood' },
  { id: 'auto', icon: '🛺', ta: 'ஆட்டோ/கார்', en: 'Auto' },
  { id: 'services', icon: '🛠️', ta: 'சேவைகள்', en: 'Services' },
  { id: 'education', icon: '🎓', ta: 'கல்வி', en: 'Education' },
  { id: 'govt', icon: '🏛️', ta: 'அரசு', en: 'Govt' },
  { id: 'jobs', icon: '💼', ta: 'வேலை', en: 'Jobs' },
  { id: 'labs', icon: '🧪', ta: 'லேப்', en: 'Labs' },
  { id: 'water', icon: '💧', ta: 'தண்ணீர்', en: 'Water' }
];

let currentSection = 'buses';
let state = {
  buses: [],
  directory: [],
  notices: []
};

function updateSoundBtn() {
  const btn = document.getElementById('soundToggleBtn');
  if (!btn) return;
  btn.textContent = P1Sound.isEnabled() ? 'Sound: ON' : 'Sound: OFF';
}

function toggleSound() {
  const next = !P1Sound.isEnabled();
  P1Sound.setEnabled(next);
  updateSoundBtn();
  if (next) P1Sound.playSoftClick();
}

function triggerUserAlert() {
  const card = document.getElementById('noticeBoardCard');
  if (card) card.classList.add('urgent');
  P1Sound.playAlert();
}

function stopUserAlert() {
  const card = document.getElementById('noticeBoardCard');
  if (card) card.classList.remove('urgent');
  P1Sound.stopAlert();
}

function renderSections() {
  const grid = document.getElementById('sectionGrid');
  grid.innerHTML = SECTIONS.map(s => `
    <button type="button" class="sec-btn ${s.id === currentSection ? 'active' : ''}" onclick="selectSection('${s.id}')">
      <span class="sec-icon">${s.icon}</span>
      <span>${s.ta}</span>
    </button>
  `).join('');
}

function selectSection(id) {
  currentSection = id;
  document.getElementById('searchInput').value = '';
  renderSections();
  populateFilter();
  renderItems();
}

function normalizeBus(b) {
  const from = b.from || b.origin || 'Pallapatti';
  const to = b.to || b.dest || b.destination || b.routeTo || '';
  const op = b.operator || b.busName || b.service || b.type || b.subEn || '';
  const title = b.titleTa || b.titleEn || b.nameTa || b.nameEn || b.route || (to ? `${from} → ${to}` : 'Bus');
  const time = b.time || b.departure || b.timing || b.info || '';
  const routeKey = to || title;
  return { title, sub: op, time, routeKey, raw: b };
}

function populateFilter() {
  const sel = document.getElementById('destFilter');
  if (currentSection !== 'buses') {
    sel.style.display = 'none';
    sel.innerHTML = '<option value="">All</option>';
    return;
  }
  sel.style.display = 'block';
  const set = new Set();
  state.buses.forEach(b => {
    const n = normalizeBus(b);
    if (n.routeKey) set.add(n.routeKey);
  });
  const sorted = Array.from(set).sort();
  sel.innerHTML = '<option value="">அனைத்து வழித்தடங்கள் / All Routes</option>' +
    sorted.map(r => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderNotice() {
  const el = document.getElementById('noticeDisplay');
  const card = document.getElementById('noticeBoardCard');
  if (!el) return;
  if (state.notices && state.notices.length > 0) {
    const latest = state.notices[state.notices.length - 1];
    const msg = latest.titleTa || latest.titleEn || latest.message || latest.text || '';
    if (msg) {
      el.textContent = msg;
      const lastSeen = localStorage.getItem('p1_last_notice_msg');
      if (lastSeen !== msg) {
        localStorage.setItem('p1_last_notice_msg', msg);
        if (card) card.classList.add('urgent');
      }
      return;
    }
  }
  el.textContent = 'பள்ளப்பட்டி ஒன் செயலிக்கு நல்வரவு! நேரடி பேருந்து நேரங்கள் மற்றும் ஊர் சேவைகளைக் கீழே பார்க்கலாம்.';
}

function renderItems() {
  const listEl = document.getElementById('itemsList');
  const headingEl = document.getElementById('sectionHeading');
  const countEl = document.getElementById('countBadge');
  const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
  const filterVal = (document.getElementById('destFilter').value || '').trim().toLowerCase();
  const sec = SECTIONS.find(s => s.id === currentSection) || SECTIONS[0];

  headingEl.textContent = `${sec.icon} ${sec.ta} (${sec.en})`;

  if (currentSection === 'buses') {
    const filtered = state.buses.map(normalizeBus).filter(item => {
      const hay = `${item.title} ${item.sub} ${item.time}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (filterVal && item.routeKey.toLowerCase() !== filterVal) return false;
      return true;
    });
    countEl.textContent = `Total buses: ${filtered.length}`;
    if (!filtered.length) {
      listEl.innerHTML = '<div class="item-card"><div class="item-sub">பொருத்தமான பேருந்து தகவல் இல்லை.</div></div>';
      return;
    }
    listEl.innerHTML = filtered.map(it => `
      <div class="item-card">
        <div class="item-main">
          <div class="item-title">${escapeHtml(it.title)}</div>
          <div class="item-sub">${it.sub ? `<span class="pill-badge">${escapeHtml(it.sub)}</span>` : ''}</div>
        </div>
        ${it.time ? `<div class="time-badge">${escapeHtml(it.time)}</div>` : ''}
      </div>
    `).join('');
    return;
  }

  const dirItems = (state.directory || []).filter(d => {
    const secKey = String(d.section || d.category || d.cat || '').toLowerCase();
    if (secKey !== currentSection) return false;
    const hay = `${d.titleTa || ''} ${d.titleEn || ''} ${d.nameTa || ''} ${d.nameEn || ''} ${d.phone || ''} ${d.info || ''} ${d.subEn || ''}`.toLowerCase();
    return !q || hay.includes(q);
  });

  countEl.textContent = `${dirItems.length} items`;
  if (!dirItems.length) {
    listEl.innerHTML = `<div class="item-card"><div class="item-sub">${escapeHtml(sec.ta)} பிரிவில் தற்போது தரவு இல்லை. Google Sheet இணைத்ததும் இங்கு தானாகத் தோன்றும்.</div></div>`;
    return;
  }

  listEl.innerHTML = dirItems.map(d => {
    const title = d.titleTa || d.nameTa || d.titleEn || d.nameEn || '-';
    const sub = d.subTa || d.subEn || d.address || d.info || '';
    const phone = d.phone || '';
    return `
      <div class="item-card">
        <div class="item-main">
          <div class="item-title">${escapeHtml(title)}</div>
          <div class="item-sub">${escapeHtml(sub)}</div>
        </div>
        ${phone ? `<a href="tel:${escapeHtml(phone)}" style="text-decoration:none;"><button type="button">📞 ${escapeHtml(phone)}</button></a>` : ''}
      </div>
    `;
  }).join('');
}

async function loadLocalBuses() {
  for (const path of ['./buses.json', './buses.sample.json']) {
    try {
      const res = await fetch(path + '?t=' + Date.now());
      if (!res.ok) continue;
      const data = await res.json();
      const arr = Array.isArray(data) ? data : (Array.isArray(data.buses) ? data.buses : []);
      if (arr.length) {
        state.buses = arr;
        return path;
      }
    } catch (e) {}
  }
  return null;
}

async function refreshAllData() {
  await loadLocalBuses();
  if (LIVE_API_URL) {
    try {
      const res = await fetch(LIVE_API_URL + '?action=all');
      const data = await res.json();
      if (Array.isArray(data.buses) && data.buses.length) state.buses = data.buses;
      if (Array.isArray(data.directory)) state.directory = data.directory;
      if (Array.isArray(data.notices)) state.notices = data.notices;
      P1Sound.playNotification();
    } catch (e) {}
  }
  renderNotice();
  populateFilter();
  renderItems();
}

async function submitReport() {
  const statusEl = document.getElementById('reportStatus');
  const itemLabel = document.getElementById('repItem').value.trim();
  const reasonLabel = document.getElementById('repReason').value.trim();
  const reporter = document.getElementById('repName').value.trim();

  if (!itemLabel || !reasonLabel) {
    statusEl.textContent = 'பெயர் மற்றும் திருத்த விவரத்தை நிரப்பவும்.';
    return;
  }
  if (!LIVE_API_URL) {
    statusEl.textContent = 'LIVE_API_URL அமைத்த பிறகு புகார் நேரடியாக Google Sheet-க்குச் செல்லும்.';
    P1Sound.playNotification();
    return;
  }
  try {
    const res = await fetch(LIVE_API_URL, {
      method: 'POST',
      body: JSON.stringify({
        action: 'report',
        catLabel: currentSection,
        itemLabel,
        reasonLabel,
        reporter
      })
    });
    const out = await res.json();
    if (out.ok) {
      statusEl.textContent = 'உங்கள் தகவல் வெற்றிகரமாக அனுப்பப்பட்டது. நன்றி!';
      document.getElementById('repItem').value = '';
      document.getElementById('repReason').value = '';
      P1Sound.playNotification();
    } else {
      statusEl.textContent = 'அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.';
    }
  } catch (e) {
    statusEl.textContent = 'இணைய இணைப்பைச் சரிபார்க்கவும்.';
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('load', () => {
  updateSoundBtn();
  renderSections();
  refreshAllData();
});
