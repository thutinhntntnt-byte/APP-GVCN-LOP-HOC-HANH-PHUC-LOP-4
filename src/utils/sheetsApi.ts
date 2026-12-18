import { Student } from '../types';

/**
 * Kết nối Google Sheets (qua Google Apps Script Web App).
 * - URL + mã kết nối giáo viên lưu trên máy giáo viên.
 * - Mỗi thao tác được gửi kèm mã; nếu mất mạng, thao tác được xếp hàng chờ
 *   (outbox) và tự gửi lại khi có mạng, để Google Sheets không bị thiếu dữ liệu.
 */

const STORAGE_API_KEY = 'vuon_uom_google_sheet_api_url';
const STORAGE_TEACHER_KEY = 'vuon_uom_google_sheet_teacher_key';
const STORAGE_OUTBOX = 'vuon_uom_google_sheet_outbox_v1';

// Có thể đặt sẵn URL khi triển khai (Vercel -> Environment Variables -> VITE_SHEETS_API_URL)
const ENV_API_URL: string = ((import.meta as any).env?.VITE_SHEETS_API_URL as string) || '';

const safeGet = (k: string) => {
  try {
    return localStorage.getItem(k) || '';
  } catch {
    return '';
  }
};
const safeSet = (k: string, v: string) => {
  try {
    if (v) localStorage.setItem(k, v);
    else localStorage.removeItem(k);
  } catch (e) {
    console.error('localStorage error', e);
  }
};

export const getStoredApiUrl = (): string => safeGet(STORAGE_API_KEY) || ENV_API_URL;
export const setStoredApiUrl = (url: string): void => safeSet(STORAGE_API_KEY, url.trim());
export const getTeacherKey = (): string => safeGet(STORAGE_TEACHER_KEY);
export const setTeacherKey = (key: string): void => safeSet(STORAGE_TEACHER_KEY, key.trim());
export const isSheetsReady = (): boolean => Boolean(getStoredApiUrl() && getTeacherKey());

export interface SheetApiResponse<T = any> {
  status: 'success' | 'error';
  code?: string;
  message?: string;
  data?: T;
  students?: Student[];
  student?: Student;
}

/* ---------------- Hàng chờ gửi (outbox) ---------------- */
type OutboxItem = { payload: any; tries: number };
const listeners = new Set<() => void>();
export const onSyncStateChange = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const notify = () => listeners.forEach((fn) => fn());

const readOutbox = (): OutboxItem[] => {
  try {
    return JSON.parse(safeGet(STORAGE_OUTBOX) || '[]');
  } catch {
    return [];
  }
};
const writeOutbox = (items: OutboxItem[]) => {
  safeSet(STORAGE_OUTBOX, items.length ? JSON.stringify(items) : '');
  notify();
};
export const getPendingCount = (): number => readOutbox().length;
export const clearOutbox = () => writeOutbox([]);

let lastError = '';
export const getLastSyncError = () => lastError;

const nowStamp = () => {
  const n = new Date();
  const p = (x: number) => String(x).padStart(2, '0');
  return `${p(n.getDate())}/${p(n.getMonth() + 1)}/${n.getFullYear()} ${p(n.getHours())}:${p(n.getMinutes())}`;
};

const postRaw = async (url: string, body: any): Promise<SheetApiResponse> => {
  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify(body),
    // text/plain tránh lỗi CORS preflight với Google Apps Script
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
  });
  if (!response.ok) throw new Error(`Lỗi máy chủ: ${response.status}`);
  return response.json();
};

let flushing: Promise<void> | null = null;

/** Gửi lần lượt các thao tác đang chờ. Dừng lại khi gặp lỗi mạng. */
export const flushOutbox = (): Promise<void> => {
  if (flushing) return flushing;
  flushing = (async () => {
    const url = getStoredApiUrl();
    const key = getTeacherKey();
    if (!url || !key) return;
    let items = readOutbox();
    while (items.length) {
      const item = items[0];
      try {
        const res = await postRaw(url, { ...item.payload, key });
        if (res.status !== 'success') {
          lastError = res.message || 'Google Sheets báo lỗi';
          if (res.code === 'AUTH') break; // sai mã: giữ lại, chờ giáo viên sửa mã
          console.warn('Bỏ qua thao tác lỗi:', item.payload.action, res.message);
        } else {
          lastError = '';
        }
        items = readOutbox().slice(1);
        writeOutbox(items);
      } catch (err: any) {
        lastError = 'Mất kết nối – dữ liệu sẽ tự gửi lại khi có mạng';
        items[0] = { ...item, tries: item.tries + 1 };
        writeOutbox(items);
        break;
      }
    }
  })().finally(() => {
    flushing = null;
    notify();
  });
  return flushing;
};

/**
 * Gửi một thao tác lên Google Sheets.
 * Thao tác được đưa vào hàng chờ trước, nên dù mất mạng cũng không bị mất.
 */
export const sendSheetPost = (payload: any): void => {
  if (!getStoredApiUrl() || !getTeacherKey()) return; // chưa kết nối: chỉ lưu trên máy
  const items = readOutbox();
  items.push({ payload: { timestamp: nowStamp(), ...payload }, tries: 0 });
  writeOutbox(items);
  void flushOutbox();
};

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => void flushOutbox());
}

/* ---------------- Các lệnh trực tiếp ---------------- */
export const testGoogleSheetConnection = async (
  customUrl?: string,
  customKey?: string
): Promise<{ success: boolean; message: string }> => {
  const url = (customUrl || getStoredApiUrl()).trim();
  const key = (customKey ?? getTeacherKey()).trim();
  if (!url) return { success: false, message: 'Chưa nhập URL Google Apps Script Web App.' };
  if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) {
    return { success: false, message: 'URL không đúng. URL phải bắt đầu bằng https://script.google.com/ và kết thúc bằng /exec' };
  }
  try {
    const ping = await fetch(`${url}${url.includes('?') ? '&' : '?'}action=ping&_t=${Date.now()}`);
    const pingData = await ping.json();
    if (pingData.status !== 'success') return { success: false, message: pingData.message || 'Không kết nối được.' };
    if (pingData.version !== '2') {
      return {
        success: false,
        message: 'Google Sheet đang dùng mã Apps Script phiên bản cũ. Vui lòng dán mã mới (nút "Sao chép mã") và triển khai "Phiên bản mới".',
      };
    }
    if (!key) return { success: false, message: 'Kết nối được, nhưng chưa nhập mã kết nối giáo viên.' };
    const res = await postRaw(url, { action: 'kiemTra', key });
    return res.status === 'success'
      ? { success: true, message: 'Kết nối Google Sheets thành công!' }
      : { success: false, message: res.message || 'Sai mã kết nối giáo viên.' };
  } catch (err: any) {
    return {
      success: false,
      message:
        'Không thể kết nối. Hãy kiểm tra: (1) URL kết thúc bằng /exec, (2) phần "Ai có quyền truy cập" chọn "Bất kỳ ai", (3) máy đang có mạng.',
    };
  }
};

/** Giáo viên tải toàn bộ dữ liệu lớp từ Google Sheets (cần mã kết nối) */
export const fetchClassDataFromSheets = async (customUrl?: string, customKey?: string): Promise<SheetApiResponse> => {
  const url = customUrl || getStoredApiUrl();
  const key = customKey ?? getTeacherKey();
  if (!url || !key) throw new Error('Chưa cấu hình URL và mã kết nối giáo viên');
  return postRaw(url, { action: 'layDuLieu', key });
};

/** Đẩy toàn bộ dữ liệu trên máy lên Google Sheets (thay thế dữ liệu trên Sheets) */
export const pushAllToSheets = async (students: Student[], customUrl?: string, customKey?: string): Promise<SheetApiResponse> => {
  const url = customUrl || getStoredApiUrl();
  const key = customKey ?? getTeacherKey();
  if (!url || !key) throw new Error('Chưa cấu hình URL và mã kết nối giáo viên');
  const res = await postRaw(url, { action: 'syncAll', key, students });
  if (res.status === 'success') clearOutbox();
  return res;
};

/** Phụ huynh tra cứu theo mã bí mật – không cần mã giáo viên, chỉ nhận dữ liệu của 1 học sinh */
export const lookupStudentOnline = async (pin: string, customUrl?: string): Promise<SheetApiResponse> => {
  const url = customUrl || getStoredApiUrl();
  if (!url) throw new Error('Chưa có địa chỉ máy chủ dữ liệu');
  const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}action=traCuu&pin=${encodeURIComponent(pin)}&_t=${Date.now()}`);
  return res.json();
};

/** Link gửi phụ huynh: mở thẳng cổng tra cứu, không vào giao diện giáo viên */
export const buildParentLink = (className?: string, teacherName?: string): string => {
  const url = getStoredApiUrl();
  if (!url) return '';
  const params = new URLSearchParams({ phuhuynh: '1' });
  if (url !== ENV_API_URL) params.set('api', url);
  if (className) params.set('lop', className);
  if (teacherName) params.set('gv', teacherName);
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
};
