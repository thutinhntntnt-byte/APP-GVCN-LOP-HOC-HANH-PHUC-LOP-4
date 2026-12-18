import React, { useState, useEffect } from 'react';
import { Student, Team, Gender } from '../types';
import { X, Sparkles, Wand2, Shield, Heart, UserPlus, Save, RefreshCw, Camera, Upload, Cake, Calendar, Gift, FileSpreadsheet } from 'lucide-react';
import { playSound } from '../utils/audio';
import { AvatarPickerModal } from './AvatarPickerModal';
import { getBirthdayInfo, formatDob } from '../utils/birthday';

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (student: Partial<Student>) => void;
  studentToEdit?: Student | null;
  teams: Team[];
  classNameText?: string;
  teacherName?: string;
  onOpenBatchImport?: () => void;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  studentToEdit,
  teams,
  classNameText = '',
  teacherName = '',
  onOpenBatchImport,
}) => {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('female');
  const [teamId, setTeamId] = useState<number>(1);
  const [dob, setDob] = useState<string>('2015-08-14');
  const [role, setRole] = useState('Thành viên chăm ngoan');
  const [dream, setDream] = useState('');
  const [strength, setStrength] = useState('');
  const [stars, setStars] = useState(100);
  const [secretCode, setSecretCode] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);

  const avatarColors = ['ffd5dc', 'c0eb75', 'd0bfff', 'ffc078', 'a9e34b', '99e9f2', 'ffec99', 'b197fc'];

  const generateRandomPIN = () => {
    return Math.floor(10000 + Math.random() * 90000).toString();
  };

  const generateRandomSeed = () => {
    const seeds = ['ThaoLinh', 'MinhKhang', 'GiaBao', 'TueMan', 'QuocHuy', 'ThienAn', 'NgocHuyen', 'PhucLam', 'BaoChau', 'KhanhVy', 'DucHuy'];
    const random = seeds[Math.floor(Math.random() * seeds.length)] + Math.floor(Math.random() * 100);
    const newAvatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${random}&backgroundColor=${avatarColors[teamId % avatarColors.length]}`;
    setAvatarUrl(newAvatar);
    playSound('pop');
  };

  useEffect(() => {
    if (studentToEdit) {
      setName(studentToEdit.name);
      setGender(studentToEdit.gender);
      setTeamId(studentToEdit.teamId);
      setDob(studentToEdit.dob || '2015-08-14');
      setRole(studentToEdit.role);
      setDream(studentToEdit.dream);
      setStrength(studentToEdit.strength);
      setStars(studentToEdit.stars);
      setSecretCode(studentToEdit.secretCode);
      setAvatarUrl(studentToEdit.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${studentToEdit.name}&backgroundColor=ffd5dc`);
    } else {
      setName('');
      setGender('female');
      setTeamId(1);
      setDob('2015-08-14');
      setRole('Thành viên chăm ngoan');
      setDream('Trở thành con ngoan trò giỏi');
      setStrength('Chăm chỉ, biết lắng nghe');
      setStars(100);
      setSecretCode(generateRandomPIN());
      setAvatarUrl(`https://api.dicebear.com/7.x/adventurer/svg?seed=BeNgoan${Math.floor(Math.random() * 100)}&backgroundColor=ffd5dc`);
    }
  }, [studentToEdit, isOpen]);

  if (!isOpen) return null;

  const currentAvatarUrl = avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=Kid&backgroundColor=ffd5dc`;
  const birthdayInfo = getBirthdayInfo(dob);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    playSound('reward');
    onSave({
      ...(studentToEdit ? { id: studentToEdit.id } : {}),
      name: name.trim(),
      gender,
      teamId,
      dob: dob || '2015-08-14',
      role: role.trim() || `Thành viên ${classNameText || 'lớp'}`,
      dream: dream.trim() || 'Trở thành người có ích',
      strength: strength.trim() || 'Chăm ngoan, tích cực',
      stars: Number(stars) || 0,
      secretCode: secretCode || generateRandomPIN(),
      avatar: currentAvatarUrl,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#4EBA96] via-teal-500 to-[#FF7D54] p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              {studentToEdit ? <Sparkles className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">
                {studentToEdit ? 'Chỉnh Sửa Hồ Sơ Măng Non' : `Thêm Măng Non Mới ${classNameText ? `(${classNameText})` : ''}`}
              </h2>
              <p className="text-xs text-white/90 font-medium">
                Lớp Học Hạnh Phúc {teacherName ? `• GVCN: ${teacherName}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Quick shortcut to Batch Excel Import if adding new */}
          {!studentToEdit && onOpenBatchImport && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-2 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-emerald-900">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">Thầy/Cô có danh sách cả lớp dạng Excel/Word?</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  onClose();
                  onOpenBatchImport();
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black shrink-0 transition-all cursor-pointer shadow-xs"
              >
                Nhập từ Excel
              </button>
            </div>
          )}

          {/* Avatar selector & preview section */}
          <div className="flex items-center gap-4 bg-[#F8FBF8] p-3.5 rounded-2xl border border-emerald-100">
            <div 
              onClick={() => {
                playSound('pop');
                setIsAvatarPickerOpen(true);
              }}
              title="Bấm vào để đổi hoặc tải ảnh đại diện mới"
              className="relative w-18 h-18 rounded-2xl bg-white p-1 border-2 border-emerald-300 shadow-sm flex items-center justify-center shrink-0 cursor-pointer group hover:border-[#4EBA96] transition-all overflow-hidden"
            >
              <img 
                src={currentAvatarUrl} 
                alt="Avatar Preview" 
                className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform" 
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity rounded-xl">
                <Camera className="w-5 h-5" />
              </div>
            </div>

            <div className="flex-1">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <span>Ảnh đại diện măng non</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full">Tùy biến</span>
              </div>
              <div className="text-[11px] text-slate-500 mb-2">
                Tải ảnh thật từ máy/điện thoại hoặc chọn hoạt hình đáng yêu
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    setIsAvatarPickerOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#4EBA96] hover:bg-[#3da381] text-white rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Đổi / Tải Ảnh Mới
                </button>

                <button
                  type="button"
                  onClick={generateRandomSeed}
                  title="Ngẫu nhiên đổi avatar hoạt hình"
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Ngẫu Nhiên
                </button>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1">
              Họ và Tên Măng Non <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Gia Bảo"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 focus:border-[#4EBA96] focus:ring-3 focus:ring-emerald-100 text-sm font-bold text-slate-800 outline-none transition-all"
            />
          </div>

          {/* Ngày Sinh & Báo Sinh Nhật */}
          <div className="bg-gradient-to-br from-pink-50/70 via-rose-50/40 to-amber-50/70 p-3.5 rounded-2xl border border-pink-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-rose-900 flex items-center gap-1.5">
                <Cake className="w-4 h-4 text-rose-500 animate-bounce" />
                <span>Ngày Sinh Nhật Măng Non:</span>
              </label>
              
              {/* Quick Year selector chips */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-500 font-bold hidden sm:inline">Năm sinh:</span>
                {['2015', '2016', '2017'].map((year) => {
                  const isSelectedYear = dob.startsWith(year);
                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => {
                        playSound('pop');
                        const monthDay = dob.includes('-') ? dob.slice(4) : '-08-14';
                        setDob(`${year}${monthDay}`);
                      }}
                      className={`text-[10px] font-black px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                        isSelectedYear
                          ? 'bg-rose-500 text-white shadow-xs'
                          : 'bg-white/80 hover:bg-white text-slate-600 border border-rose-200'
                      }`}
                    >
                      {year}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-rose-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white text-xs font-bold text-slate-800 outline-none"
                />
              </div>

              {/* Real-time Birthday Preview badge */}
              {birthdayInfo ? (
                <div className="bg-white/90 p-2 rounded-xl border border-pink-100 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-slate-800 flex items-center gap-1">
                      <span>{birthdayInfo.dobFormatted}</span>
                      <span className="text-[10px] bg-rose-100 text-rose-700 font-black px-1.5 py-0.2 rounded-md">
                        {birthdayInfo.age} tuổi
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <span>{birthdayInfo.zodiac.icon} {birthdayInfo.zodiac.name}</span>
                      <span>•</span>
                      <span>{birthdayInfo.lunarAnimal}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    {birthdayInfo.isToday ? (
                      <span className="inline-block px-2 py-1 bg-rose-500 text-white text-[10px] font-black rounded-lg animate-pulse shadow-xs">
                        🎂 Hôm nay!
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-lg">
                        Còn {birthdayInfo.daysUntil} ngày
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white/80 p-2 rounded-xl border border-rose-100 text-[11px] text-slate-400 italic flex items-center justify-center">
                  Vui lòng chọn ngày sinh
                </div>
              )}
            </div>
          </div>

          {/* Team & Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Tổ / Đội sinh hoạt:
              </label>
              <select
                value={teamId}
                onChange={(e) => setTeamId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-2xl border border-slate-200 focus:border-[#4EBA96] text-xs font-bold text-slate-800 outline-none bg-white"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.mascot} {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Giới tính:
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    gender === 'female'
                      ? 'bg-pink-100 text-pink-800 border-2 border-pink-400'
                      : 'bg-slate-50 text-slate-600 border border-slate-200'
                  }`}
                >
                  👧 Nữ
                </button>
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    gender === 'male'
                      ? 'bg-sky-100 text-sky-800 border-2 border-sky-400'
                      : 'bg-slate-50 text-slate-600 border border-slate-200'
                  }`}
                >
                  👦 Nam
                </button>
              </div>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1">
              Nhiệm vụ trong lớp:
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ví dụ: Lớp trưởng, Tổ trưởng Tổ 1, Quản ca..."
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 focus:border-[#4EBA96] text-xs font-semibold text-slate-800 outline-none"
            />
          </div>

          {/* Dream & Strength */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Ước mơ / Mục tiêu:
              </label>
              <input
                type="text"
                value={dream}
                onChange={(e) => setDream(e.target.value)}
                placeholder="Ví dụ: Phi công, Bác sĩ, Họa sĩ..."
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 focus:border-[#4EBA96] text-xs font-semibold text-slate-800 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Sở trường nổi bật:
              </label>
              <input
                type="text"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="Ví dụ: Hát hay, Toán nhanh, Vẽ đẹp..."
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 focus:border-[#4EBA96] text-xs font-semibold text-slate-800 outline-none"
              />
            </div>
          </div>

          {/* Stars & Parent Secret PIN */}
          <div className="grid grid-cols-2 gap-3 bg-amber-50/60 p-3 rounded-2xl border border-amber-100">
            <div>
              <label className="block text-xs font-extrabold text-amber-900 mb-1">
                Số Sao khởi tạo:
              </label>
              <input
                type="number"
                min="0"
                value={stars}
                onChange={(e) => setStars(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-xl border border-amber-300 focus:border-amber-500 bg-white text-xs font-black text-amber-900 outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-extrabold text-amber-900">
                  Mã Bí Mật Ba Mẹ:
                </label>
                <button
                  type="button"
                  onClick={() => setSecretCode(generateRandomPIN())}
                  className="text-[10px] text-amber-700 hover:underline font-bold"
                >
                  Tạo mã ngẫu nhiên
                </button>
              </div>
              <input
                type="text"
                maxLength={5}
                value={secretCode}
                onChange={(e) => setSecretCode(e.target.value)}
                placeholder="5 chữ số (vd: 12345)"
                className="w-full px-3 py-1.5 rounded-xl border border-amber-300 focus:border-amber-500 bg-white text-xs font-mono font-bold tracking-widest text-slate-800 outline-none text-center"
              />
            </div>
          </div>

          {/* Buttons footer */}
          <div className="pt-3 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-2xl text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
            >
              Hủy Bỏ
            </button>

            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 bg-[#4EBA96] hover:bg-[#3ea080] text-white text-xs font-extrabold rounded-2xl shadow-md shadow-emerald-200 transition-all cursor-pointer transform active:scale-95"
            >
              <Save className="w-4 h-4" />
              {studentToEdit ? 'Lưu Cập Nhật' : 'Thêm Vào Lớp 3/1'}
            </button>
          </div>
        </form>

        {/* Dedicated Avatar Picker Modal */}
        <AvatarPickerModal
          isOpen={isAvatarPickerOpen}
          onClose={() => setIsAvatarPickerOpen(false)}
          currentAvatar={currentAvatarUrl}
          studentName={name || 'Măng Non'}
          onSelectAvatar={(newAvatar) => {
            setAvatarUrl(newAvatar);
            setIsAvatarPickerOpen(false);
          }}
        />
      </div>
    </div>
  );
};
