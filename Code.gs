/**
 * Pallapatti One — Unified Pro Backend (Code.gs v2.0)
 * ------------------------------------------------------------------
 * Features:
 * 1. User App Public API: GET ?action=all (auto-filters expired notices),
 *    POST report (user complaints/requests), POST ping_usage (active users)
 * 2. Role-Based PIN Auth: Super Admin (full CRUD) & Sub-Admin (Notice-Only)
 * 3. 1-Tap Instant OneSignal Push + 5-Min Auto-Push Trigger (no duplicate push)
 * 4. Notices CRUD with Auto-Expiry (expiresAt)
 * 5. 21+ Local Services CRUD + Auto-Sync to Extra Categories (cooks/halls/decor/teachers/advocates/tuition)
 * 6. Reports 1-Tap Approve -> Services Directory
 * 7. 382+ Buses CRUD
 * 8. Live Active Users Stats (Today / 7-Day / Total Unique)
 * 9. Activity Log (last 100 actions) + 1-Tap Full JSON Backup
 *
 * Script Properties (Project Settings -> Script Properties):
 *   ADMIN_PIN               (default: "2026")
 *   SUB_ADMIN_PIN           (optional: e.g. "1234" for Notice-Only Sub-Admin)
 *   ONESIGNAL_APP_ID        (default: "095b739c-1fed-44c3-b2a3-9fd2ba3616e0")
 *   ONESIGNAL_REST_API_KEY  (Your OneSignal REST API Key)
 *   APP_URL                 (default: "https://sheikktj.github.io/pallapatti-one/")
 */

const P1_DEFAULT_APP_ID = '095b739c-1fed-44c3-b2a3-9fd2ba3616e0';
const P1_DEFAULT_APP_URL = 'https://sheikktj.github.io/pallapatti-one/';
const P1_TZ = 'Asia/Kolkata';

const SHEETS = {
  NOTICES: 'Notices',
  BUSES: 'Buses',
  SERVICES: 'Services',
  REPORTS: 'Reports',
  SETTINGS: 'Settings',
  USAGE: 'Usage',
  LOG: 'ActivityLog'
};

const EXTRA_SVC_KEYS = ['cooks', 'halls', 'decor', 'teachers', 'advocates', 'tuition'];

function getProp_(key, fallback) {
  const val = PropertiesService.getScriptProperties().getProperty(key);
  return (val !== null && val !== undefined && String(val).trim() !== '') ? String(val).trim() : (fallback || '');
}

function setProp_(key, val) {
  PropertiesService.getScriptProperties().setProperty(key, String(val || ''));
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function nowIstDisplay_() {
  return Utilities.formatDate(new Date(), P1_TZ, 'dd MMM yyyy, hh:mm a');
}

function todayIstIso_() {
  return Utilities.formatDate(new Date(), P1_TZ, 'yyyy-MM-dd');
}

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.appendRow(headers);
      sh.setFrozenRows(1);
    }
  } else if (headers && headers.length && sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function ensureAllSheets_() {
  getOrCreateSheet_(SHEETS.NOTICES,  ['id', 'titleTa', 'titleEn', 'info', 'urgent', 'expiresAt', 'active', 'createdBy']);
  getOrCreateSheet_(SHEETS.BUSES,    ['id', 'chipEn', 'chipTa', 'routeEn', 'routeTa', 'time', 'subEn', 'subTa', 'type']);
  getOrCreateSheet_(SHEETS.SERVICES, ['id', 'category', 'nameEn', 'nameTa', 'phone', 'area', 'infoEn', 'infoTa', 'mapUrl']);
  getOrCreateSheet_(SHEETS.REPORTS,  ['id', 'timestamp', 'catLabel', 'itemLabel', 'reasonLabel', 'reporter', 'status']);
  getOrCreateSheet_(SHEETS.SETTINGS, ['key', 'value']);
  getOrCreateSheet_(SHEETS.USAGE,    ['date', 'deviceId', 'lastSeen']);
  getOrCreateSheet_(SHEETS.LOG,      ['timestamp', 'actor', 'role', 'action', 'summary']);
}

function readSheetObjects_(sheetName, defaultHeaders) {
  const sh = getOrCreateSheet_(sheetName, defaultHeaders);
  const vals = sh.getDataRange().getValues();
  if (vals.length < 2) return [];
  const headers = vals[0].map(h => String(h || '').trim());
  const out = [];
  for (let i = 1; i < vals.length; i++) {
    const row = vals[i];
    if (row.every(c => String(c || '').trim() === '')) continue;
    const obj = { _row: i + 1 };
    for (let j = 0; j < headers.length; j++) {
      if (!headers[j]) continue;
      let v = row[j];
      if (v instanceof Date) {
        v = Utilities.formatDate(v, P1_TZ, 'dd MMM yyyy, hh:mm a');
      }
      obj[headers[j]] = v;
    }
    out.push(obj);
  }
  return out;
}

function ensureHeaderColumns_(sh, requiredHeaders) {
  const lastCol = Math.max(1, sh.getLastColumn());
  const cur = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  let updated = false;
  requiredHeaders.forEach(h => {
    if (cur.indexOf(h) === -1) {
      cur.push(h);
      updated = true;
    }
  });
  if (updated) {
    sh.getRange(1, 1, 1, cur.length).setValues([cur]);
  }
  return cur;
}

function appendObjectRow_(sheetName, headers, obj) {
  const sh = getOrCreateSheet_(sheetName, headers);
  const cols = ensureHeaderColumns_(sh, headers);
  const row = cols.map(c => (obj[c] !== undefined && obj[c] !== null) ? obj[c] : '');
  sh.appendRow(row);
}

function updateRowById_(sheetName, headers, id, patchObj) {
  const sh = getOrCreateSheet_(sheetName, headers);
  const cols = ensureHeaderColumns_(sh, headers);
  const vals = sh.getDataRange().getValues();
  const idIdx = cols.indexOf('id');
  if (idIdx === -1) return false;
  const target = String(id);
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][idIdx]) === target) {
      const nextRow = cols.map((c, j) => (patchObj[c] !== undefined ? patchObj[c] : vals[i][j]));
      sh.getRange(i + 1, 1, 1, cols.length).setValues([nextRow]);
      return true;
    }
  }
  return false;
}

function deleteRowById_(sheetName, id) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sh) return false;
  const vals = sh.getDataRange().getValues();
  if (vals.length < 2) return false;
  const idIdx = vals[0].map(h => String(h || '').trim()).indexOf('id');
  if (idIdx === -1) return false;
  const target = String(id);
  for (let i = vals.length - 1; i >= 1; i--) {
    if (String(vals[i][idIdx]) === target) {
      sh.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

function getSettingsMap_() {
  const rows = readSheetObjects_(SHEETS.SETTINGS, ['key', 'value']);
  const map = {};
  rows.forEach(r => {
    const k = String(r.key || '').trim();
    if (k) map[k] = String(r.value || '').trim();
  });
  return map;
}

function setSettingKey_(key, value) {
  const sh = getOrCreateSheet_(SHEETS.SETTINGS, ['key', 'value']);
  const vals = sh.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][0] || '').trim() === key) {
      sh.getRange(i + 1, 2).setValue(String(value || ''));
      return;
    }
  }
  sh.appendRow([key, String(value || '')]);
}

function isNoticeExpired_(expiresAt) {
  const s = String(expiresAt || '').trim();
  if (!s) return false;
  const t = Date.parse(s);
  if (isNaN(t)) return false;
  return Date.now() > t;
}

function getAuthRole_(pin) {
  const p = String(pin || '').trim();
  if (!p) return null;
  const settings = getSettingsMap_();
  const superPin = getProp_('ADMIN_PIN', settings.admin_pin || '2026');
  const subPin = getProp_('SUB_ADMIN_PIN', settings.sub_admin_pin || '');
  if (p === superPin) return 'super';
  if (subPin && p === subPin) return 'sub';
  return null;
}

function logActivity_(role, action, summary) {
  try {
    const sh = getOrCreateSheet_(SHEETS.LOG, ['timestamp', 'actor', 'role', 'action', 'summary']);
    const actor = role === 'super' ? 'Super Admin' : (role === 'sub' ? 'Sub-Admin' : 'System');
    sh.appendRow([nowIstDisplay_(), actor, role, action, String(summary || '').slice(0, 240)]);
    // Keep last 200 log entries so sheet stays fast
    const maxRows = 205;
    if (sh.getLastRow() > maxRows) {
      sh.deleteRows(2, sh.getLastRow() - maxRows);
    }
  } catch (e) {}
}

function getUsageStats_() {
  const rows = readSheetObjects_(SHEETS.USAGE, ['date', 'deviceId', 'lastSeen']);
  const today = todayIstIso_();
  const nowMs = Date.now();
  const sevenDaysAgoMs = nowMs - 7 * 24 * 60 * 60 * 1000;

  const todaySet = {};
  const weekSet = {};
  const totalSet = {};
  const byDay = {};

  rows.forEach(r => {
    const dev = String(r.deviceId || '').trim();
    const dt = String(r.date || '').trim().slice(0, 10);
    if (!dev) return;
    totalSet[dev] = true;
    if (dt === today) todaySet[dev] = true;
    if (dt) {
      byDay[dt] = (byDay[dt] || 0) + 1;
      const parsed = Date.parse(dt + 'T00:00:00+05:30');
      if (!isNaN(parsed) && parsed >= sevenDaysAgoMs) {
        weekSet[dev] = true;
      }
    }
  });

  // Last 7 days trend
  const trend = [];
  for (let d = 6; d >= 0; d--) {
    const dayObj = new Date(nowMs - d * 86400000);
    const iso = Utilities.formatDate(dayObj, P1_TZ, 'yyyy-MM-dd');
    const lbl = Utilities.formatDate(dayObj, P1_TZ, 'dd MMM');
    trend.push({ date: iso, label: lbl, count: byDay[iso] || 0 });
  }

  return {
    todayActive: Object.keys(todaySet).length,
    weekActive: Object.keys(weekSet).length,
    totalUsers: Object.keys(totalSet).length,
    trend: trend
  };
}

function buildExtraBuckets_(services) {
  const buckets = {};
  EXTRA_SVC_KEYS.forEach(k => { buckets[k] = []; });
  services.forEach(s => {
    const c = String(s.category || '').trim().toLowerCase();
    if (buckets[c]) buckets[c].push(s);
    else if (c === 'legal') buckets.advocates.push(s);
  });
  return buckets;
}

// ==============================================================================
// ONESIGNAL PUSH ENGINE (Instant Admin Push + 5-Min Auto-Trigger)
// ==============================================================================
function sendOneSignalPush_(title, message, customUrl) {
  const restKey = getProp_('ONESIGNAL_REST_API_KEY', '');
  const appId = getProp_('ONESIGNAL_APP_ID', P1_DEFAULT_APP_ID);
  const url = customUrl || getProp_('APP_URL', P1_DEFAULT_APP_URL);

  if (!restKey) {
    return { ok: false, error: 'ONESIGNAL_REST_API_KEY not set in Script Properties' };
  }

  const cleanTitle = String(title || '🔔 பள்ளப்பட்டி ஒன் அறிவிப்பு').trim().slice(0, 90);
  const cleanMsg = String(message || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim().slice(0, 220);
  if (!cleanMsg) {
    return { ok: false, error: 'Empty push message' };
  }

  const payload = {
    app_id: appId,
    included_segments: ['Total Subscriptions'],
    headings: { en: cleanTitle },
    contents: { en: cleanMsg },
    url: url,
    chrome_web_icon: url.replace(/\/+$/, '') + '/logo-192.png'
  };

  const options = {
    method: 'post',
    contentType: 'application/json; charset=utf-8',
    headers: { Authorization: 'Key ' + restKey },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const resp = UrlFetchApp.fetch('https://api.onesignal.com/notifications', options);
  const code = resp.getResponseCode();
  const body = resp.getContentText();
  let parsed = {};
  try { parsed = JSON.parse(body); } catch (e) {}

  if (code >= 200 && code < 300 && !parsed.errors) {
    return { ok: true, id: parsed.id || '', recipients: parsed.recipients || 0 };
  }
  return { ok: false, status: code, error: body.slice(0, 240) };
}

/**
 * 5-minute background trigger (compatible with existing OneSignalPush.gs trigger).
 * Only sends if the latest active notice wasn't already pushed from Admin!
 */
function checkAndPushUpdates() {
  ensureAllSheets_();
  const notices = readSheetObjects_(SHEETS.NOTICES, ['id', 'titleTa', 'titleEn', 'info', 'urgent', 'expiresAt', 'active', 'createdBy'])
    .filter(n => String(n.active).toLowerCase() !== 'false' && !isNoticeExpired_(n.expiresAt));
  if (!notices.length) return;

  const latest = notices[notices.length - 1];
  const msg = String(latest.titleTa || latest.titleEn || '').trim();
  if (!msg) return;

  const sig = String(latest.id || '') + '::' + msg.slice(0, 120);
  const lastSig = getProp_('LAST_PUSHED_NOTICE_SIG', '');
  if (sig === lastSig) return;

  const title = (String(latest.urgent).toLowerCase() === 'true')
    ? '🚨 அவசர அறிவிப்பு — பள்ளப்பட்டி ஒன்'
    : '🔔 பள்ளப்பட்டி ஒன் — புதிய அறிவிப்பு';
  const res = sendOneSignalPush_(title, msg);
  if (res.ok) {
    setProp_('LAST_PUSHED_NOTICE_SIG', sig);
    logActivity_('system', 'auto_push', title + ' | ' + msg.slice(0, 80));
  }
}

function installAutoPushTrigger() {
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'checkAndPushUpdates') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('checkAndPushUpdates').timeBased().everyMinutes(5).create();
}

// ==============================================================================
// HTTP GET HANDLER (Public User App + Authenticated Admin Dashboard)
// ==============================================================================
function doGet(e) {
  try {
    ensureAllSheets_();
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || 'all').trim();

    if (action === 'admin_data') {
      const role = getAuthRole_(params.pin);
      if (!role) return jsonOut_({ ok: false, error: 'Invalid PIN' });

      const notices = readSheetObjects_(SHEETS.NOTICES, ['id', 'titleTa', 'titleEn', 'info', 'urgent', 'expiresAt', 'active', 'createdBy'])
        .map(n => Object.assign({}, n, { expired: isNoticeExpired_(n.expiresAt) }));
      const settings = getSettingsMap_();
      const usage = getUsageStats_();
      const logs = readSheetObjects_(SHEETS.LOG, ['timestamp', 'actor', 'role', 'action', 'summary']).reverse().slice(0, 50);

      // Sub-admin gets Notices + Stats + Logs (restricted from full Buses/Settings mutation)
      const services = readSheetObjects_(SHEETS.SERVICES, ['id', 'category', 'nameEn', 'nameTa', 'phone', 'area', 'infoEn', 'infoTa', 'mapUrl']);
      const buses = (role === 'super')
        ? readSheetObjects_(SHEETS.BUSES, ['id', 'chipEn', 'chipTa', 'routeEn', 'routeTa', 'time', 'subEn', 'subTa', 'type'])
        : [];
      const reports = (role === 'super')
        ? readSheetObjects_(SHEETS.REPORTS, ['id', 'timestamp', 'catLabel', 'itemLabel', 'reasonLabel', 'reporter', 'status']).reverse()
        : [];

      return jsonOut_({
        ok: true,
        role: role,
        oneSignalReady: Boolean(getProp_('ONESIGNAL_REST_API_KEY', '')),
        notices: notices,
        services: services,
        buses: buses,
        reports: reports,
        settings: role === 'super' ? {
          report_whatsapp: settings.report_whatsapp || '',
          whatsapp_group_url: settings.whatsapp_group_url || '',
          has_sub_pin: Boolean(getProp_('SUB_ADMIN_PIN', settings.sub_admin_pin || ''))
        } : {},
        stats: {
          todayActive: usage.todayActive,
          weekActive: usage.weekActive,
          totalUsers: usage.totalUsers,
          trend: usage.trend,
          activeNotices: notices.filter(n => !n.expired && String(n.active).toLowerCase() !== 'false').length,
          totalServices: services.length,
          totalBuses: buses.length,
          pendingReports: reports.filter(r => String(r.status || 'pending').toLowerCase() === 'pending').length
        },
        activityLog: logs
      });
    }

    // Default: Public User App payload (?action=all)
    const notices = readSheetObjects_(SHEETS.NOTICES, ['id', 'titleTa', 'titleEn', 'info', 'urgent', 'expiresAt', 'active', 'createdBy'])
      .filter(n => String(n.active).toLowerCase() !== 'false' && !isNoticeExpired_(n.expiresAt))
      .map(n => ({
        id: n.id,
        titleTa: n.titleTa,
        titleEn: n.titleEn,
        info: n.info,
        urgent: String(n.urgent).toLowerCase() === 'true',
        expiresAt: n.expiresAt || ''
      }));

    const buses = readSheetObjects_(SHEETS.BUSES, ['id', 'chipEn', 'chipTa', 'routeEn', 'routeTa', 'time', 'subEn', 'subTa', 'type']);
    const services = readSheetObjects_(SHEETS.SERVICES, ['id', 'category', 'nameEn', 'nameTa', 'phone', 'area', 'infoEn', 'infoTa', 'mapUrl']);
    const settings = getSettingsMap_();
    const extraBuckets = buildExtraBuckets_(services);

    return jsonOut_(Object.assign({
      ok: true,
      updatedAt: nowIstDisplay_(),
      notices: notices,
      buses: buses,
      services: services,
      settings: {
        report_whatsapp: settings.report_whatsapp || '',
        whatsapp_group_url: settings.whatsapp_group_url || ''
      }
    }, extraBuckets));
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

// ==============================================================================
// HTTP POST HANDLER (Public User App Actions + PIN-Protected Admin Mutations)
// ==============================================================================
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    ensureAllSheets_();

    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const action = String(data.action || '').trim();

    // --- 1. PUBLIC USER APP ACTIONS (No PIN required) ---
    if (action === 'ping_usage') {
      const devId = String(data.deviceId || '').trim().slice(0, 80);
      if (!devId) return jsonOut_({ ok: false, error: 'Missing deviceId' });
      const today = todayIstIso_();
      const sh = getOrCreateSheet_(SHEETS.USAGE, ['date', 'deviceId', 'lastSeen']);
      const vals = sh.getDataRange().getValues();
      for (let i = vals.length - 1; i >= 1; i--) {
        if (String(vals[i][0]).slice(0, 10) === today && String(vals[i][1]) === devId) {
          sh.getRange(i + 1, 3).setValue(nowIstDisplay_());
          return jsonOut_({ ok: true, recorded: false });
        }
      }
      sh.appendRow([today, devId, nowIstDisplay_()]);
      return jsonOut_({ ok: true, recorded: true });
    }

    if (action === 'report') {
      const id = 'REP-' + Date.now();
      appendObjectRow_(SHEETS.REPORTS, ['id', 'timestamp', 'catLabel', 'itemLabel', 'reasonLabel', 'reporter', 'status'], {
        id: id,
        timestamp: nowIstDisplay_(),
        catLabel: String(data.catLabel || 'General').slice(0, 120),
        itemLabel: String(data.itemLabel || '-').slice(0, 200),
        reasonLabel: String(data.reasonLabel || '-').slice(0, 600),
        reporter: String(data.reporter || 'User App').slice(0, 120),
        status: 'pending'
      });
      return jsonOut_({ ok: true, id: id });
    }

    // --- 2. AUTHENTICATED ADMIN ACTIONS ---
    const role = getAuthRole_(data.pin);
    if (!role) return jsonOut_({ ok: false, error: 'Invalid PIN' });

    if (action === 'login') {
      return jsonOut_({ ok: true, role: role });
    }

    // --- NOTICES CRUD (Allowed for BOTH Super Admin & Sub-Admin) ---
    if (action === 'add_notice' || action === 'update_notice') {
      const isUpdate = action === 'update_notice' && data.id;
      const id = isUpdate ? String(data.id) : ('N-' + Date.now());
      const titleTa = String(data.titleTa || '').trim();
      const titleEn = String(data.titleEn || '').trim();
      if (!titleTa && !titleEn) return jsonOut_({ ok: false, error: 'Notice text required' });

      const rec = {
        id: id,
        titleTa: titleTa,
        titleEn: titleEn,
        info: String(data.info || nowIstDisplay_()).trim(),
        urgent: Boolean(data.urgent),
        expiresAt: String(data.expiresAt || '').trim(),
        active: data.active === false ? false : true,
        createdBy: role === 'super' ? 'Super Admin' : 'Sub-Admin'
      };

      const hdrs = ['id', 'titleTa', 'titleEn', 'info', 'urgent', 'expiresAt', 'active', 'createdBy'];
      if (isUpdate) {
        updateRowById_(SHEETS.NOTICES, hdrs, id, rec);
        logActivity_(role, 'update_notice', (titleTa || titleEn).slice(0, 90));
      } else {
        appendObjectRow_(SHEETS.NOTICES, hdrs, rec);
        logActivity_(role, 'add_notice', (titleTa || titleEn).slice(0, 90));
      }

      let pushResult = null;
      if (data.sendPush) {
        const pTitle = String(data.pushTitle || (rec.urgent ? '🚨 அவசர அறிவிப்பு — பள்ளப்பட்டி ஒன்' : '🔔 பள்ளப்பட்டி ஒன் — புதிய அறிவிப்பு')).trim();
        const pMsg = String(data.pushMessage || titleTa || titleEn).trim();
        pushResult = sendOneSignalPush_(pTitle, pMsg);
        if (pushResult.ok) {
          setProp_('LAST_PUSHED_NOTICE_SIG', id + '::' + (titleTa || titleEn).slice(0, 120));
          logActivity_(role, 'instant_push', pTitle + ' -> ' + pMsg.slice(0, 70));
        }
      }
      return jsonOut_({ ok: true, id: id, push: pushResult });
    }

    if (action === 'delete_notice') {
      const ok = deleteRowById_(SHEETS.NOTICES, data.id);
      if (ok) logActivity_(role, 'delete_notice', 'Deleted notice ' + data.id);
      return jsonOut_({ ok: ok });
    }

    if (action === 'send_push') {
      const pushResult = sendOneSignalPush_(data.title, data.message, data.url);
      if (pushResult.ok) {
        logActivity_(role, 'quick_push', String(data.title || '').slice(0, 60) + ' | ' + String(data.message || '').slice(0, 80));
      }
      return jsonOut_(Object.assign({ ok: pushResult.ok }, pushResult));
    }

    // --- SUPER ADMIN ONLY ACTIONS BELOW ---
    if (role !== 'super') {
      return jsonOut_({ ok: false, error: 'Super Admin PIN required for this action' });
    }

    // --- 21+ SERVICES CRUD ---
    if (action === 'add_service' || action === 'update_service') {
      const isUpdate = action === 'update_service' && data.id;
      const id = isUpdate ? String(data.id) : ('SVC-' + Date.now());
      const hdrs = ['id', 'category', 'nameEn', 'nameTa', 'phone', 'area', 'infoEn', 'infoTa', 'mapUrl'];
      const rec = {
        id: id,
        category: String(data.category || 'shops').trim().toLowerCase(),
        nameEn: String(data.nameEn || '').trim(),
        nameTa: String(data.nameTa || '').trim(),
        phone: String(data.phone || '').trim(),
        area: String(data.area || '').trim(),
        infoEn: String(data.infoEn || '').trim(),
        infoTa: String(data.infoTa || '').trim(),
        mapUrl: String(data.mapUrl || '').trim()
      };
      if (!rec.nameEn && !rec.nameTa) return jsonOut_({ ok: false, error: 'Service name required' });

      if (isUpdate) {
        updateRowById_(SHEETS.SERVICES, hdrs, id, rec);
        logActivity_(role, 'update_service', `[${rec.category}] ${rec.nameTa || rec.nameEn}`);
      } else {
        appendObjectRow_(SHEETS.SERVICES, hdrs, rec);
        logActivity_(role, 'add_service', `[${rec.category}] ${rec.nameTa || rec.nameEn}`);
      }
      return jsonOut_({ ok: true, id: id });
    }

    if (action === 'delete_service') {
      const ok = deleteRowById_(SHEETS.SERVICES, data.id);
      if (ok) logActivity_(role, 'delete_service', 'Deleted service ' + data.id);
      return jsonOut_({ ok: ok });
    }

    // --- REPORTS: 1-TAP APPROVE TO DIRECTORY / UPDATE STATUS / DELETE ---
    if (action === 'approve_report') {
      const svcId = 'SVC-' + Date.now();
      const hdrs = ['id', 'category', 'nameEn', 'nameTa', 'phone', 'area', 'infoEn', 'infoTa', 'mapUrl'];
      const rec = {
        id: svcId,
        category: String(data.category || 'shops').trim().toLowerCase(),
        nameEn: String(data.nameEn || '').trim(),
        nameTa: String(data.nameTa || '').trim(),
        phone: String(data.phone || '').trim(),
        area: String(data.area || '').trim(),
        infoEn: String(data.infoEn || '').trim(),
        infoTa: String(data.infoTa || '').trim(),
        mapUrl: String(data.mapUrl || '').trim()
      };
      appendObjectRow_(SHEETS.SERVICES, hdrs, rec);
      if (data.reportId) {
        updateRowById_(SHEETS.REPORTS, ['id', 'timestamp', 'catLabel', 'itemLabel', 'reasonLabel', 'reporter', 'status'], data.reportId, { status: 'approved' });
      }
      logActivity_(role, 'approve_report', `Approved ${data.reportId || ''} -> [${rec.category}] ${rec.nameTa || rec.nameEn}`);
      return jsonOut_({ ok: true, serviceId: svcId });
    }

    if (action === 'resolve_report') {
      const ok = updateRowById_(SHEETS.REPORTS, ['id', 'timestamp', 'catLabel', 'itemLabel', 'reasonLabel', 'reporter', 'status'], data.id, {
        status: String(data.status || 'resolved')
      });
      if (ok) logActivity_(role, 'resolve_report', `Marked report ${data.id} as ${data.status || 'resolved'}`);
      return jsonOut_({ ok: ok });
    }

    if (action === 'delete_report') {
      const ok = deleteRowById_(SHEETS.REPORTS, data.id);
      if (ok) logActivity_(role, 'delete_report', 'Deleted report ' + data.id);
      return jsonOut_({ ok: ok });
    }

    // --- BUSES CRUD ---
    if (action === 'add_bus' || action === 'update_bus') {
      const isUpdate = action === 'update_bus' && data.id;
      const id = isUpdate ? String(data.id) : ('BUS-' + Date.now());
      const hdrs = ['id', 'chipEn', 'chipTa', 'routeEn', 'routeTa', 'time', 'subEn', 'subTa', 'type'];
      const rec = {
        id: id,
        chipEn: String(data.chipEn || '').trim(),
        chipTa: String(data.chipTa || '').trim(),
        routeEn: String(data.routeEn || '').trim(),
        routeTa: String(data.routeTa || '').trim(),
        time: String(data.time || '').trim(),
        subEn: String(data.subEn || '').trim(),
        subTa: String(data.subTa || '').trim(),
        type: String(data.type || 'Regular').trim()
      };
      if (isUpdate) {
        updateRowById_(SHEETS.BUSES, hdrs, id, rec);
        logActivity_(role, 'update_bus', `${rec.chipEn || rec.routeEn} @ ${rec.time}`);
      } else {
        appendObjectRow_(SHEETS.BUSES, hdrs, rec);
        logActivity_(role, 'add_bus', `${rec.chipEn || rec.routeEn} @ ${rec.time}`);
      }
      return jsonOut_({ ok: true, id: id });
    }

    if (action === 'delete_bus') {
      const ok = deleteRowById_(SHEETS.BUSES, data.id);
      if (ok) logActivity_(role, 'delete_bus', 'Deleted bus ' + data.id);
      return jsonOut_({ ok: ok });
    }

    // --- SETTINGS & SUB-ADMIN PIN ---
    if (action === 'save_settings') {
      if (data.report_whatsapp !== undefined) {
        setSettingKey_('report_whatsapp', String(data.report_whatsapp).replace(/\D/g, ''));
      }
      if (data.whatsapp_group_url !== undefined) {
        setSettingKey_('whatsapp_group_url', String(data.whatsapp_group_url).trim());
      }
      if (data.new_admin_pin && String(data.new_admin_pin).trim().length >= 4) {
        setProp_('ADMIN_PIN', String(data.new_admin_pin).trim());
      }
      if (data.sub_admin_pin !== undefined) {
        const sp = String(data.sub_admin_pin).trim();
        if (sp === 'CLEAR') {
          PropertiesService.getScriptProperties().deleteProperty('SUB_ADMIN_PIN');
          setSettingKey_('sub_admin_pin', '');
        } else if (sp.length >= 4) {
          setProp_('SUB_ADMIN_PIN', sp);
        }
      }
      logActivity_(role, 'save_settings', 'Updated WhatsApp / PIN settings');
      return jsonOut_({ ok: true });
    }

    // --- 1-TAP FULL JSON BACKUP ---
    if (action === 'export_backup') {
      const backup = {
        app: 'Pallapatti One',
        exportedAt: nowIstDisplay_(),
        notices: readSheetObjects_(SHEETS.NOTICES, ['id', 'titleTa', 'titleEn', 'info', 'urgent', 'expiresAt', 'active', 'createdBy']),
        services: readSheetObjects_(SHEETS.SERVICES, ['id', 'category', 'nameEn', 'nameTa', 'phone', 'area', 'infoEn', 'infoTa', 'mapUrl']),
        buses: readSheetObjects_(SHEETS.BUSES, ['id', 'chipEn', 'chipTa', 'routeEn', 'routeTa', 'time', 'subEn', 'subTa', 'type']),
        reports: readSheetObjects_(SHEETS.REPORTS, ['id', 'timestamp', 'catLabel', 'itemLabel', 'reasonLabel', 'reporter', 'status']),
        settings: getSettingsMap_(),
        usageStats: getUsageStats_(),
        activityLog: readSheetObjects_(SHEETS.LOG, ['timestamp', 'actor', 'role', 'action', 'summary'])
      };
      logActivity_(role, 'export_backup', 'Downloaded full JSON backup');
      return jsonOut_({ ok: true, backup: backup });
    }

    return jsonOut_({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}
