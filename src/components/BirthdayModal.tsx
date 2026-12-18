import React, { useState } from 'react';
import { Student, Team } from '../types';
import { 
  X, 
  Cake, 
  Sparkles, 
  Gift, 
  Star, 
  Heart, 
  Printer, 
  Calendar, 
  Award, 
  ChevronRight, 
  PartyPopper,
  MessageCircleHeart,
  Volume2
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';
import { 
  getBirthdayInfo, 
  getTodayBirthdays, 
  getThisWeekBirthdays, 
  getThisMonthBirthdays,
  getStudentsByMonth,
  BIRTHDAY_WISHES 
} from '../utils/birthday';

interface BirthdayModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  teams: Team[];
  selectedStudent?: Student | null;
  initialStudent?: Student | null;
  onAwardBirthdayStars?: (studentId: string, bonusPoints: number) => void;
  onAwardBirthdayBonus?: (studentId: string, bonusPoints: number) => void;
  onOpenStudentDetail?: (student: Student) => void;
  teacherName?: string;
  className?: string;
}

export const BirthdayModal: React.FC<BirthdayModalProps> = ({
  isOpen,
  onClose,
  students,
  teams,
  selectedStudent,
  initialStudent,
  onAwardBirthdayStars,
  onAwardBirthdayBonus,
  onOpenStudentDetail,
  teacherName = 'Cô Giáo Chủ Nhiệm',
  className = 'Lớp Học',
}) => {
  const [activeTab, setActiveTab] = useState<'today_upcoming' | 'year_calendar' | 'card_print'>('today_upcoming');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [currentCelebrationStudent, setCurrentCelebrationStudent] = useState<Student | null>(null);
  const [customWish, setCustomWish] = useState<string>(BIRTHDAY_WISHES[0]);
  const [hasAwardedStars, setHasAwardedStars] = useState<Record<string, boolean>>({});

  // Resolve target student on open
  const effectiveSelectedStudent = selectedStudent || initialStudent;

  // When modal opens, select the requested student or first student with birthday today/this week
  React.useEffect(() => {
    if (effectiveSelectedStudent) {
      setCurrentCelebrationStudent(effectiveSelectedStudent);
      setActiveTab('card_print');
    } else {
      const todayList = getTodayBirthdays(students);
      if (todayList.length > 0) {
        setCurrentCelebrationStudent(todayList[0]);
      } else {
        const weekList = getThisWeekBirthdays(students);
        if (weekList.length > 0) {
          setCurrentCelebrationStudent(weekList[0]);
        } else {
          setCurrentCelebrationStudent(students[0] || null);
        }
      }
    }
  }, [effectiveSelectedStudent, isOpen, students]);

  if (!isOpen) return null;

  const todayBirthdays = getTodayBirthdays(students);
  const thisWeekBirthdays = getThisWeekBirthdays(students);
  const thisMonthBirthdays = getThisMonthBirthdays(students);
  const monthStudents = getStudentsByMonth(students, selectedMonth);

  const activeStudent = currentCelebrationStudent || todayBirthdays[0] || students[0];
  const activeStudentInfo = activeStudent ? getBirthdayInfo(activeStudent.dob) : null;
  const activeTeam = activeStudent ? (teams.find((t) => t.id === activeStudent.teamId) || teams[0]) : teams[0];

  const handleCelebrate = (student: Student) => {
    playSound('birthday');
    triggerConfetti('firework');
    if (!hasAwardedStars[student.id]) {
      if (onAwardBirthdayStars) {
        onAwardBirthdayStars(student.id, 20);
      } else if (onAwardBirthdayBonus) {
        onAwardBirthdayBonus(student.id, 20);
      }
      setHasAwardedStars((prev) => ({ ...prev, [student.id]: true }));
    }
  };

  const handlePrintCard = () => {
    playSound('pop');
    window.print();
  };

  const currentMonthNum = new Date().getMonth() + 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-rose-100 overflow-hidden my-4 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 p-5 sm:p-6 text-white relative shrink-0">
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl animate-bounce shadow-inner">
              🎂
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  Bảng Báo Sinh Nhật Măng Non
                </h2>
                {todayBirthdays.length > 0 && (
                  <span className="px-2.5 py-0.5 bg-yellow-300 text-yellow-950 text-xs font-black rounded-full shadow-sm animate-pulse">
                    🎉 Có {todayBirthdays.length} bạn sinh nhật hôm nay!
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-pink-100 font-medium mt-0.5">
                Nhắc lịch sinh nhật để {teacherName} và cả {className} gửi lời chúc, tặng sao và quà vui
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-4 pt-2 border-t border-white/20 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                playSound('pop');
                setActiveTab('today_upcoming');
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'today_upcoming'
                  ? 'bg-white text-rose-600 shadow-md'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              <Cake className="w-3.5 h-3.5" />
              <span>Hôm nay & Sắp tới</span>
              {todayBirthdays.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-yellow-300 animate-ping" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('pop');
                setActiveTab('year_calendar');
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'year_calendar'
                  ? 'bg-white text-rose-600 shadow-md'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Lịch 12 Tháng Lớp 3/1</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('pop');
                setActiveTab('card_print');
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'card_print'
                  ? 'bg-white text-rose-600 shadow-md'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Thiệp Chúc Mừng & Tặng Quà</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-[#FDFBFB]">
          {/* TAB 1: Today & Upcoming */}
          {activeTab === 'today_upcoming' && (
            <div className="space-y-6">
              {/* Today's Birthday Spotlight */}
              {todayBirthdays.length > 0 ? (
                <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-pink-50 p-5 rounded-3xl border-2 border-rose-300 shadow-lg relative overflow-hidden">
                  <div className="absolute -right-6 -bottom-6 text-7xl opacity-20 select-none">
                    🎁
                  </div>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">🎉</span>
                    <h3 className="text-base font-black text-rose-900 uppercase tracking-wide">
                      Măng Non Có Sinh Nhật Hôm Nay!
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {todayBirthdays.map((st) => {
                      const info = getBirthdayInfo(st.dob);
                      const stTeam = teams.find((t) => t.id === st.teamId) || teams[0];
                      const awarded = hasAwardedStars[st.id];

                      return (
                        <div 
                          key={st.id}
                          className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <img 
                                src={st.avatar} 
                                alt={st.name} 
                                className="w-14 h-14 rounded-2xl object-cover border-2 border-rose-300 shadow-xs" 
                              />
                              <span className="absolute -top-1 -right-1 text-base">👑</span>
                            </div>
                            <div>
                              <h4 className="font-black text-slate-800 text-sm">{st.name}</h4>
                              <div className="text-xs text-rose-600 font-extrabold">
                                🎂 Tròn {info?.age} tuổi hôm nay!
                              </div>
                              <div className="text-[11px] text-slate-500 font-medium">
                                {stTeam.mascot} {stTeam.badge} • {info?.zodiac.icon} {info?.zodiac.name}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                handleCelebrate(st);
                                setCurrentCelebrationStudent(st);
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                                awarded
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                              }`}
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              {awarded ? 'Đã tặng +20 Sao ⭐' : 'Tặng +20 Sao 🎂'}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setCurrentCelebrationStudent(st);
                                setActiveTab('card_print');
                              }}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all text-center cursor-pointer border border-rose-200"
                            >
                              Xem Thiệp Mừng
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 text-emerald-900 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">🌱</span>
                    <div>
                      <div className="font-extrabold text-xs">Hôm nay lớp chưa có bạn nào sinh nhật</div>
                      <div className="text-[11px] text-emerald-700 font-medium">Hãy chuẩn bị lời chúc cho các bạn sắp tới nhé!</div>
                    </div>
                  </div>
                  <span className="text-xs font-black text-emerald-800 bg-white/80 px-3 py-1 rounded-xl">
                    Tháng {currentMonthNum}
                  </span>
                </div>
              )}

              {/* Upcoming birthdays this week (7 days) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Cake className="w-4 h-4 text-amber-500" />
                    <h3 className="font-black text-slate-800 text-sm">
                      Sinh Nhật Tuần Này & Sắp Tới (7 ngày)
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {thisWeekBirthdays.length} bạn
                  </span>
                </div>

                {thisWeekBirthdays.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {thisWeekBirthdays.map((st) => {
                      const info = getBirthdayInfo(st.dob);
                      const stTeam = teams.find((t) => t.id === st.teamId) || teams[0];

                      return (
                        <div
                          key={st.id}
                          onClick={() => {
                            setCurrentCelebrationStudent(st);
                            setActiveTab('card_print');
                          }}
                          className="bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-amber-300 hover:shadow-md transition-all cursor-pointer flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={st.avatar}
                              alt={st.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-100 group-hover:scale-105 transition-transform"
                            />
                            <div>
                              <div className="font-extrabold text-slate-800 text-xs group-hover:text-rose-600 transition-colors">
                                {st.name}
                              </div>
                              <div className="text-[11px] font-bold text-amber-600 flex items-center gap-1">
                                <span>🎂 {info?.dobFormatted}</span>
                                <span>({info?.nextAge} tuổi)</span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {stTeam.mascot} {stTeam.badge}
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            {info?.isToday ? (
                              <span className="px-2 py-0.5 bg-rose-500 text-white font-black text-[10px] rounded-lg">
                                Hôm nay!
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 font-bold text-[10px] rounded-lg">
                                Còn {info?.daysUntil} ngày
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white p-4 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                    Không có sinh nhật nào trong 7 ngày tới
                  </div>
                )}
              </div>

              {/* All Birthdays in current Month */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    <h3 className="font-black text-slate-800 text-sm">
                      Danh Sách Sinh Nhật Trong Tháng {currentMonthNum}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {thisMonthBirthdays.length} măng non
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {thisMonthBirthdays.map((st) => {
                    const info = getBirthdayInfo(st.dob);
                    return (
                      <div
                        key={st.id}
                        onClick={() => {
                          setCurrentCelebrationStudent(st);
                          setActiveTab('card_print');
                        }}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer hover:shadow-sm ${
                          info?.isToday
                            ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-400'
                            : 'bg-white border-slate-100 hover:border-emerald-200'
                        }`}
                      >
                        <img
                          src={st.avatar}
                          alt={st.name}
                          className="w-10 h-10 rounded-xl mx-auto mb-1.5 object-cover"
                        />
                        <div className="font-bold text-xs text-slate-800 truncate">
                          {st.name}
                        </div>
                        <div className="text-[10px] font-black text-rose-600">
                          {info?.dobFormatted.slice(0, 5)} ({info?.nextAge}t)
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 12-Month Calendar */}
          {activeTab === 'year_calendar' && (
            <div className="space-y-4">
              {/* Month selector tabs */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                  const countInMonth = getStudentsByMonth(students, m).length;
                  const isSelected = selectedMonth === m;
                  const isCurrent = currentMonthNum === m;

                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        playSound('pop');
                        setSelectedMonth(m);
                      }}
                      className={`p-2 rounded-2xl text-center transition-all cursor-pointer relative ${
                        isSelected
                          ? 'bg-rose-500 text-white shadow-md font-black'
                          : isCurrent
                          ? 'bg-rose-100 text-rose-800 font-bold border border-rose-300'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/70 font-semibold'
                      }`}
                    >
                      <div className="text-xs">Th.{m}</div>
                      <div className="text-[10px] opacity-90">{countInMonth} bạn</div>
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Month detailed list */}
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🌸</span>
                    <h3 className="font-black text-base text-slate-800">
                      Sinh Nhật Tháng {selectedMonth} ({monthStudents.length} măng non)
                    </h3>
                  </div>
                  {selectedMonth === currentMonthNum && (
                    <span className="text-xs font-bold bg-rose-100 text-rose-700 px-3 py-1 rounded-full">
                      Tháng hiện tại
                    </span>
                  )}
                </div>

                {monthStudents.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {monthStudents.map((st) => {
                      const info = getBirthdayInfo(st.dob);
                      const stTeam = teams.find((t) => t.id === st.teamId) || teams[0];

                      return (
                        <div
                          key={st.id}
                          onClick={() => {
                            setCurrentCelebrationStudent(st);
                            setActiveTab('card_print');
                          }}
                          className="p-3 bg-[#F8FBF8] rounded-2xl border border-emerald-100 hover:border-rose-300 hover:bg-white transition-all cursor-pointer flex items-center gap-3 group"
                        >
                          <img
                            src={st.avatar}
                            alt={st.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform"
                          />
                          <div className="overflow-hidden flex-1">
                            <div className="font-bold text-xs text-slate-800 group-hover:text-rose-600 truncate">
                              {st.name}
                            </div>
                            <div className="text-[11px] font-black text-rose-600">
                              🎂 Ngày {info?.day}/{info?.month} ({info?.age} tuổi)
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {stTeam.mascot} {stTeam.badge} • {info?.zodiac.name}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Chưa có bạn nào sinh vào Tháng {selectedMonth}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Printable Birthday Greeting Card */}
          {activeTab === 'card_print' && activeStudent && activeStudentInfo && (
            <div className="space-y-4">
              {/* Choose student selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-2xl border border-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">Chọn măng non:</span>
                  <select
                    value={activeStudent.id}
                    onChange={(e) => {
                      const st = students.find((s) => s.id === e.target.value);
                      if (st) {
                        setCurrentCelebrationStudent(st);
                        playSound('pop');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/50 text-xs font-extrabold text-slate-800 outline-none"
                  >
                    {students.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} - {getBirthdayInfo(st.dob)?.dobFormatted || ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCelebrate(activeStudent)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black shadow-sm cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Tặng +20 Sao Sinh Nhật</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintCard}
                    className="flex items-center gap-1.5 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-amber-950 rounded-xl text-xs font-black shadow-sm cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>In Thiệp Mừng</span>
                  </button>
                </div>
              </div>

              {/* Printable Card Layout */}
              <div className="bg-gradient-to-b from-amber-50 via-rose-50/60 to-pink-100 p-6 sm:p-8 rounded-3xl border-4 border-dashed border-rose-300 shadow-xl relative overflow-hidden text-center print:border-solid print:shadow-none">
                {/* Decorative balloons */}
                <div className="absolute top-4 left-6 text-3xl select-none animate-bounce">🎈</div>
                <div className="absolute top-4 right-6 text-3xl select-none animate-bounce" style={{ animationDelay: '0.2s' }}>🎉</div>
                <div className="absolute bottom-4 left-6 text-3xl select-none">🍰</div>
                <div className="absolute bottom-4 right-6 text-3xl select-none">🎁</div>

                <div className="max-w-md mx-auto space-y-3">
                  <span className="inline-block px-3 py-1 bg-rose-500 text-white font-black text-xs rounded-full shadow-xs uppercase tracking-widest">
                    Lớp Học Hạnh Phúc • {className} • {teacherName}
                  </span>

                  <h3 className="text-2xl sm:text-3xl font-black text-rose-800 tracking-tight">
                    THIỆP CHÚC MỪNG SINH NHẬT
                  </h3>

                  {/* Student Avatar and Info */}
                  <div className="py-2">
                    <div className="relative inline-block">
                      <img
                        src={activeStudent.avatar}
                        alt={activeStudent.name}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-white shadow-xl mx-auto"
                      />
                      <span className="absolute -bottom-2 -right-2 text-2xl">🎂</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xl sm:text-2xl font-black text-slate-800">
                      {activeStudent.name}
                    </h4>
                    <p className="text-xs font-bold text-amber-800 mt-0.5">
                      {activeStudent.role || 'Học sinh'} • {activeTeam.mascot} {activeTeam.name}
                    </p>
                    <p className="text-xs font-semibold text-rose-600 mt-1">
                      Ngày sinh: <span className="font-black">{activeStudentInfo.dobFormatted}</span> • Cung {activeStudentInfo.zodiac.name} {activeStudentInfo.zodiac.icon}
                    </p>
                  </div>

                  {/* Wish Text box */}
                  <div className="bg-white/90 p-4 rounded-2xl border border-rose-200 text-slate-700 text-xs sm:text-sm font-medium italic relative shadow-xs">
                    "{customWish}"
                  </div>

                  {/* Preset Wish picker */}
                  <div className="pt-1 flex flex-wrap justify-center gap-1.5 print:hidden">
                    {BIRTHDAY_WISHES.map((w, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          playSound('pop');
                          setCustomWish(w);
                        }}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                          customWish === w
                            ? 'bg-rose-500 text-white'
                            : 'bg-white/80 hover:bg-white text-slate-600 border border-rose-200'
                        }`}
                      >
                        Mẫu lời chúc {idx + 1}
                      </button>
                    ))}
                  </div>

                  {/* Teacher signature footer */}
                  <div className="pt-4 flex items-center justify-between text-xs text-slate-600 border-t border-rose-200">
                    <div className="text-left">
                      <div className="font-bold text-slate-400">Tập thể măng non</div>
                      <div className="font-black text-slate-700">{className} Thân Thương</div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-slate-400">Giáo viên chủ nhiệm</div>
                      <div className="font-black text-rose-700 font-serif text-sm">{teacherName}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white border-t border-slate-100 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 font-medium">
            💡 Gợi ý: Cô giáo có thể tặng Sao sinh nhật hoặc in thiệp làm quà cho học sinh
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-all cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
