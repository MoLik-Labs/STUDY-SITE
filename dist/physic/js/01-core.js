/* ---- tiện ích ---- */
/* =========================================================
   TIỆN ÍCH DÙNG CHUNG · bản Vật lí
   ---------------------------------------------------------
   Các màn Vật lí gọi hai hàm này, nhưng định nghĩa cũ nằm ở module
   (study.js, engine.js) mà bản Vật lí không đóng gói. Thiếu định nghĩa
   thì bấm nút sẽ văng ReferenceError. Gom về đây, một nơi, không phụ thuộc
   module nào khác.
   ========================================================= */

/* Hỏi xác nhận trước thao tác không hoàn tác được (xoá đề, xoá tiến độ).
   Dùng hộp thoại gốc của trình duyệt: không cần khung modal riêng, đọc được
   bằng bàn phím và trình đọc màn hình. `body` có thể chứa HTML đơn giản; chỉ
   lấy chữ thuần để hiển thị. */
function uiConfirm(title, body, onOk) {
  const text = String(body == null ? '' : body)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ');
  const msg = (title ? String(title) + '\n\n' : '') + text;
  if (window.confirm(msg) && typeof onOk === 'function') onOk();
}

/* Cỡ tệp dạng dễ đọc, cho danh sách tệp tìm kiếm. */
function fileSizeCached(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}
