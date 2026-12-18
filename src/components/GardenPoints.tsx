import React, { useState, useMemo } from 'react';
import { Student, Team, BehaviorPreset } from '../types';
import { 
  Flower2, 
  Droplets, 
  Bug, 
  PlusCircle, 
  Sparkles, 
  Check, 
  Users, 
  Star, 
  Search,
  BookOpen,
  Award,
  HeartHandshake,
  Trophy,
  GraduationCap,
  Plus,
  X,
  Sliders,
  CheckSquare,
  Square,
  RotateCcw,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  CalendarDays,
  Trash2,
  Settings2,
  Pencil,
  Edit3
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';

interface GardenPointsProps {
  students: Student[];
  teams: Team[];
  behaviors: BehaviorPreset[];
  onAddBehavior: (behavior: BehaviorPreset) => void;
  onUpdateBehavior?: (behavior: BehaviorPreset) => void;
  onDeleteBehavior: (behaviorId: string) => void;
  onApplyPoint: (studentIds: string[], behavior: BehaviorPreset) => void;
  onResetWeeklyPoints?: (scope: 'all' | number, keepHistory: boolean) => void;
  className?: string;
}

type CategoryTab = 'all' | 'oral_test' | 'exam' | 'activities' | 'good_deed' | 'routine' | 'reminder';

export const GardenPoints: React.FC<GardenPointsProps> = ({
  students,
  teams,
  behaviors,
  onAddBehavior,
  onUpdateBehavior,
  onDeleteBehavior,
  onApplyPoint,
  onResetWeeklyPoints,
  className = 'Lớp Học',
}) => {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('all');
  const [isAddingBehavior, setIsAddingBehavior] = useState(false);
  const [isManagingBehaviors, setIsManagingBehaviors] = useState(false);
  const [isCustomPointOpen, setIsCustomPointOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetScope, setResetScope] = useState<'all' | number>('all');
  const [keepWeeklyLog, setKeepWeeklyLog] = useState(true);
  const [showResetSuccess, setShowResetSuccess] = useState(false);

  // Editing behavior state
  const [editingBehavior, setEditingBehavior] = useState<BehaviorPreset | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPoints, setEditPoints] = useState(5);
  const [editType, setEditType] = useState<'positive' | 'negative'>('positive');
  const [editIcon, setEditIcon] = useState('🌟');
  const [editCategory, setEditCategory] = useState<CategoryTab>('routine');
  const [editDesc, setEditDesc] = useState('');

  // Custom point state
  const [customReason, setCustomReason] = useState('');
  const [customPoints, setCustomPoints] = useState(5);
  const [customType, setCustomType] = useState<'positive' | 'negative'>('positive');
  const [customIcon, setCustomIcon] = useState('🌟');

  // New behavior creator form state
  const [newTitle, setNewTitle] = useState('');
  const [newPoints, setNewPoints] = useState(5);
  const [newType, setNewType] = useState<'positive' | 'negative'>('positive');
  const [newIcon, setNewIcon] = useState('✨');
  const [newCategory, setNewCategory] = useState<CategoryTab>('routine');
  const [newDesc, setNewDesc] = useState('');

  // Category Tabs Configuration
  const categoryTabs: { id: CategoryTab; label: string; icon: string; badge: string; color: string }[] = [
    { id: 'all', label: 'Tất cả tiêu chí', icon: '🌟', badge: 'Đầy đủ', color: 'bg-slate-800 text-white' },
    { id: 'oral_test', label: 'Kiểm tra miệng', icon: '🗣️', badge: '+2 đến +5⭐', color: 'bg-sky-600 text-white' },
    { id: 'exam', label: 'Kiểm tra học kì', icon: '📝', badge: '+5 đến +15⭐', color: 'bg-purple-600 text-white' },
    { id: 'activities', label: 'Hoạt động & Phong trào', icon: '🏆', badge: '+10 / +20⭐', color: 'bg-amber-600 text-white' },
    { id: 'good_deed', label: 'Việc tốt & Gương sáng', icon: '💖', badge: '+10⭐', color: 'bg-rose-600 text-white' },
    { id: 'routine', label: 'Nền nếp thường ngày', icon: '🌸', badge: '+5⭐', color: 'bg-emerald-600 text-white' },
    { id: 'reminder', label: 'Nhắc nhở / Bắt sâu', icon: '🐛', badge: '-3 / -5⭐', color: 'bg-rose-700 text-white' },
  ];

  // Filter students based on search and team
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.role.toLowerCase().includes(searchQuery.toLowerCase());
      const matchTeam = selectedTeamFilter === 'all' || s.teamId === selectedTeamFilter;
      return matchSearch && matchTeam;
    });
  }, [students, searchQuery, selectedTeamFilter]);

  // Filter behaviors based on category
  const filteredBehaviors = useMemo(() => {
    if (activeCategory === 'all') return behaviors;
    return behaviors.filter((b) => {
      if (activeCategory === 'reminder') return b.type === 'negative';
      return b.category === activeCategory;
    });
  }, [behaviors, activeCategory]);

  // Selection handlers
  const handleToggleStudent = (studentId: string) => {
    playSound('pop');
    if (selectedStudentIds.includes(studentId)) {
      setSelectedStudentIds(selectedStudentIds.filter((id) => id !== studentId));
    } else {
      setSelectedStudentIds([...selectedStudentIds, studentId]);
    }
  };

  const handleSelectAllFiltered = () => {
    playSound('pop');
    const filteredIds = filteredStudents.map((s) => s.id);
    const allSelected = filteredIds.every((id) => selectedStudentIds.includes(id));

    if (allSelected) {
      setSelectedStudentIds(selectedStudentIds.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedStudentIds(Array.from(new Set([...selectedStudentIds, ...filteredIds])));
    }
  };

  const handleSelectTeam = (teamId: number) => {
    playSound('pop');
    const teamStudentIds = students.filter((s) => s.teamId === teamId).map((s) => s.id);
    const allSelected = teamStudentIds.every((id) => selectedStudentIds.includes(id));

    if (allSelected) {
      setSelectedStudentIds(selectedStudentIds.filter((id) => !teamStudentIds.includes(id)));
    } else {
      setSelectedStudentIds(Array.from(new Set([...selectedStudentIds, ...teamStudentIds])));
    }
  };

  const handleApplyBehavior = (behavior: BehaviorPreset) => {
    if (selectedStudentIds.length === 0) {
      alert('⚠️ Vui lòng tích chọn ít nhất 1 bạn học sinh ở danh sách bên trái!');
      return;
    }

    if (behavior.type === 'positive') {
      playSound('water');
      triggerConfetti('flower');
    } else {
      playSound('weed');
    }

    onApplyPoint(selectedStudentIds, behavior);
  };

  const handleApplyCustomPoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudentIds.length === 0) {
      alert('⚠️ Vui lòng tích chọn ít nhất 1 bạn học sinh trước!');
      return;
    }
    if (!customReason.trim()) {
      alert('⚠️ Vui lòng nhập lý do cộng/trừ sao!');
      return;
    }

    const pts = customType === 'positive' ? Math.abs(Number(customPoints)) : -Math.abs(Number(customPoints));
    const customPreset: BehaviorPreset = {
      id: 'custom-' + Date.now(),
      title: customReason.trim(),
      points: pts,
      type: customType,
      icon: customIcon.trim() || (customType === 'positive' ? '🌟' : '⚠️'),
      category: 'custom',
    };

    if (customType === 'positive') {
      playSound('water');
      triggerConfetti('flower');
    } else {
      playSound('weed');
    }

    onApplyPoint(selectedStudentIds, customPreset);
    setCustomReason('');
    setIsCustomPointOpen(false);
  };

  const handleCreateBehavior = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const pts = newType === 'positive' ? Math.abs(Number(newPoints)) : -Math.abs(Number(newPoints));
    const newPreset: BehaviorPreset = {
      id: 'custom-' + Date.now(),
      title: newTitle.trim(),
      points: pts,
      type: newType,
      icon: newIcon.trim() || (newType === 'positive' ? '🌸' : '⚠️'),
      category: newCategory,
      description: newDesc.trim() || undefined,
    };

    playSound('pop');
    onAddBehavior(newPreset);
    setIsAddingBehavior(false);
    setNewTitle('');
    setNewDesc('');
  };

  const handleStartEdit = (behavior: BehaviorPreset, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    playSound('pop');
    setEditingBehavior(behavior);
    setEditTitle(behavior.title);
    setEditPoints(Math.abs(behavior.points));
    setEditType(behavior.type);
    setEditIcon(behavior.icon || (behavior.type === 'positive' ? '🌟' : '⚠️'));
    setEditCategory((behavior.category as CategoryTab) || 'routine');
    setEditDesc(behavior.description || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBehavior || !editTitle.trim()) return;

    const pts = editType === 'positive' ? Math.abs(Number(editPoints)) : -Math.abs(Number(editPoints));
    const updated: BehaviorPreset = {
      ...editingBehavior,
      title: editTitle.trim(),
      points: pts,
      type: editType,
      icon: editIcon.trim() || (editType === 'positive' ? '🌸' : '⚠️'),
      category: editCategory,
      description: editDesc.trim() || undefined,
    };

    playSound('star');
    if (onUpdateBehavior) {
      onUpdateBehavior(updated);
    }
    setEditingBehavior(null);
  };

  const handleDeleteBehavior = (behavior: BehaviorPreset, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (window.confirm(`❓ Cô/Thầy có chắc chắn muốn xóa tiêu chí "${behavior.title}" không?`)) {
      playSound('weed');
      onDeleteBehavior(behavior.id);
    }
  };

  // Plant growth milestones
  const stageStats = {
    seed: students.filter((s) => s.stars >= 0 && s.stars < 100).length,
    smallTree: students.filter((s) => s.stars >= 100 && s.stars < 300).length,
    bigTree: students.filter((s) => s.stars >= 300 && s.stars < 500).length,
    flowerBloom: students.filter((s) => s.stars >= 500).length,
    needsEffort: students.filter((s) => s.stars < 0).length,
  };

  // Selected students objects for avatar strip
  const selectedStudents = students.filter((s) => selectedStudentIds.includes(s.id));

  // Reset calculations
  const targetStudentsForReset = useMemo(() => {
    if (resetScope === 'all') return students;
    return students.filter((s) => s.teamId === resetScope);
  }, [students, resetScope]);

  const totalStarsToReset = useMemo(() => {
    return targetStudentsForReset.reduce((acc, s) => acc + s.stars, 0);
  }, [targetStudentsForReset]);

  const topStudentsThisWeek = useMemo(() => {
    return [...targetStudentsForReset].sort((a, b) => b.stars - a.stars).slice(0, 3);
  }, [targetStudentsForReset]);

  const handleConfirmReset = () => {
    playSound('victory');
    triggerConfetti('firework');
    if (onResetWeeklyPoints) {
      onResetWeeklyPoints(resetScope, keepWeeklyLog);
    }
    setIsResetModalOpen(false);
    setShowResetSuccess(true);
    setTimeout(() => {
      setShowResetSuccess(false);
    }, 6000);
  };

  return (
    <div className="space-y-6">
      {/* Reset Success Toast */}
      {showResetSuccess && (
        <div className="p-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl shadow-xl flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-black">Đã Reset Điểm Thành Công! Chúc Mừng Tuần Học Mới 🎉</div>
              <div className="text-xs text-emerald-100 font-medium">
                Tất cả học sinh đã được đưa về mức 0 ⭐ sẵn sàng ghi nhận hoa điểm tốt cho tuần mới.
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowResetSuccess(false)}
            className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      {/* 1. Garden Growth Roadmap Overview */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-200 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hành Trình Vườn Ươm Hoa Điểm Tốt {className}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Tích Chọn Học Sinh & Điểm Thưởng Thi Đua
            </h2>
            <p className="text-xs text-emerald-100 mt-0.5">
              Hệ thống thang điểm chuẩn: Kiểm tra miệng (2-5⭐) • Thi học kì (5-15⭐) • Phong trào (10-20⭐) • Việc tốt (10⭐)
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              id="btn-reset-weekly-points"
              onClick={() => { playSound('pop'); setIsResetModalOpen(true); }}
              className="px-3.5 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-black rounded-2xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer border border-rose-400/60"
              title="Đặt lại điểm sao về 0 để bắt đầu tuần mới"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Điểm Tuần Mới</span>
            </button>
            <button
              onClick={() => { playSound('pop'); setIsCustomPointOpen(!isCustomPointOpen); }}
              className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black rounded-2xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span>Tùy Chỉnh Điểm Riêng</span>
            </button>
            <button
              onClick={() => { playSound('pop'); setIsAddingBehavior(!isAddingBehavior); }}
              className="px-3.5 py-2 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-2xl backdrop-blur-md border border-white/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Thêm Tiêu Chí</span>
            </button>
          </div>
        </div>

        {/* 4 Milestones Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
            <div className="text-2xl mb-1">🌱</div>
            <div className="text-xs font-black text-white">Mầm Xanh Mới Nhú</div>
            <div className="text-[11px] text-amber-200 font-extrabold">0 – 99 Sao</div>
            <div className="mt-1.5 text-xs bg-black/20 px-2 py-0.5 rounded-lg inline-block text-emerald-100 font-bold">
              {stageStats.seed} bạn
            </div>
          </div>

          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
            <div className="text-2xl mb-1">🌿</div>
            <div className="text-xs font-black text-white">Cây Nhỏ Tươi Tốt</div>
            <div className="text-[11px] text-amber-200 font-extrabold">100 – 299 Sao</div>
            <div className="mt-1.5 text-xs bg-black/20 px-2 py-0.5 rounded-lg inline-block text-emerald-100 font-bold">
              {stageStats.smallTree} bạn
            </div>
          </div>

          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
            <div className="text-2xl mb-1">🌳</div>
            <div className="text-xs font-black text-white">Cây Lớn Sum Suê</div>
            <div className="text-[11px] text-amber-200 font-extrabold">300 – 499 Sao</div>
            <div className="mt-1.5 text-xs bg-black/20 px-2 py-0.5 rounded-lg inline-block text-emerald-100 font-bold">
              {stageStats.bigTree} bạn
            </div>
          </div>

          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-3 border-2 border-amber-300 shadow-lg">
            <div className="text-2xl mb-1">🌸</div>
            <div className="text-xs font-black text-amber-200">Nở Hoa Rực Rỡ</div>
            <div className="text-[11px] text-white font-extrabold">500+ Sao (Bông hoa đẹp)</div>
            <div className="mt-1.5 text-xs bg-amber-400 text-amber-950 px-2 py-0.5 rounded-lg inline-block font-black">
              {stageStats.flowerBloom} bạn xuất sắc
            </div>
          </div>
        </div>
      </div>

      {/* Custom Point Pop-in Form */}
      {isCustomPointOpen && (
        <form onSubmit={handleApplyCustomPoint} className="bg-white rounded-3xl p-5 border-2 border-amber-300 shadow-lg animate-fade-in space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎯</span>
              <div>
                <h4 className="text-sm font-black text-slate-800">Cộng / Trừ Điểm Tùy Chỉnh Trực Tiếp</h4>
                <p className="text-xs text-slate-500">Áp dụng cho {selectedStudentIds.length} học sinh đang được chọn</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCustomPointOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Lý do / Tên bài kiểm tra:</label>
              <input
                type="text"
                required
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Ví dụ: Đạt 10 điểm Giữa kì 1 môn Tiếng Việt, Kể chuyện hay..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Loại:</label>
              <select
                value={customType}
                onChange={(e) => setCustomType(e.target.value as any)}
                className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none bg-white"
              >
                <option value="positive">🌟 Cộng sao (+)</option>
                <option value="negative">🐛 Trừ sao (-)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Số sao:</label>
              <input
                type="number"
                min="1"
                max="100"
                value={customPoints}
                onChange={(e) => setCustomPoints(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Icon:</label>
              <input
                type="text"
                value={customIcon}
                onChange={(e) => setCustomIcon(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none text-center"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-500">
              {selectedStudentIds.length === 0 ? (
                <span className="text-rose-500 font-extrabold">⚠️ Chưa tích chọn học sinh nào ở cột bên trái!</span>
              ) : (
                <span>Sẽ áp dụng cho <strong>{selectedStudentIds.length}</strong> học sinh</span>
              )}
            </span>
            <button
              type="submit"
              disabled={selectedStudentIds.length === 0}
              className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-50"
            >
              Áp Dụng Tức Thì ({customType === 'positive' ? `+${customPoints}` : `-${customPoints}`} Sao)
            </button>
          </div>
        </form>
      )}

      {/* 2. Main Workstation: Student Selection + Categorized Reward Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ================= LEFT COLUMN: TÍCH CHỌN HỌC SINH (5 Cols) ================= */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            {/* Header & Quick Action */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                  1
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800">
                    Tích Chọn Học Sinh
                  </h3>
                  <p className="text-[11px] text-slate-500">Tích chọn 1 hoặc nhiều bạn</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSelectAllFiltered}
                className="text-xs font-black text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl cursor-pointer"
              >
                {filteredStudents.length > 0 && filteredStudents.every((s) => selectedStudentIds.includes(s.id))
                  ? 'Bỏ chọn'
                  : 'Chọn tất cả'}
              </button>
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm tên học sinh..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Team Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => { playSound('pop'); setSelectedTeamFilter('all'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 transition-all cursor-pointer ${
                  selectedTeamFilter === 'all'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({students.length})
              </button>

              {teams.map((t) => {
                const teamCount = students.filter((s) => s.teamId === t.id).length;
                const isSelected = selectedTeamFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { playSound('pop'); setSelectedTeamFilter(t.id); }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1 ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>{t.mascot}</span>
                    <span>Tổ {t.id} ({teamCount})</span>
                  </button>
                );
              })}
            </div>

            {/* Quick 1-click select whole team button */}
            {selectedTeamFilter !== 'all' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleSelectTeam(selectedTeamFilter as number)}
                  className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Tích chọn cả Tổ {selectedTeamFilter}</span>
                </button>
              </div>
            )}

            {/* Students List Scrollable */}
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredStudents.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 font-medium">
                  Không tìm thấy học sinh nào phù hợp
                </div>
              ) : (
                filteredStudents.map((student) => {
                  const isSelected = selectedStudentIds.includes(student.id);
                  const team = teams.find((t) => t.id === student.teamId);

                  return (
                    <div
                      key={student.id}
                      onClick={() => handleToggleStudent(student.id)}
                      className={`p-2.5 rounded-2xl flex items-center justify-between gap-2.5 transition-all cursor-pointer select-none border ${
                        isSelected
                          ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-200/60 shadow-xs'
                          : 'bg-slate-50/70 hover:bg-slate-100 border-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <div className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 border transition-all ${
                          isSelected ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white text-transparent'
                        }`}>
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>

                        <img 
                          src={student.avatar} 
                          alt={student.name} 
                          className="w-9 h-9 rounded-xl bg-white shrink-0 p-0.5 border border-slate-200" 
                        />
                        
                        <div className="overflow-hidden">
                          <div className="text-xs font-black text-slate-800 truncate flex items-center gap-1.5">
                            <span>{student.name}</span>
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                            <span className="font-bold">{team?.mascot} Tổ {student.teamId}</span>
                            <span>•</span>
                            <span className="truncate">{student.role}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className={`text-xs font-black flex items-center gap-0.5 justify-end ${
                          student.stars < 0 ? 'text-rose-600 font-black' : 'text-amber-600'
                        }`}>
                          <span>{student.stars}</span>
                          <Star className={`w-3 h-3 ${student.stars < 0 ? 'fill-rose-500 text-rose-500' : 'fill-amber-400 text-amber-400'}`} />
                        </div>
                        <span className={`text-[10px] font-bold inline-block ${
                          student.stars < 0 ? 'text-rose-600 bg-rose-100/80 px-1.5 py-0.2 rounded-md border border-rose-200 shadow-2xs' : 'text-slate-400'
                        }`}>
                          {student.stars < 0 ? '⚠️ Cần cố gắng' : student.stars >= 500 ? '🌸 Hoa nở' : student.stars >= 300 ? '🌳 Cây lớn' : student.stars >= 100 ? '🌿 Cây nhỏ' : '🌱 Mầm'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Bottom selection summary */}
          <div className="mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs font-black text-slate-700 mb-2">
              <span>Đang chọn: <strong className="text-emerald-600 text-sm">{selectedStudentIds.length}</strong> / {students.length} bạn</span>
              {selectedStudentIds.length > 0 && (
                <button 
                  onClick={() => setSelectedStudentIds([])}
                  className="text-rose-500 hover:underline cursor-pointer text-xs font-bold"
                >
                  Bỏ chọn tất cả
                </button>
              )}
            </div>

            {/* Overlapping mini avatars strip */}
            {selectedStudents.length > 0 && (
              <div className="flex items-center gap-1 overflow-x-auto py-1 no-scrollbar">
                {selectedStudents.map((s) => (
                  <div 
                    key={s.id}
                    onClick={(e) => { e.stopPropagation(); handleToggleStudent(s.id); }}
                    className="relative group shrink-0 cursor-pointer"
                    title={`Bấm để bỏ ${s.name}`}
                  >
                    <img 
                      src={s.avatar} 
                      alt={s.name} 
                      className="w-7 h-7 rounded-xl bg-slate-100 border-2 border-emerald-400" 
                    />
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-500 text-white rounded-full flex items-center justify-center text-[8px] opacity-0 group-hover:opacity-100 transition-opacity">
                      ✕
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ================= RIGHT COLUMN: TÍCH CHỌN MỤC ĐIỂM THƯỞNG (7 Cols) ================= */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-black">
                  2
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800">
                    Chọn Mục Điểm Thưởng / Rèn Luyện
                  </h3>
                  <p className="text-[11px] text-slate-500">Bấm vào mục để trao sao trực tiếp cho học sinh đã chọn</p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    setIsManagingBehaviors(!isManagingBehaviors);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border shadow-xs ${
                    isManagingBehaviors
                      ? 'bg-amber-500 text-slate-900 border-amber-600 ring-2 ring-amber-300 font-black'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                  }`}
                  title="Bật/Tắt chế độ hiển thị nút Chỉnh Sửa & Xóa trên từng tiêu chí"
                >
                  <Settings2 className="w-3.5 h-3.5 text-slate-800" />
                  <span>{isManagingBehaviors ? '✓ Đang Quản Lý Tiêu Chí' : '⚙️ Quản Lý (Sửa / Xóa)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    setIsAddingBehavior(true);
                  }}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Thêm Tiêu Chí</span>
                </button>
              </div>
            </div>

            {/* Category Tabs Scrollable / Grid */}
            <div className="flex flex-wrap gap-1.5 mb-4 pb-1">
              {categoryTabs.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => { playSound('pop'); setActiveCategory(tab.id); }}
                    className={`px-3 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? `${tab.color} shadow-md scale-102`
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-lg ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}>
                      {tab.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Helper Banner */}
            <div className="bg-[#F8FBF8] p-3 rounded-2xl border border-emerald-100 text-xs font-medium text-slate-700 mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  {selectedStudentIds.length === 0
                    ? 'Hãy tích chọn học sinh ở cột bên trái, sau đó bấm vào mục điểm thưởng bên dưới.'
                    : `Sẵn sàng! Bấm vào mục điểm dưới đây để cộng/trừ cho ${selectedStudentIds.length} bạn.`}
                </span>
              </div>
              {selectedStudentIds.length > 0 && (
                <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl font-black text-xs shrink-0">
                  ✓ Đã chọn {selectedStudentIds.length} bạn
                </span>
              )}
            </div>

            {/* Presets Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredBehaviors.map((behavior) => {
                const isPos = behavior.type === 'positive';
                const pts = behavior.points;

                // Border & background accents based on category
                let cardStyle = 'bg-slate-50/70 hover:bg-emerald-50/70 border-slate-200/80 hover:border-emerald-300';
                let badgeStyle = 'bg-emerald-100 text-emerald-900 border-emerald-200';

                if (!isPos) {
                  cardStyle = 'bg-rose-50/50 hover:bg-rose-100/70 border-rose-100 hover:border-rose-300';
                  badgeStyle = 'bg-rose-200 text-rose-900 border-rose-300';
                } else if (behavior.category === 'oral_test') {
                  cardStyle = 'bg-sky-50/50 hover:bg-sky-100/70 border-sky-100 hover:border-sky-300';
                  badgeStyle = 'bg-sky-200 text-sky-950 border-sky-300';
                } else if (behavior.category === 'exam') {
                  cardStyle = 'bg-purple-50/50 hover:bg-purple-100/70 border-purple-100 hover:border-purple-300';
                  badgeStyle = 'bg-purple-200 text-purple-950 border-purple-300';
                } else if (behavior.category === 'activities') {
                  cardStyle = 'bg-amber-50/50 hover:bg-amber-100/70 border-amber-100 hover:border-amber-300';
                  badgeStyle = 'bg-amber-300 text-amber-950 border-amber-400';
                } else if (behavior.category === 'good_deed') {
                  cardStyle = 'bg-rose-50/40 hover:bg-rose-100/60 border-rose-100 hover:border-rose-300';
                  badgeStyle = 'bg-rose-200 text-rose-950 border-rose-300';
                }

                return (
                  <div
                    key={behavior.id}
                    className={`p-3.5 rounded-2xl border transition-all group flex flex-col justify-between gap-2.5 shadow-xs hover:shadow-md relative ${cardStyle}`}
                  >
                    {/* Top row: Icon, title, description, points badge & quick edit/delete buttons */}
                    <div 
                      onClick={() => handleApplyBehavior(behavior)}
                      className="cursor-pointer flex items-start justify-between gap-2 w-full select-none"
                    >
                      <div className="flex items-start gap-2.5 overflow-hidden">
                        <span className="text-2xl shrink-0 group-hover:scale-125 transition-transform">
                          {behavior.icon}
                        </span>
                        <div className="overflow-hidden">
                          <div className="text-xs font-black text-slate-800 group-hover:text-emerald-900 leading-tight">
                            {behavior.title}
                          </div>
                          {behavior.description && (
                            <div className="text-[11px] text-slate-500 font-medium line-clamp-2 mt-0.5">
                              {behavior.description}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className={`px-2.5 py-1 rounded-xl text-xs font-black border shadow-xs ${badgeStyle}`}>
                          {isPos ? `+${pts} ⭐` : `${pts} ⭐`}
                        </span>
                      </div>
                    </div>

                    {/* Bottom action row: Edit & Delete buttons */}
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 pt-1.5 border-t border-black/5 w-full">
                      {isManagingBehaviors ? (
                        <div className="flex items-center gap-1.5 w-full justify-between">
                          <button
                            type="button"
                            onClick={(e) => handleStartEdit(behavior, e)}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-lg font-black text-[11px] flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                            title="Chỉnh sửa tiêu chí này (tên, số điểm, icon...)"
                          >
                            <Pencil className="w-3 h-3 text-slate-900" />
                            <span>Chỉnh Sửa</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleDeleteBehavior(behavior, e)}
                            className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-black text-[11px] flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                            title="Xóa tiêu chí này"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <span onClick={() => handleApplyBehavior(behavior)} className="cursor-pointer hover:text-slate-600">
                            Bấm thẻ để áp dụng
                          </span>

                          <div className="flex items-center gap-1">
                            {/* Hover Edit Button */}
                            <button
                              type="button"
                              onClick={(e) => handleStartEdit(behavior, e)}
                              title="Chỉnh sửa tiêu chí này"
                              className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-all cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {/* Hover Delete Button */}
                            <button
                              type="button"
                              onClick={(e) => handleDeleteBehavior(behavior, e)}
                              title="Xóa tiêu chí này"
                              className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            <span 
                              onClick={() => handleApplyBehavior(behavior)}
                              className="group-hover:translate-x-0.5 transition-transform text-emerald-600 font-black cursor-pointer ml-1"
                            >
                              {isPos ? 'Trao sao →' : 'Trừ sao →'}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Behavior Creator Form (Expandable) */}
          {isAddingBehavior && (
            <form onSubmit={handleCreateBehavior} className="bg-white rounded-3xl p-5 border-2 border-emerald-300 shadow-lg animate-fade-in space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-emerald-600" />
                  Tạo Tiêu Chí Cộng / Trừ Điểm Mới
                </h4>
                <button
                  type="button"
                  onClick={() => setIsAddingBehavior(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                >
                  ✕ Đóng
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Loại tiêu chí:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewType('positive')}
                      className={`p-2 rounded-xl text-xs font-black border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        newType === 'positive'
                          ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      <span>🌟</span>
                      <span>Khen Thưởng (+ Sao)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewType('negative')}
                      className={`p-2 rounded-xl text-xs font-black border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        newType === 'negative'
                          ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      <span>🐛</span>
                      <span>Nhắc Nhở / Trừ Điểm (- Sao)</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Tên tiêu chí:</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ví dụ: Phát biểu hay, Giúp đỡ bạn bè..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-200"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Nhóm mục:</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none bg-white focus:border-emerald-500"
                    >
                      <option value="routine">Nền nếp học tập</option>
                      <option value="oral_test">Kiểm tra miệng</option>
                      <option value="exam">Kiểm tra học kì</option>
                      <option value="activities">Phong trào / Hoạt động</option>
                      <option value="good_deed">Việc tốt & Gương sáng</option>
                      <option value="reminder">Nhắc nhở / Bắt sâu</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {newType === 'positive' ? 'Số sao thưởng (+):' : 'Số sao trừ (-):'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newPoints}
                      onChange={(e) => setNewPoints(Math.abs(Number(e.target.value)) || 1)}
                      className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Biểu tượng Icon / Emoji:</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newIcon}
                      onChange={(e) => setNewIcon(e.target.value)}
                      placeholder="vd: 🏆, 🥇, 📚, 🤝, ⭐"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-emerald-500"
                    />
                    <div className="flex gap-1">
                      {['🌸', '⭐', '🏆', '📝', '🐛', '💧', '💖'].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setNewIcon(emoji)}
                          className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm flex items-center justify-center cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Mô tả ngắn (tùy chọn):</label>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Mô tả ý nghĩa của tiêu chí này"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingBehavior(false)}
                  className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-sm cursor-pointer"
                >
                  Lưu Tiêu Chí Mới
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Edit Behavior Modal */}
      {editingBehavior && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto"
          onClick={() => setEditingBehavior(null)}
        >
          <div 
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden my-4 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 p-5 text-white flex items-center justify-between shrink-0 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner text-xl">
                  {editIcon || '✏️'}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black tracking-tight">
                    Chỉnh Sửa Tiêu Chí Rèn Luyện
                  </h3>
                  <p className="text-xs text-white/90 font-medium">
                    Cập nhật thông tin, biểu tượng và mức điểm sao
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  setEditingBehavior(null);
                }}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-slate-700 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Loại tiêu chí:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditType('positive')}
                    className={`p-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      editType === 'positive'
                        ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>🌟</span>
                    <span>Khen Thưởng (+ Sao)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditType('negative')}
                    className={`p-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      editType === 'negative'
                        ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>🐛</span>
                    <span>Nhắc Nhở / Trừ Điểm (- Sao)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tên tiêu chí:</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Nhập tên tiêu chí..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nhóm mục:</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold outline-none bg-white focus:border-amber-500"
                  >
                    <option value="routine">Nền nếp học tập</option>
                    <option value="oral_test">Kiểm tra miệng</option>
                    <option value="exam">Kiểm tra học kì</option>
                    <option value="activities">Phong trào / Hoạt động</option>
                    <option value="good_deed">Việc tốt & Gương sáng</option>
                    <option value="reminder">Nhắc nhở / Bắt sâu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {editType === 'positive' ? 'Số sao thưởng (+):' : 'Số sao trừ (-):'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editPoints}
                    onChange={(e) => setEditPoints(Math.abs(Number(e.target.value)) || 1)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Biểu tượng Icon / Emoji:</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editIcon}
                    onChange={(e) => setEditIcon(e.target.value)}
                    placeholder="vd: 🏆, 🥇, 📚, 🤝, ⭐"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold outline-none focus:border-amber-500"
                  />
                  <div className="flex gap-1">
                    {['🌸', '⭐', '🏆', '📝', '🐛', '💧', '💖', '📚'].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setEditIcon(emoji)}
                        className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-xl text-base flex items-center justify-center cursor-pointer transition-all"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả chi tiết:</label>
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Mô tả ý nghĩa của tiêu chí này..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`❓ Bạn có chắc chắn muốn xóa tiêu chí "${editTitle}" không?`)) {
                      playSound('weed');
                      onDeleteBehavior(editingBehavior.id);
                      setEditingBehavior(null);
                    }
                  }}
                  className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black rounded-xl border border-rose-200 flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Xóa Tiêu Chí Này</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingBehavior(null)}
                    className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-600 hover:to-emerald-700 text-white text-xs font-black rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Lưu Thay Đổi</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Strip when students are selected */}
      {selectedStudentIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-md text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-4 border border-slate-700 animate-bounce-short">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-lg">🌟</span>
            <span className="text-xs font-black">
              Đang chọn <span className="text-amber-400 font-extrabold text-sm">{selectedStudentIds.length}</span> học sinh
            </span>
          </div>

          <div className="h-4 w-px bg-slate-700" />

          <span className="text-xs text-slate-300 font-medium hidden sm:inline">
            Bấm vào mục điểm thưởng ở Bước 2 để trao sao
          </span>

          <button
            onClick={() => setSelectedStudentIds([])}
            className="text-xs font-bold text-rose-400 hover:text-rose-300 bg-white/10 px-2.5 py-1 rounded-full cursor-pointer"
          >
            Hủy chọn
          </button>
        </div>
      )}

      {/* Weekly Reset Modal */}
      {isResetModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto"
          onClick={() => setIsResetModalOpen(false)}
        >
          <div 
            className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-rose-100 overflow-hidden my-4 max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 p-5 text-white flex items-center justify-between shrink-0 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
                  <CalendarDays className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg sm:text-xl font-black tracking-tight">
                      Reset Điểm Về 0 ⭐ Cho Tuần Mới
                    </h3>
                    <span className="text-[10px] bg-amber-300 text-amber-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                      Hàng tuần
                    </span>
                  </div>
                  <p className="text-xs text-white/90 font-medium mt-0.5">
                    Tổng kết tuần qua và đặt lại số sao về 0 để thi đua tuần học mới
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  setIsResetModalOpen(false);
                }}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-4 text-slate-700 text-xs sm:text-sm">
              {/* Summary Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/70 text-center">
                  <div className="text-xs font-bold text-amber-800">Tổng Sao Tuần Này</div>
                  <div className="text-2xl sm:text-3xl font-black text-amber-600 my-0.5">
                    {totalStarsToReset} ⭐
                  </div>
                  <div className="text-[11px] text-amber-700">Tích lũy từ tất cả học sinh</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-center">
                  <div className="text-xs font-bold text-emerald-800">Học Sinh Sẽ Reset</div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600 my-0.5">
                    {targetStudentsForReset.length} Bạn
                  </div>
                  <div className="text-[11px] text-emerald-700">Sẵn sàng về mốc 0 sao</div>
                </div>
              </div>

              {/* Top 3 Stars This Week */}
              {topStudentsThisWeek.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      <span>Vinh Danh Top Dẫn Đầu Tuần Này:</span>
                    </span>
                    <span className="text-[11px] text-slate-500 font-bold">Chuẩn bị tổng kết</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {topStudentsThisWeek.map((student, idx) => (
                      <div 
                        key={student.id} 
                        className="p-2 bg-white rounded-xl border border-slate-100 shadow-xs flex items-center gap-2"
                      >
                        <span className="text-base shrink-0">
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-slate-800 truncate">{student.name}</div>
                          <div className="text-[10px] text-amber-600 font-black">{student.stars} ⭐</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Scope Selection */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-800">
                  1. Chọn Phạm Vi Reset:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => { playSound('pop'); setResetScope('all'); }}
                    className={`p-2.5 rounded-xl border text-xs font-black transition-all cursor-pointer text-left flex items-center justify-between ${
                      resetScope === 'all'
                        ? 'bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-200'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Toàn bộ lớp</span>
                    <span className="text-[11px] px-1.5 py-0.5 bg-rose-100 rounded-md font-bold text-rose-800">
                      {students.length}
                    </span>
                  </button>

                  {teams.map((t) => {
                    const count = students.filter((s) => s.teamId === t.id).length;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => { playSound('pop'); setResetScope(t.id); }}
                        className={`p-2.5 rounded-xl border text-xs font-black transition-all cursor-pointer text-left flex items-center justify-between ${
                          resetScope === t.id
                            ? 'bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-200'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{t.name}</span>
                        <span className="text-[11px] px-1.5 py-0.5 bg-slate-100 rounded-md font-bold text-slate-600">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* History Option Checkbox */}
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-2xl flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="keepWeeklyLogCheck"
                  checked={keepWeeklyLog}
                  onChange={(e) => setKeepWeeklyLog(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="keepWeeklyLogCheck" className="text-xs font-semibold text-teal-900 cursor-pointer">
                  <strong>Lưu bản ghi tổng kết tuần vào nhật ký của học sinh</strong>
                  <p className="text-[11px] text-teal-700 font-normal mt-0.5">
                    Ghi lại dòng lịch sử "Tổng kết tuần ({'{số sao}'}⭐) & Reset về 0⭐" để phụ huynh và học sinh vẫn theo dõi được kết quả tuần trước.
                  </p>
                </label>
              </div>

              {/* Safety notice */}
              <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl flex items-center gap-2.5 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>An tâm:</strong> Tên học sinh, ảnh đại diện, chức vụ và dữ liệu điểm danh chuyên cần vẫn được <strong>giữ nguyên 100%</strong>, chỉ đưa số sao về 0.
                </span>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Hủy bỏ
              </button>

              <button
                type="button"
                id="confirm-reset-weekly-btn"
                onClick={handleConfirmReset}
                className="px-5 py-2.5 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 hover:from-rose-700 hover:to-amber-600 text-white text-xs font-black rounded-xl shadow-lg hover:shadow-rose-200 flex items-center gap-2 cursor-pointer transform active:scale-98"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Xác Nhận Reset Về 0 ⭐ Cho Tuần Mới</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
