import React, { useState } from 'react';
import { Student, Team } from '../types';
import { 
  Star, 
  Sparkles, 
  Eye, 
  EyeOff, 
  Plus, 
  Minus, 
  Award, 
  BookOpen, 
  Lock, 
  Edit, 
  Trash2, 
  Heart,
  Droplets,
  Bug,
  Camera,
  Cake
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';
import { AvatarPickerModal } from './AvatarPickerModal';
import { getBirthdayInfo } from '../utils/birthday';

interface StudentCardProps {
  student: Student;
  teams: Team[];
  onOpenDetails: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string) => void;
  onQuickWater: (studentId: string) => void;
  onQuickWeed: (studentId: string) => void;
  onUpdateAvatar?: (studentId: string, newAvatar: string) => void;
  onOpenBirthdayCelebration?: (student: Student) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  teams,
  onOpenDetails,
  onEditStudent,
  onDeleteStudent,
  onQuickWater,
  onQuickWeed,
  onUpdateAvatar,
  onOpenBirthdayCelebration,
}) => {
  const [showSecret, setShowSecret] = useState(false);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const team = teams.find((t) => t.id === student.teamId) || teams[0];
  const birthdayInfo = getBirthdayInfo(student.dob);

  // Stage of plant based on stars
  const getStageInfo = (stars: number) => {
    if (stars < 0) {
      return { label: 'Cần Rèn Luyện Thêm', icon: '🐛', color: 'text-rose-700 bg-rose-50 border-rose-200' };
    }
    if (stars >= 500) {
      return { label: 'Vườn Hoa Rực Rỡ', icon: '🌸', color: 'text-pink-600 bg-pink-50 border-pink-200' };
    }
    if (stars >= 300) {
      return { label: 'Cây Lớn Sum Suê', icon: '🌳', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
    }
    if (stars >= 100) {
      return { label: 'Cây Nhỏ Tươi Tốt', icon: '🌿', color: 'text-teal-600 bg-teal-50 border-teal-200' };
    }
    return { label: 'Mầm Xanh Mới Nhú', icon: '🌱', color: 'text-lime-600 bg-lime-50 border-lime-200' };
  };

  const stage = getStageInfo(student.stars);

  const handleQuickWater = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('water');
    triggerConfetti('flower');
    onQuickWater(student.id);
  };

  const handleQuickWeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('weed');
    onQuickWeed(student.id);
  };

  return (
    <div 
      id={`student-card-${student.id}`}
      onClick={() => onOpenDetails(student)}
      className={`group relative bg-white rounded-3xl p-4 sm:p-5 border transition-all duration-300 flex flex-col justify-between cursor-pointer transform hover:-translate-y-1 ${
        birthdayInfo?.isToday
          ? 'border-pink-300 ring-2 ring-pink-400 shadow-md shadow-pink-100 hover:shadow-2xl'
          : 'border-slate-100 hover:border-emerald-200 shadow-sm hover:shadow-xl'
      }`}
    >
      {/* Top badges bar */}
      <div>
        <div className="flex items-center justify-between gap-1.5 mb-3">
          {/* Team tag */}
          <span 
            className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs"
            style={{ backgroundColor: `${team.color}15`, color: team.color }}
          >
            <span>{team.mascot}</span>
            <span>{team.badge}</span>
          </span>

          <div className="flex items-center gap-1">
            {/* Birthday Alert Badge */}
            {birthdayInfo?.isToday && (
              <span 
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('birthday');
                  triggerConfetti('firework');
                  if (onOpenBirthdayCelebration) onOpenBirthdayCelebration(student);
                }}
                className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500 text-white flex items-center gap-1 shadow-xs animate-bounce"
                title="Hôm nay là sinh nhật của măng non! Bấm để gửi thiệp"
              >
                <span>🎂</span>
                <span>Sinh nhật hôm nay!</span>
              </span>
            )}

            {/* Plant growth stage badge */}
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${stage.color}`}>
              <span>{stage.icon}</span>
              <span className="hidden xs:inline">{stage.label}</span>
            </span>
          </div>
        </div>

        {/* Student Avatar & Basic Info */}
        <div className="flex items-center gap-3.5 mb-3.5">
          <div className="relative shrink-0 group/avatar">
            <div 
              onClick={(e) => {
                e.stopPropagation();
                playSound('pop');
                setIsAvatarPickerOpen(true);
              }}
              title="Bấm để đổi hoặc tải ảnh đại diện cho học sinh"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-emerald-100 to-amber-100 p-1 border-2 border-white shadow-md group-hover:rotate-2 transition-transform overflow-hidden flex items-center justify-center cursor-pointer relative"
            >
              <img 
                src={student.avatar} 
                alt={student.name}
                className="w-full h-full object-cover rounded-xl"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center text-white transition-opacity rounded-xl">
                <Camera className="w-4 h-4 drop-shadow" />
              </div>
            </div>
            {student.stars >= 500 && (
              <span className="absolute -top-1.5 -right-1.5 text-base drop-shadow animate-bounce">
                👑
              </span>
            )}
            {birthdayInfo?.isToday && (
              <span className="absolute -bottom-1 -left-1 text-sm bg-rose-500 text-white p-0.5 rounded-md shadow-xs">
                🎂
              </span>
            )}
          </div>

          <div className="overflow-hidden flex-1">
            <h3 className="font-extrabold text-base text-slate-800 tracking-tight group-hover:text-[#4EBA96] transition-colors truncate">
              {student.name}
            </h3>
            
            <p className="text-xs font-bold text-amber-800/90 bg-amber-50 px-2 py-0.5 rounded-md inline-block mt-0.5 truncate max-w-full">
              {student.role || 'Học sinh Lớp 3/1'}
            </p>

            {/* Birthday and Age display */}
            {birthdayInfo ? (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 mt-1">
                <Cake className="w-3 h-3 text-rose-500 shrink-0" />
                <span>{birthdayInfo.dobFormatted}</span>
                <span className="text-[10px] bg-rose-50 px-1 rounded text-rose-700">
                  {birthdayInfo.age} tuổi
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                <Cake className="w-3 h-3 text-slate-300" />
                <span>Chưa có ngày sinh</span>
              </div>
            )}

            {/* Star points pill */}
            <div className={`mt-1 flex items-center gap-1 font-black text-sm ${
              student.stars < 0 
                ? 'text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200 inline-flex' 
                : 'text-[#FF7D54]'
            }`}>
              <Star className={`w-4 h-4 ${student.stars < 0 ? 'fill-rose-500 text-rose-500' : 'fill-amber-400 text-amber-500'}`} />
              <span>{student.stars}</span>
              <span className="text-[11px] font-semibold text-slate-400">sao</span>
              {student.stars < 0 && (
                <span className="text-[10px] bg-rose-600 text-white font-black px-1.5 py-0.2 rounded-full ml-0.5">
                  Âm sao
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Dream and Strength Highlights */}
        <div className="space-y-1.5 bg-[#F8FBF8] rounded-2xl p-2.5 text-xs text-slate-600 mb-3 border border-emerald-50">
          <div className="flex items-start gap-1.5 overflow-hidden">
            <span className="font-bold text-slate-400 shrink-0">Ước mơ:</span>
            <span className="font-medium text-slate-700 italic truncate" title={student.dream}>
              "{student.dream || 'Chưa cập nhật'}"
            </span>
          </div>

          <div className="flex items-start gap-1.5 overflow-hidden">
            <span className="font-bold text-slate-400 shrink-0">Sở trường:</span>
            <span className="font-semibold text-emerald-700 truncate" title={student.strength}>
              {student.strength || 'Ngoan ngoãn, chăm chỉ'}
            </span>
          </div>
        </div>

        {/* Secret PIN for parents */}
        <div 
          onClick={(e) => {
            e.stopPropagation();
            setShowSecret(!showSecret);
            playSound('pop');
          }}
          className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-600 text-xs mb-3 transition-colors select-none"
          title="Mã bí mật tra cứu dành cho phụ huynh"
        >
          <div className="flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-500">Mã Ba Mẹ:</span>
            <span className="font-mono font-bold tracking-widest text-slate-800">
              {showSecret ? student.secretCode : '•••••'}
            </span>
          </div>
          <button 
            type="button"
            className="text-slate-400 hover:text-slate-600 p-0.5"
          >
            {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Action buttons footer */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
        {/* Quick Water Button (+5) */}
        <button
          type="button"
          onClick={handleQuickWater}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black text-xs rounded-xl shadow-sm shadow-emerald-200 transition-all cursor-pointer"
          title="Tưới Nước Cho Cây (+5 điểm tích cực)"
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>+5 Tưới Nước</span>
        </button>

        {/* Quick Weed Button (-3) */}
        <button
          type="button"
          onClick={handleQuickWeed}
          className="flex items-center justify-center gap-0.5 py-1.5 px-2 bg-rose-50 hover:bg-rose-100 active:scale-95 text-rose-600 font-black text-xs rounded-xl border border-rose-200 transition-all cursor-pointer"
          title="Bắt Sâu / Nhắc Nhở (-3 điểm)"
        >
          <Bug className="w-3.5 h-3.5" />
          <span>-3</span>
        </button>

        {/* Action icons */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playSound('pop');
              onEditStudent(student);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
            title="Sửa thông tin học sinh"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playSound('pop');
              onDeleteStudent(student.id);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Xóa học sinh"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Avatar Picker Modal */}
      <AvatarPickerModal
        isOpen={isAvatarPickerOpen}
        onClose={() => setIsAvatarPickerOpen(false)}
        currentAvatar={student.avatar}
        studentName={student.name}
        onSelectAvatar={(newAvatar) => {
          if (onUpdateAvatar) {
            onUpdateAvatar(student.id, newAvatar);
          }
          setIsAvatarPickerOpen(false);
        }}
      />
    </div>
  );
};
