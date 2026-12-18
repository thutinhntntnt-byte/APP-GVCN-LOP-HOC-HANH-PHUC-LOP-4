import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageCircleQuestion,
  Sparkles,
  BookOpen,
  Heart,
  Users,
  Image as ImageIcon,
} from 'lucide-react';
import { ClassMeetingScript } from '../types';
import { playSound } from '../utils/audio';

interface ClassScriptPresentationModalProps {
  script: ClassMeetingScript | null;
  classNameText?: string;
  teacherName?: string;
  onClose: () => void;
}

export const ClassScriptPresentationModal: React.FC<ClassScriptPresentationModalProps> = ({
  script,
  classNameText,
  teacherName,
  onClose,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [viewingVisualRefIndex, setViewingVisualRefIndex] = useState<number | null>(null);

  useEffect(() => {
    setSlideIndex(0);
    setViewingVisualRefIndex(null);
  }, [script?.id]);

  const visualRefs = (script?.references || []).filter((r) => Boolean(r.previewDataUrl));
  const totalSlides = script ? script.rows.length + 1 : 0;

  useEffect(() => {
    if (!script) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewingVisualRefIndex !== null) {
          setViewingVisualRefIndex(null);
        } else {
          onClose();
        }
      } else if (viewingVisualRefIndex === null && (e.key === 'ArrowRight' || e.key === ' ')) {
        e.preventDefault();
        setSlideIndex((i) => Math.min(totalSlides - 1, i + 1));
      } else if (viewingVisualRefIndex === null && e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlideIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [script, totalSlides, onClose, viewingVisualRefIndex]);

  if (!script) return null;

  const isCover = slideIndex === 0;
  const currentRow = !isCover ? script.rows[slideIndex - 1] : null;
  const activeVisualRef =
    viewingVisualRefIndex !== null ? visualRefs[viewingVisualRefIndex] || null : null;

  return (
    <div className="fixed inset-0 z-50 bg-[#F4FAF6] flex flex-col overflow-hidden">
      {/* Presentation Top Bar */}
      <header className="px-5 sm:px-8 py-4 bg-white border-b border-emerald-100 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shrink-0">
            T{script.week}
          </div>
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-black text-slate-800 truncate">
              {script.title}
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-2 truncate">
              <span>Tuần {script.week}</span>
              <span aria-hidden="true">·</span>
              <span>{script.durationMinutes} phút</span>
              {classNameText && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{classNameText}</span>
                </>
              )}
              {teacherName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>GVCN: {teacherName}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {visualRefs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playSound('pop');
                setViewingVisualRefIndex((curr) => (curr === null ? 0 : null));
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                viewingVisualRefIndex !== null
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Ảnh tham chiếu ({visualRefs.length})</span>
            </button>
          )}
          <span className="text-xs font-bold text-slate-500 tabular-nums">
            Trang {slideIndex + 1} / {totalSlides}
          </span>
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            <span>Thoát trình chiếu</span>
          </button>
        </div>
      </header>

      {/* Presentation Slide Canvas */}
      <main className="flex-1 overflow-y-auto px-5 sm:px-10 py-6 sm:py-10 flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-3xl border border-emerald-100 shadow-lg p-6 sm:p-10 space-y-6">
          {isCover ? (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <div className="text-sm font-extrabold text-emerald-700 tracking-wide">
                  Sinh Hoạt Lớp · Tuần {script.week} · Hoạt Động Trải Nghiệm 4
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                  {script.title}
                </h1>
                <p className="text-base sm:text-lg font-bold text-slate-600">
                  Chủ đề: {script.topic} · Thời lượng: {script.durationMinutes} phút
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                {script.objectives && (
                  <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-black text-emerald-900">
                      <BookOpen className="w-4 h-4 text-emerald-600" />
                      <span>Mục tiêu tiết sinh hoạt</span>
                    </div>
                    <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                      {script.objectives}
                    </p>
                  </div>
                )}

                {script.praiseAndReminder && (
                  <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-black text-amber-900">
                      <Heart className="w-4 h-4 text-rose-500" />
                      <span>Tuyên dương & Nhắc nhở nhẹ nhàng</span>
                    </div>
                    <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                      {script.praiseAndReminder}
                    </p>
                  </div>
                )}
              </div>

              {script.preparationNotes && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-700">
                  <strong className="text-slate-900">Chuẩn bị: </strong>
                  <span className="whitespace-pre-line">{script.preparationNotes}</span>
                </div>
              )}
            </div>
          ) : currentRow ? (
            <div className="space-y-6">
              {/* Slide Step Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="text-xs font-extrabold text-emerald-700">
                    Hoạt động {slideIndex} / {script.rows.length}
                  </div>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-1">
                    {currentRow.activity}
                  </h2>
                </div>
                <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm sm:text-base font-black flex items-center gap-2 tabular-nums">
                  <Clock className="w-4 h-4" />
                  <span>{currentRow.time}</span>
                </div>
              </div>

              {/* Guiding Questions Highlight (Big for students) */}
              {currentRow.guidingQuestions && (
                <div className="p-5 sm:p-6 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-amber-900">
                    <MessageCircleQuestion className="w-5 h-5 text-amber-600" />
                    <span>Câu hỏi gợi mở cùng cả lớp</span>
                  </div>
                  <div className="text-base sm:text-xl font-bold text-slate-900 whitespace-pre-line leading-relaxed">
                    {currentRow.guidingQuestions}
                  </div>
                </div>
              )}

              {/* Teacher Script & Organization */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-800">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Lời dẫn của giáo viên</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-800 italic whitespace-pre-line leading-relaxed">
                    {currentRow.teacherScript}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-slate-700">
                    <Users className="w-4 h-4 text-slate-600" />
                    <span>Cách tổ chức</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                    {currentRow.organization}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </main>

      {/* Bottom Slide Navigation Bar */}
      <footer className="px-5 sm:px-8 py-3.5 bg-white border-t border-emerald-100 flex items-center justify-between gap-4 shrink-0">
        <button
          type="button"
          disabled={slideIndex === 0}
          onClick={() => {
            playSound('pop');
            setSlideIndex((i) => Math.max(0, i - 1));
          }}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Trang trước</span>
        </button>

        {/* Step selector buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-2xl py-0.5">
          <button
            type="button"
            onClick={() => setSlideIndex(0)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              slideIndex === 0
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Giới thiệu
          </button>
          {script.rows.map((row, idx) => (
            <button
              key={row.id}
              type="button"
              onClick={() => setSlideIndex(idx + 1)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                slideIndex === idx + 1
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {idx + 1}. {row.activity.slice(0, 20)}
              {row.activity.length > 20 ? '…' : ''}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={slideIndex >= totalSlides - 1}
          onClick={() => {
            playSound('pop');
            setSlideIndex((i) => Math.min(totalSlides - 1, i + 1));
          }}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <span>Trang tiếp</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* Optional Reference Visual Lightbox Overlay inside Presentation Mode */}
      {activeVisualRef && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/85 flex flex-col p-4 sm:p-8"
          onClick={() => setViewingVisualRefIndex(null)}
        >
          <div
            className="flex items-center justify-between gap-4 text-white pb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black truncate">{activeVisualRef.name}</div>
              {activeVisualRef.extractedText && (
                <div className="text-xs text-slate-300 truncate mt-0.5">
                  {activeVisualRef.extractedText.slice(0, 140)}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {visualRefs.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setViewingVisualRefIndex((idx) =>
                        idx === null ? 0 : (idx - 1 + visualRefs.length) % visualRefs.length
                      )
                    }
                    className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                    title="Ảnh trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-bold tabular-nums">
                    {(viewingVisualRefIndex ?? 0) + 1}/{visualRefs.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setViewingVisualRefIndex((idx) =>
                        idx === null ? 0 : (idx + 1) % visualRefs.length
                      )
                    }
                    className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                    title="Ảnh tiếp"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setViewingVisualRefIndex(null)}
                className="px-3 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                <span>Đóng</span>
              </button>
            </div>
          </div>

          <div
            className="flex-1 min-h-0 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeVisualRef.previewDataUrl}
              alt={activeVisualRef.name}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain rounded-2xl bg-white shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
