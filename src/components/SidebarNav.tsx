import React from 'react';
import { ActiveTab, ClassBanner, Student } from '../types';
import { 
  Home, 
  Users, 
  Flower2, 
  Trophy, 
  CalendarCheck, 
  Gift, 
  Dices, 
  Award, 
  HeartHandshake, 
  HardDriveDownload, 
  Database, 
  Cake, 
  GraduationCap, 
  Volume2, 
  VolumeX, 
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Star,
  CheckCircle2,
  Camera,
  ClipboardList,
  Timer,
  FileText,
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface SidebarNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  banner: ClassBanner;
  students: Student[];
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  onOpenParentPortal: () => void;
  onOpenGoogleSheets: () => void;
  isSheetsConnected: boolean;
  onResetData: () => void;
  onOpenLogoModal?: () => void;
  todayBirthdaysCount?: number;
  onOpenBirthdayModal?: () => void;
  onOpenTeacherLogin?: () => void;
  onOpenOfflineModal?: () => void;
  isCollapsed?: boolean;
  setIsCollapsed?: (val: boolean) => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  setActiveTab,
  banner,
  students,
  soundEnabled,
  setSoundEnabled,
  onOpenParentPortal,
  onOpenGoogleSheets,
  isSheetsConnected,
  onResetData,
  onOpenLogoModal,
  todayBirthdaysCount = 0,
  onOpenBirthdayModal,
  onOpenTeacherLogin,
  onOpenOfflineModal,
  isCollapsed = false,
  setIsCollapsed,
}) => {
  const totalStars = students.reduce((acc, s) => acc + s.stars, 0);

  const handleTabClick = (tabId: ActiveTab) => {
    playSound('pop');
    setActiveTab(tabId);
  };

  const navSections = [
    {
      title: 'HỌC TẬP & RÈN LUYỆN',
      items: [
        {
          id: 'dashboard' as ActiveTab,
          label: 'Bảng Tin Lớp Học',
          shortLabel: 'Bảng Tin',
          icon: <Home className="w-4 h-4" />,
          color: 'text-emerald-600',
          activeBg: 'bg-[#4EBA96] text-white shadow-md shadow-emerald-200',
          hoverBg: 'hover:bg-emerald-50 text-slate-700 hover:text-emerald-700',
          badge: null,
        },
        {
          id: 'class-script' as ActiveTab,
          label: 'Soạn Kịch Bản Sinh Hoạt Lớp',
          shortLabel: 'Kịch Bản SHL',
          icon: <FileText className="w-4 h-4" />,
          color: 'text-indigo-600',
          activeBg: 'bg-indigo-600 text-white shadow-md shadow-indigo-200',
          hoverBg: 'hover:bg-indigo-50 text-slate-700 hover:text-indigo-700',
          badge: null,
        },
        {
          id: 'students' as ActiveTab,
          label: 'Hồ Sơ Măng Non',
          shortLabel: 'Măng Non',
          icon: <Users className="w-4 h-4" />,
          color: 'text-amber-500',
          activeBg: 'bg-[#FF7D54] text-white shadow-md shadow-orange-200',
          hoverBg: 'hover:bg-amber-50 text-slate-700 hover:text-amber-700',
          badge: `${students.length} bạn`,
        },
        {
          id: 'garden' as ActiveTab,
          label: 'Vườn Hoa Điểm Tốt',
          shortLabel: 'Vườn Hoa',
          icon: <Flower2 className="w-4 h-4" />,
          color: 'text-emerald-500',
          activeBg: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-200',
          hoverBg: 'hover:bg-emerald-50 text-slate-700 hover:text-emerald-700',
          badge: `${totalStars} ⭐`,
        },
        {
          id: 'teams' as ActiveTab,
          label: 'Thi Đua',
          shortLabel: 'Thi Đua',
          icon: <Trophy className="w-4 h-4" />,
          color: 'text-orange-500',
          activeBg: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-200',
          hoverBg: 'hover:bg-orange-50 text-slate-700 hover:text-orange-700',
          badge: '4 Tổ',
        },
      ],
    },
    {
      title: 'HOẠT ĐỘNG & KHEN THƯỞNG',
      items: [
        {
          id: 'attendance' as ActiveTab,
          label: 'Chuyên Cần & Điểm Danh',
          shortLabel: 'Chuyên Cần',
          icon: <CalendarCheck className="w-4 h-4" />,
          color: 'text-sky-500',
          activeBg: 'bg-[#38BDF8] text-white shadow-md shadow-sky-200',
          hoverBg: 'hover:bg-sky-50 text-slate-700 hover:text-sky-700',
          badge: null,
        },
        {
          id: 'rewards' as ActiveTab,
          label: 'Cửa Hàng Đổi Thưởng',
          shortLabel: 'Đổi Thưởng',
          icon: <Gift className="w-4 h-4" />,
          color: 'text-pink-500',
          activeBg: 'bg-pink-500 text-white shadow-md shadow-pink-200',
          hoverBg: 'hover:bg-pink-50 text-slate-700 hover:text-pink-700',
          badge: null,
        },
        {
          id: 'random-picker' as ActiveTab,
          label: 'Gọi Tên Ngẫu Nhiên',
          shortLabel: 'Quay Số',
          icon: <Dices className="w-4 h-4" />,
          color: 'text-purple-500',
          activeBg: 'bg-purple-600 text-white shadow-md shadow-purple-200',
          hoverBg: 'hover:bg-purple-50 text-slate-700 hover:text-purple-700',
          badge: 'Vòng quay',
        },
        {
          id: 'classroom-tools' as ActiveTab,
          label: 'Đo Tiếng Ồn & Đếm Ngược',
          shortLabel: 'Đo Ồn & Giờ',
          icon: <Timer className="w-4 h-4" />,
          color: 'text-teal-600',
          activeBg: 'bg-teal-600 text-white shadow-md shadow-teal-200',
          hoverBg: 'hover:bg-teal-50 text-slate-700 hover:text-teal-700',
          badge: null,
        },
        {
          id: 'report' as ActiveTab,
          label: 'Tổng Kết & Gửi Phụ Huynh',
          shortLabel: 'Tổng Kết',
          icon: <ClipboardList className="w-4 h-4" />,
          color: 'text-pink-500',
          activeBg: 'bg-pink-500 text-white shadow-md shadow-pink-200',
          hoverBg: 'hover:bg-pink-50 text-slate-700 hover:text-pink-700',
          badge: null,
        },
        {
          id: 'hall-of-fame' as ActiveTab,
          label: 'Bảng Vàng Vinh Danh',
          shortLabel: 'Vinh Danh',
          icon: <Award className="w-4 h-4" />,
          color: 'text-amber-500',
          activeBg: 'bg-amber-500 text-white shadow-md shadow-amber-200',
          hoverBg: 'hover:bg-amber-50 text-slate-700 hover:text-amber-700',
          badge: null,
        },
      ],
    },
  ];

  return (
    <aside 
      className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-emerald-100 shadow-sm transition-all duration-300 select-none z-30 sticky top-0 h-screen ${
        isCollapsed ? 'w-20' : 'w-72'
      }`}
    >
      {/* 1. Sidebar Header / Logo */}
      <div className="p-4 border-b border-emerald-50 bg-gradient-to-br from-emerald-50/50 via-white to-amber-50/30 flex items-center justify-between gap-2 shrink-0">
        <div 
          onClick={() => {
            playSound('pop');
            setActiveTab('dashboard');
          }}
          className="flex items-center gap-3 overflow-hidden cursor-pointer group flex-1"
        >
          {/* Logo container */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              playSound('pop');
              if (onOpenLogoModal) onOpenLogoModal();
            }}
            title="Bấm để đổi Logo lớp học"
            className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#4EBA96] to-[#7bd389] p-0.5 border border-emerald-300 shadow-md shadow-emerald-100 group-hover:scale-105 transition-transform overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
          >
            {banner.classLogo ? (
              <img 
                src={banner.classLogo} 
                alt="Logo Lớp Học" 
                className="w-full h-full object-contain rounded-xl bg-white/95" 
              />
            ) : (
              <Flower2 className="w-6 h-6 text-white" />
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity rounded-xl">
              <Camera className="w-4 h-4" />
            </div>
          </div>

          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-slate-800 tracking-tight truncate group-hover:text-emerald-600 transition-colors">
                  Lớp Học Hạnh Phúc
                </span>
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-md truncate">
                  {banner.className || 'Lớp Học'}
                </span>
                <span className="text-[10px] text-slate-400 font-bold truncate">
                  {banner.teacherName ? `GV: ${banner.teacherName}` : 'Tiểu Học'}
                </span>
              </div>
            </div>
          )}
        </div>

        {setIsCollapsed && (
          <button
            onClick={() => {
              playSound('pop');
              setIsCollapsed(!isCollapsed);
            }}
            className="w-7 h-7 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-500 hover:text-emerald-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={isCollapsed ? 'Mở rộng thanh menu' : 'Thu gọn thanh menu'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* 2. Main Navigation Column Items */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-200">
        {navSections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>{section.title}</span>
              </div>
            )}

            <div className="space-y-1">
              {section.items.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`sidebar-tab-${tab.id}`}
                    onClick={() => handleTabClick(tab.id)}
                    title={tab.label}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-black transition-all duration-200 cursor-pointer ${
                      isActive ? tab.activeBg : tab.hoverBg
                    } ${isCollapsed ? 'justify-center' : 'justify-between'}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 ' + tab.color
                      }`}>
                        {tab.icon}
                      </div>

                      {!isCollapsed && (
                        <span className="truncate text-left">{tab.label}</span>
                      )}
                    </div>

                    {!isCollapsed && tab.badge && (
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                        isActive ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* 3. Utility & Portals Section */}
        <div className="space-y-1 pt-2 border-t border-slate-100">
          {!isCollapsed && (
            <div className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
              KẾT NỐI & TIỆN ÍCH
            </div>
          )}

          {/* Parent portal */}
          <button
            onClick={() => { playSound('pop'); onOpenParentPortal(); }}
            title="Cổng Tra Cứu Phụ Huynh"
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold text-slate-700 hover:bg-amber-50 hover:text-amber-900 transition-all cursor-pointer ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <HeartHandshake className="w-4 h-4 text-red-500" />
              </div>
              {!isCollapsed && <span className="truncate">Cổng Phụ Huynh</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                PIN
              </span>
            )}
          </button>

          {/* Offline Download */}
          {onOpenOfflineModal && (
            <button
              onClick={() => { playSound('pop'); onOpenOfflineModal(); }}
              title="Tải Bản Offline (.html)"
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 transition-all cursor-pointer ${
                isCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <HardDriveDownload className="w-4 h-4" />
                </div>
                {!isCollapsed && <span className="truncate">Tải Về Offline</span>}
              </div>
              {!isCollapsed && (
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  .HTML
                </span>
              )}
            </button>
          )}

          {/* Google Sheets Sync */}
          <button
            onClick={() => { playSound('pop'); onOpenGoogleSheets(); }}
            title="Đồng Bộ Google Sheets"
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold text-slate-700 hover:bg-teal-50 hover:text-teal-900 transition-all cursor-pointer ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Database className="w-4 h-4" />
              </div>
              {!isCollapsed && <span className="truncate">Google Sheets</span>}
            </div>
            {!isCollapsed && (
              <span className={`w-2 h-2 rounded-full ${isSheetsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
            )}
          </button>

          {/* Birthday Modal trigger */}
          {onOpenBirthdayModal && (
            <button
              onClick={() => { playSound('pop'); onOpenBirthdayModal(); }}
              title="Sinh Nhật Măng Non"
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-900 transition-all cursor-pointer ${
                isCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <Cake className="w-4 h-4 text-rose-500" />
                </div>
                {!isCollapsed && <span className="truncate">Báo Sinh Nhật</span>}
              </div>
              {!isCollapsed && todayBirthdaysCount > 0 && (
                <span className="text-[10px] font-black bg-rose-500 text-white px-2 py-0.5 rounded-full animate-bounce">
                  {todayBirthdaysCount} bạn
                </span>
              )}
            </button>
          )}

          {/* Teacher Login */}
          {onOpenTeacherLogin && (
            <button
              onClick={() => { playSound('pop'); onOpenTeacherLogin(); }}
              title="Đăng Nhập GVCN & Cấu Hình Lớp"
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-900 transition-all cursor-pointer ${
                isCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                {!isCollapsed && <span className="truncate">Đăng Nhập GVCN</span>}
              </div>
            </button>
          )}
        </div>
      </div>

      {/* 4. Sidebar Bottom Footer Card */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/80 shrink-0">
        {!isCollapsed ? (
          <div className="p-2.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span className="flex items-center gap-1 text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{banner.className || 'Lớp Học'}</span>
              </span>
              <span className="text-amber-600 font-extrabold flex items-center gap-0.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>{totalStars} ⭐</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100">
              <button
                onClick={() => {
                  setSoundEnabled(!soundEnabled);
                  if (!soundEnabled) playSound('pop');
                }}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 text-[10px] font-bold text-slate-600 transition-colors cursor-pointer"
                title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
                <span>{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
              </button>

              <button
                onClick={onResetData}
                className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                title="Khôi phục dữ liệu ban đầu"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-1">
            <button
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                if (!soundEnabled) playSound('pop');
              }}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
