import React from 'react';
import { Student, Team, ClassBanner, ActiveTab, PointLog } from '../types';
import { BannerWidget } from './BannerWidget';
import { BirthdayWidget } from './BirthdayWidget';
import { 
  Trophy, 
  Sparkles, 
  Star, 
  Flower2, 
  Users, 
  CalendarCheck, 
  Gift, 
  HeartHandshake, 
  Dices, 
  ArrowRight,
  TrendingUp,
  Droplets,
  Award,
  Cake,
  HardDriveDownload,
  Timer
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface DashboardProps {
  banner: ClassBanner;
  onUpdateBanner: (banner: ClassBanner) => void;
  students: Student[];
  teams: Team[];
  setActiveTab: (tab: ActiveTab) => void;
  onOpenParentPortal: () => void;
  onOpenStudentDetail: (student: Student) => void;
  onOpenBirthdayModal?: (student?: Student) => void;
  onAwardBirthdayStars?: (studentId: string, bonusPoints: number) => void;
  onOpenTeacherLogin?: () => void;
  onOpenOfflineModal?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  banner,
  onUpdateBanner,
  students,
  teams,
  setActiveTab,
  onOpenParentPortal,
  onOpenStudentDetail,
  onOpenBirthdayModal,
  onAwardBirthdayStars,
  onOpenTeacherLogin,
  onOpenOfflineModal,
}) => {
  const totalStudents = students.length;
  const totalFlowers = students.reduce((acc, s) => acc + s.stars, 0);

  // Calculate today's attendance
  const todayStr = new Date().toISOString().split('T')[0];
  const presentCount = students.filter(
    (s) => (s.attendanceHistory?.[todayStr] || 'present') === 'present'
  ).length;
  const attendanceRate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 100;

  // Total rewards redeemed
  const totalRewardsRedeemed = students.reduce((acc, s) => acc + (s.rewards?.length || 0), 0);

  // Ngôi sao tích cực TUẦN NÀY (theo việc tốt từ thứ Hai), không xếp theo tổng sao tích lũy
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const isoDay = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const mondayDate = new Date();
  mondayDate.setDate(mondayDate.getDate() - ((mondayDate.getDay() + 6) % 7));
  const weekStart = isoDay(mondayDate);
  const logDayOf = (t: string) => {
    const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    return m ? `${m[3]}-${pad2(Number(m[2]))}-${pad2(Number(m[1]))}` : '';
  };
  const weekStars = (s: Student) =>
    (s.logs || [])
      .filter((l) => l.points > 0 && !l.reason?.startsWith('Đổi quà') && logDayOf(l.timestamp) >= weekStart)
      .reduce((acc, l) => acc + l.points, 0);
  const top3 = [...students]
    .map((s) => ({ ...s, stars: weekStars(s) }))
    .filter((s) => s.stars > 0)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 3);

  // Recent logs aggregated
  const allLogs: (PointLog & { avatar: string })[] = [];
  students.forEach((s) => {
    (s.logs || []).forEach((l) => {
      allLogs.push({ ...l, avatar: s.avatar });
    });
  });
  const recentLogs = allLogs.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* 1. Header Customizable Banner */}
      <BannerWidget
        banner={banner}
        onUpdateBanner={onUpdateBanner}
        totalStudents={totalStudents}
        totalFlowers={totalFlowers}
        onOpenTeacherLogin={onOpenTeacherLogin}
      />

      {/* 2. Top Quick Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => { playSound('pop'); setActiveTab('students'); }}
          className="bg-white p-4 rounded-3xl border border-emerald-100 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center gap-3.5"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#4EBA96] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              {totalStudents} <span className="text-xs font-bold text-slate-400">bạn</span>
            </div>
            <div className="text-xs font-bold text-slate-500">Sĩ số {banner.className}</div>
          </div>
        </div>

        <div 
          onClick={() => { playSound('pop'); setActiveTab('garden'); }}
          className="bg-white p-4 rounded-3xl border border-amber-100 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center gap-3.5"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Flower2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-amber-600 tracking-tight flex items-center gap-1">
              {totalFlowers} <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
            <div className="text-xs font-bold text-slate-500">Hoa Điểm Tốt Đạt Được</div>
          </div>
        </div>

        <div 
          onClick={() => { playSound('pop'); setActiveTab('attendance'); }}
          className="bg-white p-4 rounded-3xl border border-sky-100 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center gap-3.5"
        >
          <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-500 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-sky-600 tracking-tight">
              {attendanceRate}%
            </div>
            <div className="text-xs font-bold text-slate-500">Chuyên cần hôm nay</div>
          </div>
        </div>

        <div 
          onClick={() => { playSound('pop'); setActiveTab('rewards'); }}
          className="bg-white p-4 rounded-3xl border border-pink-100 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center gap-3.5"
        >
          <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-500 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-pink-600 tracking-tight">
              {totalRewardsRedeemed} <span className="text-xs font-bold text-slate-400">lượt</span>
            </div>
            <div className="text-xs font-bold text-slate-500">Phần thưởng đã trao</div>
          </div>
        </div>
      </div>

      {/* 3. Birthday Widget Notification */}
      {onOpenBirthdayModal && onAwardBirthdayStars && (
        <BirthdayWidget
          students={students}
          teams={teams}
          onOpenBirthdayModal={onOpenBirthdayModal}
          onAwardBirthdayStars={onAwardBirthdayStars}
        />
      )}

      {/* 4. Top 3 "Dũng Sĩ Tích Điểm" & Quick Action Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Podium Top 3 Hall of Fame quick view */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <Trophy className="w-4 h-4" />
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-800">
                Ngôi Sao Tích Cực Tuần Này
              </h3>
            </div>

            <button
              onClick={() => { playSound('pop'); setActiveTab('hall-of-fame'); }}
              className="text-xs font-extrabold text-[#4EBA96] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {top3.length === 0 && (
            <p className="text-xs text-slate-500 italic text-center py-6">
              Tuần này chưa có việc tốt nào được ghi nhận. Hãy vào "Vườn Hoa Điểm Tốt" để khen các bạn nhé!
            </p>
          )}

          {/* Podium layout */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end pt-4 pb-2">
            {/* Rank 2 (Silver) */}
            {top3[1] && (
              <div 
                onClick={() => onOpenStudentDetail(top3[1])}
                className="flex flex-col items-center cursor-pointer group"
              >
                <div className="relative mb-2">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-100 p-1 border-2 border-slate-300 shadow-md group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center">
                    <img src={top3[1].avatar} alt={top3[1].name} className="w-full h-full object-contain" />
                  </div>
                  <span className="absolute -top-2 -left-2 text-xl drop-shadow">🥈</span>
                </div>
                <div className="text-xs font-extrabold text-slate-800 text-center truncate max-w-full">
                  {top3[1].name}
                </div>
                <div className="text-[11px] font-black text-slate-600 flex items-center gap-0.5 mt-0.5">
                  <span>{top3[1].stars}</span>
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                </div>
                {/* Podium pillar */}
                <div className="w-full h-16 bg-gradient-to-t from-slate-200 to-slate-100 rounded-t-2xl mt-2 flex flex-col items-center justify-center text-slate-500 font-black text-sm border-t border-slate-300">
                  <span>#2</span>
                  <span className="text-[10px] text-slate-400 font-bold">Á Quân</span>
                </div>
              </div>
            )}

            {/* Rank 1 (Gold) */}
            {top3[0] && (
              <div 
                onClick={() => onOpenStudentDetail(top3[0])}
                className="flex flex-col items-center cursor-pointer group"
              >
                <div className="relative mb-2">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-amber-50 p-1 border-3 border-amber-400 shadow-lg group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center">
                    <img src={top3[0].avatar} alt={top3[0].name} className="w-full h-full object-contain" />
                  </div>
                  <span className="absolute -top-3 -right-2 text-2xl drop-shadow animate-bounce">👑</span>
                  <span className="absolute -top-2 -left-2 text-xl drop-shadow">🥇</span>
                </div>
                <div className="text-xs sm:text-sm font-black text-amber-900 text-center truncate max-w-full">
                  {top3[0].name}
                </div>
                <div className="text-xs font-black text-amber-600 flex items-center gap-0.5 mt-0.5">
                  <span>{top3[0].stars}</span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
                {/* Podium pillar */}
                <div className="w-full h-24 bg-gradient-to-t from-amber-300 via-amber-200 to-amber-100 rounded-t-2xl mt-2 flex flex-col items-center justify-center text-amber-800 font-black text-base border-t-2 border-amber-400 shadow-sm">
                  <span>#1</span>
                  <span className="text-[11px] text-amber-700 font-extrabold uppercase">Quán Quân</span>
                </div>
              </div>
            )}

            {/* Rank 3 (Bronze) */}
            {top3[2] && (
              <div 
                onClick={() => onOpenStudentDetail(top3[2])}
                className="flex flex-col items-center cursor-pointer group"
              >
                <div className="relative mb-2">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-orange-50 p-1 border-2 border-orange-300 shadow-md group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center">
                    <img src={top3[2].avatar} alt={top3[2].name} className="w-full h-full object-contain" />
                  </div>
                  <span className="absolute -top-2 -left-2 text-xl drop-shadow">🥉</span>
                </div>
                <div className="text-xs font-extrabold text-slate-800 text-center truncate max-w-full">
                  {top3[2].name}
                </div>
                <div className="text-[11px] font-black text-orange-600 flex items-center gap-0.5 mt-0.5">
                  <span>{top3[2].stars}</span>
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                </div>
                {/* Podium pillar */}
                <div className="w-full h-12 bg-gradient-to-t from-orange-200 to-orange-100 rounded-t-2xl mt-2 flex flex-col items-center justify-center text-orange-700 font-black text-sm border-t border-orange-300">
                  <span>#3</span>
                  <span className="text-[10px] text-orange-600 font-bold">Hạng Ba</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions and shortcuts */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-5 text-white shadow-md">
            <div className="flex items-center gap-2 mb-2 font-black text-base">
              <Droplets className="w-5 h-5 text-amber-200" />
              <span>Tưới Nước Cho Cây Lớp Học</span>
            </div>
            <p className="text-xs text-emerald-100 leading-relaxed mb-4">
              Cộng điểm hoa điểm tốt, phát biểu, làm bài tập đầy đủ và việc tốt trong ngày cho các bạn nhỏ.
            </p>
            <button
              onClick={() => { playSound('pop'); setActiveTab('garden'); }}
              className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black rounded-2xl text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer transform active:scale-95"
            >
              <span>Vào Vườn Hoa Điểm Tốt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Hub Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
            <button
              onClick={() => { playSound('pop'); setActiveTab('classroom-tools'); }}
              className="p-3 bg-white hover:bg-teal-50 rounded-2xl border border-teal-100 text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="w-7 h-7 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                <Timer className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-black text-slate-800 leading-tight">Đo Tiếng Ồn & Giờ</div>
              <div className="text-[9px] text-teal-700 font-bold truncate">Micro · Đếm ngược</div>
            </button>

            <button
              onClick={() => { playSound('pop'); setActiveTab('random-picker'); }}
              className="p-3 bg-white hover:bg-purple-50 rounded-2xl border border-slate-100 text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="w-7 h-7 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                <Dices className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-black text-slate-800 leading-tight">Gọi Tên Ngẫu Nhiên</div>
              <div className="text-[9px] text-slate-500 truncate">Vòng quay, Đua vịt</div>
            </button>

            <button
              onClick={() => { playSound('pop'); setActiveTab('teams'); }}
              className="p-3 bg-white hover:bg-orange-50 rounded-2xl border border-slate-100 text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="w-7 h-7 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                <Trophy className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-black text-slate-800 leading-tight">Thi Đua</div>
              <div className="text-[9px] text-slate-500 truncate">Bảng vàng xếp hạng</div>
            </button>

            <button
              onClick={() => { playSound('pop'); onOpenParentPortal(); }}
              className="p-3 bg-white hover:bg-pink-50 rounded-2xl border border-slate-100 text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="w-7 h-7 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-black text-slate-800 leading-tight">Cổng Phụ Huynh</div>
              <div className="text-[9px] text-slate-500 truncate">Tra cứu bằng PIN</div>
            </button>

            {onOpenOfflineModal && (
              <button
                onClick={() => { playSound('pop'); onOpenOfflineModal(); }}
                className="p-3 bg-white hover:bg-emerald-50 rounded-2xl border border-emerald-100 text-left transition-all group cursor-pointer shadow-xs"
              >
                <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <HardDriveDownload className="w-4 h-4" />
                </div>
                <div className="text-[11px] font-black text-slate-800 leading-tight">Tải Dùng Offline</div>
                <div className="text-[9px] text-emerald-600 font-bold truncate">File HTML duy nhất</div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Recent Class Point Feed ticker */}
      {recentLogs.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-3.5">
            <TrendingUp className="w-4 h-4 text-[#4EBA96]" />
            <h3 className="text-sm font-extrabold text-slate-800">
              Nhật Ký Thi Đua Mới Nhất Trong Lớp
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recentLogs.map((log) => {
              const isPos = log.points > 0;
              return (
                <div 
                  key={log.id} 
                  className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2.5 text-xs ${
                    isPos ? 'bg-[#F8FBF8] border-emerald-100' : 'bg-rose-50/40 border-rose-100'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <img src={log.avatar} alt={log.studentName} className="w-7 h-7 rounded-lg bg-emerald-50 shrink-0" />
                    <div className="overflow-hidden">
                      <div className="font-extrabold text-slate-800 truncate">{log.studentName}</div>
                      <div className="text-[11px] text-slate-500 truncate">{log.reason}</div>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-lg font-black shrink-0 ${
                    isPos ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {isPos ? `+${log.points}` : log.points}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
