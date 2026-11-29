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
| M6 | Mô phỏng (`sim`) | `sim.js` | Làm xong 3 bàn (khúc xạ, bóng tối, động năng), route `#/sim`. Nút “Ghi vào sổ thí nghiệm” đã nối với sổ của M8 |
| M7 | Bàn mạch (`board`) và trình dựng (`builder`) | `board.js`, `builder.js` | Làm xong: công thức, kéo thả, sửa nhanh, hoàn tác; trình dựng lồng nhau. Còn thiếu kiểm: “Lưu vào phiếu”, “Tải hình SVG”, bố cục điện thoại, kéo vôn kế trên trình duyệt |
| M8 | Phòng thí nghiệm (`lab`) | `lab.js` | Làm xong 4 bàn (điện, quang, cơ, nhiệt), sổ ghi chép dùng chung, xuất CSV, route `#/lab`. Còn thiếu: nhãn bàn cơ/nhiệt trong bản cũ chưa đối chiếu từng chữ |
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
- M7 (2026-11-29): `lib/board/{model,svg}.ts`, `lib/builder/{model,svg}.ts`, `pages/Board.tsx`, `pages/Builder.tsx`, `test/board.test.ts` (18 test). Commit `340532e`. Trình duyệt: `/tmp/newapp/check_board.py`, `dbg_drag.py` không lỗi JS; mẫu cầu cân bằng 35 Ω, hỗn hợp 6 A, `R1 // R2 nt R3` 9 Ω khớp.
- M8 (2026-11-29): `lib/lab/{model,svg}.ts` (bộ giải, cảnh báo, hình bàn điện/quang/cơ/nhiệt, hồi quy I–U, CSV), `pages/Lab.tsx`, `lib/stores.ts` (`labStore` = `physics.lab.v1`, `labAddLog`), route `#/lab`, nav “Phòng thí nghiệm”. Băng thí nghiệm (`#/sim`) có nút “Ghi vào sổ thí nghiệm”.
  - Sửa so với bản cũ: kéo con chạy biến trở dùng đúng hệ toạ độ hình (bản cũ quy đổi sai, con chạy nhảy); thanh điều khiển đặt ngay dưới hình; dòng sổ từ băng thí nghiệm gắn “Băng thí nghiệm” thay vì tên bàn đang mở.
  - Khung `#/lab` rộng 1140 px (`main-wide`); các trang khác vẫn 760 px như trước.
  - Test: `test/lab.test.ts` (18 test). Tổng 91/91; tsc client và worker sạch; build sạch (chunk 524 kB, sẽ tách ở M12).
  - Trình duyệt: `/tmp/newapp/check_lab.py` không lỗi JS; 4 bàn ghi được; đồ thị hồi quy cho hệ số góc 0,1 A/V ≈ 10 Ω; cảnh báo quá thang và mạch hở đúng; CSV 7 dòng có BOM; mobile 390 px không tràn.
  - Đã nhận ra lỗi nền: `.kicker`, `.tbl`, `.mono` và khối `lab-*` không có trong CSS mới; đã chép từ `src/app.css`.

