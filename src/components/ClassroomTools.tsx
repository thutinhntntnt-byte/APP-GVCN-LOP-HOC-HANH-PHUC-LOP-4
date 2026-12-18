import React, { useState, useEffect } from 'react';
import { Maximize2, Minimize2, Mic, Timer, Columns2 } from 'lucide-react';
import { NoiseMeterPanel } from './NoiseMeterPanel';
import {
  CountdownTimerPanel,
  CountdownTimerState,
  CountdownTimerControls,
} from './CountdownTimerPanel';
import { playSound } from '../utils/audio';

interface ClassroomToolsProps {
  classNameText?: string;
  studentCount: number;
  timer: CountdownTimerState;
  timerControls: CountdownTimerControls;
  onRewardWholeClass?: (points: number, reason: string) => void;
}

type ToolViewMode = 'both' | 'noise' | 'timer';

export const ClassroomTools: React.FC<ClassroomToolsProps> = ({
  classNameText,
  studentCount,
  timer,
  timerControls,
  onRewardWholeClass,
}) => {
  const [viewMode, setViewMode] = useState<ToolViewMode>('both');
  const [isProjectorMode, setIsProjectorMode] = useState(false);

  // Allow Esc key to exit projector mode cleanly
  useEffect(() => {
    if (!isProjectorMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsProjectorMode(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isProjectorMode]);

  const toggleProjectorMode = () => {
    playSound('pop');
    if (!isProjectorMode) {
      setIsProjectorMode(true);
      // Try native browser fullscreen; if blocked inside iframe, CSS full-viewport overlay still works seamlessly
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      setIsProjectorMode(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const content = (
    <div className={isProjectorMode ? 'max-w-7xl mx-auto space-y-5' : 'space-y-5'}>
      {/* Workspace Toolbar */}
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-xs p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            Công Cụ Điều Hành Lớp Học
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {classNameText ? `${classNameText} · ` : ''}
            Kết hợp Máy Đo Tiếng Ồn & Đồng Hồ Đếm Ngược cho giờ học tập trung
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented View Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                playSound('pop');
                setViewMode('both');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'both'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Song song</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('pop');
                setViewMode('noise');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'noise'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Đo Tiếng Ồn</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('pop');
                setViewMode('timer');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'timer'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>Đếm Ngược</span>
            </button>
          </div>

          {/* Projector / Fullscreen Button */}
          <button
            type="button"
            onClick={toggleProjectorMode}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              isProjectorMode
                ? 'bg-slate-800 hover:bg-slate-900 text-white'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}
            title={isProjectorMode ? 'Thoát chế độ trình chiếu (Esc)' : 'Phóng to trình chiếu lên màn hình lớp'}
          >
            {isProjectorMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Thoát trình chiếu</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Trình chiếu lớp</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Tools Grid */}
      <div
        className={`grid gap-5 items-stretch ${
          viewMode === 'both' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1 max-w-3xl mx-auto'
        }`}
      >
        {(viewMode === 'both' || viewMode === 'noise') && (
          <NoiseMeterPanel
            classNameText={classNameText}
            studentCount={studentCount}
            onRewardWholeClass={onRewardWholeClass}
            isProjectorMode={isProjectorMode}
            isFocused={viewMode === 'noise'}
          />
        )}

        {(viewMode === 'both' || viewMode === 'timer') && (
          <CountdownTimerPanel
            timer={timer}
            controls={timerControls}
            isProjectorMode={isProjectorMode}
            isFocused={viewMode === 'timer'}
          />
        )}
      </div>
    </div>
  );

  if (isProjectorMode) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8FBF8] overflow-y-auto p-4 sm:p-8">
        {content}
      </div>
    );
  }

  return content;
};
