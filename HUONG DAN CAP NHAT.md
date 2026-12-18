# Hướng dẫn cập nhật app "Lớp Học Hạnh Phúc" (bản đã sửa)

## 1. Cập nhật Google Apps Script (bắt buộc)
1. Mở Google Sheet đang dùng làm cơ sở dữ liệu (dữ liệu cũ vẫn được giữ).
2. Tiện ích mở rộng → Apps Script → xóa mã cũ → dán toàn bộ file `google-apps-script/Code.gs` → Lưu.
3. Chọn hàm `setupDatabase` → Chạy → cấp quyền. Hộp thoại sẽ hiện **mã kết nối giáo viên** (dạng `GV-XXXXXXXXXX`).
   Xem lại mã bất cứ lúc nào: trong Google Sheet, menu **🌱 LỚP HỌC HẠNH PHÚC → 🔑 Xem mã kết nối giáo viên**.
4. Triển khai → Quản lý tùy chọn triển khai → biểu tượng bút chì → Phiên bản: **Phiên bản mới** → Triển khai.
   (Nếu chưa từng triển khai: Triển khai → Tùy chọn triển khai mới → Ứng dụng web, Thực thi: Tôi, Quyền truy cập: Bất kỳ ai.)

## 2. Đưa app mới lên Vercel
- Cách dễ nhất: tải thư mục này lên một kho GitHub, rồi trong Vercel chọn Import Project từ kho đó (Framework: Vite).
- Tùy chọn: Vercel → Settings → Environment Variables → `VITE_SHEETS_API_URL` = URL `/exec` của Apps Script. Khi đó link phụ huynh sẽ ngắn gọn hơn.

## 3. Kết nối trong app (trên máy giáo viên)
1. Bấm nút **Google Sheets** ở thanh trên cùng.
2. Dán URL `/exec` và **mã kết nối giáo viên** → **Lưu & Thử**.
3. Máy đang có dữ liệu đầy đủ nhất: bấm **Đẩy Dữ Liệu Lên Sheet** (chỉ làm 1 lần).
   Các máy khác: bấm **Tải Dữ Liệu Từ Sheet Về**. Từ lần sau, app tự tải dữ liệu mới nhất mỗi khi mở.

## 4. Gửi phụ huynh
- Tab **Tổng Kết & Gửi Phụ Huynh**: chọn Tuần này / Tháng này… → bấm **Chép tin** từng em → dán vào Zalo gửi riêng phụ huynh.
- **Xuất Excel** để lưu hồ sơ hoặc in.
- Link cổng phụ huynh (trong cửa sổ Google Sheets hoặc tab Tổng Kết) có thể gửi lên nhóm Zalo lớp. Phụ huynh nhập mã bí mật riêng của con để xem.

## Các file đã thay đổi
google-apps-script/Code.gs, src/App.tsx, src/main.tsx, src/types.ts,
src/utils/sheetsApi.ts, src/utils/storage.ts, src/utils/googleAppsScriptCode.ts, src/raw.d.ts (mới),
src/components/WeeklyReport.tsx (mới), GoogleSheetsModal.tsx, ParentPortalModal.tsx, HallOfFame.tsx,
Dashboard.tsx, Navbar.tsx, SidebarNav.tsx, StudentDetailModal.tsx

## Lưu ý
- Bản "Tải dùng Offline (.html)" là một bản riêng, chưa được cập nhật theo các thay đổi trên.
- Không gửi mã kết nối giáo viên cho phụ huynh hay học sinh.
