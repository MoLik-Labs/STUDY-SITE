# Kế hoạch hoàn thiện bản Vật lí mới (app/)

Mục tiêu: bản `app/` đạt ngang hoặc hơn bản đang chạy (`src/`), rồi mới chuyển sang.
Nguyên tắc: không chuyển khi chưa đạt đủ tiêu chí nghiệm thu của mọi mốc.

## Vai trò (làm bằng quy trình, không phải nhiều agent chạy song song)
- Lập kế hoạch: mốc, phạm vi, tiêu chí.
- Thực thi: port từng module, viết test thuần cho logic.
- Duyệt (cổng CEO): mỗi mốc phải qua checklist bên dưới trước khi sang mốc sau.

## Cổng duyệt cho mỗi mốc
1. `npm run typecheck` qua (client và Worker).
2. `npm test` xanh, có test cho logic mới (không chỉ test render).
3. `npm run build` qua, không cảnh báo lỗi.
4. Mở trình duyệt thật: route mới không lỗi JS, thao tác chính chạy được, ảnh chụp không vỡ bố cục.
5. So sánh với bản cũ: tính năng tương đương hoặc tốt hơn, nêu rõ phần nào còn thiếu.

## Các mốc

| Mốc | Nội dung | Nguồn bản cũ | Trạng thái |
|---|---|---|---|
| M1 | Giao diện: 13 theme, 14 màu nhấn, tuỳ chọn đọc | `settings.js`, `app.css` | Làm xong phần chính; còn thiếu kiểm tra từng theme trên mọi trang |
| M2 | Pomodoro đồng hồ cát pixel, dock, preset, chuông | `pomo.js` | Làm xong; còn thiếu đồng hồ cát kiểu cũ và chế độ thu gọn trên điện thoại |
| M3 | Nhạc: hàng đợi YouTube, âm nền tổng hợp | `music.js` | Làm xong; còn thiếu giảm âm khi mở bài giảng (bản cũ có) |
| M4 | Ôn cấp tốc, chọn mục thi, thống kê thư viện | `tools.js`, `explore.js` | Một phần; còn thiếu bài thi có chấm điểm, thẻ Flash, thống kê chi tiết, khám phá |
| M5 | Solver tính toán (`calc`) | `solver.js`, `solver2.js` | Chưa |
| M6 | Mô phỏng (`sim`) | `sim.js` | Chưa |
| M7 | Bàn mạch (`board`) và trình dựng (`builder`) | `board.js`, `builder.js` | Chưa |
| M8 | Phòng thí nghiệm (`lab`) | `lab.js` | Chưa |
| M9 | Trang đặc biệt (`special`), sheet giáo viên (`teacher`) | `special.js`, `teacher.js` | Chưa |
| M10 | Hỏi đáp (`qa`), khám phá (`explore`) | `qa.js`, `explore.js` | Chưa |
| M11 | Đấu trường (`game`) | `game.js` | Giữ (quyết định của người dùng) |
| M12 | Chuyển đổi: cập nhật `dist/`, CI, Cloudflare, xoá bản cũ | — | Chưa |

## Việc cần từ người dùng
- Danh sách link/ID video và nguồn bài giảng cho các chương mỏng (9, 10, 11, 1).

## Quyết định đã chốt
- Giữ Đấu trường (M11).
- Nhạc lấy từ link YouTube các kiểu (M3). Âm nền tổng hợp giữ thêm.

## Ràng buộc
- Tiến độ chỉ lưu trên trình duyệt, sao lưu bằng xuất/nhập tệp. Không đồng bộ Firebase.
- Giao diện tiếng Việt, không lộ tên biến hay mã lỗi kỹ thuật.
- Chỉ Vật lí.

## Nhật ký
- Lượt hiện tại: M1–M4 làm một phần. M5 (solver, ~1.100 dòng) chưa bắt đầu port. Chưa commit, chưa cập nhật `dist/`.
