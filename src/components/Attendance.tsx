import React, { useState } from 'react';
import { Student, AttendanceStatus, Team } from '../types';
import { 
  CalendarCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  XCircle, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  UserCheck,
  Calendar as CalendarIcon,
  Search,
  CheckSquare,
  Square,
  MessageSquare,
  Copy,
  Check,
  Filter,
  Users,
  Edit3,
  X
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface AttendanceProps {
  students: Student[];
  teams?: Team[];
  onUpdateAttendance: (studentId: string, date: string, status: AttendanceStatus, note?: string) => void;
  onBatchUpdateAttendance?: (studentIds: string[], date: string, status: AttendanceStatus, note?: string) => void;
  onMarkAllPresent: (date: string) => void;
  className?: string;
  teacherName?: string;
}

export const Attendance: React.FC<AttendanceProps> = ({
  students,
  teams = [],
  onUpdateAttendance,
  onBatchUpdateAttendance,
  onMarkAllPresent,
  className = 'Lớp Học',
  teacherName = 'Giáo Viên Chủ Nhiệm',
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'absent_or_late' | AttendanceStatus>('all');
  
  // Selection state for batch actions
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [batchNote, setBatchNote] = useState('');
  const [copiedReport, setCopiedReport] = useState(false);

  // Individual student note modal state
  const [editingStudent, setEditingStudent] = useState<{
    id: string;
    name: string;
    status: AttendanceStatus;
    note: string;
  } | null>(null);

  const statusConfigs: Record<AttendanceStatus, { 
    label: string; 
    shortLabel: string;
    icon: React.ReactNode; 
    color: string; 
    activeClass: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
  }> = {
    present: {
      label: 'Có mặt',
      shortLabel: 'Có mặt',
      icon: <CheckCircle2 className="w-4 h-4" />,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      activeClass: 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300',
      badgeBg: 'bg-emerald-50',
      badgeText: 'text-emerald-700',
      badgeBorder: 'border-emerald-200',
    },
    late: {
      label: 'Đến muộn',
      shortLabel: 'Muộn',
      icon: <Clock className="w-4 h-4" />,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      activeClass: 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-300',
      badgeBg: 'bg-amber-50',
      badgeText: 'text-amber-700',
      badgeBorder: 'border-amber-200',
    },
    excused: {
      label: 'Nghỉ có phép',
      shortLabel: 'Có phép',
      icon: <AlertCircle className="w-4 h-4" />,
      color: 'text-sky-700 bg-sky-50 border-sky-200',
      activeClass: 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300',
      badgeBg: 'bg-sky-50',
      badgeText: 'text-sky-700',
      badgeBorder: 'border-sky-200',
    },
    unexcused: {
      label: 'Nghỉ không phép',
      shortLabel: 'Không phép',
      icon: <XCircle className="w-4 h-4" />,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      activeClass: 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-300',
      badgeBg: 'bg-rose-50',
      badgeText: 'text-rose-700',
      badgeBorder: 'border-rose-200',
    },
  };

  const quickReasonPresets = [
    '🌡️ Bị sốt / Ốm',
    '🏥 Đi khám bệnh',
    '🚗 Việc gia đình',
    '🌧️ Mưa to / Kẹt xe',
    '⏰ Ngủ quên',
    '📞 Phụ huynh gọi xin phép'
  ];

  // Helper to toggle single student selection
  const toggleStudentSelection = (id: string) => {
    playSound('pop');
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Helper to toggle select all visible students
  const toggleSelectAll = () => {
    playSound('pop');
    if (selectedStudentIds.length === filteredStudents.length && filteredStudents.length > 0) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(filteredStudents.map((s) => s.id));
    }
  };

  // Helper to select all students of a team
  const selectTeamStudents = (teamId: number) => {
    playSound('pop');
    const teamStudentIds = students.filter((s) => s.teamId === teamId).map((s) => s.id);
    const allSelected = teamStudentIds.every((id) => selectedStudentIds.includes(id));
    if (allSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !teamStudentIds.includes(id)));
    } else {
      setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...teamStudentIds])));
    }
  };

  // Batch apply status
  const handleApplyBatchStatus = (status: AttendanceStatus) => {
    if (selectedStudentIds.length === 0) return;
    playSound(status === 'present' ? 'victory' : 'pop');

    if (onBatchUpdateAttendance) {
      onBatchUpdateAttendance(selectedStudentIds, selectedDate, status, batchNote);
    } else {
      selectedStudentIds.forEach((id) => {
        onUpdateAttendance(id, selectedDate, status, batchNote);
      });
    }

    // Reset batch form
    setSelectedStudentIds([]);
    setBatchNote('');
  };

  // 1-touch all present
  const handleMarkAll = () => {
    playSound('victory');
    onMarkAllPresent(selectedDate);
    setSelectedStudentIds([]);
  };

  // Shift date
  const shiftDate = (days: number) => {
    playSound('pop');
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
    setSelectedStudentIds([]);
  };

  // Status counts (Mặc định không có là 'present')
  const getStudentStatus = (s: Student): AttendanceStatus => {
    return s.attendanceHistory?.[selectedDate] || 'present';
  };

  const getStudentNote = (s: Student): string => {
    return s.attendanceNotes?.[selectedDate] || '';
  };

  const presentCount = students.filter((s) => getStudentStatus(s) === 'present').length;
  const lateCount = students.filter((s) => getStudentStatus(s) === 'late').length;
  const excusedCount = students.filter((s) => getStudentStatus(s) === 'excused').length;
  const unexcusedCount = students.filter((s) => getStudentStatus(s) === 'unexcused').length;

  // Filter students
  const filteredStudents = students.filter((s) => {
    // Search
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Team
    const matchesTeam = selectedTeamFilter === 'all' || s.teamId === selectedTeamFilter;

    // Status filter
    const status = getStudentStatus(s);
    let matchesStatus = true;
    if (statusFilter === 'absent_or_late') {
      matchesStatus = status !== 'present';
    } else if (statusFilter !== 'all') {
      matchesStatus = status === statusFilter;
    }

    return matchesSearch && matchesTeam && matchesStatus;
  });

  // Copy Zalo attendance report to clipboard
  const handleCopyZaloReport = () => {
    playSound('tick');
    const dateFormatted = new Date(selectedDate).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    const absentExcused = students.filter((s) => getStudentStatus(s) === 'excused');
    const absentUnexcused = students.filter((s) => getStudentStatus(s) === 'unexcused');
    const late = students.filter((s) => getStudentStatus(s) === 'late');

    let report = `🌻 BÁO CÁO CHUYÊN CẦN ${className.toUpperCase()} - Ngày ${dateFormatted}\n`;
    report += `👩‍🏫 GVCN: ${teacherName}\n`;
    report += `📊 Sĩ số: ${presentCount}/${students.length} (Có mặt: ${presentCount})\n`;
    
    if (absentExcused.length > 0) {
      report += `🔵 Nghỉ có phép (${absentExcused.length}): ` + 
        absentExcused.map(s => `${s.name}${getStudentNote(s) ? ` [${getStudentNote(s)}]` : ''}`).join(', ') + '\n';
    } else {
      report += `🔵 Nghỉ có phép: 0\n`;
    }

    if (late.length > 0) {
      report += `🟡 Đến muộn (${late.length}): ` + 
        late.map(s => `${s.name}${getStudentNote(s) ? ` [${getStudentNote(s)}]` : ''}`).join(', ') + '\n';
    } else {
      report += `🟡 Đến muộn: 0\n`;
    }

    if (absentUnexcused.length > 0) {
      report += `🔴 Nghỉ không phép (${absentUnexcused.length}): ` + 
        absentUnexcused.map(s => `${s.name}${getStudentNote(s) ? ` [${getStudentNote(s)}]` : ''}`).join(', ') + '\n';
    } else {
      report += `🔴 Nghỉ không phép: 0\n`;
    }

    report += `🌱 Chúc các con một ngày học tập nhiều niềm vui và chăm ngoan!`;

    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  // Generate list of days for current month matrix
  const yearMonth = selectedDate.substring(0, 7);
  const monthDays = Array.from({ length: 15 }, (_, i) => {
    const day = (i + 1).toString().padStart(2, '0');
    return `${yearMonth}-${day}`;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-sky-500 via-teal-500 to-[#4EBA96] rounded-3xl p-5 sm:p-7 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none -mr-20 -mt-20"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-sky-100 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nhật Ký Chuyên Cần {className} • Mặc Định Có Mặt</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Điểm Danh Nhanh & Ghi Chú Chuyên Cần
            </h2>
            <p className="text-xs text-sky-50 mt-0.5 max-w-xl">
              Chỉ cần tích chọn những bạn <strong>nghỉ có phép</strong>, <strong>nghỉ không phép</strong> hoặc <strong>đến muộn</strong>. Các bạn còn lại mặc định là <strong>Có mặt</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick 1-touch all present button */}
            <button
              id="mark-all-present-btn"
              type="button"
              onClick={handleMarkAll}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs sm:text-sm font-black rounded-2xl shadow-lg transition-all cursor-pointer transform active:scale-95 shrink-0"
              title="Đặt toàn bộ học sinh về trạng thái Có Mặt"
            >
              <UserCheck className="w-4 h-4 text-amber-900" />
              <span>CẢ LỚP CÙNG ĐI HỌC (1 CHẠM)</span>
            </button>

            {/* Copy Zalo Report Button */}
            <button
              type="button"
              onClick={handleCopyZaloReport}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold rounded-2xl transition-all cursor-pointer shrink-0"
              title="Sao chép tin nhắn báo cáo sĩ số gửi nhóm Zalo hoặc Ban Giám Hiệu"
            >
              {copiedReport ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span className="text-emerald-200">Đã Sao Chép!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Báo Cáo Zalo</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Date Controls & View Switcher */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Date Selector with previous/next */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftDate(-1)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Ngày trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 bg-sky-50 px-3.5 py-2 rounded-2xl border border-sky-200">
            <CalendarIcon className="w-4 h-4 text-sky-600" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) {
                  playSound('pop');
                  setSelectedDate(e.target.value);
                  setSelectedStudentIds([]);
                }
              }}
              className="bg-transparent text-xs font-black text-slate-800 outline-none cursor-pointer"
            />
          </div>

          <button
            onClick={() => shiftDate(1)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Ngày sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              playSound('pop');
              setSelectedDate(new Date().toISOString().split('T')[0]);
              setSelectedStudentIds([]);
            }}
            className="px-3 py-2 text-xs font-bold text-[#4EBA96] hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer"
          >
            Hôm nay
          </button>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => { playSound('pop'); setViewMode('daily'); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'daily'
                ? 'bg-white text-slate-800 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            📋 Điểm Danh Ngày
          </button>
          <button
            type="button"
            onClick={() => { playSound('pop'); setViewMode('monthly'); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'monthly'
                ? 'bg-white text-slate-800 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            📊 Lưới Màu Tổng Kết Tháng
          </button>
        </div>
      </div>

      {/* 3. Daily Stats Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'present' ? 'all' : 'present')}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            statusFilter === 'present' 
              ? 'bg-emerald-100 border-emerald-400 ring-2 ring-emerald-300' 
              : 'bg-emerald-50/80 hover:bg-emerald-100/60 border-emerald-200'
          } flex items-center gap-3`}
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-emerald-800">{presentCount} bạn</div>
            <div className="text-[11px] font-bold text-emerald-700">Có mặt (Mặc định)</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'late' ? 'all' : 'late')}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            statusFilter === 'late' 
              ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-300' 
              : 'bg-amber-50/80 hover:bg-amber-100/60 border-amber-200'
          } flex items-center gap-3`}
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-amber-800">{lateCount} bạn</div>
            <div className="text-[11px] font-bold text-amber-700">Đến lớp muộn</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'excused' ? 'all' : 'excused')}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            statusFilter === 'excused' 
              ? 'bg-sky-100 border-sky-400 ring-2 ring-sky-300' 
              : 'bg-sky-50/80 hover:bg-sky-100/60 border-sky-200'
          } flex items-center gap-3`}
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center font-bold shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-sky-800">{excusedCount} bạn</div>
            <div className="text-[11px] font-bold text-sky-700">Nghỉ có đơn phép</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'unexcused' ? 'all' : 'unexcused')}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            statusFilter === 'unexcused' 
              ? 'bg-rose-100 border-rose-400 ring-2 ring-rose-300' 
              : 'bg-rose-50/80 hover:bg-rose-100/60 border-rose-200'
          } flex items-center gap-3`}
        >
          <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-rose-800">{unexcusedCount} bạn</div>
            <div className="text-[11px] font-bold text-rose-700">Nghỉ không phép</div>
          </div>
        </button>
      </div>

      {/* 4. VIEW 1: DAILY ATTENDANCE WITH SELECTION & BATCH ACTION */}
      {viewMode === 'daily' && (
        <div className="space-y-4">
          {/* Search & Team Filter Toolbar */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm học sinh theo tên hoặc mã..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Team Quick Selection Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              <button
                type="button"
                onClick={() => setSelectedTeamFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-all ${
                  selectedTeamFilter === 'all'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất Cả Tổ
              </button>

              {[1, 2, 3, 4].map((tId) => {
                const team = teams.find((t) => t.id === tId);
                const isFilterActive = selectedTeamFilter === tId;
                return (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setSelectedTeamFilter(tId)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-all flex items-center gap-1 ${
                      isFilterActive
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    <span>{team?.mascot || '🌱'}</span>
                    <span>Tổ {tId}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Selection Helper Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSelectAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl cursor-pointer shadow-xs"
              >
                {selectedStudentIds.length === filteredStudents.length && filteredStudents.length > 0 ? (
                  <>
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                    <span>Bỏ chọn tất cả</span>
                  </>
                ) : (
                  <>
                    <Square className="w-4 h-4 text-slate-400" />
                    <span>Chọn tất cả ({filteredStudents.length})</span>
                  </>
                )}
              </button>

              {selectedTeamFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => selectTeamStudents(selectedTeamFilter as number)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Chọn toàn bộ Tổ {selectedTeamFilter}</span>
                </button>
              )}
            </div>

            <div className="text-xs text-slate-500 font-bold">
              {selectedStudentIds.length > 0 ? (
                <span className="text-emerald-700 font-extrabold">
                  Đã chọn {selectedStudentIds.length}/{students.length} học sinh
                </span>
              ) : (
                <span>Nhấp vào học sinh để chọn và ghi chú vắng/muộn</span>
              )}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* FLOATING / STICKY BATCH ATTENDANCE ACTION BAR (WHEN STUDENTS ARE SELECTED) */}
          {/* ========================================================================= */}
          {selectedStudentIds.length > 0 && (
            <div className="sticky top-20 z-30 bg-white rounded-3xl p-4 sm:p-5 border-2 border-emerald-500/40 shadow-2xl space-y-3 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm">
                    {selectedStudentIds.length}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                      Ghi nhận chuyên cần cho {selectedStudentIds.length} học sinh đã chọn
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Chọn lý do (hoặc nhập ghi chú) rồi bấm trạng thái tương ứng:
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStudentIds([])}
                  className="self-end sm:self-auto text-xs font-bold text-slate-500 hover:text-slate-800 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Hủy chọn ✕
                </button>
              </div>

              {/* Quick Note Presets & Custom Input */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-400">Lý do nhanh:</span>
                  {quickReasonPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        playSound('pop');
                        setBatchNote(preset);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        batchNote === preset
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Nhập ghi chú chi tiết (ví dụ: Mẹ nhắn tin xin nghỉ 1 ngày vì bị đau bụng, đã gửi đơn...)"
                    value={batchNote}
                    onChange={(e) => setBatchNote(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                  {batchNote && (
                    <button
                      onClick={() => setBatchNote('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* 4 Action Buttons for Selected Students */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {/* 1. Nghỉ có phép */}
                <button
                  type="button"
                  onClick={() => handleApplyBatchStatus('excused')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-black text-xs rounded-2xl shadow-md transition-all cursor-pointer transform active:scale-95"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>NGHỈ CÓ PHÉP</span>
                </button>

                {/* 2. Nghỉ không phép */}
                <button
                  type="button"
                  onClick={() => handleApplyBatchStatus('unexcused')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-2xl shadow-md transition-all cursor-pointer transform active:scale-95"
                >
                  <XCircle className="w-4 h-4" />
                  <span>NGHỈ KHÔNG PHÉP</span>
                </button>

                {/* 3. Đến muộn */}
                <button
                  type="button"
                  onClick={() => handleApplyBatchStatus('late')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-amber-500 hover:bg-amber-400 text-white font-black text-xs rounded-2xl shadow-md transition-all cursor-pointer transform active:scale-95"
                >
                  <Clock className="w-4 h-4" />
                  <span>ĐẾN LỚP MUỘN</span>
                </button>

                {/* 4. Đặt lại: Có mặt */}
                <button
                  type="button"
                  onClick={() => handleApplyBatchStatus('present')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-2xl shadow-md transition-all cursor-pointer transform active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ĐẶT LẠI CÓ MẶT</span>
                </button>
              </div>
            </div>
          )}

          {/* Student Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredStudents.map((student) => {
              const currentStatus = getStudentStatus(student);
              const currentNote = getStudentNote(student);
              const isSelected = selectedStudentIds.includes(student.id);
              const cfg = statusConfigs[currentStatus];

              return (
                <div
                  key={student.id}
                  onClick={() => toggleStudentSelection(student.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-emerald-50/60 border-emerald-500 shadow-md ring-2 ring-emerald-300'
                      : currentStatus !== 'present'
                      ? `${cfg.badgeBg} ${cfg.badgeBorder} border-2`
                      : 'bg-white border-slate-200/80 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  {/* Top Row: Checkbox, Avatar, Name & Team */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 overflow-hidden">
                      {/* Checkbox */}
                      <div className="shrink-0 text-slate-400">
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5 hover:text-slate-600" />
                        )}
                      </div>

                      <img 
                        src={student.avatar} 
                        alt={student.name} 
                        className="w-10 h-10 rounded-xl bg-slate-50 p-0.5 border shrink-0" 
                      />

                      <div className="overflow-hidden">
                        <div className="text-xs font-extrabold text-slate-800 truncate flex items-center gap-1.5">
                          <span>{student.name}</span>
                          {currentStatus !== 'present' && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${cfg.badgeBg} ${cfg.badgeText} ${cfg.badgeBorder}`}>
                              {cfg.shortLabel}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate flex items-center gap-2 mt-0.5">
                          <span>Tổ {student.teamId}</span>
                          <span>•</span>
                          <span>{student.role}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge & Individual Edit */}
                    <div className="flex items-center gap-1 shrink-0">
                      {currentStatus === 'present' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Có mặt</span>
                        </span>
                      ) : (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold ${cfg.badgeBg} ${cfg.badgeText} ${cfg.badgeBorder} border`}>
                          {cfg.icon}
                          <span>{cfg.label}</span>
                        </span>
                      )}

                      {/* Individual Note edit button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playSound('pop');
                          setEditingStudent({
                            id: student.id,
                            name: student.name,
                            status: currentStatus,
                            note: currentNote
                          });
                        }}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="Chỉnh sửa chi tiết & ghi chú riêng"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Note Display (if any) */}
                  {currentNote && (
                    <div className="text-[11px] font-medium text-slate-600 bg-white/80 px-2.5 py-1.5 rounded-xl border border-slate-200/60 flex items-center gap-1.5">
                      <MessageSquare className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate italic">Ghi chú: {currentNote}</span>
                    </div>
                  )}

                  {/* Individual Quick 4 Status Toggle Chips (Doesn't require bulk select) */}
                  <div className="grid grid-cols-4 gap-1 pt-1 border-t border-slate-100/80">
                    {(['present', 'late', 'excused', 'unexcused'] as AttendanceStatus[]).map((st) => {
                      const isActive = currentStatus === st;
                      const c = statusConfigs[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playSound('pop');
                            onUpdateAttendance(student.id, selectedDate, st, currentNote);
                          }}
                          className={`py-1 px-1 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-0.5 cursor-pointer ${
                            isActive
                              ? c.activeClass
                              : 'bg-slate-100/70 hover:bg-slate-200/70 text-slate-600'
                          }`}
                        >
                          <span className="truncate">{c.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredStudents.length === 0 && (
            <div className="bg-white rounded-3xl p-8 border border-slate-100 text-center text-slate-400">
              Không tìm thấy học sinh nào phù hợp với bộ lọc.
            </div>
          )}
        </div>
      )}

      {/* 5. VIEW 2: MONTHLY COLOR HEAT MATRIX */}
      {viewMode === 'monthly' && (
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm overflow-x-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="text-sm font-black text-slate-800">
              Bảng Lưới Màu Chuyên Cần Tháng {yearMonth}
            </h3>
            <div className="flex items-center gap-3 text-[11px] font-bold text-slate-600">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Có mặt</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Muộn</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-sky-500 inline-block" /> Có phép</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-rose-500 inline-block" /> Vắng</span>
            </div>
          </div>

          <table className="w-full text-xs text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 px-3 font-extrabold w-48">Học Sinh</th>
                {monthDays.map((d) => (
                  <th key={d} className="py-2 px-1 text-center font-bold text-[10px]">
                    {d.split('-')[2]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-bold text-slate-800 flex items-center gap-2">
                    <img src={s.avatar} alt={s.name} className="w-6 h-6 rounded-md bg-white border" />
                    <span className="truncate">{s.name}</span>
                  </td>
                  {monthDays.map((d) => {
                    const st = s.attendanceHistory?.[d] || 'present';
                    const colorDot = {
                      present: 'bg-emerald-500',
                      late: 'bg-amber-500',
                      excused: 'bg-sky-500',
                      unexcused: 'bg-rose-500',
                    }[st];

                    const note = s.attendanceNotes?.[d];

                    return (
                      <td key={d} className="py-2 px-1 text-center">
                        <span
                          className={`w-3.5 h-3.5 rounded-full inline-block ${colorDot} shadow-xs`}
                          title={`${s.name} ngày ${d}: ${statusConfigs[st]?.label}${note ? ` (${note})` : ''}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. INDIVIDUAL STUDENT EDIT MODAL */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-emerald-600" />
                <span>Ghi Nhận Chuyên Cần: {editingStudent.name}</span>
              </h3>
              <button
                onClick={() => setEditingStudent(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Trạng thái ngày {selectedDate}:</label>
              <div className="grid grid-cols-2 gap-2">
                {(['present', 'late', 'excused', 'unexcused'] as AttendanceStatus[]).map((st) => {
                  const cfg = statusConfigs[st];
                  const isSelected = editingStudent.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEditingStudent({ ...editingStudent, status: st })}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? `${cfg.activeClass} border-transparent`
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {cfg.icon}
                      <span>{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Gợi ý lý do nhanh:</label>
              <div className="flex flex-wrap gap-1.5">
                {quickReasonPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setEditingStudent({ ...editingStudent, note: preset })}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Note text field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Ghi chú chi tiết:</label>
              <textarea
                rows={2}
                value={editingStudent.note}
                onChange={(e) => setEditingStudent({ ...editingStudent, note: e.target.value })}
                placeholder="Nhập lý do vắng/muộn hoặc lưu ý của phụ huynh..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  onUpdateAttendance(
                    editingStudent.id,
                    selectedDate,
                    editingStudent.status,
                    editingStudent.note
                  );
                  setEditingStudent(null);
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl shadow-md cursor-pointer"
              >
                Lưu Thay Đổi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
