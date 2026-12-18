import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { ClipboardList, Copy, Check, FileSpreadsheet, Link2, MessageCircleHeart, Info } from 'lucide-react';
import { Student, Team, PointLog } from '../types';
import { buildParentLink, isSheetsReady } from '../utils/sheetsApi';
import { playSound } from '../utils/audio';

interface WeeklyReportProps {
  students: Student[];
  teams: Team[];
  className: string;
  teacherName: string;
  onOpenGoogleSheets: () => void;
}

type PeriodKey = 'this-week' | 'last-week' | 'this-month' | 'last-month' | 'custom';

const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toVN = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

/** Đọc thời gian ghi điểm: "dd/MM/yyyy HH:mm", "d/M/yyyy" hoặc ISO → "yyyy-MM-dd" */
export const logDay = (timestamp: string): string => {
  const s = String(timestamp || '');
  const m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
  const t = Date.parse(s);
  return isNaN(t) ? '' : toISO(new Date(t));
};

const periodRange = (key: PeriodKey, customFrom: string, customTo: string): { from: string; to: string; label: string } => {
  const now = new Date();
  if (key === 'this-week' || key === 'last-week') {
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) - (key === 'last-week' ? 7 : 0));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const from = toISO(monday);
    const to = toISO(sunday);
    return { from, to, label: `${key === 'this-week' ? 'tuần này' : 'tuần trước'} (${toVN(from).slice(0, 5)} – ${toVN(to).slice(0, 5)})` };
  }
  if (key === 'this-month' || key === 'last-month') {
    const first = new Date(now.getFullYear(), now.getMonth() - (key === 'last-month' ? 1 : 0), 1);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
    return { from: toISO(first), to: toISO(last), label: `tháng ${first.getMonth() + 1}/${first.getFullYear()}` };
  }
  const from = customFrom || toISO(now);
  const to = customTo || from;
  return { from, to, label: `khoảng thời gian từ ${toVN(from)} đến ${toVN(to)}` };
};

const isRedeem = (l: PointLog) => l.reason?.startsWith('Đổi quà');
const isReset = (l: PointLog) => l.icon === '🔄' && Number(l.points) === 0;

interface Row {
  student: Student;
  teamName: string;
  plus: number;
  minus: number;
  goodCount: number;
  topDeed: string;
  topReminder: string;
  reminderCount: number;
  redeemed: number;
  present: number;
  late: number;
  excused: number;
  unexcused: number;
  days: number;
  lastNote: string;
}

const mostFrequent = (items: string[]) => {
  const count: Record<string, number> = {};
  items.forEach((x) => (count[x] = (count[x] || 0) + 1));
  let best = '';
  let n = 0;
  Object.entries(count).forEach(([k, v]) => {
    if (v > n) {
      best = k;
      n = v;
    }
  });
  return { item: best, count: n };
};

const cleanReason = (r: string) => r.replace(/\s*\([+-]?\d+\s*(sao)?\)\s*$/i, '').trim();

export const buildParentMessage = (r: Row, periodLabel: string, teacherName: string, className: string, link: string) => {
  const name = r.student.name;
  const lines: string[] = [];
  lines.push(`Kính gửi Ba Mẹ em ${name}${className ? ` (${className})` : ''},`);
  lines.push(`Cô xin gửi tình hình của con trong ${periodLabel}:`);
  if (r.days > 0) {
    const extra = [
      r.late ? `đi muộn ${r.late}` : '',
      r.excused ? `nghỉ có phép ${r.excused}` : '',
      r.unexcused ? `nghỉ không phép ${r.unexcused}` : '',
    ].filter(Boolean);
    lines.push(`• Chuyên cần: có mặt ${r.present + r.late}/${r.days} buổi${extra.length ? ` (${extra.join(', ')})` : ''}.`);
  }
  if (r.goodCount > 0) {
    lines.push(`• Thi đua: con được +${r.plus} sao từ ${r.goodCount} việc tốt${r.topDeed ? `, nổi bật nhất là "${r.topDeed}"` : ''}.`);
  } else {
    lines.push('• Thi đua: thời gian này con chưa có nhiều dịp được ghi nhận, cô mong con mạnh dạn tham gia các hoạt động hơn.');
  }
  if (r.reminderCount > 0 && r.topReminder) {
    lines.push(`• Con cần cố gắng thêm: "${r.topReminder}".`);
  }
  if (r.lastNote) lines.push(`• Lời nhắn của cô: "${r.lastNote}"`);
  if (r.reminderCount === 0 && r.goodCount >= 3) {
    lines.push('Con rất chăm ngoan, cô rất vui. Ba Mẹ nhớ khen con nhé!');
  } else if (r.reminderCount > 0) {
    lines.push('Cô tin con sẽ tiến bộ hơn. Mong Ba Mẹ cùng trò chuyện, động viên con ở nhà.');
  } else {
    lines.push('Cô cảm ơn Ba Mẹ đã luôn đồng hành cùng con.');
  }
  if (link) lines.push(`Xem chi tiết tại cổng phụ huynh: ${link} – mã tra cứu của con: ${r.student.secretCode}`);
  if (teacherName) lines.push(`GVCN ${teacherName}`);
  return lines.join('\n');
};

export const WeeklyReport: React.FC<WeeklyReportProps> = ({ students, teams, className, teacherName, onOpenGoogleSheets }) => {
  const [period, setPeriod] = useState<PeriodKey>('this-week');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [preview, setPreview] = useState<Row | null>(null);

  const range = periodRange(period, customFrom, customTo);
  const parentLink = isSheetsReady() ? buildParentLink(className, teacherName) : '';

  const rows: Row[] = useMemo(() => {
    const inRange = (day: string) => day >= range.from && day <= range.to;
    return [...students]
      .sort((a, b) => a.teamId - b.teamId || a.name.localeCompare(b.name, 'vi'))
      .map((s) => {
        const logs = (s.logs || []).filter((l) => inRange(logDay(l.timestamp)) && !isReset(l));
        const pointLogs = logs.filter((l) => !isRedeem(l));
        const good = pointLogs.filter((l) => l.points > 0);
        const bad = pointLogs.filter((l) => l.points < 0);
        const att = Object.entries(s.attendanceHistory || {}).filter(([d]) => inRange(d));
        const notes = (s.notes || []).filter((n) => inRange(logDay(n.date) || n.date));
        const top = mostFrequent(good.map((l) => cleanReason(l.reason)));
        const topBad = mostFrequent(bad.map((l) => cleanReason(l.reason)));
        return {
          student: s,
          teamName: teams.find((t) => t.id === s.teamId)?.name || `Tổ ${s.teamId}`,
          plus: good.reduce((a, l) => a + l.points, 0),
          minus: bad.reduce((a, l) => a + l.points, 0),
          goodCount: good.length,
          topDeed: top.item,
          topReminder: topBad.item,
          reminderCount: bad.length,
          redeemed: logs.filter(isRedeem).length,
          present: att.filter(([, v]) => v === 'present').length,
          late: att.filter(([, v]) => v === 'late').length,
          excused: att.filter(([, v]) => v === 'excused').length,
          unexcused: att.filter(([, v]) => v === 'unexcused').length,
          days: att.length,
          lastNote: notes[0]?.content || '',
        };
      });
  }, [students, teams, range.from, range.to]);

  const teamSummary = teams.map((t) => {
    const members = rows.filter((r) => r.student.teamId === t.id);
    return {
      team: t,
      members: members.length,
      plus: members.reduce((a, r) => a + r.plus, 0),
      good: members.reduce((a, r) => a + r.goodCount, 0),
      fullAttendance: members.filter((r) => r.days > 0 && r.excused + r.unexcused === 0).length,
    };
  });

  const classPlus = rows.reduce((a, r) => a + r.plus, 0);
  const classGood = rows.reduce((a, r) => a + r.goodCount, 0);
  const noRecord = rows.filter((r) => r.goodCount === 0).length;

  const copyMessage = (r: Row) => {
    navigator.clipboard.writeText(buildParentMessage(r, range.label, teacherName, className, parentLink));
    playSound('pop');
    setCopiedId(r.student.id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const exportExcel = () => {
    const data = rows.map((r) => ({
      'Họ tên': r.student.name,
      'Tổ': r.teamName,
      'Số việc tốt': r.goodCount,
      'Sao cộng': r.plus,
      'Lượt nhắc nhở': r.reminderCount,
      'Sao trừ': r.minus,
      'Việc tốt nổi bật': r.topDeed,
      'Có mặt': r.present,
      'Đi muộn': r.late,
      'Nghỉ có phép': r.excused,
      'Nghỉ không phép': r.unexcused,
      'Lượt đổi quà': r.redeemed,
      'Tin nhắn gửi phụ huynh': buildParentMessage(r, range.label, teacherName, className, parentLink),
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = [{ wch: 24 }, { wch: 8 }, { wch: 10 }, { wch: 9 }, { wch: 12 }, { wch: 8 }, { wch: 28 }, { wch: 8 }, { wch: 8 }, { wch: 11 }, { wch: 14 }, { wch: 11 }, { wch: 80 }];
    const wsTeam = XLSX.utils.json_to_sheet(
      teamSummary.map((t) => ({ 'Tổ': t.team.name, 'Sĩ số': t.members, 'Số việc tốt': t.good, 'Sao cộng': t.plus, 'Số em đi học đầy đủ': t.fullAttendance }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Tong ket hoc sinh');
    XLSX.utils.book_append_sheet(wb, wsTeam, 'Tong ket to');
    XLSX.writeFile(wb, `Tong ket ${className || 'lop'} ${range.from} den ${range.to}.xlsx`.replace(/[\\/:*?"<>|]/g, '-'));
    playSound('victory');
  };

  const periods: { key: PeriodKey; label: string }[] = [
    { key: 'this-week', label: 'Tuần này' },
    { key: 'last-week', label: 'Tuần trước' },
    { key: 'this-month', label: 'Tháng này' },
    { key: 'last-month', label: 'Tháng trước' },
    { key: 'custom', label: 'Tùy chọn' },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        <div className="flex items-center gap-2 text-xs font-bold bg-white/20 w-fit px-3 py-1 rounded-full mb-2">
          <ClipboardList className="w-3.5 h-3.5" /> Tổng kết thi đua & chuyên cần
        </div>
        <h2 className="text-xl sm:text-2xl font-black">Tổng Kết {range.label.replace('khoảng thời gian ', '')}</h2>
        <p className="text-xs text-pink-50 mt-1">
          Cả lớp có {classGood} việc tốt được ghi nhận (+{classPlus} sao). Bảng xếp theo tổ và tên, không xếp hạng học sinh.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center gap-2">
        {periods.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              period === p.key ? 'bg-pink-500 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {p.label}
          </button>
        ))}
        {period === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="px-2 py-1.5 border border-slate-200 rounded-lg" />
            <span>đến</span>
            <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="px-2 py-1.5 border border-slate-200 rounded-lg" />
          </div>
        )}
        <div className="flex-1" />
        <button onClick={exportExcel} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5">
          <FileSpreadsheet className="w-4 h-4" /> Xuất Excel
        </button>
      </div>

      {!isSheetsReady() && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Dữ liệu hiện chỉ lưu trên máy này. Để phụ huynh tự xem trên điện thoại và để dữ liệu không bị mất khi đổi máy,{' '}
            <button onClick={onOpenGoogleSheets} className="font-black underline">kết nối Google Sheets</button>.
          </span>
        </div>
      )}
      {parentLink && (
        <div className="p-3.5 rounded-2xl bg-pink-50 border border-pink-200 text-xs text-pink-950 flex flex-wrap items-center gap-2">
          <Link2 className="w-4 h-4 text-pink-500" />
          <span className="font-bold">Link cổng phụ huynh:</span>
          <code className="truncate max-w-[50vw]">{parentLink}</code>
          <button
            onClick={() => {
              navigator.clipboard.writeText(parentLink);
              setCopiedId('__link');
              setTimeout(() => setCopiedId(''), 2000);
            }}
            className="px-2.5 py-1 rounded-lg bg-pink-500 text-white font-bold"
          >
            {copiedId === '__link' ? 'Đã chép' : 'Sao chép'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {teamSummary.map((t) => (
          <div key={t.team.id} className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm">
            <div className="text-sm font-black text-slate-800">
              {t.team.mascot} {t.team.name}
            </div>
            <div className="text-xs text-slate-600 mt-1 space-y-0.5">
              <div>{t.good} việc tốt • +{t.plus} sao</div>
              <div>{t.fullAttendance}/{t.members} em đi học đầy đủ</div>
            </div>
          </div>
        ))}
      </div>

      {noRecord > 0 && (
        <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          💡 Có {noRecord} em chưa có việc tốt nào được ghi nhận trong khoảng thời gian này. Cô có thể tạo cơ hội cho các em ở tiết sinh hoạt lớp tới.
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left p-3 font-black">Học sinh</th>
              <th className="p-3 font-black">Tổ</th>
              <th className="p-3 font-black">Việc tốt</th>
              <th className="p-3 font-black">Nhắc nhở</th>
              <th className="p-3 font-black">Chuyên cần</th>
              <th className="text-left p-3 font-black">Nổi bật</th>
              <th className="p-3 font-black">Gửi phụ huynh</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.student.id} className="border-t border-slate-100 hover:bg-pink-50/30">
                <td className="p-3 font-bold text-slate-800 whitespace-nowrap">{r.student.name}</td>
                <td className="p-3 text-center">{r.teamName}</td>
                <td className="p-3 text-center text-emerald-700 font-bold">
                  {r.goodCount} <span className="text-slate-400 font-normal">(+{r.plus})</span>
                </td>
                <td className="p-3 text-center text-rose-600">{r.reminderCount || '–'}</td>
                <td className="p-3 text-center whitespace-nowrap">
                  {r.days === 0 ? (
                    <span className="text-slate-400">chưa có</span>
                  ) : (
                    <>
                      {r.present + r.late}/{r.days}
                      {r.unexcused > 0 && <span className="ml-1 text-rose-600 font-bold">KP:{r.unexcused}</span>}
                    </>
                  )}
                </td>
                <td className="p-3 text-slate-600 max-w-[220px] truncate">{r.topDeed || '–'}</td>
                <td className="p-3 text-center whitespace-nowrap">
                  <button onClick={() => setPreview(r)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold mr-1">
                    Xem
                  </button>
                  <button
                    onClick={() => copyMessage(r)}
                    className="px-2.5 py-1 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-bold inline-flex items-center gap-1"
                  >
                    {copiedId === r.student.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedId === r.student.id ? 'Đã chép' : 'Chép tin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
        <MessageCircleHeart className="w-3.5 h-3.5 text-pink-400 shrink-0" />
        Tin nhắn có kèm mã tra cứu riêng của con, vì vậy cô gửi riêng cho từng phụ huynh qua Zalo, không gửi lên nhóm chung của lớp.
      </p>

      {preview && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div className="bg-white rounded-3xl p-5 max-w-lg w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-black text-slate-800 mb-2">Tin nhắn gửi Ba Mẹ em {preview.student.name}</h3>
            <pre className="whitespace-pre-wrap text-xs bg-pink-50 border border-pink-100 rounded-2xl p-3 text-slate-800 font-sans leading-relaxed">
              {buildParentMessage(preview, range.label, teacherName, className, parentLink)}
            </pre>
            <div className="flex justify-end gap-2 mt-3">
              <button onClick={() => setPreview(null)} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold">
                Đóng
              </button>
              <button onClick={() => copyMessage(preview)} className="px-3 py-2 rounded-xl bg-pink-500 text-white text-xs font-bold">
                {copiedId === preview.student.id ? 'Đã chép!' : 'Sao chép tin nhắn'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
