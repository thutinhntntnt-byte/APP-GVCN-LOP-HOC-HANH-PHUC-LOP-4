import React, { useState } from 'react';
import { Student, Team } from '../types';
import { 
  Trophy, 
  Sparkles, 
  Flag, 
  Edit3, 
  Users, 
  Star, 
  Award, 
  Check, 
  X,
  Plus,
  Crown,
  ChevronRight,
  TrendingUp,
  Medal
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';

interface TeamRaceProps {
  students: Student[];
  teams: Team[];
  onUpdateTeam: (team: Team) => void;
  onRewardTeam: (teamId: number, points: number, reason: string) => void;
  className?: string;
}

export const TeamRace: React.FC<TeamRaceProps> = ({
  students,
  teams,
  onUpdateTeam,
  onRewardTeam,
  className = 'Lớp Học',
}) => {
  // Edit team modal
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [selectedTeamDetail, setSelectedTeamDetail] = useState<number>(1);
  const [isTeamRewardOpen, setIsTeamRewardOpen] = useState(false);
  const [rewardTeamPoints, setRewardTeamPoints] = useState(5);
  const [rewardTeamReason, setRewardTeamReason] = useState('Thi đua tổ xuất sắc trong tuần');

  // Calculate team scores & standings
  const teamScores = teams.map((team) => {
    const teamMembers = students.filter((s) => s.teamId === team.id);
    const totalStars = teamMembers.reduce((acc, s) => acc + s.stars, 0);
    const avgStars = teamMembers.length > 0 ? Math.round(totalStars / teamMembers.length) : 0;
    
    // Member with highest stars in team
    const topMember = [...teamMembers].sort((a, b) => b.stars - a.stars)[0];

    return {
      ...team,
      membersCount: teamMembers.length,
      totalStars,
      avgStars,
      members: teamMembers,
      topMember,
    };
  });

  // Sort teams by total points
  const sortedTeams = [...teamScores].sort((a, b) => b.totalStars - a.totalStars);
  const targetMaxScore = Math.max(500, ...teamScores.map((t) => t.totalStars) + 50);

  const activeTeamInfo = teamScores.find((t) => t.id === selectedTeamDetail) || teamScores[0];

  const handleSaveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTeam) {
      playSound('pop');
      onUpdateTeam(editingTeam);
      setEditingTeam(null);
    }
  };

  const handleApplyTeamReward = (teamId: number) => {
    if (!rewardTeamReason.trim()) {
      alert('Vui lòng nhập lý do khen thưởng!');
      return;
    }

    playSound('reward');
    triggerConfetti('firework');
    onRewardTeam(teamId, rewardTeamPoints, rewardTeamReason);
    setIsTeamRewardOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-[#FF7D54] via-amber-500 to-[#4EBA96] rounded-3xl p-5 sm:p-7 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-100 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Thi Đua Măng Non {className}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Bảng Xếp Hạng & Đường Đua Thi Đua
            </h2>
            <p className="text-xs text-amber-50 mt-0.5">
              Cùng đoàn kết thi đua học tốt, rèn luyện chăm chỉ để đưa Tổ của mình về đích sớm nhất!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playSound('pop');
                setIsTeamRewardOpen(!isTeamRewardOpen);
              }}
              className="px-4 py-2 bg-white text-orange-950 text-xs font-black rounded-2xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer hover:bg-amber-100"
            >
              <Award className="w-4 h-4 text-orange-600" />
              <span>Khen Thưởng Toàn Tổ</span>
            </button>
          </div>
        </div>

        {/* Podium Top 3 Mini Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {sortedTeams.map((team, idx) => {
            const rankLabel = idx === 0 ? '🥇 Hạng Nhất' : idx === 1 ? '🥈 Hạng Nhì' : idx === 2 ? '🥉 Hạng Ba' : '🌱 Hạng Tư';
            return (
              <div
                key={team.id}
                onClick={() => {
                  playSound('pop');
                  setSelectedTeamDetail(team.id);
                }}
                className={`p-3 rounded-2xl cursor-pointer transition-all border ${
                  selectedTeamDetail === team.id
                    ? 'bg-white text-slate-800 border-white shadow-lg scale-102 font-black'
                    : 'bg-white/15 text-white border-white/20 hover:bg-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-xl">{team.mascot}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                    selectedTeamDetail === team.id ? 'bg-amber-100 text-amber-900' : 'bg-white/20 text-white'
                  }`}>
                    {rankLabel}
                  </span>
                </div>
                <div className="text-xs font-black truncate">{team.name}</div>
                <div className="text-[11px] font-extrabold flex items-center gap-1 mt-0.5">
                  <Star className="w-3 h-3 fill-current text-amber-400" />
                  <span>{team.totalStars} Sao</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Reward Pop-in Modal / Form */}
      {isTeamRewardOpen && (
        <div className="bg-white rounded-3xl p-5 border-2 border-amber-300 shadow-lg animate-fade-in space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🏆</span>
              <div>
                <h4 className="text-sm font-black text-slate-800">Cộng Điểm Thưởng Thi Đua Cho Toàn Bộ Thành Viên Trong Tổ</h4>
                <p className="text-xs text-slate-500">Mỗi bạn trong tổ được chọn sẽ tự động nhận số sao tương ứng</p>
              </div>
            </div>
            <button
              onClick={() => setIsTeamRewardOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Lý do khen thưởng:</label>
              <input
                type="text"
                value={rewardTeamReason}
                onChange={(e) => setRewardTeamReason(e.target.value)}
                placeholder="Ví dụ: Tổ trực nhật sạch sẽ nhất tuần, Tổ có nhiều điểm 10 nhất..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Số sao / mỗi bạn:</label>
              <select
                value={rewardTeamPoints}
                onChange={(e) => setRewardTeamPoints(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-none bg-white"
              >
                <option value={5}>+5 Sao / bạn</option>
                <option value={10}>+10 Sao / bạn</option>
                <option value={15}>+15 Sao / bạn</option>
                <option value={20}>+20 Sao / bạn</option>
              </select>
            </div>

            <div className="sm:col-span-3 flex items-end">
              <button
                type="button"
                onClick={() => handleApplyTeamReward(selectedTeamDetail)}
                className="w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs rounded-xl shadow-md cursor-pointer"
              >
                Trao Cho Tổ {selectedTeamDetail}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Visual Track & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ================= LEFT 7 COLS: RACETRACK PROGRESS ================= */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF7D54] flex items-center justify-center font-black">
                <Flag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-800">
                  Đường Đua Tiến Độ 4 Tổ
                </h3>
                <p className="text-[11px] text-slate-500">Mốc mục tiêu thi đua: {targetMaxScore} Sao</p>
              </div>
            </div>

            <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-xl">
              {students.length} bạn tham gia
            </span>
          </div>

          {/* 4 Tracks */}
          <div className="space-y-3.5 pt-2">
            {sortedTeams.map((team, index) => {
              const progressPercent = Math.min(100, Math.round((team.totalStars / targetMaxScore) * 100));
              const isSelected = selectedTeamDetail === team.id;

              return (
                <div
                  key={team.id}
                  onClick={() => {
                    playSound('pop');
                    setSelectedTeamDetail(team.id);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-200 shadow-sm'
                      : 'bg-slate-50/80 hover:bg-slate-100 border-slate-200/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{team.mascot}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-black text-slate-800">
                            {team.name}
                          </span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            index === 0 ? 'bg-amber-400 text-amber-950' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {index === 0 ? '🥇 Hạng 1' : index === 1 ? '🥈 Hạng 2' : index === 2 ? '🥉 Hạng 3' : '🌱 Hạng 4'}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-semibold">
                          {team.membersCount} thành viên • TB: <strong>{team.avgStars}</strong> sao/bạn
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-sm font-black text-amber-600 flex items-center justify-end gap-0.5">
                          <span>{team.totalStars}</span>
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold">Tổng sao</span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playSound('pop');
                          setEditingTeam(team);
                        }}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Chỉnh sửa thông tin tổ"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Track */}
                  <div className="relative w-full h-4 bg-slate-200 rounded-full overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${team.bgGradient} transition-all duration-700 flex items-center justify-end pr-1.5`}
                      style={{ width: `${Math.max(10, progressPercent)}%` }}
                    >
                      <span className="text-[9px] text-white font-black drop-shadow">
                        {progressPercent}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= RIGHT 5 COLS: TEAM DETAIL INSPECTOR ================= */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{activeTeamInfo.mascot}</span>
              <div>
                <h3 className="text-sm font-black text-slate-800">
                  Chi Tiết {activeTeamInfo.name}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {activeTeamInfo.membersCount} học sinh • Tổng {activeTeamInfo.totalStars} Sao
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                playSound('pop');
                setIsTeamRewardOpen(true);
              }}
              className="text-xs font-black text-amber-700 bg-amber-100 hover:bg-amber-200 px-2.5 py-1 rounded-xl cursor-pointer"
            >
              + Khen thưởng
            </button>
          </div>

          {/* Members List in Selected Team */}
          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {activeTeamInfo.members.map((member, idx) => (
              <div
                key={member.id}
                className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <span className="w-5 text-center text-xs font-black text-slate-400">
                    #{idx + 1}
                  </span>
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-8 h-8 rounded-xl bg-white p-0.5 border border-slate-200 shrink-0"
                  />
                  <div className="overflow-hidden">
                    <div className="text-xs font-black text-slate-800 truncate">
                      {member.name}
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium truncate">
                      {member.role}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-black text-amber-600 flex items-center justify-end gap-0.5">
                    <span>{member.stars}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {member.stars >= 500 ? '🌸 Hoa' : member.stars >= 300 ? '🌳 Cây lớn' : '🌿 Cây'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Team Modal */}
      {editingTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-800">
                Chỉnh Sửa Thông Tin Tổ
              </h3>
              <button
                onClick={() => setEditingTeam(null)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTeam} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tên Tổ:</label>
                <input
                  type="text"
                  required
                  value={editingTeam.name}
                  onChange={(e) => setEditingTeam({ ...editingTeam, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:border-[#4EBA96]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Linh vật / Emoji:</label>
                <input
                  type="text"
                  value={editingTeam.mascot}
                  onChange={(e) => setEditingTeam({ ...editingTeam, mascot: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:border-[#4EBA96]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTeam(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#4EBA96] hover:bg-[#3ea080] text-white text-xs font-black rounded-xl shadow-md cursor-pointer"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
