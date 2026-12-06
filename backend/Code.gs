/**
 * SchoolOS Pro – backend (Google Apps Script, bound to the "SchoolOS Pro Data" Google Sheet).
 *
 * Sheet tabs it expects:
 *   Users      username | name | role | campus | pinHash | setupCode | active
 *   Admissions admissionId | name | parent | className | classNote | group | campus | enrolledOn | feeState | state | createdBy | createdAt
 *
 * Security:
 *  - Every request except "login" needs a session token (valid 6 hours).
 *  - PINs are stored as salted SHA-256 hashes; the salt lives in Script Properties, never in this file.
 *  - 5 wrong PINs lock that user name for 10 minutes.
 *  - Role "admin" can only see and add rows of their own campus. Role "principal" sees everything.
 *  - Text going into the sheet is cleaned so it can never run as a formula.
 */

var TABLES = {
  Users: ['username', 'name', 'role', 'campus', 'pinHash', 'setupCode', 'active'],
  Admissions: ['admissionId', 'name', 'parent', 'className', 'classNote', 'group', 'campus', 'enrolledOn', 'feeState', 'state', 'createdBy', 'createdAt'],
};
var ADMISSION_ROLES = ['principal', 'admin'];
var GROUPS = ['primary', 'middle', 'senior', 'olevel'];
var FEE_STATES = ['paid', 'pending', 'awaited'];
var SESSION_SECONDS = 6 * 60 * 60;
var MAX_FAILS = 5;

function doGet() {
  return json_({ ok: true, app: 'SchoolOS Pro backend', time: new Date().toISOString() });
}

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    switch (req.action) {
      case 'login': return json_(login_(req));
      case 'changePin': return json_(changePin_(req));
      case 'listAdmissions': return json_(listAdmissions_(req));
      case 'addAdmission': return json_(addAdmission_(req));
      default: return json_({ ok: false, error: 'Unknown action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/* ---------- helpers ---------- */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('Sheet tab missing: ' + name);
  return sh;
}

function readAll_(name) {
  var sh = sheet_(name);
  var values = sh.getDataRange().getValues();
  var head = values[0];
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var obj = { _row: r + 1 };
    for (var c = 0; c < head.length; c++) obj[head[c]] = values[r][c];
    out.push(obj);
  }
  return out;
}

function salt_() {
  var props = PropertiesService.getScriptProperties();
  var s = props.getProperty('SALT');
  if (!s) {
    s = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty('SALT', s);
  }
  return s;
}

function hash_(pin) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt_() + ':' + pin);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function clean_(value, max) {
  var s = String(value == null ? '' : value).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max || 100);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // never let text become a formula
  return s;
}

function sessionUser_(token) {
  if (!token) throw new Error('Please sign in');
  var raw = CacheService.getScriptCache().get('t_' + token);
  if (!raw) throw new Error('Session expired, please sign in again');
  return JSON.parse(raw);
}

/* ---------- login ---------- */

function login_(req) {
  var username = String(req.username || '').toLowerCase().trim();
  var pin = String(req.pin || '');
  var cache = CacheService.getScriptCache();
  var failKey = 'fail_' + username;
  if (Number(cache.get(failKey) || 0) >= MAX_FAILS) {
    return { ok: false, error: 'Too many wrong tries. Wait 10 minutes.' };
  }
  var user = null;
  readAll_('Users').forEach(function (u) {
    if (String(u.username).toLowerCase() === username && String(u.active).toLowerCase() !== 'no') user = u;
  });
  var good = false;
  var mustChange = false;
  if (user) {
    if (user.pinHash) {
      good = hash_(pin) === String(user.pinHash);
    } else if (user.setupCode && pin === String(user.setupCode)) {
      good = true;
      mustChange = true;
    }
  }
  if (!good) {
    cache.put(failKey, String(Number(cache.get(failKey) || 0) + 1), 600);
    return { ok: false, error: 'Wrong user name or PIN' };
  }
  cache.remove(failKey);
  var info = { username: user.username, name: user.name, role: user.role, campus: user.campus, mustChange: mustChange };
  var token = Utilities.getUuid() + Utilities.getUuid();
  cache.put('t_' + token, JSON.stringify(info), SESSION_SECONDS);
  return { ok: true, token: token, user: info, mustChangePin: mustChange };
}

function changePin_(req) {
  var me = sessionUser_(req.token);
  var newPin = String(req.newPin || '');
  if (!/^\d{6,12}$/.test(newPin)) throw new Error('PIN must be 6 to 12 digits');
  var sh = sheet_('Users');
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var found = false;
  readAll_('Users').forEach(function (u) {
    if (String(u.username).toLowerCase() === String(me.username).toLowerCase()) {
      sh.getRange(u._row, head.indexOf('pinHash') + 1).setValue(hash_(newPin));
      sh.getRange(u._row, head.indexOf('setupCode') + 1).setValue('');
      found = true;
    }
  });
  if (!found) throw new Error('User not found');
  me.mustChange = false;
  CacheService.getScriptCache().put('t_' + req.token, JSON.stringify(me), SESSION_SECONDS);
  return { ok: true };
}

/* ---------- admissions ---------- */

function canSee_(me, campus) {
  return me.role === 'principal' || String(me.campus).toLowerCase() === 'all' || String(me.campus) === String(campus);
}

function listAdmissions_(req) {
  var me = sessionUser_(req.token);
  if (ADMISSION_ROLES.indexOf(me.role) < 0) throw new Error('Not allowed');
  var rows = readAll_('Admissions').filter(function (r) { return canSee_(me, r.campus); });
  rows.reverse(); // newest first
  var out = rows.slice(0, 200).map(function (r) {
    var o = {};
    TABLES.Admissions.forEach(function (k) { o[k] = r[k]; });
    return o;
  });
  return { ok: true, rows: out, total: rows.length };
}

function addAdmission_(req) {
  var me = sessionUser_(req.token);
  if (ADMISSION_ROLES.indexOf(me.role) < 0) throw new Error('Not allowed');
  var row = req.row || {};
  var name = clean_(row.name, 80);
  var parent = clean_(row.parent, 80);
  var className = clean_(row.className, 40);
  var campus = clean_(row.campus, 40);
  if (!name || !parent || !className || !campus) throw new Error('Name, father name, class and campus are required');
  if (!canSee_(me, campus)) throw new Error('You can only add students of your own campus');
  var group = GROUPS.indexOf(row.group) >= 0 ? row.group : 'primary';
  var feeState = FEE_STATES.indexOf(row.feeState) >= 0 ? row.feeState : 'pending';

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet_('Admissions');
    var count = Math.max(sh.getLastRow() - 1, 0);
    var tz = 'Asia/Karachi';
    var now = new Date();
    var admissionId = 'ADM-' + Utilities.formatDate(now, tz, 'yyyy') + '-' + ('0000' + (count + 1)).slice(-4);
    var record = {
      admissionId: admissionId,
      name: name,
      parent: parent,
      className: className,
      classNote: clean_(row.classNote, 60),
      group: group,
      campus: campus,
      enrolledOn: Utilities.formatDate(now, tz, 'dd MMM yyyy'),
      feeState: feeState,
      state: 'review',
      createdBy: me.username,
      createdAt: now.toISOString(),
    };
    sh.appendRow(TABLES.Admissions.map(function (k) { return record[k]; }));
    return { ok: true, row: record };
  } finally {
    lock.releaseLock();
  }
}
