import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  FileType,
  Image as ImageIcon,
  Copy,
  Check,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ScriptReferenceItem } from '../types';
import { countWords, formatFileSize } from '../utils/referenceParser';
import { playSound } from '../utils/audio';

interface ScriptReferenceViewerModalProps {
  reference: ScriptReferenceItem | null;
  onUpdateText?: (refId: string, nextText: string) => void;
  onClose: () => void;
}

export const ScriptReferenceViewerModal: React.FC<ScriptReferenceViewerModalProps> = ({
  reference,
  onUpdateText,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setCopied(false);
    setZoomed(false);
  }, [reference?.id]);

  useEffect(() => {
    if (!reference) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reference, onClose]);

  if (!reference) return null;

  const kindLabel =
    reference.kind === 'word'
      ? 'Tài liệu Word'
      : reference.kind === 'pdf'
      ? 'Tài liệu PDF'
      : 'Ảnh tham chiếu';

  const wordCount = countWords(reference.extractedText);

  const handleCopy = async () => {
    if (!reference.extractedText.trim()) return;
    try {
      await navigator.clipboard.writeText(reference.extractedText);
      setCopied(true);
      playSound('pop');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors gracefully
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white rounded-3xl border border-emerald-100 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                reference.kind === 'word'
                  ? 'bg-sky-50 text-sky-700'
                  : reference.kind === 'pdf'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {reference.kind === 'word' ? (
                <FileText className="w-5 h-5" />
              ) : reference.kind === 'pdf' ? (
                <FileType className="w-5 h-5" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-slate-900 truncate">
                {reference.name}
              </h3>
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 tabular-nums">
                <span>{kindLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{formatFileSize(reference.sizeBytes)}</span>
                {reference.pageCount ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{reference.pageCount} trang</span>
                  </>
                ) : null}
                {wordCount > 0 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{wordCount} từ trích xuất</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {reference.previewDataUrl && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span>{zoomed ? 'Thu gọn ảnh' : 'Phóng to ảnh'}</span>
              </button>
            )}

            {reference.extractedText.trim() && (
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép nội dung</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              title="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Image / PDF Page 1 Visual Preview */}
          {reference.previewDataUrl && (
            <div className="space-y-2">
              {reference.kind === 'pdf' && (
                <div className="text-xs font-bold text-slate-500">
                  Xem trước trang 1 tài liệu PDF
                </div>
              )}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-center overflow-auto max-h-[55vh]">
                <img
                  src={reference.previewDataUrl}
                  alt={reference.name}
                  referrerPolicy="no-referrer"
                  className={
                    zoomed
                      ? 'w-auto max-w-none rounded-xl shadow-xs'
                      : 'max-w-full max-h-[48vh] object-contain rounded-xl shadow-xs'
                  }
                />
              </div>
            </div>
          )}

          {/* Extracted Text / Reference Notes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-black text-slate-800">
                {reference.kind === 'image'
                  ? 'Ghi chú nội dung ảnh tham chiếu (sẽ được lồng ghép khi tạo kịch bản)'
                  : 'Nội dung trích xuất từ tài liệu (Thầy/Cô có thể chỉnh sửa trực tiếp)'}
              </label>
              {reference.kind !== 'image' && !reference.extractedText.trim() && (
                <span className="text-xs text-amber-700 font-semibold">
                  Tệp dạng ảnh scan hoặc .doc cũ — hãy nhập vài ý chính bên dưới
                </span>
              )}
            </div>

            {onUpdateText ? (
              <textarea
                rows={reference.previewDataUrl ? 6 : 14}
                value={reference.extractedText}
                onChange={(e) => onUpdateText(reference.id, e.target.value)}
                placeholder={
                  reference.kind === 'image'
                    ? 'Nhập tóm tắt tình huống, câu hỏi hoặc nội dung trang sách có trong ảnh để đưa vào kịch bản...'
                    : 'Nhập hoặc chỉnh sửa các ý chính từ tài liệu tham chiếu...'
                }
                className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs sm:text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#4EBA96]"
              />
            ) : (
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {reference.extractedText || 'Chưa có ghi chú nội dung cho tài liệu này.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
