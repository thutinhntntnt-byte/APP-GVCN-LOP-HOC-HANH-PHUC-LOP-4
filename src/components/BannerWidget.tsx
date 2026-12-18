import React, { useState } from 'react';
import { ClassBanner } from '../types';
import { Sparkles, Edit3, Check, Palette, Heart, Sun, Trees, CloudRain, Stars, Camera, Image as ImageIcon, Flower2, GraduationCap, UserCheck } from 'lucide-react';
import { playSound } from '../utils/audio';
import { ClassLogoModal } from './ClassLogoModal';

interface BannerWidgetProps {
  banner: ClassBanner;
  onUpdateBanner: (banner: ClassBanner) => void;
  totalStudents: number;
  totalFlowers: number;
  onOpenTeacherLogin?: () => void;
}

export const BannerWidget: React.FC<BannerWidgetProps> = ({
  banner,
  onUpdateBanner,
  totalStudents,
  totalFlowers,
  onOpenTeacherLogin,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [formBanner, setFormBanner] = useState<ClassBanner>(banner);

  const bgStyles: Record<string, { bgClass: string; accentColor: string; name: string; icon: React.ReactNode }> = {
    nature: {
      bgClass: 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600',
      accentColor: 'text-emerald-100',
      name: 'Vườn Xanh Mát',
      icon: <Trees className="w-4 h-4" />,
    },
    sunshine: {
      bgClass: 'bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400',
      accentColor: 'text-amber-100',
      name: 'Nắng Ấm Áp',
      icon: <Sun className="w-4 h-4" />,
    },
    rainbow: {
      bgClass: 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500',
      accentColor: 'text-pink-100',
      name: 'Cầu Vồng Tuổi Thơ',
      icon: <Sparkles className="w-4 h-4" />,
    },
    sky: {
      bgClass: 'bg-gradient-to-r from-sky-400 via-cyan-500 to-teal-500',
      accentColor: 'text-sky-100',
      name: 'Bầu Trời Xanh',
      icon: <CloudRain className="w-4 h-4" />,
    },
  };

  const handleSave = () => {
    playSound('pop');
    onUpdateBanner(formBanner);
    setIsEditing(false);
  };

  const handleSaveLogo = (newLogoUrl: string) => {
    const updated = { ...banner, classLogo: newLogoUrl };
    onUpdateBanner(updated);
    setFormBanner((prev) => ({ ...prev, classLogo: newLogoUrl }));
  };

  const currentStyle = bgStyles[banner.bgStyle] || bgStyles.nature;

  return (
    <div className={`relative overflow-hidden rounded-3xl ${currentStyle.bgClass} text-white shadow-xl shadow-emerald-900/10 p-5 sm:p-7 transition-all duration-500`}>
      {/* Decorative background illustrations & soft bokeh shapes */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-10 w-48 h-48 bg-amber-300/15 rounded-full blur-xl pointer-events-none" />
      
      {/* Floating decorative elements */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playSound('pop');
            setIsLogoModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-xs font-bold transition-all transform active:scale-95 cursor-pointer shadow-sm border border-white/25"
          title="Đổi ảnh biểu trưng / logo lớp học"
        >
          <Camera className="w-3.5 h-3.5 text-amber-200" />
          <span className="hidden sm:inline">Đổi Logo Lớp</span>
        </button>

        <button
          id="edit-banner-btn"
          onClick={() => {
            playSound('pop');
            setIsEditing(!isEditing);
            setFormBanner(banner);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-xs font-bold transition-all transform active:scale-95 cursor-pointer shadow-sm border border-white/25"
        >
          {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
          <span>{isEditing ? 'Đóng chỉnh sửa' : 'Cài đặt Tên Lớp & GVCN'}</span>
        </button>
      </div>

      {!isEditing ? (
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-3">
              {/* Class Logo with Hover Camera trigger */}
              <div 
                onClick={() => {
                  playSound('pop');
                  setIsLogoModalOpen(true);
                }}
                title="Bấm vào để đổi ảnh Logo lớp học"
                className="relative group/logo cursor-pointer shrink-0"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/95 p-1.5 border-2 border-white/80 shadow-xl flex items-center justify-center overflow-hidden group-hover/logo:scale-105 group-hover/logo:ring-4 group-hover/logo:ring-amber-300 transition-all">
                  {banner.classLogo ? (
                    <img 
                      src={banner.classLogo} 
                      alt="Logo Lớp Học" 
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center text-white">
                      <Flower2 className="w-9 h-9 animate-pulse" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/logo:opacity-100 flex flex-col items-center justify-center text-white transition-opacity rounded-2xl">
                    <Camera className="w-5 h-5 drop-shadow" />
                    <span className="text-[9px] font-black uppercase mt-0.5">Đổi Logo</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-200 text-xs sm:text-sm font-extrabold mb-1.5 shadow-inner">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>{banner.monthTag}</span>
                  <span className="text-white/60">•</span>
                  <span className="text-white">{banner.themeTitle}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight drop-shadow-sm text-white font-['Nunito']">
                  Lớp Học Hạnh Phúc {banner.className ? `– ${banner.className}` : ''}
                </h2>
              </div>
            </div>

            <p className="mt-1 text-sm sm:text-base font-semibold text-emerald-50/95 flex items-center gap-2 italic">
              <Heart className="w-4 h-4 text-rose-300 shrink-0 fill-rose-300" />
              "{banner.slogan}"
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  if (onOpenTeacherLogin) {
                    onOpenTeacherLogin();
                  } else {
                    setIsEditing(true);
                  }
                }}
                className="bg-black/20 hover:bg-black/30 transition-all px-3.5 py-1.5 rounded-xl flex items-center gap-2 cursor-pointer border border-white/20 active:scale-95 shadow-xs"
                title="Bấm để đổi tên Giáo Viên Chủ Nhiệm và Lớp Học"
              >
                <GraduationCap className="w-4 h-4 text-amber-200" />
                <span className="text-amber-200 font-bold">GVCN:</span>
                <span className="font-black text-white underline decoration-dotted underline-offset-2">
                  {banner.teacherName || 'Chưa nhập (Bấm để điền)'}
                </span>
                <span className="text-[10px] bg-white/20 text-white font-bold px-1.5 py-0.5 rounded-md ml-1">
                  {banner.teacherName ? 'Đổi' : 'Nhập'}
                </span>
              </button>

              <div className="bg-black/15 backdrop-blur-sm px-3.5 py-1.5 rounded-xl flex items-center gap-2 border border-white/10">
                <span className="text-emerald-200 font-bold">Năm học:</span>
                <span className="font-extrabold text-white">2026 - 2027</span>
              </div>
            </div>
          </div>

          {/* Quick stats badges on right */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-center shadow-lg transform hover:-translate-y-1 transition-transform">
              <div className="text-2xl sm:text-3xl font-black text-amber-200 drop-shadow">
                {totalStudents}
              </div>
              <div className="text-[11px] sm:text-xs font-bold text-white/90 uppercase tracking-wider mt-0.5">
                Măng Non
              </div>
            </div>

            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-center shadow-lg transform hover:-translate-y-1 transition-transform">
              <div className="text-2xl sm:text-3xl font-black text-amber-300 drop-shadow flex items-center justify-center gap-1">
                <span>{totalFlowers}</span>
                <span className="text-lg">⭐</span>
              </div>
              <div className="text-[11px] sm:text-xs font-bold text-white/90 uppercase tracking-wider mt-0.5">
                Hoa Điểm Tốt
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Edit Mode Form */
        <div className="relative z-10 bg-black/20 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/20">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Palette className="w-4 h-4 text-amber-300" />
              Tùy chỉnh Thông Tin Lớp Học & Chủ Điểm
            </h3>
            <span className="text-[11px] bg-white/20 text-amber-200 px-2.5 py-0.5 rounded-full font-bold">
              {formBanner.className || banner.className} • {formBanner.teacherName || banner.teacherName}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Class Name input */}
            <div>
              <label className="block text-xs font-bold text-amber-200 mb-1">
                🏫 Tên Lớp Học:
              </label>
              <input
                type="text"
                autoComplete="off"
                value={formBanner.className}
                onChange={(e) => setFormBanner({ ...formBanner, className: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl bg-white/95 text-slate-800 text-sm font-black focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-inner"
              />
              <p className="text-[10px] text-white/70 mt-1">
                Tự động đồng bộ lên biểu ngữ, giấy khen và báo cáo
              </p>
            </div>

            {/* Teacher Name input */}
            <div>
              <label className="block text-xs font-bold text-amber-200 mb-1">
                👩‍🏫 Tên Giáo Viên Chủ Nhiệm (GVCN):
              </label>
              <input
                type="text"
                autoComplete="off"
                value={formBanner.teacherName}
                onChange={(e) => setFormBanner({ ...formBanner, teacherName: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl bg-white/95 text-slate-800 text-sm font-black focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-inner"
              />
              <p className="text-[10px] text-white/70 mt-1">
                Hiển thị trên giấy khen, bảng vinh danh và cổng phụ huynh
              </p>
            </div>

            {/* Theme Title */}
            <div>
              <label className="block text-xs font-bold text-white/90 mb-1">
                🌺 Chủ điểm tuần / tháng:
              </label>
              <input
                type="text"
                value={formBanner.themeTitle}
                onChange={(e) => setFormBanner({ ...formBanner, themeTitle: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl bg-white/90 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="Ví dụ: Chủ điểm Em Yêu Trường Em"
              />
            </div>

            {/* Month Tag */}
            <div>
              <label className="block text-xs font-bold text-white/90 mb-1">
                📅 Nhãn tháng / Đợt thi đua:
              </label>
              <input
                type="text"
                value={formBanner.monthTag}
                onChange={(e) => setFormBanner({ ...formBanner, monthTag: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl bg-white/90 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="Ví dụ: Tháng 9 Rực Rỡ"
              />
            </div>

            {/* Slogan */}
            <div>
              <label className="block text-xs font-bold text-white/90 mb-1">
                🌟 Khẩu hiệu / Slogan Lớp:
              </label>
              <input
                type="text"
                value={formBanner.slogan}
                onChange={(e) => setFormBanner({ ...formBanner, slogan: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl bg-white/90 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="Khẩu hiệu lớp học"
              />
            </div>

            {/* Class Logo Trigger */}
            <div>
              <label className="block text-xs font-bold text-white/90 mb-1">
                🖼️ Ảnh Logo Lớp Học:
              </label>
              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  setIsLogoModalOpen(true);
                }}
                className="w-full px-3 py-1.5 rounded-xl bg-white/90 text-slate-800 text-xs font-bold flex items-center justify-between hover:bg-white transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  {formBanner.classLogo ? (
                    <img src={formBanner.classLogo} alt="Logo" className="w-5 h-5 object-contain rounded-md border border-slate-200" />
                  ) : (
                    <div className="w-5 h-5 rounded-md bg-emerald-500 text-white flex items-center justify-center">
                      <Flower2 className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <span className="truncate">{formBanner.classLogo ? 'Đã có ảnh logo' : 'Logo mặc định'}</span>
                </div>
                <span className="text-[#4EBA96] font-black shrink-0 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5" /> Đổi
                </span>
              </button>
            </div>

            {/* Theme Background Style */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-white/90 mb-1.5">
                🎨 Tông màu hình nền Bảng Tin:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(bgStyles).map(([key, style]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormBanner({ ...formBanner, bgStyle: key })}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      formBanner.bgStyle === key
                        ? 'bg-white text-slate-800 shadow-md ring-2 ring-amber-300 scale-102 font-black'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {style.icon}
                    <span className="truncate">{style.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-xs text-white/70">
                ✨ Mọi thay đổi về Tên Lớp và GVCN sẽ tự động đồng bộ sang tất cả các chức năng.
              </span>
              <button
                type="button"
                onClick={handleSave}
                className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black rounded-xl text-sm transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Lưu Thay Đổi Thông Tin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Class Logo Picker Modal */}
      <ClassLogoModal
        isOpen={isLogoModalOpen}
        onClose={() => setIsLogoModalOpen(false)}
        currentLogo={banner.classLogo}
        className={banner.className}
        onSaveLogo={handleSaveLogo}
      />
    </div>
  );
};

