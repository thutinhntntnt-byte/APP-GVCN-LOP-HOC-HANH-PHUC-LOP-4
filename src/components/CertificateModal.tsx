import React, { useState } from 'react';
import { Student } from '../types';
import { Award, Sparkles, X, Printer, Heart, Star, Check } from 'lucide-react';
import { playSound } from '../utils/audio';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  teacherName: string;
  className: string;
  classLogo?: string;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  student,
  teacherName,
  className,
  classLogo,
}) => {
  const [awardTitle, setAwardTitle] = useState('DŨNG SĨ LỚP HỌC HẠNH PHÚC');
  const [customReason, setCustomReason] = useState(
    'Đã có thành tích xuất sắc trong học tập, tích cực phát biểu và rèn luyện đạo đức gương mẫu'
  );

  if (!isOpen || !student) return null;

  const handlePrint = () => {
    playSound('pop');
    window.print();
  };

  const awardOptions = [
    'DŨNG SĨ LỚP HỌC HẠNH PHÚC',
    'BẠN NHỎ TIẾN BỘ NHẤT TUẦN',
    'KIỆN TƯỚNG RÈN LUYỆN THÁNG',
    'HOA ĐIỂM TỐT XUẤT SẮC',
    `NỤ CƯỜI THÂN THIỆN ${className || 'LỚP HỌC'}`,
    'ONG VÀNG CHĂM CHỈ',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border-4 border-amber-300 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Controls top bar (hidden when printing) */}
        <div className="bg-amber-400 p-4 text-amber-950 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 font-black text-sm">
            <Award className="w-5 h-5 text-amber-900" />
            <span>Giấy Khen Điện Tử Tuyên Dương Măng Non</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 px-3.5 py-1.5 bg-amber-950 text-white rounded-xl text-xs font-black hover:bg-amber-900 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>In Giấy Khen</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-amber-500/50 hover:bg-amber-500 text-amber-950 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Customization bar (hidden when printing) */}
        <div className="p-4 bg-amber-50 border-b border-amber-200 print:hidden flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-[11px] font-bold text-amber-900 mb-1">Danh hiệu tuyên dương:</label>
            <select
              value={awardTitle}
              onChange={(e) => setAwardTitle(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-amber-300 text-xs font-black text-slate-800 outline-none bg-white"
            >
              {awardOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-[11px] font-bold text-amber-900 mb-1">Lời khen tặng:</label>
            <input
              type="text"
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-amber-300 text-xs font-semibold text-slate-800 outline-none bg-white"
            />
          </div>
        </div>

        {/* Printable Certificate Canvas Frame */}
        <div className="p-6 sm:p-10 bg-gradient-to-b from-amber-50/40 via-white to-emerald-50/30 text-center relative overflow-hidden">
          {/* Certificate Ornate Borders */}
          <div className="border-4 border-amber-400 rounded-2xl p-6 sm:p-8 relative bg-white/90 shadow-inner">
            {/* Corner Badges */}
            <div className="absolute top-2 left-2 text-2xl">🌱</div>
            <div className="absolute top-2 right-2 text-2xl">🌸</div>
            <div className="absolute bottom-2 left-2 text-2xl">⭐</div>
            <div className="absolute bottom-2 right-2 text-2xl">🏆</div>

            {/* School & Class Header */}
            <div className="flex items-center justify-center gap-2 mb-1">
              {classLogo ? (
                <img src={classLogo} alt="Logo" className="w-7 h-7 object-contain rounded-lg border border-emerald-300" />
              ) : (
                <span className="text-base">🌸</span>
              )}
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#4EBA96]">
                LỚP HỌC HẠNH PHÚC • {className}
              </div>
            </div>

            <div className="text-xl sm:text-2xl font-black text-rose-600 tracking-wider uppercase mb-1 font-['Nunito']">
              GIẤY KHEN TUYÊN DƯƠNG
            </div>

            <div className="w-24 h-1 bg-gradient-to-r from-amber-400 to-rose-400 rounded-full mx-auto mb-4" />

            <div className="text-xs text-slate-500 font-bold mb-1">Trao tặng cho Măng Non:</div>

            {/* Student Avatar & Name */}
            <div className="flex flex-col items-center mb-3">
              <img
                src={student.avatar}
                alt={student.name}
                className="w-16 h-16 rounded-2xl bg-amber-50 p-1 border-2 border-amber-400 shadow-md mb-2"
              />
              <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-amber-950 font-['Nunito']">
                {student.name}
              </div>
              <div className="text-xs font-extrabold text-[#4EBA96] mt-0.5">
                {student.role} • Điểm Sao Tích Lũy: <strong>{student.stars} ⭐</strong>
              </div>
            </div>

            {/* Award Title */}
            <div className="bg-amber-100 border border-amber-300 py-1.5 px-4 rounded-full inline-block text-xs sm:text-sm font-black text-amber-900 mb-3 shadow-xs">
              🎖️ {awardTitle}
            </div>

            {/* Praise Description */}
            <p className="text-xs sm:text-sm font-medium text-slate-700 max-w-md mx-auto italic leading-relaxed mb-6">
              "{customReason}"
            </p>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-amber-200 text-xs">
              <div>
                <div className="text-[11px] text-slate-400 font-bold">Ban Thi Đua Chi Đội</div>
                <div className="font-black text-slate-700 mt-6">{className || 'Lớp Học Hạnh Phúc'}</div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-bold">Giáo Viên Chủ Nhiệm</div>
                <div className="font-black text-[#4EBA96] text-sm mt-6 font-['Patrick_Hand',cursive] text-lg">
                  {teacherName || 'Thầy/Cô Chủ Nhiệm'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
