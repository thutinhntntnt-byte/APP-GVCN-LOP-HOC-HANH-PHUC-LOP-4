import React, { useState, useMemo } from 'react';
import { Student, Team } from '../types';
import { StudentCard } from './StudentCard';
import { 
  UserPlus, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Users, 
  Sparkles, 
  Award, 
  Cake, 
  Calendar,
  FileSpreadsheet,
  Upload
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { getBirthdayInfo, getTodayBirthdays, getThisMonthBirthdays } from '../utils/birthday';

interface StudentListProps {
  students: Student[];
  teams: Team[];
  classNameText?: string;
  onOpenDetails: (student: Student) => void;
  onOpenAddModal: () => void;
  onOpenBatchImport?: () => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string) => void;
  onQuickWater: (studentId: string) => void;
  onQuickWeed: (studentId: string) => void;
  onUpdateAvatar?: (studentId: string, newAvatar: string) => void;
  onOpenBirthdayModal?: (student?: Student) => void;
}

export const StudentList: React.FC<StudentListProps> = ({
  students,
  teams,
  classNameText,
  onOpenDetails,
  onOpenAddModal,
  onOpenBatchImport,
  onEditStudent,
  onDeleteStudent,
  onQuickWater,
  onQuickWeed,
  onUpdateAvatar,
  onOpenBirthdayModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<number | 'all'>('all');
  const [birthdayFilter, setBirthdayFilter] = useState<'all' | 'today' | 'this_month'>('all');
  const [sortBy, setSortBy] = useState<'stars-desc' | 'stars-asc' | 'name' | 'team' | 'birthday'>('stars-desc');

  const todayCount = getTodayBirthdays(students).length;
  const thisMonthCount = getThisMonthBirthdays(students).length;

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.secretCode.includes(searchTerm);
        const matchesTeam = selectedTeam === 'all' || s.teamId === selectedTeam;
        
        let matchesBirthday = true;
        if (birthdayFilter === 'today') {
          const info = getBirthdayInfo(s.dob);
          matchesBirthday = !!info?.isToday;
        } else if (birthdayFilter === 'this_month') {
          const info = getBirthdayInfo(s.dob);
          matchesBirthday = info?.month === (new Date().getMonth() + 1);
        }

        return matchesSearch && matchesTeam && matchesBirthday;
      })
      .sort((a, b) => {
        if (sortBy === 'stars-desc') return b.stars - a.stars;
        if (sortBy === 'stars-asc') return a.stars - b.stars;
        if (sortBy === 'name') return a.name.localeCompare(b.name, 'vi');
        if (sortBy === 'team') return a.teamId - b.teamId;
        if (sortBy === 'birthday') {
          const infoA = getBirthdayInfo(a.dob);
          const infoB = getBirthdayInfo(b.dob);
          const monthA = infoA?.month || 12;
          const monthB = infoB?.month || 12;
          if (monthA !== monthB) return monthA - monthB;
          return (infoA?.day || 31) - (infoB?.day || 31);
        }
        return 0;
      });
  }, [students, searchTerm, selectedTeam, birthdayFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Top Header & Search/Filter Controls */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#4EBA96] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-black text-slate-800">
                Hồ Sơ Măng Non {classNameText ? `– ${classNameText}` : ''}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Quản lý ngày sinh nhật, nhiệm vụ, sở trường, ước mơ và mã bí mật tra cứu của học sinh ({students.length} bạn)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Birthday Center Button */}
            {onOpenBirthdayModal && (
              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  onOpenBirthdayModal();
                }}
                className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer shadow-sm ${
                  todayCount > 0
                    ? 'bg-rose-500 hover:bg-rose-600 text-white animate-bounce'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                }`}
              >
                <Cake className="w-4 h-4" />
                <span>Lịch Sinh Nhật</span>
                {todayCount > 0 ? (
                  <span className="px-1.5 py-0.2 bg-yellow-300 text-yellow-950 rounded-full text-[10px]">
                    {todayCount} hôm nay!
                  </span>
                ) : (
                  <span className="text-[10px] text-rose-500">({thisMonthCount} trong tháng)</span>
                )}
              </button>
            )}

            {/* Batch Import Excel Button */}
            {onOpenBatchImport && (
              <button
                id="batch-import-excel-btn"
                onClick={() => {
                  playSound('pop');
                  onOpenBatchImport();
                }}
                title="Tải lên danh sách học sinh từ file Excel hoặc dán văn bản cả lớp"
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-black rounded-2xl border-2 border-emerald-300 hover:border-emerald-400 shadow-sm transition-all cursor-pointer transform active:scale-95 shrink-0"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Nhập Từ Excel / File</span>
              </button>
            )}

            {/* Add Student Button */}
            <button
              id="add-student-btn"
              onClick={() => {
                playSound('pop');
                onOpenAddModal();
              }}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#4EBA96] hover:bg-[#3da381] text-white text-xs font-black rounded-2xl shadow-md shadow-emerald-200 transition-all cursor-pointer transform active:scale-95 shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm 1 Bạn Mới</span>
            </button>
          </div>
        </div>

        {/* Filter controls row */}
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo tên, nhiệm vụ, ngày sinh, mã..."
              className="w-full pl-9 pr-3.5 py-2 rounded-2xl border border-slate-200 focus:border-[#4EBA96] text-xs font-semibold text-slate-800 outline-none transition-all"
            />
          </div>

          {/* Filter by Team */}
          <div>
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full px-3 py-2 rounded-2xl border border-slate-200 focus:border-[#4EBA96] text-xs font-bold text-slate-700 outline-none bg-white"
            >
              <option value="all">🌟 Tất cả 4 Tổ ({students.length} bạn)</option>
              {teams.map((t) => {
                const count = students.filter((s) => s.teamId === t.id).length;
                return (
                  <option key={t.id} value={t.id}>
                    {t.mascot} {t.name} ({count} bạn)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Birthday Filter */}
          <div>
            <select
              value={birthdayFilter}
              onChange={(e) => setBirthdayFilter(e.target.value as any)}
              className="w-full px-3 py-2 rounded-2xl border border-rose-200 focus:border-rose-400 text-xs font-bold text-rose-800 outline-none bg-rose-50/40"
            >
              <option value="all">🎂 Tất cả ngày sinh ({students.length})</option>
              <option value="today">🎉 Sinh nhật hôm nay ({todayCount})</option>
              <option value="this_month">🌸 Sinh nhật trong tháng ({thisMonthCount})</option>
            </select>
          </div>

          {/* Sort order */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 rounded-2xl border border-slate-200 focus:border-[#4EBA96] text-xs font-bold text-slate-700 outline-none bg-white"
            >
              <option value="stars-desc">⭐ Điểm sao cao nhất</option>
              <option value="stars-asc">🌱 Điểm sao thấp nhất</option>
              <option value="birthday">🎂 Theo ngày sinh (Tháng 1-12)</option>
              <option value="name">🔤 Theo tên (A-Z)</option>
              <option value="team">👥 Theo Tổ sinh hoạt</option>
            </select>
          </div>
        </div>
      </div>

      {/* Student Cards Grid */}
      {filteredStudents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              teams={teams}
              onOpenDetails={onOpenDetails}
              onEditStudent={onEditStudent}
              onDeleteStudent={onDeleteStudent}
              onQuickWater={onQuickWater}
              onQuickWeed={onQuickWeed}
              onUpdateAvatar={onUpdateAvatar}
              onOpenBirthdayCelebration={onOpenBirthdayModal}
            />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-emerald-200 shadow-sm space-y-4">
          <div className="w-18 h-18 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl shadow-xs">
            🌱
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-800">
              Chưa Có Học Sinh Nào Trong Danh Sách Lớp
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Thầy/Cô có thể tải lên tệp Excel (.xlsx, .xls) của cả lớp trong 3 giây hoặc thêm từng bạn thủ công để bắt đầu gieo mầm hoa điểm tốt.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {onOpenBatchImport && (
              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  onOpenBatchImport();
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-black shadow-md shadow-emerald-200 transition-all cursor-pointer transform active:scale-95"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Tải Lên Danh Sách Từ Excel / CSV</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playSound('pop');
                onOpenAddModal();
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm Thủ Công Từng Bạn</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3 text-2xl">
            🔍
          </div>
          <h3 className="text-base font-extrabold text-slate-700">
            Không tìm thấy học sinh phù hợp
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Vui lòng thử tìm kiếm bằng từ khóa khác hoặc xóa bộ lọc để hiển thị toàn bộ danh sách.
          </p>
        </div>
      )}
    </div>
  );
};

