import React from 'react';
import { ActiveTab } from '../types';
import { Home, Users, Flower2, CalendarCheck, Gift, Trophy, HeartHandshake, Database } from 'lucide-react';
import { playSound } from '../utils/audio';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenParentPortal: () => void;
  onOpenGoogleSheets: () => void;
  isSheetsConnected: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenParentPortal,
  onOpenGoogleSheets,
  isSheetsConnected
}) => {
  const handleTabClick = (tab: ActiveTab) => {
    playSound('pop');
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-emerald-100 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-2 py-1.5 safe-area-bottom">
      <div className="max-w-md mx-auto grid grid-cols-5 items-center gap-1 text-center">
        {/* Tab 1: Dashboard */}
        <button
          id="mobile-bottom-dashboard"
          onClick={() => handleTabClick('dashboard')}
          className={`flex flex-col items-center py-1 rounded-xl transition-all ${
            activeTab === 'dashboard'
              ? 'text-[#4EBA96] font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className={`w-5 h-5 mb-0.5 ${activeTab === 'dashboard' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
          <span className="text-[10px] tracking-tight">Bảng Tin</span>
        </button>

        {/* Tab 2: Students */}
        <button
          id="mobile-bottom-students"
          onClick={() => handleTabClick('students')}
          className={`flex flex-col items-center py-1 rounded-xl transition-all ${
            activeTab === 'students'
              ? 'text-[#4EBA96] font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className={`w-5 h-5 mb-0.5 ${activeTab === 'students' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
          <span className="text-[10px] tracking-tight">Măng Non</span>
        </button>

        {/* Tab 3: Garden (Center Hero Action) */}
        <button
          id="mobile-bottom-garden"
          onClick={() => handleTabClick('garden')}
          className="flex flex-col items-center relative -top-3 group cursor-pointer"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 transform active:scale-90 ${
            activeTab === 'garden'
              ? 'bg-gradient-to-tr from-[#4EBA96] to-[#3aa682] ring-4 ring-emerald-100 scale-105 shadow-emerald-300'
              : 'bg-gradient-to-tr from-[#4EBA96] to-emerald-400 shadow-emerald-200'
          }`}>
            <Flower2 className="w-6 h-6 animate-pulse" />
          </div>
          <span className={`text-[10px] tracking-tight mt-0.5 font-bold ${
            activeTab === 'garden' ? 'text-[#4EBA96]' : 'text-slate-600'
          }`}>
            Tưới Hoa
          </span>
        </button>

        {/* Tab 4: Attendance */}
        <button
          id="mobile-bottom-attendance"
          onClick={() => handleTabClick('attendance')}
          className={`flex flex-col items-center py-1 rounded-xl transition-all ${
            activeTab === 'attendance'
              ? 'text-[#4EBA96] font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarCheck className={`w-5 h-5 mb-0.5 ${activeTab === 'attendance' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
          <span className="text-[10px] tracking-tight">Chuyên Cần</span>
        </button>

        {/* Tab 5: Rewards / More */}
        <button
          id="mobile-bottom-rewards"
          onClick={() => handleTabClick('rewards')}
          className={`flex flex-col items-center py-1 rounded-xl transition-all ${
            activeTab === 'rewards'
              ? 'text-[#4EBA96] font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Gift className={`w-5 h-5 mb-0.5 ${activeTab === 'rewards' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
          <span className="text-[10px] tracking-tight">Đổi Quà</span>
        </button>
      </div>
    </nav>
  );
};
