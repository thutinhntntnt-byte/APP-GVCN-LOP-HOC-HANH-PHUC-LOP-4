import React, { useState } from 'react';
import { 
  X, 
  Database, 
  Copy, 
  Check, 
  RefreshCw, 
  ExternalLink, 
  FileCode, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Smartphone,
  KeyRound,
  Link2
} from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../utils/googleAppsScriptCode';
import { 
  getStoredApiUrl, 
  setStoredApiUrl, 
  getTeacherKey,
  setTeacherKey,
  testGoogleSheetConnection, 
  fetchClassDataFromSheets, 
  pushAllToSheets,
  buildParentLink,
  getPendingCount,
  flushOutbox
} from '../utils/sheetsApi';
import { Student } from '../types';
import { playSound } from '../utils/audio';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onDataImported: (students: Student[]) => void;
  className?: string;
  teacherName?: string;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  students,
  onDataImported,
  className,
  teacherName
}) => {
  const [apiUrl, setApiUrl] = useState(getStoredApiUrl());
  const [teacherKey, setTeacherKeyInput] = useState(getTeacherKey());
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [testStatus, setTestStatus] = useState<{ status: 'idle' | 'testing' | 'success' | 'error'; message: string }>({
    status: 'idle',
    message: ''
  });
  const [syncLoading, setSyncLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'connect' | 'script' | 'instructions' | 'mobile'>('connect');

  if (!isOpen) return null;

  const handleCopyScript = () => {
    playSound('pop');
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const handleSaveUrl = () => {
    playSound('pop');
    handleTestConnection();
  };

  const handleTestConnection = async () => {
    setTestStatus({ status: 'testing', message: 'Đang gửi yêu cầu kiểm tra tới Google Sheets...' });
    const res = await testGoogleSheetConnection(apiUrl, teacherKey);
    if (res.success) {
      playSound('water');
      setStoredApiUrl(apiUrl);
      setTeacherKey(teacherKey);
      void flushOutbox();
      setTestStatus({ status: 'success', message: 'Kết nối thành công! Từ giờ mọi thao tác sẽ tự lưu lên Google Sheets.' });
    } else {
      playSound('weed');
      setTestStatus({ status: 'error', message: res.message });
    }
  };

  const handlePullFromSheets = async () => {
    if (!apiUrl) {
      alert('Vui lòng nhập và lưu URL Google Apps Script trước!');
      return;
    }
    setSyncLoading(true);
    try {
      if (getPendingCount() > 0) await flushOutbox();
      if (getPendingCount() > 0 && !confirm('Còn ' + getPendingCount() + ' thao tác chưa gửi được lên Google Sheets. Nếu tải về bây giờ, các thao tác này sẽ không hiện trên máy. Vẫn tải về?')) {
        return;
      }
      const res = await fetchClassDataFromSheets(apiUrl, teacherKey);
      if (res.status === 'success' && res.students) {
        playSound('victory');
        onDataImported(res.students);
        alert(`Đã tải thành công ${res.students.length} học sinh từ Google Sheets!`);
      } else {
        alert(res.message || 'Không thể tải dữ liệu từ Google Sheets.');
      }
    } catch (e: any) {
      alert('Lỗi: ' + (e.message || 'Không thể kết nối'));
    } finally {
      setSyncLoading(false);
    }
  };

  const handlePushToSheets = async () => {
    if (!apiUrl) {
      alert('Vui lòng nhập và lưu URL Google Apps Script trước!');
      return;
    }
    setSyncLoading(true);
    try {
      if (!confirm(`Dữ liệu trên Google Sheets sẽ được THAY THẾ bằng dữ liệu đang có trên máy này (${students.length} học sinh). Chỉ nên làm khi kết nối lần đầu. Tiếp tục?`)) {
        return;
      }
      const res = await pushAllToSheets(students, apiUrl, teacherKey);
      if (res.status === 'success') {
        playSound('victory');
        alert(`Đã tải lên và đồng bộ ${students.length} học sinh lên Google Sheets!`);
      } else {
        alert(res.message || 'Lỗi khi đồng bộ lên Google Sheets.');
      }
    } catch (e: any) {
      alert('Lỗi: ' + (e.message || 'Không thể kết nối'));
    } finally {
      setSyncLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl shadow-inner">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-800 flex items-center gap-2">
                Kết Nối Cơ Sở Dữ Liệu Google Sheets
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Lưu dữ liệu lâu dài, dùng trên nhiều máy, mở cổng tra cứu cho phụ huynh
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('connect')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'connect' 
                ? 'bg-white text-emerald-800 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Kết Nối & Đồng Bộ
          </button>
          <button
            onClick={() => setActiveTab('script')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'script' 
                ? 'bg-white text-emerald-800 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Mã Nguồn Apps Script
          </button>
          <button
            onClick={() => setActiveTab('instructions')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'instructions' 
                ? 'bg-white text-emerald-800 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            3. Hướng Dẫn Cài Đặt
          </button>
          <button
            onClick={() => setActiveTab('mobile')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'mobile' 
                ? 'bg-white text-emerald-800 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            4. File HTML Độc Lập
          </button>
        </div>

        {/* Tab 1: Connect & Sync */}
        {activeTab === 'connect' && (
          <div className="space-y-4 pt-1">
            <div className="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl text-xs text-emerald-950 leading-relaxed">
              Dán đường link <strong>Google Apps Script Web App URL</strong> (sau khi triển khai dưới dạng Web App với quyền truy cập <em>"Bất kỳ ai / Anyone"</em>) để lưu trữ vĩnh viễn dữ liệu học sinh, điểm hoa, điểm danh và nhật ký lên Google Sheet của cô giáo.
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5">
                Google Apps Script Web App URL (API Endpoint):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  className="flex-1 px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-mono"
                />
                <button
                  onClick={handleSaveUrl}
                  className="px-4 py-2.5 bg-[#4EBA96] hover:bg-[#3aa682] text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                >
                  Lưu & Thử
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                Mã kết nối giáo viên:
              </label>
              <input
                type="password"
                value={teacherKey}
                onChange={(e) => setTeacherKeyInput(e.target.value)}
                placeholder="GV-XXXXXXXXXX (xem trong Google Sheet: menu 🌱 > 🔑 Xem mã kết nối giáo viên)"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-mono"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Mã này chỉ lưu trên máy của cô. Không có mã, người khác không xem hoặc sửa được dữ liệu cả lớp. Không gửi mã này cho phụ huynh.
              </p>
            </div>

            {/* Test result status */}
            {testStatus.status !== 'idle' && (
              <div className={`p-3 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                testStatus.status === 'testing' 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200'
                  : testStatus.status === 'success'
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-rose-50 text-rose-900 border border-rose-200'
              }`}>
                {testStatus.status === 'testing' && <RefreshCw className="w-4 h-4 animate-spin shrink-0" />}
                {testStatus.status === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                {testStatus.status === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                <span>{testStatus.message}</span>
              </div>
            )}

            {/* Sync actions */}
            <div className="pt-2 border-t border-slate-100">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2.5">
                Thao Tác Đồng Bộ Hai Chiều:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={handlePushToSheets}
                  disabled={syncLoading || !apiUrl || !teacherKey}
                  className="p-3 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-2xl text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-800 group-hover:text-emerald-700">
                      Đẩy Dữ Liệu Lên Sheet
                    </span>
                    <Database className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Lần đầu kết nối: đưa toàn bộ dữ liệu trên máy ({students.length} học sinh, điểm, điểm danh, nhận xét) lên Google Sheet.
                  </p>
                </button>

                <button
                  onClick={handlePullFromSheets}
                  disabled={syncLoading || !apiUrl || !teacherKey}
                  className="p-3 bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-2xl text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-800 group-hover:text-sky-700">
                      Tải Dữ Liệu Từ Sheet Về
                    </span>
                    <RefreshCw className={`w-4 h-4 text-sky-600 ${syncLoading ? 'animate-spin' : ''}`} />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Dùng trên máy khác: lấy toàn bộ dữ liệu mới nhất từ Google Sheet về máy này.
                  </p>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-pink-500" /> Link Cổng Phụ Huynh
              </h4>
              {getStoredApiUrl() && getTeacherKey() ? (
                <>
                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={buildParentLink(className, teacherName)}
                      className="flex-1 px-3 py-2 text-[11px] bg-pink-50/60 border border-pink-200 rounded-xl font-mono text-slate-700"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(buildParentLink(className, teacherName));
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="px-3 py-2 bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs rounded-xl shrink-0"
                    >
                      {copiedLink ? 'Đã chép!' : 'Sao chép'}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Gửi link này lên nhóm Zalo lớp. Phụ huynh mở link, nhập mã bí mật riêng của con (gửi riêng từng phụ huynh) để xem điểm danh, điểm thi đua, nhận xét của riêng con mình.
                  </p>
                </>
              ) : (
                <p className="text-[11px] text-slate-500">Kết nối thành công Google Sheets thì link cổng phụ huynh sẽ hiện ở đây.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Apps Script Code */}
        {activeTab === 'script' && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Toàn bộ mã nguồn <strong>Code.gs</strong> (Apps Script Backend API):
              </span>
              <button
                onClick={handleCopyScript}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
              >
                {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedScript ? 'Đã sao chép!' : 'Sao chép toàn bộ mã'}</span>
              </button>
            </div>

            <div className="relative bg-slate-900 rounded-2xl p-3.5 text-slate-200 font-mono text-[11px] max-h-64 overflow-y-auto leading-relaxed border border-slate-800">
              <pre>{GOOGLE_APPS_SCRIPT_CODE}</pre>
            </div>
          </div>
        )}

        {/* Tab 3: Step-by-step setup guide */}
        {activeTab === 'instructions' && (
          <div className="space-y-3 pt-1 max-h-72 overflow-y-auto text-xs text-slate-700 leading-relaxed pr-1">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">1</span>
                <span>Tạo Google Sheet mới</span>
              </div>
              <p className="text-slate-600 pl-6">
                Mở <a href="https://sheets.new" target="_blank" rel="noreferrer" className="text-emerald-700 font-bold underline">Google Sheets</a> và đặt tên, ví dụ <em>"CSDL Lớp Học Hạnh Phúc"</em>. Nếu đã dùng bản cũ, mở đúng Sheet cũ, dữ liệu vẫn được giữ.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">2</span>
                <span>Mở Apps Script & Dán mã</span>
              </div>
              <p className="text-slate-600 pl-6">
                Vào menu <strong>Tiện ích mở rộng (Extensions)</strong> &gt; <strong>Apps Script</strong>. Xóa mã mặc định và dán toàn bộ mã ở tab <strong>"2. Mã Nguồn Apps Script"</strong> vào. Bấm biểu tượng <strong>Lưu (Save)</strong>, chọn hàm <strong>setupDatabase</strong> rồi bấm <strong>Chạy</strong> để khởi tạo. Khi cập nhật mã mới: Triển khai &gt; Quản lý tùy chọn triển khai &gt; Chỉnh sửa &gt; <strong>Phiên bản mới</strong>.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">3</span>
                <span>Triển khai dưới dạng Ứng dụng Web (Web App)</span>
              </div>
              <p className="text-slate-600 pl-6">
                Bấm nút xanh <strong>"Triển khai" (Deploy)</strong> ở góc trên bên phải &gt; <strong>"Tùy chọn triển khai mới" (New deployment)</strong>.
                <br />- Chọn loại: <strong>Ứng dụng web (Web app)</strong>.
                <br />- Thực thi dưới dạng (Execute as): <strong>Tôi (Me)</strong>.
                <br />- Ai có quyền truy cập (Who has access): <strong>Bất kỳ ai (Anyone)</strong>.
                <br />Bấm <strong>Triển khai</strong> và cấp quyền Google (Authorize).
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">4</span>
                <span>Dán Web App URL vào ứng dụng</span>
              </div>
              <p className="text-slate-600 pl-6">
                Sao chép đường link <strong>"URL của ứng dụng web"</strong> (kết thúc bằng <code>/exec</code>) và dán vào tab <strong>"1. Kết Nối & Đồng Bộ"</strong>.
                <br />Trong Google Sheet, tải lại trang, vào menu <strong>🌱 LỚP HỌC HẠNH PHÚC &gt; 🔑 Xem mã kết nối giáo viên</strong>, dán mã vào ô "Mã kết nối giáo viên" rồi bấm <strong>Lưu &amp; Thử</strong>.
                <br />Lần đầu: bấm <strong>"Đẩy Dữ Liệu Lên Sheet"</strong>. Trên máy khác: bấm <strong>"Tải Dữ Liệu Từ Sheet Về"</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Tab 4: Mobile Standalone File */}
        {activeTab === 'mobile' && (
          <div className="space-y-3.5 pt-1">
            <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-xs text-amber-950 leading-relaxed flex items-start gap-3">
              <Smartphone className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-black mb-1">Phiên Bản Web App Đơn Tệp (Single HTML File) Tối Ưu Điện Thoại:</strong>
                File <code>mobile-app.html</code> chứa toàn bộ mã nguồn HTML, Tailwind CSS, JavaScript thuần tích hợp sẵn. Cô giáo có thể mở trực tiếp trên điện thoại hoặc lưu làm ứng dụng màn hình chính!
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="/mobile-app.html"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-md transition-all text-center"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Mở Phiên Bản Di Động (HTML)</span>
              </a>

              <a
                href="/mobile-app.html"
                download="vuon-uom-hanh-phuc-3-1.html"
                className="p-3.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-md transition-all text-center"
              >
                <Download className="w-4 h-4" />
                <span>Tải File .HTML Về Máy</span>
              </a>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
