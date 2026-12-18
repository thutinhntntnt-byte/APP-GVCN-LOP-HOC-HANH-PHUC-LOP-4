import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  Check, 
  School, 
  UserCheck, 
  BookOpen, 
  Heart, 
  Layers, 
  ArrowRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { ClassBanner } from '../types';
import { playSound } from '../utils/audio';

interface TeacherLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  banner: ClassBanner;
  onLogin: (updatedBanner: Partial<ClassBanner>) => void;
  isFirstVisit?: boolean;
}

const SUGGESTED_SLOGANS = [
  'Học hết sức - Chơi hết mình - Vững bước tương lai',
  'Mỗi ngày đến trường là một ngày vui',
  'Đoàn kết - Chăm ngoan - Tự tin - Tỏa sáng',
  'Lớp học hạnh phúc - Nơi ươm mầm ước mơ',
  'Kỷ luật - Tự giác - Yêu thương - Trách nhiệm',
];

const SUGGESTED_THEMES = [
  'Chủ điểm: Em Yêu Trường Em',
  'Chủ điểm: Bông Hoa Điểm 10 Dâng Thầy Cô',
  'Chủ điểm: Tiếp Bước Lên Đoàn - Đội Viên Gương Mẫu',
  'Chủ điểm: Giữ Vở Sạch - Rèn Chữ Đẹp',
  'Chủ điểm: Nụ Cười Thân Thiện & Việc Tốt Mỗi Ngày',
];

export const TeacherLoginModal: React.FC<TeacherLoginModalProps> = ({
  isOpen,
  onClose,
  banner,
  onLogin,
  isFirstVisit = false,
}) => {
  const getCleanValue = (val?: string) => {
    if (!val) return '';
    const legacyPatterns = [
      'cô dương thị thu tình',
      'dương thị thu tình',
      'cô thu tình',
      'lớp 3/1',
      '3/1',
    ];
    if (legacyPatterns.includes(val.trim().toLowerCase())) return '';
    return val;
  };

  const [teacherName, setTeacherName] = useState(getCleanValue(banner.teacherName));
  const [className, setClassName] = useState(getCleanValue(banner.className));
  const [slogan, setSlogan] = useState(banner.slogan || SUGGESTED_SLOGANS[0]);
  const [themeTitle, setThemeTitle] = useState(banner.themeTitle || SUGGESTED_THEMES[0]);
  const [monthTag, setMonthTag] = useState(banner.monthTag || 'Tháng 9 Rực Rỡ');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTeacherName(getCleanValue(banner.teacherName));
      setClassName(getCleanValue(banner.className));
      setSlogan(banner.slogan || SUGGESTED_SLOGANS[0]);
      setThemeTitle(banner.themeTitle || SUGGESTED_THEMES[0]);
      setMonthTag(banner.monthTag || 'Tháng 9 Rực Rỡ');
      setError('');
    }
  }, [isOpen, banner]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName.trim()) {
      setError('Vui lòng nhập Tên Giáo Viên Chủ Nhiệm (GVCN)');
      playSound('weed');
      return;
    }
    if (!className.trim()) {
      setError('Vui lòng nhập Tên Lớp Học');
      playSound('weed');
      return;
    }

    playSound('victory');
    onLogin({
      teacherName: teacherName.trim(),
      className: className.trim(),
      slogan: slogan.trim(),
      themeTitle: themeTitle.trim(),
      monthTag: monthTag.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-emerald-100 flex flex-col max-h-[92vh] animate-scaleUp">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 p-5 sm:p-6 text-white relative">
          {!isFirstVisit && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
              title="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
              <GraduationCap className="w-7 h-7 text-amber-200" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-amber-200 text-xs font-bold mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Cổng Đăng Nhập & Thiết Lập Giáo Viên</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                {isFirstVisit ? 'Chào Mừng Thầy / Cô Chủ Nhiệm' : 'Đổi Thông Tin GVCN & Lớp Học'}
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5">
                Nhập tên GVCN và Tên Lớp để đồng bộ toàn bộ bảng tin, giấy khen, điểm danh & phụ huynh
              </p>
            </div>
          </div>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <span className="text-sm">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Teacher Name Input */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
            <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>Họ Và Tên Giáo Viên Chủ Nhiệm (GVCN) <span className="text-rose-500">*</span></span>
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={teacherName}
              onChange={(e) => {
                setTeacherName(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-inner"
            />
            <p className="text-[11px] text-slate-500">
              Tên Thầy/Cô sẽ tự động xuất hiện trên <strong>Banner</strong>, <strong>Giấy Khen</strong>, <strong>Báo Cáo Chuyên Cần Zalo</strong> và <strong>Cổng Phụ Huynh</strong>.
            </p>
          </div>

          {/* Class Name Input */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
            <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
              <School className="w-4 h-4 text-teal-600" />
              <span>Tên Lớp Học Phụ Trách <span className="text-rose-500">*</span></span>
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={className}
              onChange={(e) => {
                setClassName(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-black text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-inner"
            />
            <p className="text-[11px] text-slate-500">
              Nhập chính xác tên lớp học để hệ thống tự động gắn vào tiêu đề bảng tin, danh sách và giấy khen.
            </p>
          </div>

          {/* Slogan & Theme */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
            <div>
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5 uppercase tracking-wide mb-1">
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Khẩu Hiệu / Slogan Lớp Học</span>
              </label>
              <input
                type="text"
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                placeholder="VD: Học hết sức - Chơi hết mình..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 font-medium text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {SUGGESTED_SLOGANS.slice(0, 3).map((slog, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlogan(slog)}
                    className="text-[10px] bg-white border border-slate-200 text-slate-600 hover:text-amber-700 px-2 py-0.5 rounded-md hover:bg-amber-50 cursor-pointer"
                  >
                    {slog}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                  <span>Chủ điểm tuần / tháng</span>
                </label>
                <input
                  type="text"
                  value={themeTitle}
                  onChange={(e) => setThemeTitle(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-purple-500" />
                  <span>Đợt thi đua</span>
                </label>
                <input
                  type="text"
                  value={monthTag}
                  onChange={(e) => setMonthTag(e.target.value)}
                  placeholder="VD: Tháng 9 Rực Rỡ"
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-medium focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            {!isFirstVisit && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-sm transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
            )}

            <button
              type="submit"
              className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black rounded-xl text-sm transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Đăng Nhập & Đồng Bộ Lên Banner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
