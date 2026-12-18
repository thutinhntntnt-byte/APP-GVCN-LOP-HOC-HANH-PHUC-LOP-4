/**
 * =========================================================================
 * LỚP HỌC HẠNH PHÚC – MÁY CHỦ DỮ LIỆU GOOGLE APPS SCRIPT (phiên bản 2)
 * =========================================================================
 *
 * HƯỚNG DẪN CÀI ĐẶT:
 * 1. Mở một Google Sheet mới (ví dụ: "CSDL Lớp Học Hạnh Phúc").
 *    (Nếu đã dùng bản cũ: mở đúng Google Sheet cũ, dữ liệu cũ vẫn được giữ.)
 * 2. Tiện ích mở rộng -> Apps Script -> xóa mã cũ -> DÁN TOÀN BỘ file này -> Lưu.
 * 3. Chọn hàm "setupDatabase" -> bấm Chạy -> cấp quyền.
 * 4. Quay lại Google Sheet, tải lại trang -> menu "🌱 LỚP HỌC HẠNH PHÚC"
 *    -> "🔑 Xem mã kết nối giáo viên". Ghi lại mã này.
 * 5. Triển khai -> Tùy chọn triển khai mới -> Ứng dụng web
 *    - Thực thi dưới dạng: Tôi
 *    - Ai có quyền truy cập: Bất kỳ ai
 *    -> Triển khai -> sao chép URL kết thúc bằng /exec.
 * 6. Trong app: nút "Google Sheets" -> dán URL + mã kết nối giáo viên.
 *
 * Mỗi lần dán mã mới: Triển khai -> Quản lý tùy chọn triển khai -> Chỉnh sửa
 * -> Phiên bản: "Phiên bản mới" -> Triển khai (URL giữ nguyên).
 *
 * BẢO MẬT:
 * - Mọi thao tác đọc/ghi dữ liệu cả lớp đều cần MÃ KẾT NỐI GIÁO VIÊN.
 * - Không có mã, chỉ tra cứu được 1 học sinh bằng mã bí mật phụ huynh,
 *   và chỉ trả về dữ liệu của đúng học sinh đó.
 * - Tra cứu sai quá nhiều lần sẽ bị tạm khóa 10 phút.
 */

const SCHEMA_VERSION = '2';
const TZ = 'Asia/Ho_Chi_Minh';

const SHEET_NAMES = {
  HOC_SINH: 'HocSinh',
  LICHSU_DIEM: 'LichSuDiem',
  DIEM_DANH: 'DiemDanh',
  NHAN_XET: 'NhanXet'
};

const HEADERS = {
  HocSinh: ['MaHS', 'HoTen', 'GioiTinh', 'DoiNhom', 'ChucVu', 'SoSao', 'MaTraCuu', 'SoTruong', 'UocMo', 'Avatar', 'NgaySinh'],
  LichSuDiem: ['ID', 'ThoiGian', 'MaHS', 'TenHanhVi', 'SoDiem', 'Loai', 'Icon'],
  DiemDanh: ['Ngay', 'MaHS', 'TrangThai', 'GhiChu'],
  NhanXet: ['Ngay', 'MaHS', 'NoiDung', 'Loai', 'GiaoVien']
};

// Các cột lưu dạng chữ (tránh Google Sheets tự đổi thành ngày tháng / số)
const TEXT_COLUMNS = {
  HocSinh: ['A', 'G', 'K'],
  LichSuDiem: ['A', 'B', 'C'],
  DiemDanh: ['A', 'B'],
  NhanXet: ['A', 'B']
};

/* =========================================================================
 * MENU & CÀI ĐẶT
 * ========================================================================= */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🌱 LỚP HỌC HẠNH PHÚC')
    .addItem('⚡ Khởi tạo / nâng cấp bảng tính', 'setupDatabase')
    .addItem('🔑 Xem mã kết nối giáo viên', 'showTeacherKey')
    .addItem('♻️ Đổi mã kết nối giáo viên', 'resetTeacherKey')
    .addToUi();
}

function setupDatabase() {
  ensureSchema(true);
  const key = getTeacherKey();
  try {
    SpreadsheetApp.getUi().alert('Đã khởi tạo xong!\n\nMã kết nối giáo viên: ' + key + '\n\nDán mã này vào app cùng với URL Web App.');
  } catch (e) {
    Logger.log('Mã kết nối giáo viên: ' + key);
  }
}

function showTeacherKey() {
  SpreadsheetApp.getUi().alert('Mã kết nối giáo viên:\n\n' + getTeacherKey() + '\n\nKhông chia sẻ mã này cho phụ huynh hoặc học sinh.');
}

function resetTeacherKey() {
  PropertiesService.getScriptProperties().deleteProperty('TEACHER_KEY');
  SpreadsheetApp.getUi().alert('Mã kết nối mới:\n\n' + getTeacherKey() + '\n\nNhớ cập nhật mã mới trong app trên các máy của giáo viên.');
}

function getTeacherKey() {
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('TEACHER_KEY');
  if (!key) {
    key = 'GV-' + Utilities.getUuid().replace(/-/g, '').substring(0, 10).toUpperCase();
    props.setProperty('TEACHER_KEY', key);
  }
  return key;
}

/** Tạo/nâng cấp cấu trúc bảng tính. Chỉ chạy đầy đủ 1 lần cho mỗi phiên bản. */
function ensureSchema(force) {
  const props = PropertiesService.getScriptProperties();
  if (!force && props.getProperty('SCHEMA') === SCHEMA_VERSION) return;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(HEADERS).forEach(function (name) {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    const headers = HEADERS[name];
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    } else {
      // Bổ sung cột mới (ví dụ NgaySinh) nếu bảng cũ còn thiếu
      const current = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
      headers.forEach(function (h, i) {
        if (!current[i]) sh.getRange(1, i + 1).setValue(h);
      });
    }
    TEXT_COLUMNS[name].forEach(function (col) {
      sh.getRange(col + ':' + col).setNumberFormat('@');
    });
    const header = sh.getRange(1, 1, 1, headers.length);
    header.setBackground('#4EBA96').setFontColor('#FFFFFF').setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  getTeacherKey();
  props.setProperty('SCHEMA', SCHEMA_VERSION);
}

/* =========================================================================
 * TIỆN ÍCH
 * ========================================================================= */
function json(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function sheet(name) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
}

function rowsOf(name) {
  const sh = sheet(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS[name].length).getValues();
}

function nowStr() {
  return Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
}

function todayStr() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
}

/** Ngày điểm danh luôn ở dạng yyyy-MM-dd */
function normDay(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  const s = String(v || '').trim();
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return s.substring(0, 10);
}

/** Thời gian ghi điểm luôn ở dạng dd/MM/yyyy HH:mm */
function normTime(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'dd/MM/yyyy HH:mm');
  return String(v || '');
}

function normAttendance(v) {
  const s = String(v || '').toLowerCase();
  if (s === 'late' || s.indexOf('muon') >= 0) return 'late';
  if (s === 'unexcused' || s.indexOf('khongphep') >= 0) return 'unexcused';
  if (s === 'excused' || s.indexOf('cophep') >= 0) return 'excused';
  return 'present';
}

function safeAvatar(a, id) {
  const s = String(a || '');
  // Một ô Google Sheets chứa tối đa 50.000 ký tự
  if (!s || s.length > 49000) return 'https://api.dicebear.com/7.x/bottts/svg?seed=' + encodeURIComponent(id);
  return s;
}

function studentRow(s) {
  return [
    String(s.id), s.name || '', s.gender || 'female', Number(s.teamId) || 1, s.role || '',
    Number(s.stars) || 0, String(s.secretCode || ''), s.strength || '', s.dream || '',
    safeAvatar(s.avatar, s.id), s.dob || ''
  ];
}

function logTypeOf(log) {
  const reason = String(log.reason || '');
  if (reason.indexOf('Đổi quà') === 0) return 'DoiQua';
  if (log.icon === '🔄' && Number(log.points) === 0) return 'Reset';
  return Number(log.points) < 0 || log.category === 'negative' ? 'Tru' : 'Cong';
}

/* =========================================================================
 * ĐỌC DỮ LIỆU
 * ========================================================================= */
function buildStudents(onlyId) {
  const students = [];
  rowsOf(SHEET_NAMES.HOC_SINH).forEach(function (r) {
    if (!r[0]) return;
    const id = String(r[0]);
    if (onlyId && id !== onlyId) return;
    students.push({
      id: id,
      name: String(r[1]),
      gender: String(r[2]) === 'male' ? 'male' : 'female',
      teamId: Number(r[3]) || 1,
      role: String(r[4] || 'Thành viên'),
      stars: Number(r[5]) || 0,
      secretCode: String(r[6] || ''),
      strength: String(r[7] || ''),
      dream: String(r[8] || ''),
      avatar: String(r[9] || ('https://api.dicebear.com/7.x/bottts/svg?seed=' + id)),
      dob: r[10] ? normDay(r[10]) : undefined,
      logs: [], notes: [], rewards: [], attendanceHistory: {}, attendanceNotes: {}
    });
  });
  const byId = {};
  students.forEach(function (s) { byId[s.id] = s; });

  rowsOf(SHEET_NAMES.LICHSU_DIEM).forEach(function (r) {
    const s = byId[String(r[2])];
    if (!r[0] || !s) return;
    const type = String(r[5]);
    let pts = Number(r[4]) || 0;
    // Bản cũ lưu số điểm dương kèm loại "Tru": đổi lại thành số âm
    if ((type === 'Tru' || type === 'DoiQua') && pts > 0) pts = -pts;
    const log = {
      id: String(r[0]),
      timestamp: normTime(r[1]),
      studentId: s.id,
      studentName: s.name,
      reason: String(r[3]),
      points: pts,
      category: pts < 0 ? 'negative' : 'positive',
      icon: String(r[6] || '⭐')
    };
    s.logs.push(log);
    if (type === 'DoiQua' || String(r[3]).indexOf('Đổi quà') === 0) {
      s.rewards.push({
        id: 'rd-' + log.id,
        studentId: s.id,
        studentName: s.name,
        rewardId: '',
        rewardTitle: String(r[3]).replace(/^Đổi quà:\s*/, ''),
        cost: Math.abs(pts),
        timestamp: log.timestamp
      });
    }
  });

  rowsOf(SHEET_NAMES.DIEM_DANH).forEach(function (r) {
    const s = byId[String(r[1])];
    if (!r[0] || !s) return;
    const day = normDay(r[0]);
    s.attendanceHistory[day] = normAttendance(r[2]);
    if (r[3]) s.attendanceNotes[day] = String(r[3]);
  });

  rowsOf(SHEET_NAMES.NHAN_XET).forEach(function (r, i) {
    const s = byId[String(r[1])];
    if (!r[0] || !s) return;
    s.notes.push({
      id: 'note-' + (i + 2),
      date: normDay(r[0]),
      content: String(r[2]),
      type: String(r[3] || 'praise'),
      teacherName: String(r[4] || '')
    });
  });

  // Mới nhất lên đầu, giống cách app hiển thị
  students.forEach(function (s) {
    s.logs.reverse();
    s.rewards.reverse();
    s.notes.reverse();
  });
  return students;
}

/** Phụ huynh tra cứu: chỉ trả về dữ liệu của đúng 1 học sinh */
function lookupStudentByPin(pin) {
  pin = String(pin || '').trim();
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('lookup_fails') || 0);
  if (fails >= 30) {
    return { status: 'error', message: 'Tra cứu tạm khóa do nhập sai nhiều lần. Ba Mẹ vui lòng thử lại sau 10 phút.' };
  }
  if (!/^\d{4,8}$/.test(pin)) {
    return { status: 'error', message: 'Mã tra cứu không hợp lệ.' };
  }
  const row = rowsOf(SHEET_NAMES.HOC_SINH).filter(function (r) {
    return r[0] && String(r[6]).trim() === pin;
  })[0];
  if (!row) {
    cache.put('lookup_fails', String(fails + 1), 600);
    return { status: 'error', message: 'Không tìm thấy học sinh với mã này. Ba Mẹ vui lòng kiểm tra lại mã do cô giáo cung cấp.' };
  }
  const student = buildStudents(String(row[0]))[0];
  delete student.secretCode;
  return { status: 'success', student: student };
}

/* =========================================================================
 * GET: chỉ cho phép kiểm tra kết nối và phụ huynh tra cứu
 * ========================================================================= */
function doGet(e) {
  try {
    ensureSchema(false);
    const p = (e && e.parameter) || {};
    if (p.action === 'ping') {
      return json({ status: 'success', message: 'Kết nối Google Apps Script thành công!', version: SCHEMA_VERSION });
    }
    if (p.action === 'traCuu') {
      return json(lookupStudentByPin(p.pin));
    }
    return json({ status: 'error', message: 'Thao tác không được phép.' });
  } catch (err) {
    return json({ status: 'error', message: String(err) });
  }
}

/* =========================================================================
 * POST: thao tác của giáo viên (bắt buộc có mã kết nối)
 * ========================================================================= */
function doPost(e) {
  let data = {};
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json({ status: 'error', message: 'Dữ liệu gửi lên không hợp lệ.' });
  }

  ensureSchema(false);
  if (!data.key || String(data.key).trim() !== getTeacherKey()) {
    return json({ status: 'error', code: 'AUTH', message: 'Sai mã kết nối giáo viên.' });
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
  } catch (err) {
    return json({ status: 'error', message: 'Máy chủ đang bận, vui lòng thử lại.' });
  }

  try {
    switch (data.action) {
      case 'kiemTra': return json({ status: 'success', message: 'Mã kết nối giáo viên hợp lệ.' });
      case 'layDuLieu': return json({ status: 'success', students: buildStudents(null) });
      case 'capNhatDiem': return json(handleUpdatePoints(data));
      case 'diemDanh': return json(handleAttendance(data.date, [data.studentId], data.status, data.note));
      case 'diemDanhNhieu': return json(handleAttendance(data.date, data.studentIds || [], data.status, data.note));
      case 'diemDanhCaLop': return json(handleMarkAllPresent(data));
      case 'doiQua': return json(handleRedeemReward(data));
      case 'luuNhanXet': return json(handleSaveTeacherNote(data));
      case 'luuHocSinh': return json(handleUpsertStudents(data.students || (data.student ? [data.student] : []), Boolean(data.replace)));
      case 'xoaHocSinh': return json(handleDeleteStudent(data));
      case 'doiAvatar': return json(handleChangeAvatar(data));
      case 'resetTuanMoi': return json(handleWeeklyReset(data));
      case 'syncAll': return json(handleSyncAll(data));
      default: return json({ status: 'error', message: 'Không tìm thấy thao tác: ' + data.action });
    }
  } catch (err) {
    return json({ status: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Điểm thi đua ---------- */
function addStarsInSheet(ids, delta, floorZero) {
  const sh = sheet(SHEET_NAMES.HOC_SINH);
  const rows = rowsOf(SHEET_NAMES.HOC_SINH);
  const result = {};
  rows.forEach(function (r, i) {
    const id = String(r[0]);
    if (ids.indexOf(id) >= 0) {
      let v = (Number(r[5]) || 0) + delta;
      if (floorZero) v = Math.max(0, v);
      sh.getRange(i + 2, 6).setValue(v);
      result[id] = { name: String(r[1]), before: Number(r[5]) || 0, after: v };
    }
  });
  return result;
}

function appendLogs(rows) {
  if (!rows.length) return;
  const sh = sheet(SHEET_NAMES.LICHSU_DIEM);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
}

function handleUpdatePoints(data) {
  const ids = (Array.isArray(data.studentIds) ? data.studentIds : [data.studentId]).map(String);
  const points = Number(data.points) || 0;
  const time = data.timestamp || nowStr();
  addStarsInSheet(ids, points, false);
  appendLogs(ids.map(function (id) {
    return ['LOG-' + Utilities.getUuid().substring(0, 8).toUpperCase(), time, id,
      data.reason || 'Khen thưởng rèn luyện', points, points < 0 ? 'Tru' : 'Cong', data.icon || (points < 0 ? '🐛' : '⭐')];
  }));
  return { status: 'success', message: 'Đã lưu điểm cho ' + ids.length + ' học sinh.' };
}

function handleRedeemReward(data) {
  const id = String(data.studentId);
  const cost = Math.abs(Number(data.cost) || 0);
  const changed = addStarsInSheet([id], -cost, true);
  if (!changed[id]) return { status: 'error', message: 'Không tìm thấy học sinh: ' + id };
  appendLogs([['RED-' + Utilities.getUuid().substring(0, 8).toUpperCase(), data.timestamp || nowStr(), id,
    'Đổi quà: ' + (data.rewardTitle || 'Phần quà'), -cost, 'DoiQua', '🎁']]);
  return { status: 'success', message: 'Đã lưu đổi quà.' };
}

function handleWeeklyReset(data) {
  const scope = data.scope;
  const sh = sheet(SHEET_NAMES.HOC_SINH);
  const time = data.timestamp || nowStr();
  const logs = [];
  rowsOf(SHEET_NAMES.HOC_SINH).forEach(function (r, i) {
    if (!r[0]) return;
    if (scope === 'all' || Number(r[3]) === Number(scope)) {
      const prev = Number(r[5]) || 0;
      sh.getRange(i + 2, 6).setValue(0);
      if (data.keepHistory !== false) {
        logs.push(['RST-' + Utilities.getUuid().substring(0, 8).toUpperCase(), time, String(r[0]),
          '🔄 Tổng kết tuần (' + prev + ' ⭐) & Khởi động tuần mới (về 0 ⭐)', 0, 'Reset', '🔄']);
      }
    }
  });
  appendLogs(logs);
  return { status: 'success', message: 'Đã tổng kết tuần.' };
}

/* ---------- Điểm danh ---------- */
function handleAttendance(date, ids, status, note) {
  const day = normDay(date || todayStr());
  ids = ids.map(String);
  const sh = sheet(SHEET_NAMES.DIEM_DANH);
  const existing = {};
  rowsOf(SHEET_NAMES.DIEM_DANH).forEach(function (r, i) {
    if (normDay(r[0]) === day) existing[String(r[1])] = i + 2;
  });
  const append = [];
  ids.forEach(function (id) {
    const values = [[day, id, normAttendance(status), note || '']];
    if (existing[id]) sh.getRange(existing[id], 1, 1, 4).setValues(values);
    else append.push(values[0]);
  });
  if (append.length) sh.getRange(sh.getLastRow() + 1, 1, append.length, 4).setValues(append);
  return { status: 'success', message: 'Đã lưu điểm danh ' + ids.length + ' học sinh ngày ' + day + '.' };
}

function handleMarkAllPresent(data) {
  const ids = rowsOf(SHEET_NAMES.HOC_SINH).filter(function (r) { return r[0]; }).map(function (r) { return String(r[0]); });
  return handleAttendance(data.date, ids, 'present', '');
}

/* ---------- Nhận xét ---------- */
function handleSaveTeacherNote(data) {
  sheet(SHEET_NAMES.NHAN_XET).appendRow([normDay(data.date || todayStr()), String(data.studentId),
    data.content || '', data.type || 'praise', data.teacherName || '']);
  return { status: 'success', message: 'Đã lưu nhận xét.' };
}

/* ---------- Hồ sơ học sinh ---------- */
function handleUpsertStudents(list, replace) {
  const sh = sheet(SHEET_NAMES.HOC_SINH);
  const width = HEADERS.HocSinh.length;
  if (replace) {
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, width).clearContent();
  }
  const rowIndex = {};
  rowsOf(SHEET_NAMES.HOC_SINH).forEach(function (r, i) { if (r[0]) rowIndex[String(r[0])] = i + 2; });
  const append = [];
  list.forEach(function (s) {
    const row = studentRow(s);
    if (rowIndex[row[0]]) sh.getRange(rowIndex[row[0]], 1, 1, width).setValues([row]);
    else append.push(row);
  });
  if (append.length) sh.getRange(sh.getLastRow() + 1, 1, append.length, width).setValues(append);
  return { status: 'success', message: 'Đã lưu ' + list.length + ' hồ sơ học sinh.' };
}

function handleDeleteStudent(data) {
  const id = String(data.studentId);
  const sh = sheet(SHEET_NAMES.HOC_SINH);
  const rows = rowsOf(SHEET_NAMES.HOC_SINH);
  for (let i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][0]) === id) sh.deleteRow(i + 2);
  }
  return { status: 'success', message: 'Đã xóa hồ sơ học sinh (lịch sử điểm vẫn được giữ trong bảng tính).' };
}

function handleChangeAvatar(data) {
  const id = String(data.studentId);
  const sh = sheet(SHEET_NAMES.HOC_SINH);
  rowsOf(SHEET_NAMES.HOC_SINH).forEach(function (r, i) {
    if (String(r[0]) === id) sh.getRange(i + 2, 10).setValue(safeAvatar(data.avatar, id));
  });
  return { status: 'success', message: 'Đã cập nhật ảnh đại diện.' };
}

/* ---------- Đồng bộ toàn bộ dữ liệu từ app lên (lần đầu kết nối) ---------- */
function replaceSheet(name, rows) {
  const sh = sheet(name);
  const width = HEADERS[name].length;
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, width).setValues(rows);
}

function handleSyncAll(data) {
  const students = data.students || [];
  if (!students.length) return { status: 'error', message: 'Không có danh sách học sinh để đồng bộ.' };

  const hs = [], logs = [], att = [], notes = [];
  students.forEach(function (s) {
    hs.push(studentRow(s));
    (s.logs || []).slice().reverse().forEach(function (l, i) {
      logs.push([String(l.id || ('LOG-' + s.id + '-' + i)), String(l.timestamp || ''), String(s.id),
        l.reason || '', Number(l.points) || 0, logTypeOf(l), l.icon || '⭐']);
    });
    const hist = s.attendanceHistory || {};
    Object.keys(hist).sort().forEach(function (day) {
      att.push([normDay(day), String(s.id), normAttendance(hist[day]), (s.attendanceNotes || {})[day] || '']);
    });
    (s.notes || []).slice().reverse().forEach(function (n) {
      notes.push([normDay(n.date), String(s.id), n.content || '', n.type || 'praise', n.teacherName || '']);
    });
  });

  replaceSheet(SHEET_NAMES.HOC_SINH, hs);
  replaceSheet(SHEET_NAMES.LICHSU_DIEM, logs);
  replaceSheet(SHEET_NAMES.DIEM_DANH, att);
  replaceSheet(SHEET_NAMES.NHAN_XET, notes);
  return { status: 'success', message: 'Đã đồng bộ ' + students.length + ' học sinh, ' + logs.length + ' lượt điểm, ' + att.length + ' lượt điểm danh lên Google Sheets.' };
}
