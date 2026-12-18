import React from 'react';
import { Student, Team } from '../types';
import { 
  Trophy, 
  Sparkles, 
  Award, 
  Star, 
  Crown, 
  Heart, 
  Flame, 
  Smile, 
  TrendingUp, 
  Printer 
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface HallOfFameProps {
  students: Student[];
  teams: Team[];
  onOpenCertificate: (student: Student) => void;
  onOpenStudentDetail: (student: Student) => void;
  className?: string;
}

export const HallOfFame: React.FC<HallOfFameProps> = ({
  students,
  teams,
  onOpenCertificate,
  onOpenStudentDetail,
  className = 'Lớp Học',
}) => {
  // Vinh danh theo NỖ LỰC TRONG TUẦN (mỗi tuần làm lại từ đầu), dựa trên dữ liệu thật
  const pad = (n: number) => String(n).padStart(2, '0');
  const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayOf = (t: string) => {
    const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
    const x = Date.parse(t);
    return isNaN(x) ? '' : iso(new Date(x));
  };
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const prevMonday = new Date(monday);
  prevMonday.setDate(monday.getDate() - 7);
  const weekFrom = iso(monday);
  const prevFrom = iso(prevMonday);
  const today = iso(now);

  const stats = students.map((s) => {
    const real = (s.logs || []).filter((l) => !l.reason?.startsWith('Đổi quà') && !(l.icon === '🔄' && Number(l.points) === 0));
    const thisWeek = real.filter((l) => {
      const d = dayOf(l.timestamp);
      return d >= weekFrom && d <= today;
    });
    const lastWeek = real.filter((l) => {
      const d = dayOf(l.timestamp);
      return d >= prevFrom && d < weekFrom;
    });
    const good = thisWeek.filter((l) => l.points > 0);
    const sum = (arr: typeof real) => arr.filter((l) => l.points > 0).reduce((a, l) => a + l.points, 0);
    const att = Object.entries(s.attendanceHistory || {}).filter(([d]) => d >= weekFrom && d <= today);
    const counts: Record<string, number> = {};
    good.forEach((l) => (counts[l.reason] = (counts[l.reason] || 0) + 1));
    const topDeed = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
    return {
      s,
      week: sum(thisWeek),
      gain: sum(thisWeek) - sum(lastWeek),
      goodCount: good.length,
      negCount: thisWeek.filter((l) => l.points < 0).length,
      helpCount: good.filter((l) => /giúp|bạn|chia sẻ|đoàn kết|nhường|an ủi/i.test(l.reason)).length,
      fullAttendance: att.length > 0 && att.every(([, v]) => v === 'present'),
      topDeed,
    };
  });
  const statOf = (st?: Student) => stats.find((x) => x.s.id === st?.id);
  const pick = (score: (x: (typeof stats)[number]) => number) => {
    const best = [...stats].filter((x) => score(x) > 0).sort((a, b) => score(b) - score(a))[0];
    return best?.s;
  };

  const weekSorted = [...stats].filter((x) => x.week > 0).sort((a, b) => b.week - a.week);
  const top1 = weekSorted[0]?.s;
  const top2 = weekSorted[1]?.s;
  const top3 = weekSorted[2]?.s;

  const mostProgressive = pick((x) => x.gain); // tăng nhiều nhất so với tuần trước
  const disciplineMaster = pick((x) => (x.fullAttendance && x.negCount === 0 ? x.goodCount : 0)); // đi học đầy đủ, không bị nhắc nhở
  const friendlySmile = pick((x) => x.helpCount); // giúp đỡ, chia sẻ với bạn
  const hardWorker = pick((x) => x.goodCount); // nhiều việc tốt nhất
  const deedOf = (st: Student) => statOf(st)?.topDeed || 'Tích cực tham gia các hoạt động của lớp';

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-5 sm:p-7 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-100 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Đại Sảnh Vinh Danh{className ? ` – ${className}` : ''}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Bảng Vàng Tuần Này {className}
            </h2>
            <p className="text-xs text-amber-100 mt-0.5">
              Ghi nhận nỗ lực trong tuần (từ thứ Hai). Mỗi tuần là một cơ hội mới cho mọi bạn.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Top 3 Golden Podium Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200 shadow-md">
        <div className="text-center max-w-md mx-auto mb-6">
          <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 px-3.5 py-1 rounded-full text-xs font-black mb-1">
            <Crown className="w-4 h-4 text-amber-600" />
            NGÔI SAO TÍCH CỰC TUẦN NÀY
          </div>
          <h3 className="text-lg font-black text-slate-800">
            Những bạn có nhiều việc tốt nhất tuần{!top1 && ' – chưa có ghi nhận trong tuần này'}
          </h3>
        </div>

        {/* Podium Layout */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6 items-end max-w-2xl mx-auto pt-6">
          {/* Rank 2 - Silver */}
          {top2 && (
            <div 
              onClick={() => onOpenStudentDetail(top2)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="relative mb-2">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-slate-100 p-1 border-3 border-slate-300 shadow-md group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center">
                  <img src={top2.avatar} alt={top2.name} className="w-full h-full object-contain" />
                </div>
                <span className="absolute -top-3 -left-2 text-2xl drop-shadow">🥈</span>
              </div>
              <div className="text-xs sm:text-sm font-black text-slate-800 text-center truncate max-w-full">
                {top2.name}
              </div>
              <div className="text-xs font-black text-slate-600 flex items-center gap-0.5 mt-0.5">
                <span>+{statOf(top2)?.week || 0}</span>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCertificate(top2);
                }}
                className="mt-2 text-[10px] font-extrabold text-[#4EBA96] hover:underline"
              >
                In Giấy Khen
              </button>

              <div className="w-full h-24 bg-gradient-to-t from-slate-300 to-slate-100 rounded-t-3xl mt-2 flex flex-col items-center justify-center text-slate-600 font-black border-t-2 border-slate-400 shadow-inner">
                <span className="text-lg">#2</span>
                <span className="text-[11px] text-slate-500 font-bold uppercase">Á Quân</span>
              </div>
            </div>
          )}

          {/* Rank 1 - Gold */}
          {top1 && (
            <div 
              onClick={() => onOpenStudentDetail(top1)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="relative mb-2">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-amber-50 p-1.5 border-4 border-amber-400 shadow-xl group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center">
                  <img src={top1.avatar} alt={top1.name} className="w-full h-full object-contain" />
                </div>
                <span className="absolute -top-4 -right-2 text-3xl drop-shadow animate-bounce">👑</span>
                <span className="absolute -top-3 -left-2 text-2xl drop-shadow">🥇</span>
              </div>
              <div className="text-sm sm:text-base font-black text-amber-950 text-center truncate max-w-full">
                {top1.name}
              </div>
              <div className="text-xs sm:text-sm font-black text-amber-600 flex items-center gap-0.5 mt-0.5">
                <span>+{statOf(top1)?.week || 0}</span>
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCertificate(top1);
                }}
                className="mt-2 text-[10px] font-extrabold text-[#4EBA96] hover:underline"
              >
                In Giấy Khen
              </button>

              <div className="w-full h-36 bg-gradient-to-t from-amber-400 via-amber-300 to-amber-200 rounded-t-3xl mt-2 flex flex-col items-center justify-center text-amber-900 font-black border-t-3 border-amber-500 shadow-md">
                <span className="text-2xl">#1</span>
                <span className="text-xs font-black uppercase text-amber-950">QUÁN QUÂN</span>
                <span className="text-[10px] text-amber-800 font-bold">Lớp Học Hạnh Phúc</span>
              </div>
            </div>
          )}

          {/* Rank 3 - Bronze */}
          {top3 && (
            <div 
              onClick={() => onOpenStudentDetail(top3)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="relative mb-2">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-orange-50 p-1 border-3 border-orange-300 shadow-md group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center">
                  <img src={top3.avatar} alt={top3.name} className="w-full h-full object-contain" />
                </div>
                <span className="absolute -top-3 -left-2 text-2xl drop-shadow">🥉</span>
              </div>
              <div className="text-xs sm:text-sm font-black text-slate-800 text-center truncate max-w-full">
                {top3.name}
              </div>
              <div className="text-xs font-black text-orange-600 flex items-center gap-0.5 mt-0.5">
                <span>+{statOf(top3)?.week || 0}</span>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCertificate(top3);
                }}
                className="mt-2 text-[10px] font-extrabold text-[#4EBA96] hover:underline"
              >
                In Giấy Khen
              </button>

              <div className="w-full h-20 bg-gradient-to-t from-orange-300 to-orange-100 rounded-t-3xl mt-2 flex flex-col items-center justify-center text-orange-800 font-black border-t-2 border-orange-400 shadow-inner">
                <span className="text-lg">#3</span>
                <span className="text-[11px] text-orange-700 font-bold uppercase">Hạng Ba</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Four Special Distinction Honors Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Distinction 1: Tiến bộ nhất tuần */}
        {mostProgressive && (
          <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Tiến Bộ Nhất Tuần
              </span>
              <div className="mt-3 flex items-center gap-3">
                <img src={mostProgressive.avatar} alt={mostProgressive.name} className="w-12 h-12 rounded-2xl bg-emerald-50 p-0.5 border" />
                <div className="overflow-hidden">
                  <div className="text-sm font-extrabold text-slate-800 truncate">{mostProgressive.name}</div>
                  <div className="text-xs text-[#FF7D54] font-black">+{statOf(mostProgressive)?.gain} sao so với tuần trước</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2 italic leading-relaxed">
                "{deedOf(mostProgressive)}"
              </p>
            </div>

            <button
              onClick={() => onOpenCertificate(mostProgressive)}
              className="mt-4 w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-[#4EBA96] text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In Giấy Tuyên Dương</span>
            </button>
          </div>
        )}

        {/* Distinction 2: Kiện tướng rèn luyện tháng */}
        {disciplineMaster && (
          <div className="bg-white rounded-3xl p-5 border border-amber-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
                <Award className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                Gương Mẫu Nền Nếp Tuần
              </span>
              <div className="mt-3 flex items-center gap-3">
                <img src={disciplineMaster.avatar} alt={disciplineMaster.name} className="w-12 h-12 rounded-2xl bg-amber-50 p-0.5 border" />
                <div className="overflow-hidden">
                  <div className="text-sm font-extrabold text-slate-800 truncate">{disciplineMaster.name}</div>
                  <div className="text-xs text-amber-600 font-black">Đi học đầy đủ • {statOf(disciplineMaster)?.goodCount} việc tốt</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2 italic leading-relaxed">
                "{deedOf(disciplineMaster)}"
              </p>
            </div>

            <button
              onClick={() => onOpenCertificate(disciplineMaster)}
              className="mt-4 w-full py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In Giấy Tuyên Dương</span>
            </button>
          </div>
        )}

        {/* Distinction 3: Nụ cười thân thiện nhất */}
        {friendlySmile && (
          <div className="bg-white rounded-3xl p-5 border border-pink-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-700 flex items-center justify-center mb-3">
                <Smile className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-900 border border-pink-200">
                Bạn Tốt Của Lớp
              </span>
              <div className="mt-3 flex items-center gap-3">
                <img src={friendlySmile.avatar} alt={friendlySmile.name} className="w-12 h-12 rounded-2xl bg-pink-50 p-0.5 border" />
                <div className="overflow-hidden">
                  <div className="text-sm font-extrabold text-slate-800 truncate">{friendlySmile.name}</div>
                  <div className="text-xs text-pink-600 font-black">{statOf(friendlySmile)?.helpCount} lần giúp đỡ bạn</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2 italic leading-relaxed">
                "{deedOf(friendlySmile)}"
              </p>
            </div>

            <button
              onClick={() => onOpenCertificate(friendlySmile)}
              className="mt-4 w-full py-2 bg-pink-50 hover:bg-pink-100 text-pink-800 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In Giấy Tuyên Dương</span>
            </button>
          </div>
        )}

        {/* Distinction 4: Ong vàng chăm chỉ */}
        {hardWorker && (
          <div className="bg-white rounded-3xl p-5 border border-sky-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-900 border border-sky-200">
                Ong Vàng Chăm Chỉ Tuần
              </span>
              <div className="mt-3 flex items-center gap-3">
                <img src={hardWorker.avatar} alt={hardWorker.name} className="w-12 h-12 rounded-2xl bg-sky-50 p-0.5 border" />
                <div className="overflow-hidden">
                  <div className="text-sm font-extrabold text-slate-800 truncate">{hardWorker.name}</div>
                  <div className="text-xs text-sky-600 font-black">{statOf(hardWorker)?.goodCount} việc tốt trong tuần</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2 italic leading-relaxed">
                "{deedOf(hardWorker)}"
              </p>
            </div>

            <button
              onClick={() => onOpenCertificate(hardWorker)}
              className="mt-4 w-full py-2 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In Giấy Tuyên Dương</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
