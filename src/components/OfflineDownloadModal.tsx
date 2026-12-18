import React, { useState } from 'react';
import { Student, Team, BehaviorPreset, RewardItem, ClassBanner } from '../types';
import { 
  Download, 
  X, 
  CheckCircle2, 
  Sparkles, 
  HardDrive, 
  WifiOff, 
  Zap, 
  FileCode, 
  Share2, 
  Copy,
  Laptop
} from 'lucide-react';
import { generateOfflineHtml } from '../utils/offlineHtmlGenerator';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';

interface OfflineDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  teams: Team[];
  behaviors: BehaviorPreset[];
  rewards: RewardItem[];
  banner: ClassBanner;
}

export const OfflineDownloadModal: React.FC<OfflineDownloadModalProps> = ({
  isOpen,
  onClose,
  students,
  teams,
  behaviors,
  rewards,
  banner,
}) => {
  const [isDownloaded, setIsDownloaded] = useState(false);

  if (!isOpen) return null;

  const handleDownload = () => {
    playSound('victory');
    triggerConfetti('firework');

    const htmlContent = generateOfflineHtml({
      students,
      teams,
      behaviors,
      rewards,
      banner,
    });

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeClassName = (banner.className || 'Lop_Hoc').replace(/[^a-zA-Z0-9\-_]/g, '_');
    a.href = url;
    a.download = `Lop_Hoc_Hanh_Phuc_${safeClassName}_Offline.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setIsDownloaded(true);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden my-4 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#4EBA96] via-teal-600 to-[#10B981] p-5 sm:p-6 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <HardDrive className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  Tải Xuống Bản Offline (.HTML)
                </h2>
                <span className="text-[10px] bg-amber-300 text-amber-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                  Không cần Internet
                </span>
              </div>
              <p className="text-xs text-white/90 font-medium mt-0.5">
                Chạy mượt mà trên mọi máy tính lớp học, tivi thông minh, USB không cần mạng
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-slate-700 text-sm">
          {/* Main feature highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-100 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                <WifiOff className="w-5 h-5" />
              </div>
              <div className="font-extrabold text-emerald-900 text-xs mb-1">100% Offline</div>
              <div className="text-[11px] text-emerald-700 leading-tight">
                Không cần Wi-Fi hay 3G/4G, mở trực tiếp bằng Chrome, Cốc Cốc, Edge.
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-100 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-2">
                <Zap className="w-5 h-5" />
              </div>
              <div className="font-extrabold text-amber-900 text-xs mb-1">Đầy Đủ Dữ Liệu</div>
              <div className="text-[11px] text-amber-700 leading-tight">
                Nhúng sẵn {students.length} học sinh, 4 tổ thi đua, bảng điểm và chuyên cần.
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-100 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-2">
                <FileCode className="w-5 h-5" />
              </div>
              <div className="font-extrabold text-sky-900 text-xs mb-1">1 File Duy Nhất</div>
              <div className="text-[11px] text-sky-700 leading-tight">
                Dung lượng siêu nhẹ, dễ dàng chép vào USB mang đến lớp sử dụng.
              </div>
            </div>
          </div>

          {/* How to use */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
            <div className="font-black text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
              <Laptop className="w-4 h-4 text-emerald-600" />
              <span>Hướng Dẫn Sử Dụng Đơn Giản:</span>
            </div>
            <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside font-medium leading-relaxed">
              <li>Nhấn nút <strong>"Tải File HTML Dùng Offline"</strong> bên dưới.</li>
              <li>File tải về sẽ có tên như <code>Lop_Hoc_Hanh_Phuc_{banner.className || 'Lop'}_Offline.html</code>.</li>
              <li>Thầy/Cô chỉ cần <strong>nhấp đúp (Double Click)</strong> vào file để mở trong trình duyệt bất kỳ (Chrome, Cốc Cốc, Edge, Firefox, Safari).</li>
              <li>Mọi thao tác chấm điểm, điểm danh, đổi quà sẽ được <strong>tự động lưu vào máy tính</strong> đó.</li>
              <li>Thầy/Cô có thể bấm <strong>"💾 Sao Lưu JSON"</strong> trên bản Offline để chuyển dữ liệu sang máy tính khác khi cần.</li>
            </ol>
          </div>

          {/* Current snapshot summary */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-teal-50/60 border border-teal-100 text-xs">
            <div>
              <span className="font-extrabold text-teal-900">Dữ liệu sẵn sàng đóng gói:</span>
              <span className="text-teal-700 ml-1">
                {students.length} học sinh • 4 Tổ thi đua • {behaviors.length} tiêu chí chấm điểm
              </span>
            </div>
            <span className="px-2.5 py-1 bg-emerald-500 text-white font-black rounded-lg text-[11px] shadow-xs">
              Sẵn sàng
            </span>
          </div>

          {/* Action button */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 py-3.5 px-6 bg-gradient-to-r from-[#4EBA96] to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-black rounded-2xl text-sm transition-all shadow-lg hover:shadow-emerald-200 flex items-center justify-center gap-2 cursor-pointer transform active:scale-98"
            >
              <Download className="w-5 h-5" />
              <span>Tải Xuống File HTML Dùng Offline (.html)</span>
            </button>
          </div>

          {isDownloaded && (
            <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Đã tải file thành công! Thầy/Cô hãy kiểm tra thư mục <strong>Downloads (Tải về)</strong> trên máy tính và mở file để trải nghiệm ngay nhé.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
