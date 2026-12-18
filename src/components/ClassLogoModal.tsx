import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Sparkles, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Check, 
  RotateCcw, 
  Camera, 
  Wand2, 
  Award,
  Flower2,
  Heart,
  Sun,
  Palette
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';

interface ClassLogoModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLogo?: string;
  className: string;
  onSaveLogo: (newLogoUrl: string) => void;
}

// Preset logos suitable for primary classrooms & "Lớp Học Hạnh Phúc"
const PRESET_LOGOS = [
  {
    id: 'sprout',
    name: 'Mầm Cây Hạnh Phúc',
    url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300&auto=format&fit=crop&q=80',
    category: 'nature',
    icon: '🌱'
  },
  {
    id: 'sunflower',
    name: 'Hoa Hướng Dương Nắng Ấm',
    url: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=300&auto=format&fit=crop&q=80',
    category: 'nature',
    icon: '🌻'
  },
  {
    id: 'school_art',
    name: 'Sách Mở & Bút Hoa',
    url: 'https://api.dicebear.com/7.x/shapes/svg?seed=ClassHappiness&backgroundColor=4eba96',
    category: 'vector',
    icon: '📖'
  },
  {
    id: 'doi_badge',
    name: 'Măng Non Thiếu Nhi',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=MangNonVN&backgroundColor=ffc83b',
    category: 'badge',
    icon: '⭐'
  },
  {
    id: 'happy_sun',
    name: 'Mặt Trời Tươi Vui',
    url: 'https://api.dicebear.com/7.x/shapes/svg?seed=SunshineSmile&backgroundColor=ff7d54',
    category: 'cartoon',
    icon: '☀️'
  },
  {
    id: 'owl_wisdom',
    name: 'Cú Mèo Tri Thức',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=SmartOwlClass&backgroundColor=38bdf8',
    category: 'cartoon',
    icon: '🦉'
  },
  {
    id: 'rocket_future',
    name: 'Tên Lửa Khám Phá',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=FutureRocket&backgroundColor=a855f7',
    category: 'cartoon',
    icon: '🚀'
  },
  {
    id: 'bee_team',
    name: 'Ong Vàng Chăm Chỉ',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=BusyBeeTeam&backgroundColor=f59e0b',
    category: 'badge',
    icon: '🐝'
  },
  {
    id: 'rainbow_love',
    name: 'Cầu Vồng Yêu Thương',
    url: 'https://api.dicebear.com/7.x/shapes/svg?seed=RainbowHeart&backgroundColor=ec4899',
    category: 'vector',
    icon: '🌈'
  },
  {
    id: 'golden_trophy',
    name: 'Huy Chương Danh Dự',
    url: 'https://api.dicebear.com/7.x/shapes/svg?seed=HonorGold&backgroundColor=eab308',
    category: 'badge',
    icon: '🏆'
  },
  {
    id: 'lotus_flower',
    name: 'Hoa Sen Thanh Khiết',
    url: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32b?w=300&auto=format&fit=crop&q=80',
    category: 'nature',
    icon: '🪷'
  },
  {
    id: 'planet_explore',
    name: 'Hành Tinh Sáng Tạo',
    url: 'https://api.dicebear.com/7.x/shapes/svg?seed=CosmicGalaxy&backgroundColor=6366f1',
    category: 'vector',
    icon: '🪐'
  }
];

export const ClassLogoModal: React.FC<ClassLogoModalProps> = ({
  isOpen,
  onClose,
  currentLogo,
  className,
  onSaveLogo,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'preset' | 'url' | 'generate'>('upload');
  const [selectedLogo, setSelectedLogo] = useState<string>(currentLogo || '');
  const [urlInput, setUrlInput] = useState('');
  const [customText, setCustomText] = useState(className || '3/1');
  const [customColor, setCustomColor] = useState('4EBA96');
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Process uploaded image and compress into dataURL
  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, SVG, WebP)!');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Resize to standard logo size (max 400x400) to keep localStorage lightweight
        const canvas = document.createElement('canvas');
        const maxSize = 350;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/png', 0.88);
          setSelectedLogo(compressedDataUrl);
          playSound('pop');
        }
        setIsUploading(false);
      };
      img.src = e.target?.result as string;
    };

    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      setSelectedLogo(urlInput.trim());
      playSound('pop');
    }
  };

  const generateDynamicLogo = () => {
    const seed = encodeURIComponent(customText.trim() || className || 'HappinessClass');
    const newLogo = `https://api.dicebear.com/7.x/identicon/svg?seed=${seed}&backgroundColor=${customColor}`;
    setSelectedLogo(newLogo);
    playSound('pop');
  };

  const handleSave = () => {
    playSound('victory');
    triggerConfetti();
    onSaveLogo(selectedLogo);
    onClose();
  };

  const handleResetDefault = () => {
    setSelectedLogo('');
    playSound('pop');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border-2 border-emerald-200 overflow-hidden my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#4EBA96] via-[#3aa682] to-[#FF7D54] p-5 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
              <Palette className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-white font-['Nunito']">
                Đổi Ảnh Logo Lớp Học
              </h2>
              <p className="text-xs text-emerald-100 font-medium">
                Tùy chỉnh biểu trưng nhận diện cho {className || 'Lớp Học Hạnh Phúc'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current / Selected Preview Card */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-white p-1 border-2 border-emerald-300 shadow-md flex items-center justify-center overflow-hidden">
                {selectedLogo ? (
                  <img 
                    src={selectedLogo} 
                    alt="Logo Lớp Học" 
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <div className="w-full h-full rounded-xl bg-gradient-to-tr from-[#4EBA96] to-[#7bd389] flex items-center justify-center text-white">
                    <Flower2 className="w-10 h-10 animate-pulse" />
                  </div>
                )}
              </div>
              <span className="absolute -bottom-1.5 -right-1.5 bg-amber-400 text-amber-950 p-1 rounded-full text-xs shadow">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Logo Được Chọn:</span>
                <span className="text-xs font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  {selectedLogo ? 'Ảnh Tùy Chỉnh' : 'Logo Mặc Định'}
                </span>
              </div>
              <h4 className="text-base font-black text-slate-800 mt-0.5">
                {className || 'Lớp Học Hạnh Phúc'}
              </h4>
              <p className="text-xs text-slate-500">
                Hiển thị trên Thanh Điều Hướng, Bảng Tin, Giấy Khen & Cổng Phụ Huynh
              </p>
            </div>
          </div>

          {selectedLogo && (
            <button
              type="button"
              onClick={handleResetDefault}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer shrink-0"
              title="Khôi phục logo hoa mầm mặc định"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Về Mặc Định
            </button>
          )}
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-white px-3 pt-2 gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer shrink-0 ${
              activeTab === 'upload'
                ? 'bg-emerald-50 text-[#4EBA96] border-b-2 border-[#4EBA96]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Tải Ảnh Lên
          </button>

          <button
            onClick={() => setActiveTab('preset')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer shrink-0 ${
              activeTab === 'preset'
                ? 'bg-emerald-50 text-[#4EBA96] border-b-2 border-[#4EBA96]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Kho Logo Mẫu ({PRESET_LOGOS.length})
          </button>

          <button
            onClick={() => setActiveTab('generate')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer shrink-0 ${
              activeTab === 'generate'
                ? 'bg-emerald-50 text-[#4EBA96] border-b-2 border-[#4EBA96]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            Tạo Huy Hiệu Theo Tên
          </button>

          <button
            onClick={() => setActiveTab('url')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer shrink-0 ${
              activeTab === 'url'
                ? 'bg-emerald-50 text-[#4EBA96] border-b-2 border-[#4EBA96]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            Nhập Link Ảnh
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-4 sm:p-5 max-h-[380px] overflow-y-auto">
          {/* 1. Upload File Tab */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                  dragOver
                    ? 'border-emerald-500 bg-emerald-50 scale-[1.01]'
                    : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50 hover:bg-emerald-50/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleImageFile(e.target.files[0]);
                    }
                  }}
                />

                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-[#4EBA96] flex items-center justify-center mb-3 shadow-inner">
                  {isUploading ? (
                    <Sparkles className="w-7 h-7 animate-spin" />
                  ) : (
                    <Upload className="w-7 h-7" />
                  )}
                </div>

                <h4 className="text-sm font-black text-slate-800 mb-1">
                  Bấm để chọn ảnh Logo hoặc Kéo thả ảnh vào đây
                </h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  Hỗ trợ định dạng PNG, JPG, JPEG, SVG hoặc WebP. Hệ thống tự động tối ưu tỉ lệ chuẩn vuông/tròn.
                </p>

                <div className="mt-3.5 flex items-center gap-2">
                  <span className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 shadow-sm">
                    📁 Chọn ảnh từ máy tính / điện thoại
                  </span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Mẹo chọn logo:</strong> Cô có thể tải ảnh chụp huy hiệu của trường, ảnh vẽ linh vật của lớp, hoặc logo Đội thiếu nhi nền trong suốt để hiển thị đẹp nhất!
                </div>
              </div>
            </div>
          )}

          {/* 2. Preset Logos Tab */}
          {activeTab === 'preset' && (
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {PRESET_LOGOS.map((item) => {
                  const isSelected = selectedLogo === item.url;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedLogo(item.url);
                        playSound('pop');
                      }}
                      className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all cursor-pointer relative group ${
                        isSelected
                          ? 'border-[#4EBA96] bg-emerald-50/80 shadow-md ring-2 ring-emerald-300'
                          : 'border-slate-200 hover:border-emerald-300 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 p-1 mb-2 flex items-center justify-center overflow-hidden border border-slate-200 group-hover:scale-105 transition-transform">
                        <img 
                          src={item.url} 
                          alt={item.name}
                          className="w-full h-full object-contain rounded-xl"
                        />
                      </div>
                      <span className="text-xs font-extrabold text-slate-800 text-center leading-tight">
                        {item.name}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <span>{item.icon}</span>
                        <span>Mẫu đẹp</span>
                      </span>

                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-[#4EBA96] rounded-full flex items-center justify-center text-white shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Generate by Class Name Tab */}
          {activeTab === 'generate' && (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 mb-3 flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 text-[#4EBA96]" />
                  Tạo Biểu Trưng Vector Tự Động
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Ký hiệu / Tên viết tắt lớp:
                    </label>
                    <input
                      type="text"
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Ví dụ: 3/1, 3A, Măng Non"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tông màu nền chủ đạo:
                    </label>
                    <div className="flex items-center gap-1.5 pt-1">
                      {[
                        { color: '4EBA96', name: 'Xanh Ngọc' },
                        { color: 'FF7D54', name: 'Cam Nắng' },
                        { color: 'FFC83B', name: 'Vàng Ong' },
                        { color: '38BDF8', name: 'Xanh Trời' },
                        { color: 'A855F7', name: 'Tím Mộng Mơ' },
                        { color: 'EC4899', name: 'Hồng Tươi' }
                      ].map((item) => (
                        <button
                          key={item.color}
                          type="button"
                          onClick={() => setCustomColor(item.color)}
                          style={{ backgroundColor: `#${item.color}` }}
                          className={`w-7 h-7 rounded-xl border-2 transition-transform cursor-pointer ${
                            customColor === item.color
                              ? 'border-slate-900 scale-110 shadow-md ring-2 ring-white'
                              : 'border-white opacity-80 hover:opacity-100'
                          }`}
                          title={item.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={generateDynamicLogo}
                  className="w-full py-2.5 px-4 bg-[#4EBA96] hover:bg-[#3aa682] text-white rounded-xl text-xs font-black transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Wand2 className="w-4 h-4" />
                  Tạo Logo Ngay
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {['HappyClass', 'SaoSang', 'MamNon', 'TuoiTho', 'TienBuoc', 'DoanKet'].map((seedKey, idx) => {
                  const sampleUrl = `https://api.dicebear.com/7.x/identicon/svg?seed=${seedKey}&backgroundColor=${customColor}`;
                  const isSelected = selectedLogo === sampleUrl;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedLogo(sampleUrl);
                        playSound('pop');
                      }}
                      className={`p-2 rounded-xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#4EBA96] bg-emerald-50 ring-2 ring-emerald-300'
                          : 'border-slate-200 hover:border-emerald-300 bg-white'
                      }`}
                    >
                      <img src={sampleUrl} alt="Huy hiệu" className="w-12 h-12 rounded-lg" />
                      <span className="text-[10px] font-bold text-slate-600 mt-1">Mẫu {idx + 1}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. URL Link Tab */}
          {activeTab === 'url' && (
            <form onSubmit={handleApplyUrl} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Đường dẫn (URL) ảnh Logo trực tuyến:
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/logo-lop.png"
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer"
                  >
                    Xem Thử
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Dán liên kết ảnh từ Google Drive, Facebook, Imgur hoặc website trường học.
                </p>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 px-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-all cursor-pointer"
          >
            Hủy Bỏ
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4EBA96] to-[#3aa682] hover:from-[#3aa682] hover:to-[#2e8a6c] text-white font-black text-xs transition-all shadow-md shadow-emerald-200 active:scale-95 cursor-pointer flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            Lưu Logo Lớp Học
          </button>
        </div>
      </div>
    </div>
  );
};
