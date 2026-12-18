import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Sparkles, 
  RefreshCw, 
  Check, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Smile, 
  Camera,
  Trash2
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatar: string;
  studentName: string;
  onSelectAvatar: (avatarUrl: string) => void;
}

// Curated avatar libraries
const ANIMAL_AVATARS = [
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=200&h=200&fit=crop&crop=faces&q=80', // Shiba dog
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop&crop=faces&q=80', // Cute cat
  'https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?w=200&h=200&fit=crop&crop=faces&q=80', // Kitten
  'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=200&h=200&fit=crop&crop=faces&q=80', // Cute bunny
  'https://images.unsplash.com/photo-1564349683136-77e08dba1ef6?w=200&h=200&fit=crop&crop=faces&q=80', // Panda
  'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=200&h=200&fit=crop&crop=faces&q=80', // Fox
  'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?w=200&h=200&fit=crop&crop=faces&q=80', // Puppy
  'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=200&h=200&fit=crop&crop=faces&q=80', // Brown dog
];

const KID_AVATARS = [
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Mia&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix&backgroundColor=c0eb75',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Aneka&backgroundColor=d0bfff',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Oliver&backgroundColor=ffc078',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Zoe&backgroundColor=99e9f2',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Leo&backgroundColor=ffec99',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Lily&backgroundColor=b197fc',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex&backgroundColor=a9e34b',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Sophia&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Lucas&backgroundColor=c0eb75',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Emma&backgroundColor=d0bfff',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Noah&backgroundColor=ffc078',
];

const BOT_AVATARS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=BaoAn&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/bottts/svg?seed=MinhKhang&backgroundColor=c0eb75',
  'https://api.dicebear.com/7.x/bottts/svg?seed=TueMan&backgroundColor=d0bfff',
  'https://api.dicebear.com/7.x/bottts/svg?seed=GiaBao&backgroundColor=ffc078',
  'https://api.dicebear.com/7.x/bottts/svg?seed=QuocHuy&backgroundColor=99e9f2',
  'https://api.dicebear.com/7.x/bottts/svg?seed=NgocHuyen&backgroundColor=ffec99',
  'https://api.dicebear.com/7.x/bottts/svg?seed=ThaoLinh&backgroundColor=b197fc',
  'https://api.dicebear.com/7.x/bottts/svg?seed=PhucLam&backgroundColor=a9e34b',
];

const EMOJI_AVATARS = [
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Happy1&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=SuperStar&backgroundColor=c0eb75',
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Champion&backgroundColor=d0bfff',
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=CoolKid&backgroundColor=ffc078',
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Sparkle&backgroundColor=99e9f2',
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Sunflower&backgroundColor=ffec99',
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Rainbow&backgroundColor=b197fc',
  'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Hero&backgroundColor=a9e34b',
];

const DICEBEAR_STYLES = [
  { id: 'adventurer', name: 'Nhân Vật Hoạt Hình' },
  { id: 'bottts', name: 'Robot Ngộ Nghĩnh' },
  { id: 'fun-emoji', name: 'Biểu Cảm 3D' },
  { id: 'lorelei', name: 'Vẽ Tay Dễ Thương' },
  { id: 'thumbs', name: 'Khuôn Mặt Nhí Nhảnh' },
  { id: 'pixel-art', name: 'Pixel Game 8-bit' },
];

const PASTEL_COLORS = ['ffd5dc', 'c0eb75', 'd0bfff', 'ffc078', '99e9f2', 'ffec99', 'b197fc', 'a9e34b'];

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  onClose,
  currentAvatar,
  studentName,
  onSelectAvatar,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'preset' | 'generator' | 'url'>('upload');
  const [previewAvatar, setPreviewAvatar] = useState<string>(currentAvatar);
  const [urlInput, setUrlInput] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('adventurer');
  const [generatorSeed, setGeneratorSeed] = useState(studentName || 'HocSinh31');
  const [selectedBgColor, setSelectedBgColor] = useState('ffd5dc');
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setPreviewAvatar(currentAvatar);
  }, [currentAvatar, isOpen]);

  if (!isOpen) return null;

  // Process file upload and compress image with canvas to base64
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file hình ảnh (JPG, PNG, GIF, WebP)!');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Resize canvas to max 300x300 for optimal performance & compact storage
        const canvas = document.createElement('canvas');
        const maxDim = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setPreviewAvatar(dataUrl);
          playSound('pop');
        }
        setIsUploading(false);
      };
      img.onerror = () => {
        setIsUploading(false);
        alert('Không thể đọc file ảnh này. Vui lòng thử ảnh khác!');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleGenerateRandom = () => {
    const randomSeeds = ['ThaoLinh', 'MinhKhang', 'GiaBao', 'TueMan', 'QuocHuy', 'ThienAn', 'NgocHuyen', 'PhucLam', 'BaoChau', 'AnhThu', 'DucHuy', 'KhanhVy', 'HoangNam'];
    const randomSeed = randomSeeds[Math.floor(Math.random() * randomSeeds.length)] + Math.floor(Math.random() * 1000);
    const randomColor = PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];
    setGeneratorSeed(randomSeed);
    setSelectedBgColor(randomColor);
    const newUrl = `https://api.dicebear.com/7.x/${selectedStyle}/svg?seed=${randomSeed}&backgroundColor=${randomColor}`;
    setPreviewAvatar(newUrl);
    playSound('pop');
  };

  const handleStyleChange = (styleId: string) => {
    setSelectedStyle(styleId);
    const newUrl = `https://api.dicebear.com/7.x/${styleId}/svg?seed=${generatorSeed}&backgroundColor=${selectedBgColor}`;
    setPreviewAvatar(newUrl);
    playSound('pop');
  };

  const handleBgColorChange = (color: string) => {
    setSelectedBgColor(color);
    const newUrl = `https://api.dicebear.com/7.x/${selectedStyle}/svg?seed=${generatorSeed}&backgroundColor=${color}`;
    setPreviewAvatar(newUrl);
    playSound('pop');
  };

  const handleApplyUrl = () => {
    if (!urlInput.trim()) return;
    setPreviewAvatar(urlInput.trim());
    playSound('pop');
  };

  const handleSaveAndConfirm = () => {
    playSound('reward');
    onSelectAvatar(previewAvatar);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#4EBA96] via-teal-500 to-[#FF7D54] p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">
                Đổi Ảnh Đại Diện Học Sinh
              </h2>
              <p className="text-xs text-white/90 font-semibold">
                {studentName ? `Học sinh: ${studentName}` : 'Tùy chỉnh hình đại diện măng non'}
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

        {/* Live Avatar Preview Centerpiece */}
        <div className="bg-gradient-to-b from-[#F8FBF8] to-emerald-50/50 p-5 border-b border-emerald-100 flex flex-col sm:flex-row items-center justify-center gap-5">
          <div className="relative">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white p-1.5 border-4 border-[#4EBA96] shadow-xl flex items-center justify-center overflow-hidden">
              <img 
                src={previewAvatar} 
                alt="Avatar Preview" 
                className="w-full h-full object-cover rounded-2xl"
                onError={(e) => {
                  // Fallback if broken image URL
                  (e.target as HTMLImageElement).src = 'https://api.dicebear.com/7.x/adventurer/svg?seed=Fallback';
                }}
              />
            </div>
            <span className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-full shadow-md text-xs font-black">
              ✨
            </span>
          </div>

          <div className="text-center sm:text-left space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Xem trước hình đại diện
            </div>
            <div className="text-sm font-black text-slate-800">
              {studentName || 'Măng Non Lớp 3/1'}
            </div>
            <p className="text-xs text-slate-500 max-w-xs">
              Ảnh này sẽ xuất hiện trên bảng danh sách, thẻ khen thưởng, bục vinh danh và vòng quay may mắn.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-4 gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('upload');
              playSound('pop');
            }}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'upload'
                ? 'border-[#4EBA96] text-[#4EBA96]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Tải Ảnh Từ Máy</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('preset');
              playSound('pop');
            }}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'preset'
                ? 'border-[#4EBA96] text-[#4EBA96]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Smile className="w-4 h-4" />
            <span>Thư Viện Ảnh Đẹp</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('generator');
              playSound('pop');
            }}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'generator'
                ? 'border-[#4EBA96] text-[#4EBA96]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Tự Tạo Hoạt Hình</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('url');
              playSound('pop');
            }}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'url'
                ? 'border-[#4EBA96] text-[#4EBA96]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            <span>Nhập Link Ảnh</span>
          </button>
        </div>

        {/* Tab Body Contents */}
        <div className="p-5 max-h-[50vh] overflow-y-auto">
          {/* TAB 1: UPLOAD PHOTO FROM DEVICE */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                  dragOver
                    ? 'border-[#4EBA96] bg-emerald-50 scale-[1.01]'
                    : 'border-slate-300 hover:border-[#4EBA96] bg-slate-50/50 hover:bg-emerald-50/30'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-[#4EBA96] flex items-center justify-center shadow-inner">
                  {isUploading ? (
                    <RefreshCw className="w-7 h-7 animate-spin" />
                  ) : (
                    <Upload className="w-7 h-7" />
                  )}
                </div>

                <div>
                  <div className="text-sm font-black text-slate-800">
                    Bấm vào đây để chọn ảnh từ máy tính hoặc điện thoại
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Hỗ trợ kéo thả ảnh (JPG, PNG, WebP) • Tự động tối ưu khung tròn
                  </div>
                </div>

                <button
                  type="button"
                  className="px-4 py-2 bg-[#4EBA96] text-white text-xs font-bold rounded-xl shadow-sm hover:bg-[#3da381] transition-all"
                >
                  Chọn Ảnh Từ Thiết Bị
                </button>
              </div>

              <div className="bg-amber-50 rounded-2xl p-3 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <span className="text-base">💡</span>
                <span>
                  <strong>Mẹo nhỏ cho cô giáo & phụ huynh:</strong> Cô có thể tải ảnh thẻ học sinh hoặc ảnh chụp chân dung các bạn nhỏ chụp trong lớp học để dễ dàng nhận diện măng non.
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: CURATED PRESETS */}
          {activeTab === 'preset' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <span>👧👦</span> Măng Non Hoạt Hình Cute
                </h4>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                  {KID_AVATARS.map((url, idx) => (
                    <button
                      key={`kid-${idx}`}
                      type="button"
                      onClick={() => {
                        setPreviewAvatar(url);
                        playSound('pop');
                      }}
                      className={`relative p-1 rounded-2xl bg-white border-2 transition-all hover:scale-105 cursor-pointer flex items-center justify-center ${
                        previewAvatar === url
                          ? 'border-[#4EBA96] ring-3 ring-emerald-100 shadow-md'
                          : 'border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <img src={url} alt={`Kid ${idx}`} className="w-12 h-12 object-contain rounded-xl" />
                      {previewAvatar === url && (
                        <div className="absolute -top-1 -right-1 bg-[#4EBA96] text-white p-0.5 rounded-full shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <span>🐶🐱</span> Thú Cưng Dễ Thương
                </h4>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                  {ANIMAL_AVATARS.map((url, idx) => (
                    <button
                      key={`animal-${idx}`}
                      type="button"
                      onClick={() => {
                        setPreviewAvatar(url);
                        playSound('pop');
                      }}
                      className={`relative p-1 rounded-2xl bg-white border-2 transition-all hover:scale-105 cursor-pointer flex items-center justify-center ${
                        previewAvatar === url
                          ? 'border-[#4EBA96] ring-3 ring-emerald-100 shadow-md'
                          : 'border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <img src={url} alt={`Animal ${idx}`} className="w-12 h-12 object-cover rounded-xl" />
                      {previewAvatar === url && (
                        <div className="absolute -top-1 -right-1 bg-[#4EBA96] text-white p-0.5 rounded-full shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <span>🤖✨</span> Robot & Biểu Cảm 3D
                </h4>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                  {[...BOT_AVATARS, ...EMOJI_AVATARS].slice(0, 12).map((url, idx) => (
                    <button
                      key={`bot-${idx}`}
                      type="button"
                      onClick={() => {
                        setPreviewAvatar(url);
                        playSound('pop');
                      }}
                      className={`relative p-1 rounded-2xl bg-white border-2 transition-all hover:scale-105 cursor-pointer flex items-center justify-center ${
                        previewAvatar === url
                          ? 'border-[#4EBA96] ring-3 ring-emerald-100 shadow-md'
                          : 'border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <img src={url} alt={`Bot ${idx}`} className="w-12 h-12 object-contain rounded-xl" />
                      {previewAvatar === url && (
                        <div className="absolute -top-1 -right-1 bg-[#4EBA96] text-white p-0.5 rounded-full shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GENERATOR WITH STYLES & COLORS */}
          {activeTab === 'generator' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Chọn phong cách hoạt hình:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DICEBEAR_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => handleStyleChange(style.id)}
                      className={`p-2.5 rounded-2xl text-left border text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                        selectedStyle === style.id
                          ? 'border-[#4EBA96] bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                      }`}
                    >
                      <span>{style.name}</span>
                      {selectedStyle === style.id && <Check className="w-3.5 h-3.5 text-[#4EBA96]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Màu nền yêu thích:
                </label>
                <div className="flex flex-wrap gap-2">
                  {PASTEL_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleBgColorChange(color)}
                      className={`w-8 h-8 rounded-xl border-2 transition-transform hover:scale-110 cursor-pointer flex items-center justify-center ${
                        selectedBgColor === color ? 'border-slate-800 shadow-md scale-105' : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: `#${color}` }}
                    >
                      {selectedBgColor === color && <Check className="w-4 h-4 text-slate-800 stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGenerateRandom}
                  className="w-full py-2.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-98"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>🎲 Ngẫu Nhiên Tạo Kiểu Dáng Mới</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: DIRECT URL INPUT */}
          {activeTab === 'url' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Dán đường dẫn (URL) hình ảnh:
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/anh-hoc-sinh.jpg"
                    className="flex-1 px-3.5 py-2.5 rounded-2xl border border-slate-200 focus:border-[#4EBA96] focus:ring-3 focus:ring-emerald-100 text-xs font-semibold text-slate-800 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyUrl}
                    className="px-4 py-2.5 bg-[#4EBA96] hover:bg-[#3da381] text-white text-xs font-bold rounded-2xl transition-all cursor-pointer shrink-0"
                  >
                    Xem Thử
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Hỗ trợ link ảnh trực tuyến từ Google Drive (chế độ công khai), Unsplash, Facebook hoặc các dịch vụ lưu trữ ảnh.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              onClose();
            }}
            className="px-4 py-2.5 rounded-2xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold transition-all cursor-pointer"
          >
            Hủy Bỏ
          </button>

          <button
            type="button"
            onClick={handleSaveAndConfirm}
            className="px-6 py-2.5 rounded-2xl bg-[#4EBA96] hover:bg-[#3da381] text-white text-xs font-black shadow-md shadow-emerald-200 transition-all flex items-center gap-1.5 cursor-pointer transform active:scale-95"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Xác Nhận Đổi Ảnh</span>
          </button>
        </div>
      </div>
    </div>
  );
};
