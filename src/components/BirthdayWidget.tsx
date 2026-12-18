import React from 'react';
import { Student, Team } from '../types';
import { 
  Cake, 
  Sparkles, 
  Gift, 
  Calendar, 
  ChevronRight, 
  PartyPopper,
  Heart
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';
import { 
  getBirthdayInfo, 
  getTodayBirthdays, 
  getThisWeekBirthdays, 
  getThisMonthBirthdays 
} from '../utils/birthday';

interface BirthdayWidgetProps {
  students: Student[];
  teams: Team[];
  onOpenBirthdayModal: (student?: Student) => void;
  onAwardBirthdayStars: (studentId: string, bonusPoints: number) => void;
}

export const BirthdayWidget: React.FC<BirthdayWidgetProps> = ({
  students,
  teams,
  onOpenBirthdayModal,
  onAwardBirthdayStars,
}) => {
  const todayBirthdays = getTodayBirthdays(students);
  const thisWeekBirthdays = getThisWeekBirthdays(students);
  const thisMonthBirthdays = getThisMonthBirthdays(students);
  const currentMonthNum = new Date().getMonth() + 1;

  const handleQuickCelebrate = (e: React.MouseEvent, student: Student) => {
    e.stopPropagation();
    playSound('birthday');
    triggerConfetti('firework');
    onAwardBirthdayStars(student.id, 20);
  };

  return (
    <div className="bg-gradient-to-br from-rose-50/80 via-pink-50/40 to-amber-50/60 rounded-3xl p-4 sm:p-5 border border-rose-200/80 shadow-sm relative overflow-hidden">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-400 text-white flex items-center justify-center shadow-sm shrink-0">
            <Cake className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-slate-800 tracking-tight">
                Góc Sinh Nhật Măng Non
              </h3>
              {todayBirthdays.length > 0 && (
                <span className="px-2.5 py-0.5 bg-rose-500 text-white text-[11px] font-black rounded-full shadow-xs animate-pulse">
                  🎂 Hôm nay có {todayBirthdays.length} bạn!
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Tháng {currentMonthNum} có {thisMonthBirthdays.length} măng non đón tuổi mới
            </p>
          </div>
        </div>

        {/* View full 12-month calendar button */}
        <button
          type="button"
          onClick={() => {
            playSound('pop');
            onOpenBirthdayModal();
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-rose-50 text-rose-700 font-black text-xs rounded-2xl border border-rose-200/80 shadow-xs transition-all cursor-pointer self-start sm:self-auto hover:border-rose-300 group"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Lịch Sinh Nhật & Thiệp Mừng</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Grid: If Today Birthday exists -> Highlight Banner */}
      {todayBirthdays.length > 0 && (
        <div className="mb-4 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 p-4 rounded-2xl text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="text-3xl animate-bounce">🎉</div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-amber-200">
                Chúc mừng sinh nhật hôm nay!
              </div>
              <div className="text-lg font-black flex flex-wrap items-center gap-2 mt-0.5">
                {todayBirthdays.map((st) => (
                  <span key={st.id} className="bg-white/20 px-2.5 py-0.5 rounded-xl backdrop-blur-xs">
                    {st.name} ({getBirthdayInfo(st.dob)?.age} tuổi) 🎂
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={(e) => handleQuickCelebrate(e, todayBirthdays[0])}
              className="px-4 py-2 bg-yellow-300 hover:bg-yellow-200 text-yellow-950 rounded-xl text-xs font-black shadow-md transition-all cursor-pointer flex items-center gap-1.5 transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Tặng 20 Sao & Pháo Hoa</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenBirthdayModal(todayBirthdays[0])}
              className="px-3.5 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Gửi Thiệp
            </button>
          </div>
        </div>
      )}

      {/* Upcoming Cards Carousel / Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {thisMonthBirthdays.length > 0 ? (
          thisMonthBirthdays.slice(0, 4).map((st) => {
            const info = getBirthdayInfo(st.dob);
            const team = teams.find((t) => t.id === st.teamId) || teams[0];

            return (
              <div
                key={st.id}
                onClick={() => {
                  playSound('pop');
                  onOpenBirthdayModal(st);
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer group flex items-center justify-between gap-2.5 ${
                  info?.isToday
                    ? 'bg-rose-50 border-rose-300 shadow-sm ring-2 ring-rose-400'
                    : 'bg-white hover:bg-[#FDFBFB] border-slate-100 hover:border-rose-200 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="relative shrink-0">
                    <img
                      src={st.avatar}
                      alt={st.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-100 group-hover:scale-105 transition-transform"
                    />
                    {info?.isToday && (
                      <span className="absolute -top-1 -right-1 text-xs">👑</span>
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <div className="font-extrabold text-xs text-slate-800 group-hover:text-rose-600 transition-colors truncate">
                      {st.name}
                    </div>
                    <div className="text-[11px] font-bold text-rose-600 flex items-center gap-1">
                      <span>🎂 {info?.dobFormatted.slice(0, 5)}</span>
                      <span className="text-slate-400 font-normal">({info?.nextAge}t)</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {team.mascot} {team.badge}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  {info?.isToday ? (
                    <span className="px-2 py-0.5 bg-rose-500 text-white font-black text-[10px] rounded-lg animate-pulse">
                      Hôm nay
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-bold text-[10px] rounded-lg">
                      Còn {info?.daysUntil} ngày
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-3 text-center text-xs text-slate-400 italic">
            Chưa có sinh nhật nào trong tháng {currentMonthNum}
          </div>
        )}
      </div>
    </div>
  );
};
