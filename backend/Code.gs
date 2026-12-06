/**
 * SchoolOS Pro – backend (Google Apps Script, bound to the "SchoolOS Pro Data" Google Sheet).
 *
 * Sheet tabs it expects:
 *   Users      username | name | role | campus | pinHash | setupCode | active
 *   Students   studentId | name | fatherName | phone | dob | gender | className | section | campus | admissionDate | address | bform | status | remarks | updatedBy | updatedAt
 *   Photos     studentId | photo (small JPEG as text)
 *   Staff      staffId | name | designation | campus | phone | status | updatedBy | updatedAt
 *   Attendance date | kind | personId | status | inTime | outTime | method | markedBy | updatedAt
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
  Students: ['studentId', 'name', 'fatherName', 'phone', 'dob', 'gender', 'className', 'section', 'campus', 'admissionDate', 'address', 'bform', 'status', 'remarks', 'updatedBy', 'updatedAt'],
  Photos: ['studentId', 'photo'],
  Staff: ['staffId', 'name', 'designation', 'campus', 'phone', 'status', 'updatedBy', 'updatedAt'],
  Attendance: ['date', 'kind', 'personId', 'status', 'inTime', 'outTime', 'method', 'markedBy', 'updatedAt'],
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
      case 'listStudents': return json_(listStudents_(req));
      case 'getPhotos': return json_(getPhotos_(req));
      case 'saveStudent': return json_(saveStudent_(req));
      case 'bulkAddStudents': return json_(bulkAddStudents_(req));
      case 'savePhotos': return json_(savePhotos_(req));
      case 'listStaff': return json_(listStaff_(req));
      case 'saveStaff': return json_(saveStaff_(req));
      case 'listAttendance': return json_(listAttendance_(req));
      case 'saveAttendance': return json_(saveAttendance_(req));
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

/* ---------- students ---------- */

var STUDENT_FIELDS = { name: 80, fatherName: 80, phone: 20, dob: 12, gender: 10, className: 40, section: 10, campus: 40, admissionDate: 12, address: 160, bform: 20, status: 10, remarks: 160 };

function studentRoleCheck_(me) {
  if (ADMISSION_ROLES.indexOf(me.role) < 0) throw new Error('Not allowed');
}

function nextStudentNumber_(rows) {
  var max = 0;
  rows.forEach(function (r) {
    var m = /^GR-(\d+)$/.exec(String(r.studentId));
    if (m) max = Math.max(max, Number(m[1]));
  });
  return max;
}

function cleanStudent_(input, me) {
  var out = {};
  Object.keys(STUDENT_FIELDS).forEach(function (k) { out[k] = clean_(input[k], STUDENT_FIELDS[k]); });
  if (!out.name || !out.className || !out.campus) throw new Error('Name, class and campus are required');
  if (!canSee_(me, out.campus)) throw new Error('You can only manage students of your own campus');
  out.status = out.status === 'left' ? 'left' : 'active';
  return out;
}

function ensureRows_(sh, lastNeeded) {
  var max = sh.getMaxRows();
  if (lastNeeded > max) sh.insertRowsAfter(max, lastNeeded - max + 200);
}

function writeText_(sh, row, values) {
  ensureRows_(sh, row);
  var range = sh.getRange(row, 1, 1, values.length);
  range.setNumberFormat('@'); // keep phone numbers and dates as plain text
  range.setValues([values]);
}

function listStudents_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var withPhoto = {};
  readAll_('Photos').forEach(function (p) { withPhoto[p.studentId] = true; });
  var rows = readAll_('Students').filter(function (r) { return canSee_(me, r.campus); }).map(function (r) {
    var o = {};
    TABLES.Students.forEach(function (k) { o[k] = r[k] === '' || r[k] == null ? '' : String(r[k]); });
    o.hasPhoto = !!withPhoto[r.studentId];
    return o;
  });
  return { ok: true, rows: rows };
}

function getPhotos_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var want = {};
  (req.ids || []).slice(0, 60).forEach(function (id) { want[String(id)] = true; });
  var allowed = {};
  readAll_('Students').forEach(function (r) { if (canSee_(me, r.campus)) allowed[r.studentId] = true; });
  var out = {};
  readAll_('Photos').forEach(function (p) { if (want[p.studentId] && allowed[p.studentId]) out[p.studentId] = p.photo; });
  return { ok: true, photos: out };
}

function putPhoto_(photoSheet, photoRows, studentId, photo) {
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(photo) || photo.length > 45000) throw new Error('Photo is not valid or too big');
  var found = null;
  photoRows.forEach(function (p) { if (String(p.studentId) === studentId) found = p; });
  if (found) { photoSheet.getRange(found._row, 2).setValue(photo); }
  else { photoSheet.appendRow([studentId, photo]); photoRows.push({ studentId: studentId, _row: photoSheet.getLastRow() }); }
}

function saveStudent_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var data = cleanStudent_(req.student || {}, me);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet_('Students');
    var rows = readAll_('Students');
    var id = clean_((req.student || {}).studentId, 20);
    var existing = null;
    rows.forEach(function (r) { if (id && String(r.studentId) === id) existing = r; });
    if (existing && !canSee_(me, existing.campus)) throw new Error('Not allowed');
    if (!existing) id = 'GR-' + ('0000' + (nextStudentNumber_(rows) + 1)).slice(-4);
    if (!existing && !data.admissionDate) data.admissionDate = Utilities.formatDate(new Date(), 'Asia/Karachi', 'yyyy-MM-dd');
    if (existing && !data.admissionDate) data.admissionDate = String(existing.admissionDate);
    var rec = { studentId: id };
    Object.keys(data).forEach(function (k) { rec[k] = data[k]; });
    rec.updatedBy = me.username;
    rec.updatedAt = new Date().toISOString();
    var values = TABLES.Students.map(function (k) { return rec[k]; });
    writeText_(sh, existing ? existing._row : sh.getLastRow() + 1, values);
    if (req.photo) putPhoto_(sheet_('Photos'), readAll_('Photos'), id, String(req.photo));
    return { ok: true, student: rec };
  } finally {
    lock.releaseLock();
  }
}

function bulkAddStudents_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var list = (req.rows || []).slice(0, 150);
  if (!list.length) throw new Error('No students sent');
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sh = sheet_('Students');
    var rows = readAll_('Students');
    var n = nextStudentNumber_(rows);
    var today = Utilities.formatDate(new Date(), 'Asia/Karachi', 'yyyy-MM-dd');
    var made = list.map(function (input) {
      var data = cleanStudent_(input, me);
      var id = clean_(input.studentId, 20);
      var dup = id && rows.some(function (r) { return String(r.studentId) === id; });
      if (!id || dup) { n++; id = 'GR-' + ('0000' + n).slice(-4); }
      if (!data.admissionDate) data.admissionDate = today;
      var rec = { studentId: id };
      Object.keys(data).forEach(function (k) { rec[k] = data[k]; });
      rec.updatedBy = me.username;
      rec.updatedAt = new Date().toISOString();
      rows.push({ studentId: id });
      return rec;
    });
    var start = sh.getLastRow() + 1;
    ensureRows_(sh, start + made.length);
    var range = sh.getRange(start, 1, made.length, TABLES.Students.length);
    range.setNumberFormat('@');
    range.setValues(made.map(function (rec) { return TABLES.Students.map(function (k) { return rec[k]; }); }));
    return { ok: true, students: made };
  } finally {
    lock.releaseLock();
  }
}

function savePhotos_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var items = (req.items || []).slice(0, 25);
  var allowed = {};
  readAll_('Students').forEach(function (r) { if (canSee_(me, r.campus)) allowed[String(r.studentId)] = true; });
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ps = sheet_('Photos');
    var photoRows = readAll_('Photos');
    var saved = [];
    items.forEach(function (it) {
      var id = String(it.studentId);
      if (!allowed[id]) return;
      putPhoto_(ps, photoRows, id, String(it.photo));
      saved.push(id);
    });
    return { ok: true, saved: saved };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- staff & attendance ---------- */

function listStaff_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var rows = readAll_('Staff').filter(function (r) { return canSee_(me, r.campus); }).map(function (r) {
    var o = {};
    TABLES.Staff.forEach(function (k) { o[k] = r[k] == null ? '' : String(r[k]); });
    return o;
  });
  return { ok: true, rows: rows };
}

function saveStaff_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var list = (req.staff || []).slice(0, 100);
  if (!list.length) throw new Error('No staff sent');
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sh = sheet_('Staff');
    var rows = readAll_('Staff');
    var n = 0;
    rows.forEach(function (r) {
      var m = /^ST-(\d+)$/.exec(String(r.staffId));
      if (m) n = Math.max(n, Number(m[1]));
    });
    var done = list.map(function (input) {
      var name = clean_(input.name, 80), campus = clean_(input.campus, 40);
      if (!name || !campus) throw new Error('Name and campus are required');
      if (!canSee_(me, campus)) throw new Error('You can only manage staff of your own campus');
      var id = clean_(input.staffId, 20), existing = null;
      rows.forEach(function (r) { if (id && String(r.staffId) === id) existing = r; });
      if (existing && !canSee_(me, existing.campus)) throw new Error('Not allowed');
      if (!existing) { n++; id = 'ST-' + ('0000' + n).slice(-4); }
      var rec = { staffId: id, name: name, designation: clean_(input.designation, 60), campus: campus, phone: clean_(input.phone, 20), status: input.status === 'left' ? 'left' : 'active', updatedBy: me.username, updatedAt: new Date().toISOString() };
      var values = TABLES.Staff.map(function (k) { return rec[k]; });
      var row = existing ? existing._row : sh.getLastRow() + 1;
      writeText_(sh, row, values);
      if (!existing) rows.push({ staffId: id, _row: row });
      return rec;
    });
    return { ok: true, staff: done };
  } finally {
    lock.releaseLock();
  }
}

function listAttendance_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var kind = req.kind === 'staff' ? 'staff' : 'student';
  var date = String(req.date || '');
  var allowed = allowedPeople_(me, kind);
  var out = readAll_('Attendance').filter(function (r) {
    return String(r.date) === date && r.kind === kind && allowed[String(r.personId)];
  }).map(function (r) {
    return { personId: String(r.personId), status: String(r.status), inTime: String(r.inTime || ''), outTime: String(r.outTime || ''), method: String(r.method || '') };
  });
  return { ok: true, records: out };
}

function allowedPeople_(me, kind) {
  var map = {};
  if (kind === 'staff') readAll_('Staff').forEach(function (r) { if (canSee_(me, r.campus)) map[String(r.staffId)] = true; });
  else readAll_('Students').forEach(function (r) { if (canSee_(me, r.campus)) map[String(r.studentId)] = true; });
  return map;
}

function saveAttendance_(req) {
  var me = sessionUser_(req.token);
  studentRoleCheck_(me);
  var kind = req.kind === 'staff' ? 'staff' : 'student';
  var date = String(req.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Bad date');
  var recs = (req.records || []).slice(0, 400);
  var allowed = allowedPeople_(me, kind);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_('Attendance');
    var last = sh.getLastRow();
    var keys = last > 1 ? sh.getRange(2, 1, last - 1, 3).getValues() : [];
    var index = {};
    keys.forEach(function (k, i) { index[k[0] + '|' + k[1] + '|' + k[2]] = i + 2; });
    var now = new Date().toISOString();
    var appends = [];
    var saved = 0;
    recs.forEach(function (r) {
      var id = String(r.personId);
      if (!allowed[id] || ['P', 'A', 'L', 'LV'].indexOf(r.status) < 0) return;
      var row = [date, kind, id, r.status, clean_(r.inTime, 8), clean_(r.outTime, 8), clean_(r.method, 10), me.username, now];
      var at = index[date + '|' + kind + '|' + id];
      if (at) writeText_(sh, at, row); else appends.push(row);
      saved++;
    });
    if (appends.length) {
      var start = Math.max(sh.getLastRow(), 1) + 1;
      ensureRows_(sh, start + appends.length);
      var range = sh.getRange(start, 1, appends.length, 9);
      range.setNumberFormat('@');
      range.setValues(appends);
    }
    return { ok: true, saved: saved };
  } finally {
    lock.releaseLock();
  }
}
