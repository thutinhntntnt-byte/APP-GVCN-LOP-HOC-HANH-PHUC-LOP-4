import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ScriptReferenceItem, ScriptReferenceKind } from '../types';

// Configure bundled local PDF.js worker (runs 100% offline/client-side without external CDN or API key)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_EXTRACTED_CHARS = 15000;
const MAX_PDF_PAGES = 25;

export const ACCEPTED_REFERENCE_EXTENSIONS = '.doc,.docx,.pdf,.png,.jpg,.jpeg,.webp';

function nowFormatted(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function detectReferenceKind(file: File): ScriptReferenceKind | null {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const mime = (file.type || '').toLowerCase();

  if (
    ext === 'docx' ||
    ext === 'doc' ||
    mime.includes('wordprocessingml') ||
    mime === 'application/msword'
  ) {
    return 'word';
  }
  if (ext === 'pdf' || mime === 'application/pdf') {
    return 'pdf';
  }
  if (
    ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) ||
    mime.startsWith('image/')
  ) {
    return 'image';
  }
  return null;
}

function normalizeExtractedText(raw: string): string {
  const cleaned = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (cleaned.length <= MAX_EXTRACTED_CHARS) return cleaned;
  return `${cleaned.slice(0, MAX_EXTRACTED_CHARS)}\n… (đã rút gọn phần nội dung quá dài)`;
}

function extractTextFromHtmlString(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, noscript').forEach((el) => el.remove());
  return normalizeExtractedText(doc.body?.textContent || '');
}

async function parseWordFile(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const arrayBuffer = await file.arrayBuffer();

  // Check ZIP header (PK\x03\x04) for .docx
  const headerBytes = new Uint8Array(arrayBuffer.slice(0, 4));
  const isZipDocx =
    headerBytes.length >= 2 && headerBytes[0] === 0x50 && headerBytes[1] === 0x4b;

  if (ext === 'docx' || isZipDocx) {
    const result = await mammoth.extractRawText({ arrayBuffer });
    return normalizeExtractedText(result.value || '');
  }

  // Handle HTML/XML-based .doc files (such as Word HTML documents)
  const decodedHead = new TextDecoder('utf-8', { fatal: false }).decode(
    arrayBuffer.slice(0, 2048)
  );
  if (/<html|<body|<table|xmlns:w=/i.test(decodedHead)) {
    const fullHtml = new TextDecoder('utf-8', { fatal: false }).decode(arrayBuffer);
    return extractTextFromHtmlString(fullHtml);
  }

  // Plain text saved with .doc extension
  const isPrintableText =
    decodedHead.length > 0 &&
    !/[\x00-\x08\x0E-\x1F]/.test(decodedHead.slice(0, 256));
  if (isPrintableText) {
    const fullText = new TextDecoder('utf-8', { fatal: false }).decode(arrayBuffer);
    return normalizeExtractedText(fullText);
  }

  // Legacy binary OLE2 .doc cannot be decoded natively in browser without server tools
  return '';
}

async function renderPdfFirstPageThumbnail(
  pdfDoc: pdfjsLib.PDFDocumentProxy
): Promise<string | undefined> {
  try {
    const page = await pdfDoc.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const targetWidth = 900;
    const scale = Math.min(1.5, targetWidth / Math.max(1, baseViewport.width));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    return canvas.toDataURL('image/jpeg', 0.78);
  } catch {
    return undefined;
  }
}

async function parsePdfFile(
  file: File
): Promise<{ text: string; pageCount: number; previewDataUrl?: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdfDoc = await loadingTask.promise;
  const pageCount = pdfDoc.numPages;
  const pagesToRead = Math.min(pageCount, MAX_PDF_PAGES);

  const pageTexts: string[] = [];

  for (let p = 1; p <= pagesToRead; p++) {
    const page = await pdfDoc.getPage(p);
    const textContent = await page.getTextContent();
    let lastY: number | null = null;
    const parts: string[] = [];

    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      if (!str) continue;
      const currentY = Array.isArray(item.transform) ? item.transform[5] : null;
      if (lastY !== null && currentY !== null && Math.abs(currentY - lastY) > 6) {
        parts.push('\n');
      } else if (parts.length > 0 && !parts[parts.length - 1].endsWith('\n')) {
        parts.push(' ');
      }
      parts.push(str);
      lastY = currentY;
    }

    const combined = parts.join('').replace(/[ \t]+/g, ' ').trim();
    if (combined) {
      pageTexts.push(pagesToRead > 1 ? `[Trang ${p}]\n${combined}` : combined);
    }
  }

  const normalized = normalizeExtractedText(pageTexts.join('\n\n'));
  // Render page 1 preview thumbnail (especially valuable for scanned PDFs and quick visual reference)
  const previewDataUrl = await renderPdfFirstPageThumbnail(pdfDoc);

  return {
    text: normalized,
    pageCount,
    previewDataUrl,
  };
}

function readAndResizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxSide = 1280;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Tệp ảnh bị lỗi hoặc không đúng định dạng.'));
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Đọc và chuẩn hóa tài liệu tham chiếu (Word, PDF, Ảnh) trực tiếp trên trình duyệt.
 */
export async function parseReferenceFile(file: File): Promise<ScriptReferenceItem> {
  const kind = detectReferenceKind(file);
  if (!kind) {
    throw new Error(
      `Tệp "${file.name}" không được hỗ trợ. Vui lòng chọn Word (.docx/.doc), PDF (.pdf) hoặc Ảnh (.png/.jpg/.webp).`
    );
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`Tệp "${file.name}" vượt quá giới hạn 15 MB.`);
  }

  const base = {
    id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    kind,
    mimeType: file.type || '',
    sizeBytes: file.size,
    addedAt: nowFormatted(),
  };

  if (kind === 'word') {
    const text = await parseWordFile(file);
    return {
      ...base,
      extractedText: text,
    };
  }

  if (kind === 'pdf') {
    const { text, pageCount, previewDataUrl } = await parsePdfFile(file);
    return {
      ...base,
      extractedText: text,
      pageCount,
      previewDataUrl,
    };
  }

  // Image
  const previewDataUrl = await readAndResizeImage(file);
  return {
    ...base,
    extractedText: '',
    previewDataUrl,
  };
}

/** Đếm số từ trong văn bản trích xuất */
export function countWords(text: string): number {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/** Gợi ý nhanh 1 chủ đề ngắn từ tài liệu Word/PDF đã tải lên */
export function suggestTopicFromReferences(refs: ScriptReferenceItem[]): string {
  for (const ref of refs) {
    const lines = String(ref.extractedText || '')
      .split('\n')
      .map((l) => l.replace(/^\[Trang\s*\d+\]\s*/i, '').replace(/^[-•*\d.)\s]+/, '').trim())
      .filter((l) => l.length >= 8 && l.length <= 95);

    const topicMatch = lines.find((l) => /^(chủ đề|chủ điểm|bài|nội dung)\s*[:\-]/i.test(l));
    if (topicMatch) {
      return topicMatch.replace(/^(chủ đề|chủ điểm|bài|nội dung)\s*[:\-]\s*/i, '').trim();
    }
    const cleanFirst = lines.find(
      (l) => !/^(ubnd|trường|lớp|kế hoạch|kịch bản|tuần\s*\d+|ngày\s*\d+)/i.test(l)
    );
    if (cleanFirst) return cleanFirst;
  }
  return '';
}
