import React, { useState } from 'react';
import { lookupStudentOnline } from '../utils/sheetsApi';
import { Student, Team } from '../types';
import { 
  HeartHandshake, 
  X, 
  KeyRound, 
  Star, 
  Sparkles, 
  CheckCircle2, 
  CalendarCheck, 
  MessageSquare, 
  Award, 
  Clock, 
  Gift,
  Heart,
  ArrowRight,
  ShieldCheck,
  Printer
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface ParentPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  teams: Team[];
  teacherName: string;
  className: string;
  classLogo?: string;
  /** Có địa chỉ máy chủ: tra cứu trên Google Sheets thay vì dữ liệu trên máy */
  apiUrl?: string;
  /** Trang riêng cho phụ huynh (mở từ link), không có nút đóng */
  standalone?: boolean;
}

export const ParentPortalModal: React.FC<ParentPortalModalProps> = ({
  isOpen,
  onClose,
  students,
  teams,
  teacherName,
  className,
  classLogo,
  apiUrl,
  standalone = false,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [searchedStudent, setSearchedStudent] = useState<Student | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (!pinInput.trim()) {
      setErrorMessage('Vui lòng nhập mã bí mật 5 chữ số của con.');
      return;
    }

    if (apiUrl) {
      setLoading(true);
      try {
        const res = await lookupStudentOnline(pinInput.trim(), apiUrl);
        if (res.status === 'success' && res.student) {
          playSound('victory');
          setSearchedStudent(res.student);
        } else {
          playSound('weed');
          setSearchedStudent(null);
          setErrorMessage(res.message || 'Không tìm thấy học sinh với mã này.');
        }
      } catch {
        setErrorMessage('Không kết nối được máy chủ. Ba Mẹ vui lòng kiểm tra mạng và thử lại.');
      } finally {
        setLoading(false);
      }
      return;
    }

    const found = students.find((s) => s.secretCode === pinInput.trim());
    if (found) {
      playSound('victory');
      setSearchedStudent(found);
      setErrorMessage('');
    } else {
      playSound('weed');
      setErrorMessage('Không tìm thấy học sinh với mã bí mật này. Ba Mẹ vui lòng kiểm tra lại mã PIN do cô giáo cung cấp.');
    }
  };


  const team = searchedStudent
    ? teams.find((t) => t.id === searchedStudent.teamId) || { name: `Tổ ${searchedStudent.teamId}`, mascot: '🌱' }
    : null;

  const attendanceLabel = (status: string) =>
    status === 'present' ? '✅ Có mặt' : status === 'late' ? '⏰ Đi muộn' : status === 'excused' ? '📝 Nghỉ có phép' : '⚠️ Nghỉ không phép';
  const recentAttendance = Object.entries((searchedStudent?.attendanceHistory || {}) as Record<string, string>)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, 7);
  const recentLogs = (searchedStudent?.logs || [])
    .filter((l) => !l.reason?.startsWith('Đổi quà') && !(l.icon === '🔄' && Number(l.points) === 0))
    .slice(0, 8);

  // Plant stage
  const getStageInfo = (stars: number) => {
    if (stars >= 500) return { label: 'Vườn Hoa Rực Rỡ & Trái Ngọt', icon: '🌸', color: 'text-pink-600 bg-pink-100' };
    if (stars >= 300) return { label: 'Cây Lớn Sum Suê', icon: '🌳', color: 'text-emerald-600 bg-emerald-100' };
    if (stars >= 100) return { label: 'Cây Nhỏ Tươi Tốt', icon: '🌿', color: 'text-teal-600 bg-teal-100' };
    return { label: 'Mầm Xanh Mới Nhú', icon: '🌱', color: 'text-lime-600 bg-lime-100' };
  };

  return (
    <div
      className={
        standalone
          ? 'min-h-screen flex items-start justify-center p-3 sm:p-6 bg-gradient-to-b from-pink-50 to-emerald-50'
          : 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto'
      }
    >
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-pink-100 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-400 via-pink-500 to-[#FF7D54] p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white overflow-hidden p-0.5">
              {classLogo ? (
                <img src={classLogo} alt="Logo" className="w-full h-full object-contain rounded-xl bg-white/90" />
              ) : (
                <HeartHandshake className="w-5 h-5 text-amber-200" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">
                Cổng Tra Cứu Ba Mẹ & Sổ Liên Lạc Yêu Thương
              </h2>
              {(className || teacherName) && (
                <p className="text-xs text-pink-100">
                  {[className, teacherName && `GVCN: ${teacherName}`].filter(Boolean).join(' • ')}
                </p>
              )}
            </div>
          </div>

          {!standalone && <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>}
        </div>

        {/* PIN Search section */}
        <div className="p-6 bg-[#F8FBF8] border-b border-pink-100">
          <form onSubmit={handleSearch} className="max-w-md mx-auto space-y-3">
            <div className="text-center">
              <label className="text-xs font-black text-slate-700 block mb-1">
                Nhập Mã Bí Mật 5 Chữ Số Của Con:
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={5}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Ví dụ: 13579"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border-2 border-pink-300 focus:border-pink-500 bg-white text-center font-mono text-sm font-black tracking-widest text-slate-800 outline-none shadow-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-pink-500 hover:bg-pink-600 active:scale-95 text-white text-xs font-black rounded-2xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  <span>{loading ? 'Đang tìm...' : 'Tra Cứu'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {errorMessage && (
                <p className="text-xs font-bold text-rose-600 mt-2">
                  {errorMessage}
                </p>
              )}
            </div>

          </form>
        </div>

        {/* Tra cứu Result Display */}
        {searchedStudent ? (
          <div className={`p-6 space-y-5 ${standalone ? '' : 'max-h-[60vh] overflow-y-auto'}`}>
            {/* Child Profile Highlight Card */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-5 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl bg-white p-1 border-2 border-white shadow-md shrink-0 flex items-center justify-center">
                  <img src={searchedStudent.avatar} alt={searchedStudent.name} className="w-full h-full object-contain rounded-xl" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-white">
                      {searchedStudent.name}
                    </h3>
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-white/20 text-amber-200">
                      {team?.mascot} {team?.name}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    {searchedStudent.role} • Ước mơ: <em>"{searchedStudent.dream}"</em>
                  </p>
                </div>
              </div>

              <div className="bg-white/20 backdrop-blur-md px-4 py-2.5 rounded-2xl text-center shrink-0 border border-white/20">
                <div className="text-xl font-black text-amber-300 flex items-center justify-center gap-1">
                  <span>{searchedStudent.stars}</span>
                  <Star className="w-4 h-4 fill-amber-300" />
                </div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-white/90">
                  Sao Hạnh Phúc
                </div>
              </div>
            </div>

            {/* Growth Stage Badge */}
            {(() => {
              const st = getStageInfo(searchedStudent.stars);
              return (
                <div className="bg-pink-50/60 p-3.5 rounded-2xl border border-pink-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{st.icon}</span>
                    <div>
                      <div className="text-xs font-black text-slate-800">
                        Cột Mốc Vườn Ươm: <span className="text-pink-700">{st.label}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Học sinh đang phát triển rất tốt trong năm học
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Teacher's Love Notes from Cô Dương Thị Thu Tình */}
            <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-black text-amber-900">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <span>Lời Nhắn Yêu Thương Từ Cô Giáo{teacherName ? ` ${teacherName}` : ''}</span>
              </div>

              {searchedStudent.notes && searchedStudent.notes.length > 0 ? (
                <div className="space-y-2">
                  {searchedStudent.notes.slice(0, 5).map((note) => (
                    <div key={note.id} className="bg-white p-3 rounded-xl border border-amber-100 shadow-2xs">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-extrabold text-[#4EBA96]">{note.teacherName}</span>
                        <span className="text-slate-400">{note.date}</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium italic leading-relaxed">
                        "{note.content}"
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Con học tập rất ngoan và tích cực trong tuần này!
                </p>
              )}
            </div>

            {/* Việc tốt & nhắc nhở gần đây */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span>Ghi nhận gần đây của con</span>
              </div>
              {recentLogs.length === 0 ? (
                <p className="text-xs text-slate-400 italic">Chưa có ghi nhận mới</p>
              ) : (
                <div className="space-y-1">
                  {recentLogs.map((l) => (
                    <div key={l.id} className="flex items-center justify-between gap-2 text-xs py-0.5">
                      <span className="truncate text-slate-700">
                        {l.icon} {l.reason}
                      </span>
                      <span className="shrink-0 text-slate-400">{String(l.timestamp).slice(0, 10)}</span>
                      <span className={`shrink-0 font-black ${l.points < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {l.points > 0 ? '+' : ''}
                        {l.points}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Attendance & Points Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <CalendarCheck className="w-4 h-4 text-sky-500" />
                  <span>Tình hình chuyên cần gần đây</span>
                </div>
                <div className="space-y-1">
                  {recentAttendance.length === 0 && <p className="text-xs text-slate-400 italic">Chưa có dữ liệu điểm danh</p>}
                  {recentAttendance.map(([date, status]) => (
                    <div key={date} className="flex items-center justify-between text-xs py-0.5">
                      <span className="text-slate-500">{date.split('-').reverse().join('/')}</span>
                      <span className={`font-bold ${status === 'unexcused' ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {attendanceLabel(status)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <Gift className="w-4 h-4 text-amber-500" />
                  <span>Phần thưởng con đã đổi ({searchedStudent.rewards?.length || 0})</span>
                </div>
                {searchedStudent.rewards && searchedStudent.rewards.length > 0 ? (
                  <div className="space-y-1">
                    {searchedStudent.rewards.map((r) => (
                      <div key={r.id} className="text-xs text-slate-700 flex items-center justify-between">
                        <span className="truncate">{r.rewardTitle}</span>
                        <span className="font-bold text-amber-600 shrink-0">-{r.cost} sao</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Chưa đổi thưởng lần nào</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-400">
            <div className="w-12 h-12 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center mx-auto mb-2 text-xl">
              💌
            </div>
            <p className="text-xs font-semibold">
              Kính mời Ba Mẹ nhập mã số 5 chữ số của con để xem bảng điểm và nhận xét của cô giáo nhé!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
