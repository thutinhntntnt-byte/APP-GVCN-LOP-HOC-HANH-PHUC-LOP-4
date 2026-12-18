import {
  Student,
  Team,
  PointLog,
  AnonymizedClassStats,
  AnonymizedStatItem,
  ClassMeetingScript,
} from '../types';

const pad2 = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const toVNShort = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};

const parseLogDay = (timestamp: string): string => {
  const s = String(timestamp || '');
  const m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${pad2(Number(m[2]))}-${pad2(Number(m[1]))}`;
  const t = Date.parse(s);
  return Number.isNaN(t) ? '' : toISO(new Date(t));
};

const isRedeemLog = (l: PointLog) => String(l.reason || '').startsWith('Đổi quà');
const isResetLog = (l: PointLog) => l.icon === '🔄' && Number(l.points) === 0;

const cleanReasonText = (raw: string): string =>
  String(raw || '')
    .replace(/^\[Tổ\s*\d+\]\s*/i, '')
    .replace(/\s*\([+-]?\d+\s*(sao)?\)\s*$/i, '')
    .trim();

const topFrequentReasons = (items: string[], limit: number): AnonymizedStatItem[] => {
  const counts = new Map<string, number>();
  for (const raw of items) {
    const cleaned = cleanReasonText(raw);
    if (!cleaned) continue;
    counts.set(cleaned, (counts.get(cleaned) || 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'))
    .slice(0, limit)
    .map(([reason, count]) => ({ reason, count }));
};

/**
 * Tổng hợp số liệu ẩn danh CỦA CẢ LỚP trong 7 ngày gần nhất.
 * TUYỆT ĐỐI không chứa họ tên, mã tra cứu (secretCode), ngày sinh hay ảnh học sinh.
 */
export const aggregateLast7DaysStats = (
  students: Student[],
  teams: Team[]
): AnonymizedClassStats => {
  const today = new Date();
  const fromDate = new Date(today);
  fromDate.setDate(today.getDate() - 6);

  const fromISO = toISO(fromDate);
  const toISOVal = toISO(today);
  const inRange = (day: string) => Boolean(day) && day >= fromISO && day <= toISOVal;

  const goodReasons: string[] = [];
  const reminderReasons: string[] = [];

  let presentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;
  let unexcusedCount = 0;
  let totalAttendanceRecords = 0;

  const teamWeeklyMap = new Map<number, number>();
  const teamTotalMap = new Map<number, number>();
  const teamMemberMap = new Map<number, number>();

  for (const s of students) {
    teamTotalMap.set(s.teamId, (teamTotalMap.get(s.teamId) || 0) + (Number(s.stars) || 0));
    teamMemberMap.set(s.teamId, (teamMemberMap.get(s.teamId) || 0) + 1);

    // 7-day point logs
    for (const log of s.logs || []) {
      if (isResetLog(log) || isRedeemLog(log)) continue;
      if (!inRange(parseLogDay(log.timestamp))) continue;

      const pts = Number(log.points) || 0;
      if (pts > 0) {
        goodReasons.push(log.reason);
        teamWeeklyMap.set(s.teamId, (teamWeeklyMap.get(s.teamId) || 0) + pts);
      } else if (pts < 0) {
        reminderReasons.push(log.reason);
        teamWeeklyMap.set(s.teamId, (teamWeeklyMap.get(s.teamId) || 0) + pts);
      }
    }

    // 7-day attendance records
    for (const [day, status] of Object.entries(s.attendanceHistory || {})) {
      if (!inRange(day)) continue;
      totalAttendanceRecords += 1;
      if (status === 'present') presentCount += 1;
      else if (status === 'late') lateCount += 1;
      else if (status === 'excused') excusedCount += 1;
      else if (status === 'unexcused') unexcusedCount += 1;
    }
  }

  const attendanceRate =
    totalAttendanceRecords > 0
      ? Math.round(((presentCount + lateCount) / totalAttendanceRecords) * 100)
      : 100;

  const summaryParts: string[] = [];
  if (totalAttendanceRecords > 0) {
    summaryParts.push(`có mặt ${presentCount + lateCount}/${totalAttendanceRecords} lượt điểm danh`);
    if (lateCount > 0) summaryParts.push(`đi muộn ${lateCount} lượt`);
    if (excusedCount > 0) summaryParts.push(`nghỉ có phép ${excusedCount} lượt`);
    if (unexcusedCount > 0) summaryParts.push(`nghỉ chưa phép ${unexcusedCount} lượt`);
  } else {
    summaryParts.push('chưa có lượt điểm danh ghi nhận trong 7 ngày gần nhất');
  }

  const teamPoints = teams.map((t) => ({
    teamName: t.name || `Tổ ${t.id}`,
    weeklyPoints: teamWeeklyMap.get(t.id) || 0,
    totalStars: teamTotalMap.get(t.id) || 0,
    memberCount: teamMemberMap.get(t.id) || 0,
  }));

  return {
    periodLabel: `7 ngày gần nhất (${toVNShort(fromISO)} – ${toVNShort(toISOVal)})`,
    studentCount: students.length,
    totalGoodDeeds: goodReasons.length,
    topGoodDeeds: topFrequentReasons(goodReasons, 3),
    totalReminders: reminderReasons.length,
    topReminders: topFrequentReasons(reminderReasons, 2),
    attendanceRate,
    attendanceSummary: summaryParts.join(', '),
    teamPoints,
  };
};

/** Tạo văn bản thuần đẹp để sao chép nhanh */
export const formatScriptAsText = (
  script: ClassMeetingScript,
  className?: string,
  teacherName?: string
): string => {
  const lines: string[] = [];
  lines.push(`KỊCH BẢN SINH HOẠT LỚP – TUẦN ${script.week}`);
  lines.push(`${script.title}`);
  if (className || teacherName) {
    lines.push(
      [className ? `Lớp: ${className}` : '', teacherName ? `GVCN: ${teacherName}` : '']
        .filter(Boolean)
        .join(' | ')
    );
  }
  lines.push(`Chủ đề: ${script.topic} | Thời lượng: ${script.durationMinutes} phút`);
  lines.push('');
  if (script.objectives) {
    lines.push('MỤC TIÊU:');
    lines.push(script.objectives);
    lines.push('');
  }
  if (script.praiseAndReminder) {
    lines.push('TUYÊN DƯƠNG & NHẮC NHỞ NHẸ NHÀNG:');
    lines.push(script.praiseAndReminder);
    lines.push('');
  }
  lines.push('TIẾN TRÌNH TỔ CHỨC:');
  script.rows.forEach((row, idx) => {
    lines.push(`\n${idx + 1}. [${row.time}] ${row.activity}`);
    lines.push(`- Cách tổ chức: ${row.organization}`);
    lines.push(`- Lời dẫn của giáo viên: ${row.teacherScript}`);
    lines.push(`- Câu hỏi gợi mở: ${row.guidingQuestions}`);
  });
  if (script.preparationNotes) {
    lines.push('');
    lines.push('CHUẨN BỊ & LƯU Ý:');
    lines.push(script.preparationNotes);
  }
  if (script.references && script.references.length > 0) {
    lines.push('');
    lines.push('TÀI LIỆU THAM CHIẾU ĐÍNH KÈM:');
    script.references.forEach((ref, idx) => {
      const kindLabel = ref.kind === 'word' ? 'Word' : ref.kind === 'pdf' ? 'PDF' : 'Ảnh';
      lines.push(`${idx + 1}. [${kindLabel}] ${ref.name}`);
    });
  }
  return lines.join('\n');
};

const escapeHtml = (input: string): string =>
  String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\n/g, '<br/>');

/** Xuất file Word (.doc) chuẩn định dạng bảng tiếng Việt */
export const exportScriptToWord = (
  script: ClassMeetingScript,
  className?: string,
  teacherName?: string
): void => {
  const rowsHtml = script.rows
    .map(
      (r) => `
      <tr>
        <td style="border:1px solid #94a3b8;padding:8px;vertical-align:top;width:12%;font-weight:bold;color:#0f172a;">${escapeHtml(r.time)}</td>
        <td style="border:1px solid #94a3b8;padding:8px;vertical-align:top;width:16%;font-weight:bold;color:#065f46;">${escapeHtml(r.activity)}</td>
        <td style="border:1px solid #94a3b8;padding:8px;vertical-align:top;width:24%;">${escapeHtml(r.organization)}</td>
        <td style="border:1px solid #94a3b8;padding:8px;vertical-align:top;width:26%;font-style:italic;">${escapeHtml(r.teacherScript)}</td>
        <td style="border:1px solid #94a3b8;padding:8px;vertical-align:top;width:22%;">${escapeHtml(r.guidingQuestions)}</td>
      </tr>`
    )
    .join('');

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:w="urn:schemas-microsoft-com:office:word"
        xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8" />
      <title>${escapeHtml(script.title)}</title>
      <style>
        @page { size: A4 landscape; margin: 1.5cm; }
        body { font-family: 'Times New Roman', serif; font-size: 13pt; color: #1e293b; line-height: 1.45; }
        h1 { font-size: 16pt; text-align: center; color: #065f46; margin-bottom: 4px; text-transform: uppercase; }
        h2 { font-size: 14pt; text-align: center; margin-top: 0; margin-bottom: 12px; }
        .meta { text-align: center; font-size: 12pt; margin-bottom: 14px; color: #334155; }
        .box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 12px; margin-bottom: 12px; }
        .box-title { font-weight: bold; color: #065f46; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12pt; }
        th { border: 1px solid #64748b; background: #d1fae5; color: #064e3b; padding: 8px; text-align: left; }
      </style>
    </head>
    <body>
      <h1>KỊCH BẢN SINH HOẠT LỚP – TUẦN ${script.week}</h1>
      <h2>${escapeHtml(script.title)}</h2>
      <div class="meta">
        ${className ? `<strong>Lớp:</strong> ${escapeHtml(className)} &nbsp;|&nbsp; ` : ''}
        ${teacherName ? `<strong>GVCN:</strong> ${escapeHtml(teacherName)} &nbsp;|&nbsp; ` : ''}
        <strong>Chủ đề:</strong> ${escapeHtml(script.topic)} &nbsp;|&nbsp;
        <strong>Thời lượng:</strong> ${script.durationMinutes} phút
      </div>

      ${
        script.objectives
          ? `<div class="box"><div class="box-title">I. Mục tiêu (Hoạt động trải nghiệm 4 – Lớp học hạnh phúc)</div><div>${escapeHtml(script.objectives)}</div></div>`
          : ''
      }

      ${
        script.praiseAndReminder
          ? `<div class="box"><div class="box-title">II. Tuyên dương &amp; Nhắc nhở nhẹ nhàng</div><div>${escapeHtml(script.praiseAndReminder)}</div></div>`
          : ''
      }

      <div class="box-title" style="margin-top:12px;">III. Tiến trình tổ chức chi tiết</div>
      <table>
        <thead>
          <tr>
            <th>Thời gian</th>
            <th>Hoạt động</th>
            <th>Cách tổ chức</th>
            <th>Lời dẫn của giáo viên</th>
            <th>Câu hỏi gợi mở</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      ${
        script.preparationNotes
          ? `<div class="box" style="margin-top:12px;"><div class="box-title">IV. Chuẩn bị &amp; Lưu ý</div><div>${escapeHtml(script.preparationNotes)}</div></div>`
          : ''
      }

      ${
        script.references && script.references.length > 0
          ? `<div class="box" style="margin-top:12px;"><div class="box-title">V. Tài liệu tham chiếu đính kèm</div><div>${script.references
              .map((ref, idx) => {
                const kindLabel = ref.kind === 'word' ? 'Word' : ref.kind === 'pdf' ? 'PDF' : 'Ảnh';
                return `${idx + 1}. [${kindLabel}] ${escapeHtml(ref.name)}`;
              })
              .join('<br/>')}</div></div>`
          : ''
      }
    </body>
  </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeSlug = `Kich-ban-SHL-Tuan-${script.week}`;
  link.download = `${safeSlug}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
