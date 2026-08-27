/**
 * Prospect Finder — Google Sheets bridge (Apps Script Web App)
 *
 * Purpose: the Claude agent can READ the sheet via the Google connector but cannot append rows.
 * This Web App exposes a GET endpoint the agent hits with WebFetch to append a prospect row and
 * to mark a row as sent.
 *
 * Deploy: Extensions > Apps Script (from the targets_uk sheet) > paste this > Deploy > New
 * deployment > type "Web app" > Execute as: Me > Who has access: Anyone with the link.
 * Copy the /exec URL into config.json (sheet.apps_script_url) and keep SECRET in sync.
 *
 * Security: SECRET is a shared password checked on every call. Change it to a long random string
 * and put the same value in config.json (sheet.apps_script_secret). Anyone with the URL + secret
 * can append rows, so treat the URL as sensitive.
 */

var SECRET = 'CHANGE_ME_TO_A_LONG_RANDOM_STRING';
var SHEET_NAME = 'london_sales';

// Column order for the london_sales tab. Row 1 is created with these headers on first use.
var HEADERS = [
  'kisi_adi', 'unvan', 'firma', 'web', 'sektor', 'sehir', 'linkedin', 'email',
  'persona', 'kaynak', 'kredi_harcandi', 'neden_simdi', 'segment', 'durum',
  'adim', 'son_temas', 'notlar', 'gonderilen_mail'
];

function doGet(e) {
  try {
    var p = (e && e.parameter) ? e.parameter : {};
    if (p.secret !== SECRET) return _json({ ok: false, error: 'bad secret' });

    var sheet = _getOrCreateSheet();

    if (p.action === 'append') return _json(_append(sheet, p));
    if (p.action === 'mark_sent') return _json(_markSent(sheet, p));
    if (p.action === 'ping') return _json({ ok: true, sheet: SHEET_NAME, rows: sheet.getLastRow() });

    return _json({ ok: false, error: 'unknown action: ' + p.action });
  } catch (err) {
    return _json({ ok: false, error: String(err) });
  }
}

function _getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function _append(sheet, p) {
  // Duplicate guard: skip if this email already exists in the tab.
  var email = (p.email || '').toLowerCase().trim();
  if (email && _findRowByEmail(sheet, email) > 0) {
    return { ok: true, skipped: 'duplicate', email: email };
  }
  var row = HEADERS.map(function (h) { return p[h] !== undefined ? p[h] : ''; });
  sheet.appendRow(row);
  return { ok: true, appended: true, email: email, row: sheet.getLastRow() };
}

function _markSent(sheet, p) {
  var email = (p.email || '').toLowerCase().trim();
  var r = _findRowByEmail(sheet, email);
  if (r <= 0) return { ok: false, error: 'email not found: ' + email };
  var set = {
    gonderilen_mail: p.gonderilen_mail || new Date().toISOString(),
    durum: p.durum || 'gonderildi',
    son_temas: p.gonderilen_mail || new Date().toISOString()
  };
  Object.keys(set).forEach(function (key) {
    var col = HEADERS.indexOf(key) + 1;
    if (col > 0) sheet.getRange(r, col).setValue(set[key]);
  });
  return { ok: true, marked: true, email: email, row: r };
}

function _findRowByEmail(sheet, email) {
  var last = sheet.getLastRow();
  if (last < 2) return -1;
  var emailCol = HEADERS.indexOf('email') + 1;
  var values = sheet.getRange(2, emailCol, last - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).toLowerCase().trim() === email) return i + 2;
  }
  return -1;
}

function _json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
