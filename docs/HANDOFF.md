# Bàn giao — Kế hoạch học 12.0.0

## Trạng thái

- **Ứng dụng**: chỉ còn Vật lí (`/physic/`) và kế hoạch học (`/`), đăng nhập (Firebase Auth), đồng bộ
  qua API v1 trên Cloudflare Workers với dữ liệu lưu trong Cloudflare KV, offline qua Service Worker.
- **Web hướng dẫn**: Astro + Starlight trong `tutorial/`, 12 chương, Pages qua `.github/workflows/pages.yml`.
  PR #12 đang mở.
- **Kiểm thử** (Node 24, như CI):
  - `npm test`: toàn bộ kiểm thử đơn vị và tích hợp (dữ liệu, logic, giao diện, build, Worker, CSP, sw.js, web hướng dẫn).
  - `tools/browser/account_flow.py` (24 bước, trình duyệt thật, SDK giả): đẩy, kéo, xung đột, đăng xuất, xoá tài khoản, xoá dữ liệu học, thông báo lỗi.
  - `tools/browser/site_checks.py`: offline qua Service Worker, bản Vật lí ở 390px và 1440px.
- **Đã kiểm thử ngoài sandbox**: chưa. Đăng nhập thật, Worker và KV thật, và Pages thật chưa chạy.

## Việc còn mở

1. **Bật GitHub Pages** (người dùng): Settings → Pages → Source: **GitHub Actions**. Token của trợ lý không bật được qua API,
   nên `configure-pages` báo lỗi cho đến khi bật tay.
2. **Tạo KV namespace `DATA`** trên Cloudflare (miễn phí) và điền `id` vào `wrangler.jsonc` (khối đang comment).
   Cần đăng nhập Cloudflare, trợ lý không có thông tin đăng nhập.
3. **Cấu hình Firebase** (console, miễn phí): authorized domains, bật Email link và Google, biến `FIREBASE_*` trên Worker.
   Hướng dẫn từng bước: `docs/FIREBASE-SETUP.md`.
4. **Kiểm thử đăng nhập và KV thật** sau khi làm 1–3: đăng nhập email và Google, đồng bộ hai thiết bị, xoá tài khoản.
5. **Dữ liệu Firebase cũ**: đã chọn bỏ và bắt đầu lại. Chưa xác nhận rõ không còn người dùng thật nào; cần xác nhận trước khi xoá hẳn.
6. **Đo lại Lighthouse** sau các thay đổi giao diện. Số đo cũ (mobile CLS 0.106) thuộc bản trước.
7. **Heading-order** (accessibility): một mục trong trang tài khoản có h3 sau h2. Chưa sửa.
8. **CSP** dùng chung chuỗi băm của Vật lí. Muốn siết `script-src 'self'` thì đưa script inline của Vật lí ra file ngoài.
9. **Dọn `src/`**: module cũ vẫn là nguồn của Vật lí. Cần tách `src/physics/` rồi xoá phần còn lại.
10. **`docs/COURSE-RESOURCES.md`** mô tả tài liệu của các môn đã gỡ; có thể xoá khi không cần làm lịch sử.
11. **Cảnh báo build** `Could not render /404`: vô hại (404.html đúng), còn do route nội bộ của Starlight.

## Lệnh

Xem `README.md`.
