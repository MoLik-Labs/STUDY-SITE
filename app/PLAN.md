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
| M5 | Solver tính toán (`calc`) | `solver.js`, `solver2.js` | Làm xong: 28 bộ tính, hình vẽ, trang `#/calc`, phiếu lưu trên trình duyệt. Còn thiếu: nút “Bảng mạch” (chờ M7) |
| M6 | Mô phỏng (`sim`) | `sim.js` | Làm xong 3 bàn (khúc xạ, bóng tối, động năng), route `#/sim`. Còn thiếu: nút “Ghi vào sổ thí nghiệm” (chờ M8 phòng thí nghiệm) |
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
- Lượt hiện tại: M1–M4 làm một phần. M5 làm xong.
- M5 (2026-11-29): port 28 bộ (`src/client/lib/solver/`), hình vẽ `svg.ts` (port nguyên văn), trang `pages/Calc.tsx`, route `#/calc`, mục “Máy giải” trong menu. CSS Giải đề chép từ `app.css` cũ; thêm reset `button` (bản cũ có).
- Kiểm M5: so 28 bộ với bản cũ bằng cùng đầu vào (mặc định, ×0,5, ×1,7, ×0, mọi lựa chọn): khớp số và lời giải, trừ 2 chỗ có chủ đích:
  - `el_rho`: bản cũ in “0.5 mm² = 5.00e-1 m²” (sai đơn vị); bản mới in 5.00e-7 m².
  - `quang_ao` khi l = 0: bản cũ luôn ghi “đúng” cho d < f; bản mới ghi “sai” khi điều kiện không thoả.
- Test: `test/solver.test.ts` (7 test). Trình duyệt: `/tmp/newapp/check_calc.py` không lỗi JS; phiếu giữ sau tải lại; điện thoại 390 px không tràn ngang.
- `app/dist/` không commit (đã ignore). Bản chạy ở gốc repo không đổi.
- M6 (2026-11-29): `lib/sim/model.ts` (toán), `lib/sim/svg.ts` (hình), `pages/Sim.tsx` (điều khiển, thả bóng, kéo vật cản), route `#/sim`. Test `test/sim.test.ts` (8 test). Trình duyệt: `/tmp/newapp/check_sim.py` không lỗi JS; kéo vật cản đúng (đã sửa lỗi giữ tham chiếu SVG cũ); thanh chọn bàn 3 cột.
- Tổng: 55/55 test, typecheck sạch, build sạch.
