import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Minus,
  Bell,
  Volume2,
  VolumeX,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { playSound } from '../utils/audio';

export type AlarmTone = 'bell' | 'victory' | 'chime' | 'off';

export interface CountdownTimerState {
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  taskLabel: string;
  alarmTone: AlarmTone;
  tickLastTen: boolean;
  confettiOnEnd: boolean;
}

export interface CountdownTimerControls {
  setPresetSeconds: (seconds: number) => void;
  toggleRunning: () => void;
  resetTimer: () => void;
  adjustSeconds: (delta: number) => void;
  setTaskLabel: (label: string) => void;
  setAlarmTone: (tone: AlarmTone) => void;
  setTickLastTen: (val: boolean) => void;
  setConfettiOnEnd: (val: boolean) => void;
}

interface CountdownTimerPanelProps {
  timer: CountdownTimerState;
  controls: CountdownTimerControls;
  isProjectorMode?: boolean;
  isFocused?: boolean;
}

const TIME_PRESETS = [
  { label: '1 phút', seconds: 60 },
  { label: '2 phút', seconds: 120 },
  { label: '3 phút', seconds: 180 },
  { label: '5 phút', seconds: 300 },
  { label: '10 phút', seconds: 600 },
  { label: '15 phút', seconds: 900 },
  { label: '20 phút', seconds: 1200 },
  { label: '30 phút', seconds: 1800 },
];

const QUICK_TASKS = [
  'Thảo luận nhóm',
  'Làm bài tập cá nhân',
  'Đọc sách yên lặng',
  'Kiểm tra nhanh',
  'Thu dọn đồ dùng',
  'Giải lao tại chỗ',
];

export const formatCountdownClock = (totalSec: number): string => {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const CountdownTimerPanel: React.FC<CountdownTimerPanelProps> = ({
  timer,
  controls,
  isProjectorMode = false,
  isFocused = false,
}) => {
  const [customMin, setCustomMin] = useState(String(Math.floor(timer.totalSeconds / 60)));
  const [customSec, setCustomSec] = useState(String(timer.totalSeconds % 60));

  const progress =
    timer.totalSeconds > 0
      ? Math.max(0, Math.min(1, timer.remainingSeconds / timer.totalSeconds))
      : 0;

  // Determine dual-coded status
  const isCritical = timer.isRunning && timer.remainingSeconds > 0 && timer.remainingSeconds <= 10;
  const isWarning =
    !isCritical &&
    timer.isRunning &&
    timer.remainingSeconds > 0 &&
    (timer.remainingSeconds <= 30 || progress <= 0.2);

  const phase = timer.isFinished
    ? {
        label: 'Hết giờ rồi!',
        stroke: '#E11D48',
        textClass: 'text-rose-600',
        bannerClass: 'bg-rose-50 border-rose-200 text-rose-700',
      }
    : isCritical
    ? {
        label: '10 giây cuối · Chuẩn bị dừng bút!',
        stroke: '#E11D48',
        textClass: 'text-rose-600',
        bannerClass: 'bg-rose-50 border-rose-200 text-rose-700',
      }
    : isWarning
    ? {
        label: 'Sắp hết giờ · Hoàn thiện bài nhé',
        stroke: '#D97706',
        textClass: 'text-amber-600',
        bannerClass: 'bg-amber-50 border-amber-200 text-amber-800',
      }
    : timer.isRunning
    ? {
        label: 'Đang đếm ngược',
        stroke: '#059669',
        textClass: 'text-emerald-700',
        bannerClass: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      }
    : timer.remainingSeconds < timer.totalSeconds && timer.remainingSeconds > 0
    ? {
        label: 'Đang tạm dừng',
        stroke: '#0284C7',
        textClass: 'text-sky-700',
        bannerClass: 'bg-sky-50 border-sky-200 text-sky-800',
      }
    : {
        label: 'Sẵn sàng bắt đầu',
        stroke: '#4EBA96',
        textClass: 'text-slate-800',
        bannerClass: 'bg-slate-50 border-slate-200 text-slate-600',
      };

  const handleApplyCustomTime = (e: React.FormEvent) => {
    e.preventDefault();
    const m = Math.max(0, Math.min(180, parseInt(customMin || '0', 10) || 0));
    const s = Math.max(0, Math.min(59, parseInt(customSec || '0', 10) || 0));
    const total = m * 60 + s;
    if (total <= 0) return;
    playSound('pop');
    controls.setPresetSeconds(total);
  };

  // SVG Ring geometry
  const ringSize = isProjectorMode || isFocused ? 290 : 230;
  const strokeWidth = isProjectorMode || isFocused ? 14 : 12;
  const radius = (ringSize - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <section className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">
            Đồng Hồ Đếm Ngược
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động chạy ngầm khi chuyển sang tab khác
          </p>
        </div>

        {/* Status label (unboxed text with icon, never hue-only) */}
        <div
          className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 ${phase.bannerClass}`}
        >
          {timer.isFinished ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Clock className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{phase.label}</span>
        </div>
      </div>

      {/* Activity Task Name Input */}
      <div className="space-y-2">
        <input
          type="text"
          value={timer.taskLabel}
          onChange={(e) => controls.setTaskLabel(e.target.value)}
          placeholder="Nhập tên hoạt động (ví dụ: Thảo luận nhóm, Làm bài tập...)"
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#4EBA96] transition-colors"
        />
        {!isProjectorMode && (
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TASKS.map((task) => {
              const active = timer.taskLabel === task;
              return (
                <button
                  key={task}
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    controls.setTaskLabel(task);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  {task}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Giant Circular Countdown Clock */}
      <div className="flex flex-col items-center justify-center py-2">
        <div className="relative flex items-center justify-center">
          <svg
            width={ringSize}
            height={ringSize}
            viewBox={`0 0 ${ringSize} ${ringSize}`}
            className="-rotate-90"
            aria-label={`Còn lại ${formatCountdownClock(timer.remainingSeconds)}`}
          >
            {/* Outer subtle tick ring */}
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={strokeWidth}
            />
            {/* Progress arc */}
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke={phase.stroke}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
            />
          </svg>

          {/* Centered Digital Time Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            {timer.taskLabel && (
              <div className="text-xs sm:text-sm font-extrabold text-slate-500 max-w-[180px] truncate mb-1">
                {timer.taskLabel}
              </div>
            )}
            <div
              className={`font-black tracking-tight tabular-nums leading-none ${
                isProjectorMode || isFocused
                  ? 'text-5xl sm:text-6xl'
                  : 'text-4xl sm:text-5xl'
              } ${phase.textClass}`}
            >
              {formatCountdownClock(timer.remainingSeconds)}
            </div>
            <div className="text-[11px] font-bold text-slate-400 tabular-nums mt-2">
              Tổng: {formatCountdownClock(timer.totalSeconds)}
            </div>
          </div>
        </div>

        {/* Finished Celebration Callout */}
        {timer.isFinished && (
          <div className="mt-3 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold flex items-center gap-2">
            <Bell className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Đã hết thời gian cho hoạt động "{timer.taskLabel || 'Lớp học'}"!</span>
          </div>
        )}
      </div>

      {/* Main Transport Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            playSound('pop');
            controls.adjustSeconds(-60);
          }}
          disabled={timer.remainingSeconds <= 60}
          className="py-2.5 px-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-black transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
          title="Giảm 1 phút"
        >
          <Minus className="w-3.5 h-3.5" />
          <span>1 phút</span>
        </button>

        <button
          type="button"
          onClick={controls.toggleRunning}
          className={`flex-1 min-w-[150px] max-w-[220px] py-3 px-6 rounded-2xl text-white font-black text-sm shadow-sm transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
            timer.isRunning
              ? 'bg-amber-500 hover:bg-amber-600'
              : 'bg-[#4EBA96] hover:bg-[#3da582]'
          }`}
        >
          {timer.isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              <span>Tạm dừng</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>{timer.isFinished ? 'Chạy lại' : 'Bắt đầu'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('pop');
            controls.resetTimer();
          }}
          className="py-2.5 px-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          title="Đặt lại thời gian ban đầu"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Đặt lại</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('pop');
            controls.adjustSeconds(60);
          }}
          className="py-2.5 px-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-black transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
          title="Thêm 1 phút"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>1 phút</span>
        </button>
      </div>

      {/* Presets & Custom Time Settings */}
      <div className="pt-4 border-t border-slate-100 space-y-3.5">
        {/* Quick Duration Presets */}
        <div className="grid grid-cols-4 gap-1.5">
          {TIME_PRESETS.map((preset) => {
            const isSelected = timer.totalSeconds === preset.seconds && !timer.isRunning;
            return (
              <button
                key={preset.seconds}
                type="button"
                onClick={() => {
                  playSound('pop');
                  controls.setPresetSeconds(preset.seconds);
                  setCustomMin(String(Math.floor(preset.seconds / 60)));
                  setCustomSec('0');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Custom Minutes / Seconds Input */}
        <form onSubmit={handleApplyCustomTime} className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-600 shrink-0">Tùy chỉnh:</span>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              max={180}
              value={customMin}
              onChange={(e) => setCustomMin(e.target.value)}
              aria-label="Số phút"
              className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-200 text-center text-xs font-black text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
            />
            <span className="text-xs font-bold text-slate-500">phút</span>
            <input
              type="number"
              min={0}
              max={59}
              value={customSec}
              onChange={(e) => setCustomSec(e.target.value)}
              aria-label="Số giây"
              className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-200 text-center text-xs font-black text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
            />
            <span className="text-xs font-bold text-slate-500">giây</span>
          </div>
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            Áp dụng
          </button>
        </form>

        {/* Alarm Tone & Audio Options */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="timer-alarm-tone" className="font-bold text-slate-600 flex items-center gap-1">
              <Bell className="w-3.5 h-3.5 text-amber-500" />
              <span>Chuông hết giờ:</span>
            </label>
            <select
              id="timer-alarm-tone"
              value={timer.alarmTone}
              onChange={(e) => controls.setAlarmTone(e.target.value as AlarmTone)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
            >
              <option value="bell">Chuông trường</option>
              <option value="victory">Nhạc chiến thắng</option>
              <option value="chime">Chime nhẹ nhàng</option>
              <option value="off">Im lặng</option>
            </select>
            {timer.alarmTone !== 'off' && (
              <button
                type="button"
                onClick={() => playSound(timer.alarmTone as 'bell' | 'victory' | 'chime')}
                className="text-emerald-700 hover:underline font-bold cursor-pointer"
              >
                Nghe thử
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playSound('pop');
                controls.setTickLastTen(!timer.tickLastTen);
              }}
              className={`inline-flex items-center gap-1 font-bold cursor-pointer ${
                timer.tickLastTen ? 'text-emerald-700' : 'text-slate-400'
              }`}
            >
              {timer.tickLastTen ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Tích tắc 10s cuối</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('pop');
                controls.setConfettiOnEnd(!timer.confettiOnEnd);
              }}
              className={`inline-flex items-center gap-1 font-bold cursor-pointer ${
                timer.confettiOnEnd ? 'text-amber-600' : 'text-slate-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pháo hoa</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
