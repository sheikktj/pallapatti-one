/**
 * Pallapatti One v17 — Google Sheet Backend (Google Apps Script)
 *
 * Setup:
 *   1. Open a new Google Sheet -> Extensions -> Apps Script.
 *   2. Paste this entire file into Code.gs and Save.
 *   3. Run setupSheets() once (grant permissions when prompted).
 *   4. Deploy -> New deployment -> Web app:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   5. Copy the Web app URL (ends with /exec) and paste it into
 *      REPORT_SHEET_URL in app.js (or test it inside Settings -> Google Sheet).
 */

const SEND_GMAIL_ALERT = true; // true = send Gmail alert when a new report arrives
const ADMIN_EMAIL = '';        // Optional: specific Gmail address; blank uses this Sheet owner's Gmail
const SECRET_TOKEN = '';       // Optional: match REPORT_SHEET_TOKEN in app.js

function getOrCreateSheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.appendRow(headers);
      sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  }
  return sh;
}

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  getOrCreateSheet(ss, 'Reports', [
    'Ref எண்',
    'தேதி / நேரம்',
    'சேவைப் பிரிவு',
    'தேர்ந்தெடுத்த உருப்படி',
    'மாற்ற வகை',
    'என்ன மாறி உள்ளது',
    'புதிய தகவல்',
    'தொடர்பு',
    'நிலை',
    'சாதன நேரம்'
  ]);

  const busesSheet = getOrCreateSheet(ss, 'Buses', [
    'id', 'type', 'chipTa', 'chipEn', 'titleTa', 'titleEn', 'subTa', 'subEn', 'time', 'active'
  ]);
  if (busesSheet.getLastRow() === 1) {
    busesSheet.appendRow([
      'bus-sample-1', 'out',
      'பள்ளப்பட்டி → மதுரை • திண்டுக்கல் வழி',
      'Pallapatti → Madurai • Via Dindigul',
      'பள்ளப்பட்டி → மதுரை',
      'Pallapatti → Madurai',
      'அரவக்குறிச்சி, திண்டுக்கல் வழி',
      'Via Aravakurichi & Dindigul',
      '07:00 AM', 'NO'
    ]);
  }

  const noticesSheet = getOrCreateSheet(ss, 'Notices', [
    'title', 'body', 'active'
  ]);
  if (noticesSheet.getLastRow() === 1) {
    noticesSheet.appendRow([
      'உதாரண அறிவிப்பு',
      'இந்த வரியைப் பயன்படுத்த active நெடுவரிசையில் YES என மாற்றவும்.',
      'NO'
    ]);
  }

  const dirSheet = getOrCreateSheet(ss, 'Directory', [
    'id', 'cat', 'bloodGroup', 'nameTa', 'nameEn', 'subTa', 'subEn', 'phone', 'active'
  ]);
  if (dirSheet.getLastRow() === 1) {
    dirSheet.appendRow([
      'dir-sample-1', 'doctors', '',
      'மாதிரி கிளினிக்', 'Sample Clinic',
      'பள்ளப்பட்டி • 639205', 'Pallapatti • 639205',
      '9842100000', 'NO'
    ]);
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function isRowActive(val) {
  if (val === false) return false;
  const s = String(val == null ? 'YES' : val).trim().toUpperCase();
  return s !== 'NO' && s !== 'FALSE' && s !== '0' && s !== 'OFF' && s !== '';
}

function sanitizeCell(val) {
  const s = String(val == null ? '' : val).trim();
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action).toLowerCase() : 'public';

    if (action === 'ping') {
  const directory = [];
    const dSh = ss.getSheetByName('Directory');
    if (dSh && dSh.getLastRow() > 1) {
      const rows = dSh.getDataRange().getValues();
      const hdr = rows[0].map(function (h) { return String(h).trim(); });
      for (let i = 1; i < rows.length; i++) {
        const obj = {};
        for (let c = 0; c < hdr.length; c++) obj[hdr[c]] = rows[i][c];
        if (!isRowActive(obj.active)) continue;
        if (!obj.nameTa && !obj.nameEn) continue;
        directory.push({
          id: String(obj.id || ('sheet-dir-' + i)),
          cat: String(obj.cat || 'shops').trim().toLowerCase(),
          bloodGroup: String(obj.bloodGroup || '').trim(),
          nameTa: String(obj.nameTa || obj.nameEn || ''),
          nameEn: String(obj.nameEn || obj.nameTa || ''),
          subTa: String(obj.subTa || ''),
          subEn: String(obj.subEn || ''),
          phone: String(obj.phone || '').trim()
        });
      }
    }

    return jsonOut({
      ok: true,
      updatedAt: new Date().toISOString(),
      buses: buses,
      notices: notices,
      directory: directory
    });
    }

    // Security: Reports tab is NEVER exposed via doGet().
    // Only public Buses and Notices tabs are returned.
    const buses = [];
    const bSh = ss.getSheetByName('Buses');
    if (bSh && bSh.getLastRow() > 1) {
      const rows = bSh.getDataRange().getValues();
      const hdr = rows[0].map(function (h) { return String(h).trim(); });
      for (let i = 1; i < rows.length; i++) {
        const obj = {};
        for (let c = 0; c < hdr.length; c++) {
          obj[hdr[c]] = rows[i][c];
        }
        if (!isRowActive(obj.active)) continue;
        if (!obj.titleTa && !obj.titleEn) continue;
        const tVal = obj.time;
        const timeStr = (tVal instanceof Date)
          ? Utilities.formatDate(tVal, 'Asia/Kolkata', 'hh:mm a')
          : String(tVal || '').trim();
        buses.push({
          id: String(obj.id || ('sheet-bus-' + i)),
          type: String(obj.type || 'out').trim().toLowerCase() === 'return' ? 'return' : 'out',
          chipTa: String(obj.chipTa || obj.titleTa || obj.titleEn || ''),
          chipEn: String(obj.chipEn || obj.titleEn || obj.titleTa || ''),
          titleTa: String(obj.titleTa || obj.titleEn || ''),
          titleEn: String(obj.titleEn || obj.titleTa || ''),
          subTa: String(obj.subTa || ''),
          subEn: String(obj.subEn || ''),
          time: timeStr
        });
      }
    }

    const notices = [];
    const nSh = ss.getSheetByName('Notices');
    if (nSh && nSh.getLastRow() > 1) {
      const rows = nSh.getDataRange().getValues();
      const hdr = rows[0].map(function (h) { return String(h).trim().toLowerCase(); });
      const idxTitle = hdr.indexOf('title') !== -1 ? hdr.indexOf('title') : 0;
      const idxBody = hdr.indexOf('body') !== -1 ? hdr.indexOf('body') : 1;
      const idxActive = hdr.indexOf('active') !== -1 ? hdr.indexOf('active') : 2;
      for (let i = 1; i < rows.length; i++) {
        if (!isRowActive(rows[i][idxActive])) continue;
        const title = String(rows[i][idxTitle] || '').trim();
        const body = String(rows[i][idxBody] || '').trim();
        if (title || body) notices.push({ title: title, body: body });
      }
    }

    return jsonOut({
      ok: true,
      updatedAt: new Date().toISOString(),
      buses: buses,
      notices: notices
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    let data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = (e && e.parameter) ? e.parameter : {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    // 1. Honeypot spam protection
    if (data.website && String(data.website).trim() !== '') {
      return jsonOut({ ok: true, ignored: true });
    }

    // 2. Optional secret token check
    if (SECRET_TOKEN && String(data.token || '') !== SECRET_TOKEN) {
      return jsonOut({ ok: false, error: 'invalid_token' });
    }

    // 3. Validate required fields
    const details = String(data.details || '').trim();
    const itemLabel = String(data.itemLabel || '').trim();
    if (!details || !itemLabel) {
      return jsonOut({ ok: false, error: 'missing_fields' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = getOrCreateSheet(ss, 'Reports', [
      'Ref எண்',
      'தேதி / நேரம்',
      'சேவைப் பிரிவு',
      'தேர்ந்தெடுத்த உருப்படி',
      'மாற்ற வகை',
      'என்ன மாறி உள்ளது',
      'புதிய தகவல்',
      'தொடர்பு',
      'நிலை',
      'சாதன நேரம்'
    ]);

    // 4. Deduplicate by Ref ID so offline retries do not add duplicates
    const ref = sanitizeCell(data.ref || ('RPT-' + String(Date.now()).slice(-4)));
    if (sh.getLastRow() > 1) {
      const existingRefs = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < existingRefs.length; i++) {
        if (String(existingRefs[i][0]).trim() === ref) {
          return jsonOut({ ok: true, ref: ref, duplicate: true });
        }
      }
    }

    const nowText = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a');
    sh.appendRow([
      ref,
      nowText,
      sanitizeCell(data.catLabel || data.catKey || '-'),
      sanitizeCell(itemLabel),
      sanitizeCell(data.reasonLabel || '-'),
      sanitizeCell(details),
      sanitizeCell(data.newValue || ''),
      sanitizeCell(data.reporter || ''),
      'புதியது',
      sanitizeCell(data.createdAt || '')
    ]);

    // 5. Optional Gmail alert
    if (SEND_GMAIL_ALERT) {
      try {
        const to = ADMIN_EMAIL || Session.getEffectiveUser().getEmail();
        if (to) {
          const subject = '🚩 Pallapatti One புதிய புகார்: ' + ref + ' — ' + itemLabel;
          const body = [
            'Pallapatti One (v17) — புதிய புகார் பதிவாகியுள்ளது',
            '----------------------------------',
            'Ref எண்: ' + ref,
            'நேரம்: ' + nowText,
            'சேவை: ' + (data.catLabel || data.catKey || '-') + ' → ' + itemLabel,
            'மாற்ற வகை: ' + (data.reasonLabel || '-'),
            'விவரம்: ' + details,
            'புதிய தகவல்: ' + (data.newValue || '-'),
            'தொடர்பு: ' + (data.reporter || '-'),
            '',
            'Google Sheet: ' + ss.getUrl()
          ].join('\n');
          MailApp.sendEmail(to, subject, body);
        }
      } catch (mailErr) {
        // Keep report save successful even if email quota is hit
      }
    }

    return jsonOut({ ok: true, ref: ref, savedAt: nowText });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
