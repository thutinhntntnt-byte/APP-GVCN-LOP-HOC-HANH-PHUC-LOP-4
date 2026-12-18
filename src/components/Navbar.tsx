import React from 'react';
import { ActiveTab, ClassBanner } from '../types';
import { 
  Sparkles, 
  Users, 
  Flower2, 
  Gift, 
  Trophy, 
  CalendarCheck, 
  Award, 
  HeartHandshake, 
  Volume2, 
  VolumeX, 
  RotateCcw,
  Sparkle,
  Home,
  Database,
  Dices,
  Camera,
  Cake,
  UserCheck,
  GraduationCap,
  HardDriveDownload,
  Download,
  ClipboardList,
  Timer,
  FileText,
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  banner: ClassBanner;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  onOpenParentPortal: () => void;
  onOpenGoogleSheets: () => void;
  isSheetsConnected?: boolean;
  pendingSync?: number;
  syncError?: string;
  onResetData: () => void;
  onOpenLogoModal?: () => void;
  todayBirthdaysCount?: number;
  onOpenBirthdayModal?: () => void;
  onOpenTeacherLogin?: () => void;
  onOpenOfflineModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  banner,
  soundEnabled,
  setSoundEnabled,
  onOpenParentPortal,
  onOpenGoogleSheets,
  isSheetsConnected = false,
  pendingSync = 0,
  syncError = '',
  onResetData,
  onOpenLogoModal,
  todayBirthdaysCount = 0,
  onOpenBirthdayModal,
  onOpenTeacherLogin,
  onOpenOfflineModal,
}) => {
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'dashboard', label: 'Bảng Tin', icon: <Home className="w-4 h-4" />, color: 'hover:text-[#4EBA96]' },
    { id: 'class-script', label: 'Soạn Kịch Bản Sinh Hoạt Lớp', icon: <FileText className="w-4 h-4" />, color: 'hover:text-indigo-600' },
    { id: 'students', label: 'Hồ Sơ Măng Non', icon: <Users className="w-4 h-4" />, color: 'hover:text-[#FF7D54]' },
    { id: 'garden', label: 'Vườn Hoa Điểm Tốt', icon: <Flower2 className="w-4 h-4" />, color: 'hover:text-[#4EBA96]' },
    { id: 'rewards', label: 'Đổi Thưởng', icon: <Gift className="w-4 h-4" />, color: 'hover:text-[#FFC83B]' },
    { id: 'teams', label: 'Thi Đua', icon: <Trophy className="w-4 h-4" />, color: 'hover:text-[#FF7D54]' },
    { id: 'random-picker', label: 'Gọi Tên Ngẫu Nhiên', icon: <Dices className="w-4 h-4" />, color: 'hover:text-purple-600' },
    { id: 'classroom-tools', label: 'Đo Tiếng Ồn & Đếm Ngược', icon: <Timer className="w-4 h-4" />, color: 'hover:text-teal-600' },
    { id: 'attendance', label: 'Chuyên Cần', icon: <CalendarCheck className="w-4 h-4" />, color: 'hover:text-[#38BDF8]' },
    { id: 'report', label: 'Tổng Kết & Gửi PH', icon: <ClipboardList className="w-4 h-4" />, color: 'hover:text-pink-600' },
    { id: 'hall-of-fame', label: 'Vinh Danh', icon: <Award className="w-4 h-4" />, color: 'hover:text-[#FFC83B]' },
  ];

  const handleTabClick = (tabId: ActiveTab) => {
    playSound('pop');
    setActiveTab(tabId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-sm">
      {/* Top micro bar with Class name & Teacher info */}
      <div className="bg-gradient-to-r from-[#4EBA96] via-[#3aa682] to-[#FF7D54] text-white text-xs px-4 py-1.5 font-medium flex items-center justify-between shadow-inner">
        <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap min-w-0 flex-1 mr-2">
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              if (onOpenTeacherLogin) onOpenTeacherLogin();
            }}
            className="bg-white/20 hover:bg-white/30 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5 transition-all cursor-pointer border border-white/25 active:scale-95 shadow-xs"
            title="Bấm để đăng nhập hoặc đổi tên GVCN và Lớp học"
          >
            <Sparkles className="w-3 h-3 text-amber-200" />
            <span>{banner.className || 'Chọn Lớp'}</span>
            <span className="opacity-70 text-[10px]">▼</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('pop');
              if (onOpenTeacherLogin) onOpenTeacherLogin();
            }}
            className="hidden sm:inline-flex items-center gap-1 text-white/95 hover:text-amber-200 transition-colors cursor-pointer min-w-0"
            title="Bấm để đổi tên Giáo Viên Chủ Nhiệm"
          >
            <UserCheck className="w-3.5 h-3.5 text-amber-200" />
            <span className="truncate">GVCN: <strong>{banner.teacherName || 'Chưa nhập'}</strong></span>
          </button>
          <span className="hidden 2xl:inline text-white/70">•</span>
          <span className="hidden 2xl:inline italic text-white/95 truncate max-w-xs">
            "{banner.slogan}"
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenOfflineModal && (
            <button
              id="offline-download-top-btn"
              onClick={() => {
                playSound('pop');
                onOpenOfflineModal();
              }}
              className="flex items-center gap-1 px-2.5 py-0.5 bg-white/25 hover:bg-white/35 text-white font-black rounded-full transition-all text-[11px] shadow-sm transform active:scale-95 cursor-pointer border border-white/30"
              title="Tải ứng dụng về máy tính để sử dụng hoàn toàn Offline không cần mạng"
            >
              <HardDriveDownload className="w-3.5 h-3.5 text-amber-200" />
              <span className="hidden xl:inline">Tải Dùng Offline (.html)</span>
            </button>
          )}

          {onOpenTeacherLogin && (
            <button
              id="teacher-login-btn"
              onClick={() => {
                playSound('pop');
                onOpenTeacherLogin();
              }}
              className="flex items-center gap-1 px-2.5 py-0.5 bg-white/25 hover:bg-white/35 text-white font-black rounded-full transition-all text-[11px] shadow-sm transform active:scale-95 cursor-pointer border border-white/30"
              title="Đăng nhập hoặc đổi tên GVCN & Lớp"
            >
              <GraduationCap className="w-3.5 h-3.5 text-amber-200" />
              <span className="hidden xl:inline">Đăng Nhập GVCN</span>
            </button>
          )}

          {onOpenBirthdayModal && (
            <button
              id="birthday-alert-btn"
              onClick={() => {
                playSound('pop');
                onOpenBirthdayModal();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 font-extrabold rounded-full transition-all text-[11px] shadow-sm transform active:scale-95 cursor-pointer ${
                todayBirthdaysCount > 0
                  ? 'bg-rose-500 hover:bg-rose-600 text-white animate-bounce'
                  : 'bg-white/20 hover:bg-white/30 text-white'
              }`}
              title={`Báo sinh nhật măng non ${banner.className}`}
            >
              <Cake className="w-3.5 h-3.5 text-yellow-200" />
              <span>Sinh Nhật</span>
              {todayBirthdaysCount > 0 && (
                <span className="px-1.5 py-0.2 bg-yellow-300 text-yellow-950 text-[10px] font-black rounded-full shadow-xs">
                  {todayBirthdaysCount}
                </span>
              )}
            </button>
          )}

          <button
            id="google-sheets-btn"
            onClick={() => {
              playSound('pop');
              onOpenGoogleSheets();
            }}
            className={`flex items-center gap-1 px-2.5 py-0.5 font-bold rounded-full transition-all text-[11px] shadow-sm transform active:scale-95 cursor-pointer ${
              isSheetsConnected 
                ? 'bg-emerald-800/80 hover:bg-emerald-900 text-white' 
                : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
            title={
              !isSheetsConnected
                ? 'Chưa kết nối Google Sheets – dữ liệu chỉ lưu trên máy này'
                : pendingSync > 0
                ? `Còn ${pendingSync} thao tác chờ gửi lên Google Sheets. ${syncError}`
                : 'Đã kết nối – mọi thao tác tự lưu lên Google Sheets'
            }
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Google Sheets</span>
            {isSheetsConnected && pendingSync > 0 && (
              <span className="px-1.5 rounded-full bg-amber-300 text-amber-950 text-[10px] font-black">{pendingSync} chờ</span>
            )}
            <span className={`w-2 h-2 rounded-full ${isSheetsConnected ? 'bg-emerald-300 animate-pulse' : 'bg-white/50'}`}></span>
          </button>

          <button
            id="parent-portal-top-btn"
            onClick={() => {
              playSound('pop');
              onOpenParentPortal();
            }}
            className="flex items-center gap-1 px-2.5 py-0.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold rounded-full transition-all text-[11px] shadow-sm transform active:scale-95 cursor-pointer"
            title="Tra cứu tình hình học tập dành cho Ba Mẹ"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-red-600" />
            <span>Cổng Phụ Huynh</span>
          </button>

          <button
            id="sound-toggle-btn"
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (!soundEnabled) playSound('pop');
            }}
            className="p-1 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-70" />}
          </button>

          <button
            id="reset-data-btn"
            onClick={onResetData}
            className="p-1 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            title={`Đặt lại dữ liệu mẫu ${banner.className}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between py-2.5">
          {/* Logo & Brand title */}
          <div className="flex items-center gap-3 select-none">
            <div 
              onClick={(e) => {
                e.stopPropagation();
                playSound('pop');
                if (onOpenLogoModal) {
                  onOpenLogoModal();
                } else {
                  handleTabClick('dashboard');
                }
              }}
              title="Bấm để đổi ảnh Logo lớp học"
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-[#4EBA96] to-[#7bd389] p-0.5 border border-emerald-300 shadow-md shadow-emerald-200 hover:scale-105 transition-transform overflow-hidden flex items-center justify-center cursor-pointer group/logo"
            >
              {banner.classLogo ? (
                <img 
                  src={banner.classLogo} 
                  alt="Logo Lớp Học" 
                  className="w-full h-full object-contain rounded-xl bg-white/95" 
                />
              ) : (
                <Flower2 className="w-6 h-6 text-white animate-pulse" />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/logo:opacity-100 flex items-center justify-center text-white transition-opacity rounded-xl">
                <Camera className="w-4 h-4" />
              </div>
            </div>

            <div 
              onClick={() => handleTabClick('dashboard')}
              className="cursor-pointer group"
            >
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-lg font-black text-slate-800 tracking-tight group-hover:text-[#4EBA96] transition-colors">
                  Lớp Học Hạnh Phúc
                </h1>
                {banner.className && (
                  <span className="bg-emerald-100 text-emerald-800 text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                    {banner.className}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Hệ thống Quản lý & Thi đua rèn luyện Tiểu học
              </p>
            </div>
          </div>

          {/* Desktop: Active Context Breadcrumb & Status */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-emerald-50/80 border border-emerald-100 text-xs font-bold text-slate-700">
              <span className="text-emerald-600 flex items-center gap-1 font-black">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Không gian làm việc:</span>
              </span>
              <span className="text-slate-800 font-black">
                {tabs.find((t) => t.id === activeTab)?.label || 'Bảng Tin'}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Nav Scroller */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-mobile-tab-${tab.id}`}
                onClick={() => handleTabClick(tab.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#4EBA96] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
