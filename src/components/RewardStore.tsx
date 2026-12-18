import React, { useState } from 'react';
import { Student, RewardItem, RewardRedemption } from '../types';
import { 
  Gift, 
  Star, 
  Sparkles, 
  PlusCircle, 
  Check, 
  AlertCircle, 
  Clock, 
  Trash2, 
  Award, 
  UserCheck, 
  Coins
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';

interface RewardStoreProps {
  students: Student[];
  rewards: RewardItem[];
  onAddReward: (reward: RewardItem) => void;
  onDeleteReward: (rewardId: string) => void;
  onRedeemReward: (studentId: string, reward: RewardItem) => void;
  className?: string;
  teacherName?: string;
}

export const RewardStore: React.FC<RewardStoreProps> = ({
  students,
  rewards,
  onAddReward,
  onDeleteReward,
  onRedeemReward,
  className = 'Lớp Học',
  teacherName = 'Giáo Viên Chủ Nhiệm',
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [selectedReward, setSelectedReward] = useState<RewardItem | null>(null);
  const [isAddingReward, setIsAddingReward] = useState(false);

  // New reward form
  const [newTitle, setNewTitle] = useState('');
  const [newCost, setNewCost] = useState(30);
  const [newIcon, setNewIcon] = useState('🎁');
  const [newDesc, setNewDesc] = useState('');

  const currentStudent = students.find((s) => s.id === selectedStudentId);

  // Aggregated all redemption history
  const allRedemptions: (RewardRedemption & { studentAvatar?: string })[] = [];
  students.forEach((s) => {
    (s.rewards || []).forEach((r) => {
      allRedemptions.push({
        ...r,
        studentAvatar: s.avatar,
      });
    });
  });
  allRedemptions.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const handleRedeem = (reward: RewardItem) => {
    if (!currentStudent) {
      alert('Vui lòng chọn học sinh đổi thưởng!');
      return;
    }

    if (currentStudent.stars < reward.cost) {
      playSound('weed');
      alert(`${currentStudent.name} hiện có ${currentStudent.stars} sao, chưa đủ ${reward.cost} sao để đổi phần quà này! Hãy cố gắng tích lũy thêm nhé.`);
      return;
    }

    playSound('reward');
    triggerConfetti('firework');
    onRedeemReward(currentStudent.id, reward);
    setSelectedReward(null);
  };

  const handleCreateReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const reward: RewardItem = {
      id: 'reward-' + Date.now(),
      title: newTitle.trim(),
      cost: Math.max(5, Number(newCost)),
      icon: newIcon.trim() || '🎁',
      description: newDesc.trim() || `Phần thưởng khuyến khích học tập ${className}`,
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    };

    playSound('pop');
    onAddReward(reward);
    setIsAddingReward(false);
    setNewTitle('');
    setNewDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-5 sm:p-7 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-100 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tiệm Tạp Hóa Hạnh Phúc – {className}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Đổi Sao Hạnh Phúc Lấy Quyền Lợi & Phần Thưởng
            </h2>
            <p className="text-xs text-amber-100 mt-0.5">
              Học sinh dùng số sao đã tích lũy trong quá trình rèn luyện để đổi các phần quà dễ thương từ {teacherName}
            </p>
          </div>

          {/* Teacher Add Reward Button */}
          <button
            type="button"
            onClick={() => { playSound('pop'); setIsAddingReward(!isAddingReward); }}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-amber-900 text-xs font-black rounded-2xl shadow-md hover:bg-amber-50 transition-all cursor-pointer transform active:scale-95 shrink-0"
          >
            <PlusCircle className="w-4 h-4 text-amber-600" />
            <span>Thêm Quà Mới</span>
          </button>
        </div>
      </div>

      {/* Student Selector Bar for instant Redemption */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-amber-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-black text-slate-800">
              Chọn Học Sinh Đổi Thưởng:
            </div>
            <div className="text-[11px] text-slate-500">
              Chọn bạn nhỏ và bấm nút "Đổi Quà Này" bên dưới
            </div>
          </div>
        </div>

        {/* Student Select dropdown & current stars pill */}
        <div className="flex items-center gap-3">
          <select
            value={selectedStudentId}
            onChange={(e) => {
              playSound('pop');
              setSelectedStudentId(e.target.value);
            }}
            className="px-3.5 py-2.5 rounded-2xl border-2 border-amber-300 focus:border-amber-500 text-xs font-black text-slate-800 outline-none bg-white shadow-xs"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.stars} ⭐)
              </option>
            ))}
          </select>

          {currentStudent && (
            <div className="bg-amber-500 text-white px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 shadow-sm">
              <Star className="w-4 h-4 fill-amber-200 text-amber-200" />
              <span>{currentStudent.stars} Sao</span>
            </div>
          )}
        </div>
      </div>

      {/* Add New Reward Form (Expandable) */}
      {isAddingReward && (
        <form onSubmit={handleCreateReward} className="bg-white rounded-3xl p-5 border border-amber-300 shadow-lg space-y-3 animate-fade-in">
          <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
            <Gift className="w-4 h-4 text-amber-500" />
            Thêm Phần Quà Mới Cho Kho Thưởng Lớp 3/1
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Tên phần quà:</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ví dụ: Thước kẻ hoạt hình Doraemon"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Số Sao quy đổi:</label>
              <input
                type="number"
                min="5"
                value={newCost}
                onChange={(e) => setNewCost(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Icon / Emoji:</label>
              <input
                type="text"
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                placeholder="vd: 👑, 🎁, 🎫, 🧸"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Mô tả quyền lợi / phần quà:</label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Ví dụ: Được nhận một món quà bí mật từ cô giáo vào thứ 6..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddingReward(false)}
              className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Hủy Bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl shadow-sm cursor-pointer"
            >
              Lưu Phần Thưởng
            </button>
          </div>
        </form>
      )}

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map((reward) => {
          const canAfford = currentStudent ? currentStudent.stars >= reward.cost : false;
          return (
            <div
              key={reward.id}
              className="bg-white rounded-3xl p-5 border border-slate-100 hover:border-amber-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-3xl">{reward.icon}</span>
                  <div className="flex items-center gap-1.5 bg-amber-100 text-amber-900 px-3 py-1 rounded-full text-xs font-black border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{reward.cost} Sao</span>
                  </div>
                </div>

                <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight mb-1">
                  {reward.title}
                </h3>

                <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">
                  {reward.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleRedeem(reward)}
                  className={`flex-1 py-2 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm transform active:scale-95 ${
                    canAfford
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-200'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                  title={canAfford ? 'Bấm để đổi quà ngay' : 'Chưa đủ sao'}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{canAfford ? `Đổi Cho ${currentStudent?.name.split(' ').slice(-1)[0]}` : 'Chưa đủ sao'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    onDeleteReward(reward.id);
                  }}
                  className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  title="Xóa phần quà"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Redemption History Table */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-black text-slate-800">
            Lịch Sử Nhận Thưởng Của Học Sinh Lớp 3/1
          </h3>
        </div>

        {allRedemptions.length > 0 ? (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {allRedemptions.map((item) => (
              <div key={item.id} className="p-3 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <img src={item.studentAvatar} alt={item.studentName} className="w-8 h-8 rounded-xl bg-white p-0.5 border" />
                  <div className="overflow-hidden">
                    <span className="font-extrabold text-slate-800 truncate">{item.studentName}</span>
                    <span className="text-slate-400 mx-1.5">•</span>
                    <span className="font-semibold text-amber-900">{item.rewardTitle}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-400">{item.timestamp}</span>
                  <span className="bg-amber-200 text-amber-950 font-black px-2 py-0.5 rounded-lg text-xs">
                    -{item.cost} sao
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 text-xs">
            Chưa có lượt đổi thưởng nào được ghi nhận.
          </div>
        )}
      </div>
    </div>
  );
};
