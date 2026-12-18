import React, { useState } from 'react';
import { Student, Team, TeacherNote } from '../types';
import { 
  X, 
  Star, 
  Sparkles, 
  Heart, 
  Clock, 
  Gift, 
  CalendarCheck, 
  MessageSquare, 
  PlusCircle, 
  Award, 
  CheckCircle2, 
  Droplets, 
  Bug,
  ShieldCheck,
  Send,
  Camera,
  Cake,
  Calendar
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { AvatarPickerModal } from './AvatarPickerModal';
import { getBirthdayInfo } from '../utils/birthday';

interface StudentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  teams: Team[];
  onAddTeacherNote: (studentId: string, note: TeacherNote) => void;
  onOpenCertificate: (student: Student) => void;
  onUpdateAvatar?: (studentId: string, newAvatar: string) => void;
  onOpenBirthdayModal?: (student: Student) => void;
  teacherName?: string;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  isOpen,
  onClose,
  student,
  teams,
  onAddTeacherNote,
  onOpenCertificate,
  onUpdateAvatar,
  onOpenBirthdayModal,
  teacherName = '',
}) => {
  const [activeTab, setActiveTab] = useState<'logs' | 'notes' | 'rewards' | 'attendance'>('logs');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteType, setNewNoteType] = useState<'praise' | 'reminder' | 'general'>('praise');
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);

  if (!isOpen || !student) return null;

  const team = teams.find((t) => t.id === student.teamId) || teams[0];
  const birthdayInfo = getBirthdayInfo(student.dob);

  // Stage calculation
  const getStage = (stars: number) => {
    if (stars < 0) {
      return {
        level: 0,
        title: 'Cần Cố Gắng Rèn Luyện Thêm',
        icon: '🐛',
        nextMilestone: 0,
        progress: 0,
        desc: `Đang bị âm ${Math.abs(stars)} sao. Cố gắng rèn luyện để bù lại và đạt mốc mầm xanh!`,
        color: 'from-rose-600 to-amber-500',
      };
    }
    if (stars >= 500) {
      return {
        level: 4,
        title: 'Cây Hoa Rực Rỡ & Trái Ngọt',
        icon: '🌸',
        nextMilestone: 500,
        progress: 100,
        desc: 'Đã hoàn thành xuất sắc cột mốc cao nhất của Vườn Ươm!',
        color: 'from-pink-500 to-rose-400',
      };
    }
    if (stars >= 300) {
      return {
        level: 3,
        title: 'Cây Lớn Sum Suê',
        icon: '🌳',
        nextMilestone: 500,
        progress: Math.min(100, Math.round(((stars - 300) / 200) * 100)),
        desc: `Cần thêm ${500 - stars} sao nữa để đạt Cây Hoa Rực Rỡ (500đ)`,
        color: 'from-emerald-500 to-teal-400',
      };
    }
    if (stars >= 100) {
      return {
        level: 2,
        title: 'Cây Nhỏ Tươi Tốt',
        icon: '🌿',
        nextMilestone: 300,
        progress: Math.min(100, Math.round(((stars - 100) / 200) * 100)),
        desc: `Cần thêm ${300 - stars} sao nữa để phát triển thành Cây Lớn (300đ)`,
        color: 'from-teal-500 to-cyan-400',
      };
    }
    return {
      level: 1,
      title: 'Mầm Xanh Mới Nhú',
      icon: '🌱',
      nextMilestone: 100,
      progress: Math.min(100, Math.round((stars / 100) * 100)),
      desc: `Cần thêm ${100 - stars} sao nữa để nở thành Cây Nhỏ (100đ)`,
      color: 'from-lime-500 to-emerald-400',
    };
  };

  const stage = getStage(student.stars);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    const note: TeacherNote = {
      id: 'note-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      content: newNoteContent.trim(),
      type: newNoteType,
      teacherName: teacherName || 'GVCN',
    };

    playSound('pop');
    onAddTeacherNote(student.id, note);
    setNewNoteContent('');
  };

  // Count attendance
  const attendanceValues = Object.values(student.attendanceHistory || {});
  const presentCount = attendanceValues.filter((s) => s === 'present').length;
  const lateCount = attendanceValues.filter((s) => s === 'late').length;
  const excusedCount = attendanceValues.filter((s) => s === 'excused').length;
  const unexcusedCount = attendanceValues.filter((s) => s === 'unexcused').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Profile Banner */}
        <div className="bg-gradient-to-r from-[#4EBA96] via-teal-600 to-[#FF7D54] p-6 text-white relative">
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="relative shrink-0 group">
              <div 
                onClick={() => {
                  playSound('pop');
                  setIsAvatarPickerOpen(true);
                }}
                title="Bấm vào để đổi hoặc tải ảnh đại diện cho học sinh"
                className="w-20 h-20 rounded-3xl bg-white/95 p-1 border-4 border-white shadow-xl flex items-center justify-center cursor-pointer overflow-hidden relative group-hover:ring-4 group-hover:ring-amber-300 transition-all"
              >
                <img src={student.avatar} alt={student.name} className="w-full h-full object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity rounded-2xl">
                  <Camera className="w-6 h-6" />
                  <span className="text-[9px] font-black uppercase mt-0.5">Đổi Ảnh</span>
                </div>
              </div>
              <span className="absolute -bottom-2 -right-2 text-2xl drop-shadow">
                {stage.icon}
              </span>
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {student.name}
                </h2>
                <span 
                  className="text-xs font-extrabold px-3 py-0.5 rounded-full bg-white text-slate-800 shadow-sm"
                >
                  {team.mascot} {team.name}
                </span>
              </div>

              <p className="text-xs sm:text-sm font-semibold text-emerald-100 mb-2">
                {student.role} • Mã Ba Mẹ: <span className="font-mono font-black text-amber-200">{student.secretCode}</span>
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <div className={`backdrop-blur-md px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  student.stars < 0 ? 'bg-rose-500/80 text-white ring-2 ring-white/50' : 'bg-white/20 text-white'
                }`}>
                  <Star className={`w-4 h-4 ${student.stars < 0 ? 'fill-rose-200 text-rose-100' : 'fill-amber-300 text-amber-400'}`} />
                  <span>{student.stars} Sao tích lũy {student.stars < 0 ? '(Âm sao)' : ''}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    setIsAvatarPickerOpen(true);
                  }}
                  className="bg-white/25 hover:bg-white/35 text-white font-black px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer border border-white/30"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Đổi Ảnh Đại Diện
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCertificate(student)}
                  className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-black px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  In Giấy Khen
                </button>

                {onOpenBirthdayModal && (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('birthday');
                      onOpenBirthdayModal(student);
                    }}
                    className="bg-rose-500 hover:bg-rose-400 text-white font-black px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                  >
                    <Cake className="w-4 h-4" />
                    Thiệp & Sinh Nhật
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Birthday Info Card */}
          {birthdayInfo && (
            <div className="mt-4 bg-white/20 backdrop-blur-md p-3 rounded-2xl border border-white/25 flex flex-wrap items-center justify-between gap-3 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl shrink-0">
                  🎂
                </div>
                <div>
                  <div className="text-xs font-black flex items-center gap-2">
                    <span>Ngày sinh: {birthdayInfo.dobFormatted}</span>
                    <span className="bg-rose-500/90 text-white px-2 py-0.2 rounded-md text-[10px] font-black">
                      {birthdayInfo.age} tuổi
                    </span>
                  </div>
                  <div className="text-[11px] text-pink-100 font-medium mt-0.5 flex items-center gap-1.5">
                    <span>{birthdayInfo.zodiac.icon} Cung {birthdayInfo.zodiac.name}</span>
                    <span>•</span>
                    <span>{birthdayInfo.lunarAnimal}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {birthdayInfo.isToday ? (
                  <span className="px-3 py-1 bg-yellow-300 text-yellow-950 font-black text-xs rounded-xl shadow-xs animate-bounce">
                    🎉 Hôm nay sinh nhật!
                  </span>
                ) : (
                  <span className="px-2.5 py-1 bg-white/25 text-white font-bold text-xs rounded-xl">
                    Đón tuổi {birthdayInfo.nextAge} sau {birthdayInfo.daysUntil} ngày
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Plant Growth Level Progress Bar */}
          <div className="mt-5 bg-black/20 backdrop-blur-md p-3.5 rounded-2xl border border-white/20">
            <div className="flex items-center justify-between text-xs font-extrabold text-white mb-1.5">
              <div className="flex items-center gap-1.5">
                <span>Cấp độ Vườn Ươm:</span>
                <span className="text-amber-300 font-black">{stage.title}</span>
              </div>
              <span className="text-emerald-200">{student.stars} sao ({stage.progress}%)</span>
            </div>

            <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden p-0.5">
              <div 
                className={`h-full rounded-full bg-gradient-to-r ${stage.color} transition-all duration-500`}
                style={{ width: `${Math.max(5, stage.progress)}%` }}
              />
            </div>
            
            <p className="text-[11px] text-emerald-100 mt-1 italic">
              🌱 {stage.desc}
            </p>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-slate-100 bg-slate-50/80 px-4">
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
              activeTab === 'logs'
                ? 'border-[#4EBA96] text-[#4EBA96]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Nhật Ký Điểm ({student.logs?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
              activeTab === 'notes'
                ? 'border-[#FF7D54] text-[#FF7D54]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Lời Nhắn Của Cô ({student.notes?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
              activeTab === 'rewards'
                ? 'border-amber-500 text-amber-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Quà Đã Đổi ({student.rewards?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
              activeTab === 'attendance'
                ? 'border-sky-500 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Chuyên Cần</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="p-5 max-h-[50vh] overflow-y-auto">
          {/* TAB 1: POINT LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-2.5">
              {student.logs && student.logs.length > 0 ? (
                student.logs.map((log) => {
                  const isPos = log.points > 0;
                  return (
                    <div 
                      key={log.id} 
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                        isPos ? 'bg-emerald-50/60 border-emerald-100' : 'bg-rose-50/60 border-rose-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg ${
                          isPos ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {log.icon || (isPos ? '💧' : '🐛')}
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-slate-800">
                            {log.reason}
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {log.timestamp}
                          </div>
                        </div>
                      </div>

                      <div className={`text-sm font-black px-2.5 py-1 rounded-xl ${
                        isPos ? 'text-emerald-700 bg-emerald-100' : 'text-rose-700 bg-rose-100'
                      }`}>
                        {isPos ? `+${log.points}` : log.points} sao
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">
                  Chưa có nhật ký ghi nhận điểm nào cho học sinh này.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TEACHER NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              {/* Form to add note */}
              <form onSubmit={handleAddNote} className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200">
                <div className="text-xs font-extrabold text-amber-900 mb-2 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                  Gửi lời nhắn yêu thương từ {teacherName || 'cô giáo'}
                </div>

                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setNewNoteType('praise')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      newNoteType === 'praise' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700'
                    }`}
                  >
                    🌟 Lời Khen
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewNoteType('encouragement')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      newNoteType === 'encouragement' ? 'bg-amber-500 text-white' : 'bg-white text-slate-700'
                    }`}
                  >
                    💪 Động Viên
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewNoteType('reminder')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      newNoteType === 'reminder' ? 'bg-rose-500 text-white' : 'bg-white text-slate-700'
                    }`}
                  >
                    📝 Nhắc Nhở
                  </button>
                </div>

                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="Nhập nhận xét dặn dò hoặc khen ngợi con..."
                    className="flex-1 p-2.5 rounded-xl border border-amber-200 bg-white text-xs font-medium text-slate-800 outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-4 bg-[#4EBA96] hover:bg-[#3ea080] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Gửi</span>
                  </button>
                </div>
              </form>

              {/* List of existing notes */}
              <div className="space-y-2.5">
                {student.notes && student.notes.length > 0 ? (
                  student.notes.map((note) => (
                    <div key={note.id} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-extrabold text-[#4EBA96]">
                          {note.teacherName}
                        </span>
                        <span className="text-slate-400">{note.date}</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium leading-relaxed">
                        "{note.content}"
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    Chưa có nhận xét nào từ cô giáo.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: REDEEMED REWARDS */}
          {activeTab === 'rewards' && (
            <div className="space-y-2.5">
              {student.rewards && student.rewards.length > 0 ? (
                student.rewards.map((r) => (
                  <div key={r.id} className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center text-xl">
                        🎁
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-slate-800">
                          {r.rewardTitle}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Đã đổi ngày: {r.timestamp}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs font-black text-amber-800 bg-amber-200 px-2.5 py-1 rounded-xl">
                      -{r.cost} sao
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">
                  Học sinh chưa đổi phần thưởng nào. Hãy tích cực rèn luyện để đổi nhé!
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ATTENDANCE SUMMARY */}
          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-center">
                  <div className="text-xl font-black text-emerald-700">{presentCount}</div>
                  <div className="text-[11px] font-bold text-emerald-800">Có mặt đầy đủ</div>
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-center">
                  <div className="text-xl font-black text-amber-700">{lateCount}</div>
                  <div className="text-[11px] font-bold text-amber-800">Đến muộn</div>
                </div>
                <div className="p-3 bg-sky-50 rounded-2xl border border-sky-200 text-center">
                  <div className="text-xl font-black text-sky-700">{excusedCount}</div>
                  <div className="text-[11px] font-bold text-sky-800">Nghỉ có đơn</div>
                </div>
                <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200 text-center">
                  <div className="text-xl font-black text-rose-700">{unexcusedCount}</div>
                  <div className="text-[11px] font-bold text-rose-800">Nghỉ không phép</div>
                </div>
              </div>

              <div className="bg-[#F8FBF8] p-3.5 rounded-2xl border border-emerald-100">
                <h4 className="text-xs font-bold text-slate-700 mb-2">Nhật ký điểm danh gần đây:</h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {Object.entries(student.attendanceHistory || {}).map(([date, status]) => {
                    const statusKey = status as string;
                    const statusConfig: { label: string; color: string } = {
                      present: { label: 'Có mặt', color: 'bg-emerald-100 text-emerald-800' },
                      late: { label: 'Đến muộn', color: 'bg-amber-100 text-amber-800' },
                      excused: { label: 'Nghỉ có phép', color: 'bg-sky-100 text-sky-800' },
                      unexcused: { label: 'Nghỉ không phép', color: 'bg-rose-100 text-rose-800' },
                    }[statusKey] || { label: statusKey, color: 'bg-slate-100 text-slate-800' };

                    return (
                      <div key={date} className="flex items-center justify-between text-xs py-1 px-2.5 rounded-xl bg-white border border-slate-100">
                        <span className="font-medium text-slate-700">{date}</span>
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${statusConfig.color}`}>
                          {statusConfig.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dedicated Avatar Picker Modal */}
        <AvatarPickerModal
          isOpen={isAvatarPickerOpen}
          onClose={() => setIsAvatarPickerOpen(false)}
          currentAvatar={student.avatar}
          studentName={student.name}
          onSelectAvatar={(newAvatar) => {
            if (onUpdateAvatar) {
              onUpdateAvatar(student.id, newAvatar);
            }
            setIsAvatarPickerOpen(false);
          }}
        />
      </div>
    </div>
  );
};
