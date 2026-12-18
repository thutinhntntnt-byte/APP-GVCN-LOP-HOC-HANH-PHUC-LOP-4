import React, { useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  BookMarked,
  Save,
  Presentation,
  Copy,
  Check,
  FileDown,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  AlertTriangle,
  Edit3,
  Search,
  Clock,
  FileText,
  FileType,
  Image as ImageIcon,
  Upload,
  Eye,
  Paperclip,
  Loader2,
  Trophy,
  CalendarCheck,
  Heart,
} from 'lucide-react';
import {
  Student,
  Team,
  ClassMeetingScript,
  ClassScriptRow,
  ScriptReferenceItem,
} from '../types';
import {
  aggregateLast7DaysStats,
  formatScriptAsText,
  exportScriptToWord,
} from '../utils/classScriptStats';
import { generateLocalClassMeetingScript } from '../utils/classScriptGenerator';
import {
  ACCEPTED_REFERENCE_EXTENSIONS,
  countWords,
  formatFileSize,
  parseReferenceFile,
  suggestTopicFromReferences,
} from '../utils/referenceParser';
import { ClassScriptPresentationModal } from './ClassScriptPresentationModal';
import { ScriptReferenceViewerModal } from './ScriptReferenceViewerModal';
import { playSound } from '../utils/audio';

interface ClassMeetingScriptBuilderProps {
  students: Student[];
  teams: Team[];
  classNameText?: string;
  teacherName?: string;
  savedScripts: ClassMeetingScript[];
  isSheetsConnected: boolean;
  onSaveScript: (script: ClassMeetingScript) => void;
  onDeleteScript: (scriptId: string) => void;
}

const ACTIVITY_OPTIONS = [
  'Sơ kết tuần',
  'Trạm cảm xúc',
  'Video nhân vật AI',
  'Trò chơi',
  'Sắm vai',
  'Cam kết tuần mới',
];

const SUGGESTED_TOPICS = [
  'Lớp học an toàn – Yêu thương và lắng nghe',
  'Nói lời hay – Làm việc tốt mỗi ngày',
  'Tình bạn đẹp – Đoàn kết trong học tập',
  'Quản lý cảm xúc – Bình tĩnh khi gặp khó khăn',
  'Giữ gìn trường lớp xanh – sạch – đẹp',
  'Biết ơn thầy cô và người thân',
];

type WorkspaceView = 'editor' | 'library';

const nowFormatted = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const ClassMeetingScriptBuilder: React.FC<ClassMeetingScriptBuilderProps> = ({
  students,
  teams,
  classNameText,
  teacherName,
  savedScripts,
  isSheetsConnected,
  onSaveScript,
  onDeleteScript,
}) => {
  const [view, setView] = useState<WorkspaceView>('editor');

  // Form states
  const [week, setWeek] = useState<number>(1);
  const [topic, setTopic] = useState<string>('');
  const [durationMinutes, setDurationMinutes] = useState<number>(35);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([...ACTIVITY_OPTIONS]);

  // Generation & active script state
  const [variantIndex, setVariantIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const [activeScript, setActiveScript] = useState<ClassMeetingScript | null>(null);
  const [copied, setCopied] = useState(false);

  // Reference materials (Word / PDF / Image)
  const [references, setReferences] = useState<ScriptReferenceItem[]>([]);
  const [isParsingRefs, setIsParsingRefs] = useState(false);
  const [refError, setRefError] = useState('');
  const [isDraggingRef, setIsDraggingRef] = useState(false);
  const [expandedRefIds, setExpandedRefIds] = useState<string[]>([]);
  const [viewingRefId, setViewingRefId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Presentation & Library states
  const [presentingScript, setPresentingScript] = useState<ClassMeetingScript | null>(null);
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryWeekFilter, setLibraryWeekFilter] = useState<string>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Anonymized 7-day class-wide aggregation (NO student names, PINs, or avatars!)
  const classStats = useMemo(
    () => aggregateLast7DaysStats(students, teams),
    [students, teams]
  );

  const suggestedTopicFromRef = useMemo(
    () => suggestTopicFromReferences(references),
    [references]
  );

  const viewingReference = useMemo(() => {
    if (!viewingRefId) return null;
    return (
      references.find((r) => r.id === viewingRefId) ||
      activeScript?.references?.find((r) => r.id === viewingRefId) ||
      null
    );
  }, [viewingRefId, references, activeScript]);

  const toggleActivity = (activity: string) => {
    playSound('pop');
    setSelectedActivities((prev) =>
      prev.includes(activity) ? prev.filter((a) => a !== activity) : [...prev, activity]
    );
  };

  const handleAddReferenceFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setRefError('');

    const MAX_FILES = 5;
    const incoming = Array.from(fileList);
    const availableSlots = MAX_FILES - references.length;
    if (availableSlots <= 0) {
      setRefError(`Tối đa đính kèm ${MAX_FILES} tài liệu tham chiếu cho mỗi kịch bản.`);
      playSound('weed');
      return;
    }

    const toProcess = incoming.slice(0, availableSlots);
    const skippedCount = incoming.length - toProcess.length;

    setIsParsingRefs(true);
    const parsedItems: ScriptReferenceItem[] = [];
    const errors: string[] = [];

    for (const file of toProcess) {
      try {
        const item = await parseReferenceFile(file);
        parsedItems.push(item);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Không đọc được tệp "${file.name}".`);
      }
    }

    setIsParsingRefs(false);

    if (parsedItems.length > 0) {
      playSound('pop');
      const nextRefs = [...references, ...parsedItems];
      setReferences(nextRefs);
      // Keep activeScript synced if user attaches extra files while editing
      setActiveScript((prev) =>
        prev
          ? {
              ...prev,
              references: nextRefs,
              updatedAt: nowFormatted(),
            }
          : prev
      );
      // Automatically expand note input for images or scanned docs without extracted text
      const autoExpand = parsedItems
        .filter((item) => item.kind === 'image' || !item.extractedText.trim())
        .map((item) => item.id);
      if (autoExpand.length > 0) {
        setExpandedRefIds((prev) => Array.from(new Set([...prev, ...autoExpand])));
      }
    }

    if (skippedCount > 0) {
      errors.push(`Chỉ nhận thêm tối đa ${availableSlots} tệp (giới hạn ${MAX_FILES} tài liệu).`);
    }
    if (errors.length > 0) {
      setRefError(errors.join(' '));
      if (parsedItems.length === 0) playSound('weed');
    }
  };

  const handleRemoveReference = (refId: string) => {
    playSound('pop');
    const nextRefs = references.filter((r) => r.id !== refId);
    setReferences(nextRefs);
    setExpandedRefIds((prev) => prev.filter((id) => id !== refId));
    if (viewingRefId === refId) setViewingRefId(null);
    setActiveScript((prev) =>
      prev
        ? {
            ...prev,
            references: nextRefs.length > 0 ? nextRefs : undefined,
            updatedAt: nowFormatted(),
          }
        : prev
    );
  };

  const handleUpdateReferenceText = (refId: string, nextText: string) => {
    setReferences((prev) =>
      prev.map((r) => (r.id === refId ? { ...r, extractedText: nextText } : r))
    );
    setActiveScript((prev) =>
      prev
        ? {
            ...prev,
            references: prev.references?.map((r) =>
              r.id === refId ? { ...r, extractedText: nextText } : r
            ),
            updatedAt: nowFormatted(),
          }
        : prev
    );
  };

  const toggleExpandRef = (refId: string) => {
    setExpandedRefIds((prev) =>
      prev.includes(refId) ? prev.filter((id) => id !== refId) : [...prev, refId]
    );
  };

  const handleGenerateScript = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusNotice('');

    if (!topic.trim()) {
      setErrorMsg('Vui lòng nhập chủ đề sinh hoạt lớp trước khi tạo kịch bản.');
      playSound('weed');
      return;
    }
    if (selectedActivities.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất một hoạt động muốn có trong kịch bản.');
      playSound('weed');
      return;
    }

    const generatedScript = generateLocalClassMeetingScript({
      week,
      topic: topic.trim(),
      durationMinutes: Math.max(10, Math.min(120, Number(durationMinutes) || 35)),
      activities: selectedActivities,
      className: classNameText || '',
      stats: classStats,
      variant: variantIndex,
      references,
    });

    setVariantIndex((v) => v + 1);
    setActiveScript(generatedScript);
    playSound('victory');
    setStatusNotice(
      references.length > 0
        ? `Đã soạn xong kịch bản có lồng ghép ${references.length} tài liệu tham chiếu! Thầy/Cô có thể chỉnh sửa trực tiếp từng ô rồi bấm "Lưu vào thư viện".`
        : 'Đã soạn xong kịch bản ngay trên ứng dụng (không cần API Key)! Thầy/Cô có thể chỉnh sửa trực tiếp từng ô rồi bấm "Lưu vào thư viện".'
    );
  };

  const updateScriptField = <K extends keyof ClassMeetingScript>(
    key: K,
    value: ClassMeetingScript[K]
  ) => {
    setActiveScript((prev) => (prev ? { ...prev, [key]: value, updatedAt: nowFormatted() } : prev));
  };

  const updateRowField = (rowId: string, field: keyof ClassScriptRow, value: string) => {
    setActiveScript((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        updatedAt: nowFormatted(),
        rows: prev.rows.map((r) => (r.id === rowId ? { ...r, [field]: value } : r)),
      };
    });
  };

  const handleAddRow = () => {
    if (!activeScript) return;
    playSound('pop');
    const nextRow: ClassScriptRow = {
      id: `row-${Date.now()}`,
      time: '5 phút',
      activity: 'Hoạt động bổ sung',
      organization: '',
      teacherScript: '',
      guidingQuestions: '',
    };
    updateScriptField('rows', [...activeScript.rows, nextRow]);
  };

  const handleDeleteRow = (rowId: string) => {
    if (!activeScript) return;
    playSound('pop');
    updateScriptField(
      'rows',
      activeScript.rows.filter((r) => r.id !== rowId)
    );
  };

  const handleMoveRow = (index: number, direction: -1 | 1) => {
    if (!activeScript) return;
    const target = index + direction;
    if (target < 0 || target >= activeScript.rows.length) return;
    playSound('pop');
    const copy = [...activeScript.rows];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateScriptField('rows', copy);
  };

  const handleSaveCurrent = () => {
    if (!activeScript) return;
    const toSave: ClassMeetingScript = {
      ...activeScript,
      updatedAt: nowFormatted(),
    };
    setActiveScript(toSave);
    onSaveScript(toSave);
    playSound('star');
    setStatusNotice(
      isSheetsConnected
        ? `Đã lưu kịch bản Tuần ${toSave.week} vào thư viện (trên máy & đã gửi lên Google Sheets).`
        : `Đã lưu kịch bản Tuần ${toSave.week} vào thư viện trên máy.`
    );
  };

  const handleCopyScript = async () => {
    if (!activeScript) return;
    try {
      const text = formatScriptAsText(activeScript, classNameText, teacherName);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      playSound('pop');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setErrorMsg('Trình duyệt không cho phép sao chép tự động. Thầy/Cô có thể dùng nút Tải về Word.');
    }
  };

  const handleDownloadWord = (scriptToExport: ClassMeetingScript) => {
    playSound('pop');
    exportScriptToWord(scriptToExport, classNameText, teacherName);
  };

  const handleOpenFromLibrary = (script: ClassMeetingScript) => {
    playSound('pop');
    setActiveScript(script);
    setWeek(script.week);
    setTopic(script.topic);
    setDurationMinutes(script.durationMinutes);
    setSelectedActivities(script.activities.length ? script.activities : [...ACTIVITY_OPTIONS]);
    setReferences(script.references ? script.references.map((r) => ({ ...r })) : []);
    setExpandedRefIds([]);
    setRefError('');
    setStatusNotice('');
    setErrorMsg('');
    setView('editor');
  };

  const filteredLibrary = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return [...savedScripts]
      .filter((s) => {
        if (libraryWeekFilter !== 'all' && String(s.week) !== libraryWeekFilter) return false;
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.topic.toLowerCase().includes(q) ||
          `tuần ${s.week}`.includes(q)
        );
      })
      .sort((a, b) => a.week - b.week || b.updatedAt.localeCompare(a.updatedAt));
  }, [savedScripts, librarySearch, libraryWeekFilter]);

  const savedWeeks = useMemo(
    () => Array.from(new Set<number>(savedScripts.map((s) => s.week))).sort((a, b) => a - b),
    [savedScripts]
  );

  return (
    <div className="space-y-5">
      {/* Workspace Header & Segmented View Switcher */}
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            Soạn Kịch Bản Sinh Hoạt Lớp
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Hoạt động trải nghiệm 4 · Lớp học hạnh phúc · Tổng hợp ẩn danh số liệu 7 ngày gần nhất
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setView('editor');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              view === 'editor'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Soạn kịch bản</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setView('library');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              view === 'library'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Thư viện kịch bản ({savedScripts.length})</span>
          </button>
        </div>
      </div>

      {view === 'editor' ? (
        <div className="space-y-6">
          {/* Top 2-Column Configuration + 7-Day Anonymized Stats Summary */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Left: Form */}
            <form
              onSubmit={handleGenerateScript}
              className="xl:col-span-7 bg-white rounded-3xl border border-emerald-100 shadow-xs p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <h2 className="text-base font-black text-slate-800">
                  Thông tin tiết sinh hoạt lớp
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  {/* Week selector (1 - 35) */}
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="script-week-select"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Chọn tuần (1–35)
                    </label>
                    <select
                      id="script-week-select"
                      value={week}
                      onChange={(e) => setWeek(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                    >
                      {Array.from({ length: 35 }, (_, idx) => idx + 1).map((w) => (
                        <option key={w} value={w}>
                          Tuần {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Topic input */}
                  <div className="sm:col-span-6">
                    <label
                      htmlFor="script-topic-input"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Chủ đề sinh hoạt <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="script-topic-input"
                      type="text"
                      value={topic}
                      onChange={(e) => {
                        setTopic(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Nhập chủ đề tuần học..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                    />
                  </div>

                  {/* Duration (default 35 mins) */}
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="script-duration-input"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Thời lượng (phút)
                    </label>
                    <input
                      id="script-duration-input"
                      type="number"
                      min={10}
                      max={120}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-black text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                    />
                  </div>
                </div>

                {/* Quick Grade 4 topic picks */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500">
                    Gợi ý chủ đề Hoạt động trải nghiệm 4:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_TOPICS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          playSound('pop');
                          setTopic(suggestion);
                          if (errorMsg) setErrorMsg('');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-800 text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Activity Checkboxes */}
                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      Các hoạt động muốn có trong kịch bản:
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                      Đã chọn {selectedActivities.length}/{ACTIVITY_OPTIONS.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {ACTIVITY_OPTIONS.map((act) => {
                      const checked = selectedActivities.includes(act);
                      return (
                        <label
                          key={act}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors select-none ${
                            checked
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleActivity(act)}
                            className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
                          />
                          <span className="truncate">{act}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Reference Materials Upload (Word / PDF / Image) */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Tài liệu tham chiếu (Word, PDF, Ảnh) — tùy chọn</span>
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                      {references.length}/5 tệp
                    </span>
                  </div>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={ACCEPTED_REFERENCE_EXTENSIONS}
                    onChange={(e) => {
                      void handleAddReferenceFiles(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />

                  {/* Drag & Drop / Click Upload Zone */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingRef(true);
                    }}
                    onDragLeave={() => setIsDraggingRef(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingRef(false);
                      void handleAddReferenceFiles(e.dataTransfer.files);
                    }}
                    className={`rounded-2xl border border-dashed px-4 py-3.5 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isDraggingRef
                        ? 'border-emerald-500 bg-emerald-50/70'
                        : 'border-slate-300 hover:border-emerald-400 bg-slate-50/60 hover:bg-emerald-50/30'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-emerald-700 flex items-center justify-center shrink-0">
                        {isParsingRefs ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-800">
                          {isParsingRefs
                            ? 'Đang đọc nội dung tài liệu...'
                            : 'Tải lên tệp Word (.docx, .doc), PDF hoặc Ảnh để tham chiếu'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Kéo thả tệp vào đây hoặc bấm để chọn · Tự động trích xuất nội dung trực
                          tiếp trên máy
                        </div>
                      </div>
                    </div>

                    <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-emerald-700 whitespace-nowrap self-start sm:self-center shrink-0">
                      Chọn tệp
                    </span>
                  </div>

                  {refError && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>{refError}</span>
                    </div>
                  )}

                  {/* Quick topic suggestion extracted from uploaded Word/PDF */}
                  {!topic.trim() && suggestedTopicFromRef && (
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs">
                      <span className="text-emerald-900 truncate">
                        Gợi ý chủ đề từ tài liệu: <strong>{suggestedTopicFromRef}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playSound('pop');
                          setTopic(suggestedTopicFromRef);
                          if (errorMsg) setErrorMsg('');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Dùng chủ đề này
                      </button>
                    </div>
                  )}

                  {/* Attached Reference Items List */}
                  {references.length > 0 && (
                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
                      {references.map((ref) => {
                        const isExpanded = expandedRefIds.includes(ref.id);
                        const words = countWords(ref.extractedText);
                        const kindText =
                          ref.kind === 'word' ? 'Word' : ref.kind === 'pdf' ? 'PDF' : 'Ảnh';
                        return (
                          <div key={ref.id} className="p-3 space-y-2">
                            <div className="flex items-center justify-between gap-2.5">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {ref.previewDataUrl ? (
                                  <button
                                    type="button"
                                    onClick={() => setViewingRefId(ref.id)}
                                    className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0 cursor-pointer"
                                    title="Xem ảnh tham chiếu"
                                  >
                                    <img
                                      src={ref.previewDataUrl}
                                      alt={ref.name}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                ) : (
                                  <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                      ref.kind === 'word'
                                        ? 'bg-sky-50 text-sky-700'
                                        : 'bg-rose-50 text-rose-700'
                                    }`}
                                  >
                                    {ref.kind === 'word' ? (
                                      <FileText className="w-4 h-4" />
                                    ) : (
                                      <FileType className="w-4 h-4" />
                                    )}
                                  </div>
                                )}

                                <div className="min-w-0">
                                  <div className="text-xs font-extrabold text-slate-800 truncate">
                                    {ref.name}
                                  </div>
                                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1 tabular-nums">
                                    <span>{kindText}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatFileSize(ref.sizeBytes)}</span>
                                    {ref.pageCount ? (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>{ref.pageCount} trang</span>
                                      </>
                                    ) : null}
                                    {words > 0 ? (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="text-emerald-700 font-semibold">
                                          {words} từ
                                        </span>
                                      </>
                                    ) : ref.kind === 'image' ? (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>Sẵn sàng trình chiếu</span>
                                      </>
                                    ) : (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="text-amber-700">Chưa có chữ trích xuất</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    playSound('pop');
                                    setViewingRefId(ref.id);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-[11px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Xem</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleExpandRef(ref.id)}
                                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                                    isExpanded
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {ref.kind === 'image' ? 'Ghi chú' : 'Trích dẫn'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveReference(ref.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Xóa tài liệu này"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {isExpanded && (
                              <textarea
                                rows={3}
                                value={ref.extractedText}
                                onChange={(e) => handleUpdateReferenceText(ref.id, e.target.value)}
                                placeholder={
                                  ref.kind === 'image'
                                    ? 'Ghi chú ngắn nội dung từ ảnh (ví dụ: câu hỏi thảo luận, tình huống tranh...) để hệ thống lồng ghép vào kịch bản...'
                                    : 'Nội dung trích xuất từ tài liệu (Thầy/Cô có thể thêm hoặc sửa các ý chính muốn đưa vào kịch bản)...'
                                }
                                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Error / Notice & Submit Button */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Chạy tự động trực tiếp không cần gắn API Key · Bảng chuẩn 5 cột
                  </span>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-2xl bg-[#4EBA96] hover:bg-[#3da582] text-white font-black text-sm shadow-sm transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{activeScript ? 'Tạo mẫu kịch bản khác' : 'Tạo kịch bản'}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Right: 7-Day Anonymized Class Stats Preview */}
            <aside className="xl:col-span-5 bg-white rounded-3xl border border-emerald-100 shadow-xs p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-black text-slate-800">
                    Số liệu tổng hợp cả lớp ({classStats.periodLabel})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tự động tổng hợp để viết phần tuyên dương & nhắc nhở sát thực tế lớp học
                  </p>
                </div>

                {/* Key Metrics Strip */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                    <div className="text-xl font-black text-emerald-700 tabular-nums">
                      {classStats.totalGoodDeeds}
                    </div>
                    <div className="text-[11px] font-bold text-slate-600 mt-0.5">Việc tốt</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                    <div className="text-xl font-black text-amber-700 tabular-nums">
                      {classStats.totalReminders}
                    </div>
                    <div className="text-[11px] font-bold text-slate-600 mt-0.5">Lượt nhắc nhở</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-100">
                    <div className="text-xl font-black text-sky-700 tabular-nums">
                      {classStats.attendanceRate}%
                    </div>
                    <div className="text-[11px] font-bold text-slate-600 mt-0.5">Chuyên cần</div>
                  </div>
                </div>

                {/* Top 3 Good Deeds */}
                <div className="space-y-1">
                  <div className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-emerald-600" />
                    <span>3 việc tốt phổ biến nhất</span>
                  </div>
                  {classStats.topGoodDeeds.length > 0 ? (
                    <ul className="text-xs text-slate-700 space-y-1 pl-1">
                      {classStats.topGoodDeeds.map((item, idx) => (
                        <li key={item.reason} className="flex items-center justify-between gap-2">
                          <span className="truncate">
                            {idx + 1}. {item.reason}
                          </span>
                          <span className="font-bold text-emerald-700 tabular-nums shrink-0">
                            {item.count} lượt
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Chưa có lượt ghi nhận việc tốt trong 7 ngày gần nhất.
                    </p>
                  )}
                </div>

                {/* Top 2 Reminders */}
                <div className="space-y-1">
                  <div className="text-xs font-extrabold text-amber-800 flex items-center gap-1.5">
                    <CalendarCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span>2 lý do nhắc nhở phổ biến nhất</span>
                  </div>
                  {classStats.topReminders.length > 0 ? (
                    <ul className="text-xs text-slate-700 space-y-1 pl-1">
                      {classStats.topReminders.map((item, idx) => (
                        <li key={item.reason} className="flex items-center justify-between gap-2">
                          <span className="truncate">
                            {idx + 1}. {item.reason}
                          </span>
                          <span className="font-bold text-amber-700 tabular-nums shrink-0">
                            {item.count} lượt
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Không có lỗi nhắc nhở nổi bật trong 7 ngày gần nhất.
                    </p>
                  )}
                </div>

                {/* Team Points */}
                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-orange-500" />
                    <span>Điểm thi đua từng tổ</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {classStats.teamPoints.map((tp) => (
                      <div
                        key={tp.teamName}
                        className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-slate-700">{tp.teamName}</span>
                        <span className="font-black text-emerald-700 tabular-nums">
                          {tp.weeklyPoints >= 0 ? `+${tp.weeklyPoints}` : tp.weeklyPoints} ⭐
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Privacy Guarantee */}
              <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-2 text-[11px] text-emerald-900 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Bảo mật học sinh & chạy trực tiếp trên máy: Chỉ tổng hợp số liệu ẩn danh cả lớp,
                  không gửi họ tên, mã tra cứu hay ảnh học sinh ra ngoài.
                </span>
              </div>
            </aside>
          </div>

          {/* Status Feedback Banner */}
          {statusNotice && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}

          {/* Direct Script Editor */}
          {activeScript ? (
            <section className="bg-white rounded-3xl border border-emerald-100 shadow-xs p-5 sm:p-6 space-y-5">
              {/* Editor Action Toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-emerald-700 mb-1">
                    Tuần {activeScript.week} · {activeScript.durationMinutes} phút · Chỉnh sửa trực
                    tiếp nội dung bên dưới
                  </div>
                  <input
                    type="text"
                    value={activeScript.title}
                    onChange={(e) => updateScriptField('title', e.target.value)}
                    className="w-full text-lg sm:text-xl font-black text-slate-900 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-[#4EBA96] focus:outline-none pb-1"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveCurrent}
                    className="px-4 py-2 rounded-xl bg-[#4EBA96] hover:bg-[#3da582] text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu vào thư viện</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound('pop');
                      setPresentingScript(activeScript);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Presentation className="w-3.5 h-3.5" />
                    <span>Trình chiếu</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyScript}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Sao chép</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadWord(activeScript)}
                    className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Tải về Word</span>
                  </button>
                </div>
              </div>

              {/* Attached References Quick Bar inside Script Editor */}
              {activeScript.references && activeScript.references.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Tài liệu tham chiếu đính kèm ({activeScript.references.length})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm Word/PDF/Ảnh</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeScript.references.map((ref) => (
                      <button
                        key={ref.id}
                        type="button"
                        onClick={() => {
                          playSound('pop');
                          setViewingRefId(ref.id);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-bold text-slate-700 hover:text-emerald-900 transition-colors cursor-pointer flex items-center gap-2 max-w-xs"
                      >
                        {ref.kind === 'word' ? (
                          <FileText className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        ) : ref.kind === 'pdf' ? (
                          <FileType className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <span className="truncate">{ref.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Editable Objectives & Praise/Reminder Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-black text-emerald-800">
                    Mục tiêu (Hoạt động trải nghiệm 4 – Lớp học hạnh phúc)
                  </label>
                  <textarea
                    rows={3}
                    value={activeScript.objectives}
                    onChange={(e) => updateScriptField('objectives', e.target.value)}
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-black text-amber-800">
                    Tuyên dương & Nhắc nhở nhẹ nhàng (theo số liệu 7 ngày)
                  </label>
                  <textarea
                    rows={3}
                    value={activeScript.praiseAndReminder}
                    onChange={(e) => updateScriptField('praiseAndReminder', e.target.value)}
                    className="w-full p-3 rounded-2xl border border-amber-200/80 bg-amber-50/40 focus:bg-white text-xs sm:text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>

              {/* Editable 5-Column Script Table */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-slate-800">
                    Bảng kịch bản chi tiết ({activeScript.rows.length} hoạt động)
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm hoạt động</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full min-w-[960px] border-collapse text-left">
                    <thead>
                      <tr className="bg-emerald-50 text-emerald-950 text-xs font-black border-b border-slate-200">
                        <th className="p-3 w-[12%] border-r border-slate-200">Thời gian</th>
                        <th className="p-3 w-[16%] border-r border-slate-200">Hoạt động</th>
                        <th className="p-3 w-[23%] border-r border-slate-200">Cách tổ chức</th>
                        <th className="p-3 w-[25%] border-r border-slate-200">
                          Lời dẫn của giáo viên
                        </th>
                        <th className="p-3 w-[20%] border-r border-slate-200">Câu hỏi gợi mở</th>
                        <th className="p-3 w-[4%] text-center">Sửa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs sm:text-[13px] align-top">
                      {activeScript.rows.map((row, idx) => (
                        <tr key={row.id} className="hover:bg-slate-50/50">
                          <td className="p-2 border-r border-slate-200">
                            <textarea
                              rows={4}
                              value={row.time}
                              onChange={(e) => updateRowField(row.id, 'time', e.target.value)}
                              className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-[#4EBA96] focus:bg-white bg-transparent font-bold text-slate-800 tabular-nums resize-y focus:outline-none"
                            />
                          </td>
                          <td className="p-2 border-r border-slate-200">
                            <textarea
                              rows={4}
                              value={row.activity}
                              onChange={(e) => updateRowField(row.id, 'activity', e.target.value)}
                              className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-[#4EBA96] focus:bg-white bg-transparent font-extrabold text-emerald-900 resize-y focus:outline-none"
                            />
                          </td>
                          <td className="p-2 border-r border-slate-200">
                            <textarea
                              rows={5}
                              value={row.organization}
                              onChange={(e) =>
                                updateRowField(row.id, 'organization', e.target.value)
                              }
                              className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-[#4EBA96] focus:bg-white bg-transparent text-slate-700 leading-relaxed resize-y focus:outline-none"
                            />
                          </td>
                          <td className="p-2 border-r border-slate-200">
                            <textarea
                              rows={5}
                              value={row.teacherScript}
                              onChange={(e) =>
                                updateRowField(row.id, 'teacherScript', e.target.value)
                              }
                              className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-[#4EBA96] focus:bg-white bg-transparent text-slate-800 italic leading-relaxed resize-y focus:outline-none"
                            />
                          </td>
                          <td className="p-2 border-r border-slate-200">
                            <textarea
                              rows={5}
                              value={row.guidingQuestions}
                              onChange={(e) =>
                                updateRowField(row.id, 'guidingQuestions', e.target.value)
                              }
                              className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-[#4EBA96] focus:bg-white bg-transparent text-slate-700 leading-relaxed resize-y focus:outline-none"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <div className="flex flex-col items-center gap-1 pt-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveRow(idx, -1)}
                                className="p-1 rounded-lg hover:bg-slate-200 disabled:opacity-30 text-slate-600 cursor-pointer"
                                title="Chuyển lên"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === activeScript.rows.length - 1}
                                onClick={() => handleMoveRow(idx, 1)}
                                className="p-1 rounded-lg hover:bg-slate-200 disabled:opacity-30 text-slate-600 cursor-pointer"
                                title="Chuyển xuống"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRow(row.id)}
                                className="p-1 rounded-lg hover:bg-rose-100 text-slate-400 hover:text-rose-600 cursor-pointer"
                                title="Xóa dòng này"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Preparation Notes */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700">
                  Chuẩn bị & Lưu ý cho giáo viên
                </label>
                <textarea
                  rows={2}
                  value={activeScript.preparationNotes}
                  onChange={(e) => updateScriptField('preparationNotes', e.target.value)}
                  className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                />
              </div>
            </section>
          ) : (
            <div className="bg-white rounded-3xl border border-dashed border-emerald-200 p-8 sm:p-10 text-center space-y-2">
              <FileText className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-black text-slate-800">
                Chọn tuần, nhập chủ đề và bấm "Tạo kịch bản"
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
                Hệ thống sẽ tự động thiết kế ngay bảng kịch bản 5 cột theo chương trình Hoạt động
                trải nghiệm 4 gắn với số liệu thực tế tuần qua của lớp (không cần API Key), sẵn sàng
                để Thầy/Cô chỉnh sửa, trình chiếu hoặc tải về Word.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: THƯ VIỆN KỊCH BẢN */
        <section className="bg-white rounded-3xl border border-emerald-100 shadow-xs p-5 sm:p-6 space-y-5">
          {/* Library Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-800">Thư Viện Kịch Bản Đã Lưu</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lưu tự động cùng dữ liệu lớp trên máy
                {isSheetsConnected ? ' và gửi đồng bộ lên Google Sheets' : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  placeholder="Tìm theo chủ đề, tiêu đề..."
                  className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4EBA96] w-52"
                />
              </div>

              <select
                value={libraryWeekFilter}
                onChange={(e) => setLibraryWeekFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
              >
                <option value="all">Tất cả các tuần ({savedScripts.length})</option>
                {savedWeeks.map((w) => (
                  <option key={w} value={String(w)}>
                    Tuần {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredLibrary.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 rounded-2xl space-y-3">
              <BookMarked className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-black text-slate-700">
                {savedScripts.length === 0
                  ? 'Thư viện chưa có kịch bản nào'
                  : 'Không tìm thấy kịch bản phù hợp với bộ lọc'}
              </div>
              <p className="text-xs text-slate-500">
                {savedScripts.length === 0
                  ? 'Hãy soạn kịch bản đầu tiên và bấm "Lưu vào thư viện" để lưu trữ theo từng tuần học.'
                  : 'Thử xóa từ khóa tìm kiếm hoặc chọn "Tất cả các tuần".'}
              </p>
              {savedScripts.length === 0 && (
                <button
                  type="button"
                  onClick={() => setView('editor')}
                  className="px-4 py-2 rounded-xl bg-[#4EBA96] hover:bg-[#3da582] text-white text-xs font-black cursor-pointer"
                >
                  Soạn kịch bản ngay
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLibrary.map((item) => {
                const isConfirming = confirmDeleteId === item.id;
                return (
                  <article
                    key={item.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200 hover:border-emerald-300 bg-white transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-black text-emerald-700">Tuần {item.week}</span>
                        <span className="tabular-nums flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {item.durationMinutes} phút · {item.rows.length} hoạt động
                        </span>
                      </div>

                      <h3 className="text-base font-black text-slate-900 leading-snug">
                        {item.title}
                      </h3>

                      <div className="text-xs text-slate-600">
                        <strong>Chủ đề:</strong> {item.topic}
                      </div>

                      <div className="text-[11px] text-slate-500">
                        {item.activities.join(' · ')}
                      </div>

                      <div className="text-[11px] text-slate-400 tabular-nums flex flex-wrap items-center gap-1.5">
                        <span>Cập nhật: {item.updatedAt}</span>
                        {item.references && item.references.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 font-semibold">
                              {item.references.length} tài liệu tham chiếu
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenFromLibrary(item)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Xem & Sửa</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            playSound('pop');
                            setPresentingScript(item);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        >
                          <Presentation className="w-3.5 h-3.5" />
                          <span>Trình chiếu</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadWord(item)}
                          className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>Word</span>
                        </button>
                      </div>

                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Xóa kịch bản"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              playSound('pop');
                              onDeleteScript(item.id);
                              if (activeScript?.id === item.id) setActiveScript(null);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Fullscreen Presentation Modal */}
      <ClassScriptPresentationModal
        script={presentingScript}
        classNameText={classNameText}
        teacherName={teacherName}
        onClose={() => setPresentingScript(null)}
      />

      {/* Reference Preview & Edit Modal (Word / PDF / Image) */}
      <ScriptReferenceViewerModal
        reference={viewingReference}
        onUpdateText={handleUpdateReferenceText}
        onClose={() => setViewingRefId(null)}
      />
    </div>
  );
};
