# API v1 và máy chủ MCP

Cùng một Worker phục vụ trang, API và MCP. Dữ liệu nằm trong Cloudflare KV (binding `DATA`).
Mọi phản hồi có `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `X-Robots-Tag: noindex`.
Không mở CORS: API dành cho công cụ phía máy chủ hoặc cho chính trang web.

## Xác thực

Gửi `Authorization: Bearer <token>`. Có hai loại token:

| Loại | Lấy ở đâu | Quyền |
|---|---|---|
| ID token Firebase | Trang Tài khoản (đăng nhập) | Đầy đủ |
| Mã kết nối `sft_…` | Trang Tài khoản → Mã kết nối | Theo phạm vi đã chọn và hạn dùng |

**ID token**: Worker kiểm chữ ký RS256 bằng khoá công khai của Google, cùng `iss`, `aud`, `exp`, `iat`, `auth_time`,
`sub`. Tài khoản ẩn danh bị từ chối (403 `anonymous`).

**Mã kết nối**: máy chủ chỉ lưu SHA-256 của mã (`tok:{sha256}`). Mã gốc chỉ hiện một lần khi tạo.
Mã có hạn từ 1 đến 90 ngày (mặc định 30); KV tự xoá bản ghi khi hết hạn. Mỗi người tối đa 10 mã còn hiệu lực.
uid luôn lấy từ bản ghi mã, không lấy từ yêu cầu.

Phạm vi: `plan:read`, `plan:write`, `tasks:read`, `tasks:write`, `cards:read`, `cards:write`.
Thiếu quyền → 403 `scope`.

## Lỗi

Mọi lỗi có dạng `{"error": {"code": "...", "message": "..."}}` với câu tiếng Việt.

| Mã HTTP | `code` | Ý nghĩa |
|---|---|---|
| 400 | `invalid`, `bad_json` | Dữ liệu sai |
| 401 | `unauthenticated` | Token sai, hết hạn hoặc đã thu hồi |
| 403 | `scope`, `id_only`, `anonymous` | Thiếu quyền; thao tác chỉ dùng đăng nhập trên trang; hoặc đăng nhập ẩn danh (không được phép) |
| 404 | `not_found` | Không có, hoặc không phải của bạn |
| 409 | `conflict`, `limit` | Dữ liệu đã đổi ở nơi khác; hoặc đã đủ 10 mã |
| 413 | `too_large` | Quá giới hạn kích thước |
| 415 | `unsupported_media_type` | Thiếu `Content-Type: application/json` |
| 429 | `rate_limited` | Quá 120 yêu cầu mỗi phút (`Retry-After: 60`) |
| 502 | `upstream` | Firebase (lấy khoá xác thực) tạm không phản hồi; thử lại sau |
| 503 | `not_configured`, `upstream` | Chưa bật Firebase hoặc chưa có binding KV; hoặc dịch vụ tạm thời không sẵn sàng |

## Kế hoạch học (`plan:read` / `plan:write`)

- `GET /api/v1/plan` → `{state}`. Chưa có dữ liệu thì `state` là kế hoạch rỗng.
- `PUT /api/v1/plan` với `{state, base}` → `{state}` (có `state.updated` do máy chủ đóng dấu).
  `base` là mốc `updated` máy đã biết lần đồng bộ gần nhất. Nếu máy chủ mới hơn `base`, trả 409.
  Thân tối đa 1 MB.
- `DELETE /api/v1/plan` (chỉ đăng nhập trên trang) → 204.

**Giới hạn của KV:** KV không có giao dịch có điều kiện. Kiểm tra `base` đọc rồi mới ghi, nên hai thiết bị
ghi đúng cùng một lúc có thể ghi đè nhau. Với một người học dùng hai thiết bị, rủi ro này hiếm.
Nếu cần chắc chắn tuyệt đối, phải chuyển sang Durable Objects hoặc D1 (có giao dịch).

## Việc cần làm, thẻ ôn, kỳ thi, tiến độ

| Lệnh | Quyền | Ghi chú |
|---|---|---|
| `GET /api/v1/tasks?date=YYYY-MM-DD` | tasks:read | Mặc định là hôm nay theo `utc_offset` (phút, mặc định +420) |
| `POST /api/v1/tasks` `{title, date, course?}` | tasks:write | 201 |
| `POST /api/v1/tasks/{id}/toggle` | tasks:write | Đánh dấu xong/chưa xong |
| `DELETE /api/v1/tasks/{id}` | tasks:write | 204 |
| `GET /api/v1/cards/due` | cards:read | Thẻ đến hạn hôm nay |
| `POST /api/v1/cards` `{front, back?}` | cards:write | 201, tối đa 1000 thẻ |
| `POST /api/v1/cards/{id}/review` `{remembered}` | cards:write | Nhớ thì tăng hộp; quên thì về hộp 0 |
| `DELETE /api/v1/cards/{id}` | cards:write | 204 |
| `GET /api/v1/exams` | plan:read | Kỳ thi sắp tới và `daysLeft` |
| `POST /api/v1/exams` `{title, date, course?}` | plan:write | 201 |
| `DELETE /api/v1/exams/{id}` | plan:write | 204 |
| `GET /api/v1/progress` | plan:read | Tiến độ 7 ngày gần nhất |

## Dữ liệu Vật lí và hồ sơ (chỉ đăng nhập trên trang)

- `GET /api/v1/keys[?since=ISO]` → `{keys: [{key, value, updatedAt}], serverTime}`. `since` chỉ trả khoá đổi sau mốc đó.
- `PUT /api/v1/keys` `{items: [{key, value}]}`: tối đa 200 mục mỗi lần, thân tối đa 4 MB. Tên khoá `[A-Za-z0-9_-]{1,40}`,
  giá trị là chuỗi tối đa 900 000 ký tự. Toàn bộ dữ liệu một người tối đa 8 MB và 300 khoá.
- `DELETE /api/v1/keys` → 204.
- `GET /api/v1/profile` và `PUT /api/v1/profile` `{displayName?, className?, grade?}`: trường nào không gửi thì giữ nguyên.
  Độ dài tối đa: tên 60, lớp 40, khối 40.
- `DELETE /api/v1/account` → 204: xoá kế hoạch, hồ sơ, dữ liệu Vật lí và mọi mã kết nối. Việc xoá tài khoản Firebase do trình duyệt làm sau đó.

## Mã kết nối

- `GET /api/v1/tokens` → danh sách mã còn hiệu lực (không có mã gốc).
- `POST /api/v1/tokens` `{name, scopes, days?}` → 201 `{token, id, name, scopes, createdAt, expiresAt}`. Mã gốc chỉ hiện một lần.
- `DELETE /api/v1/tokens/{id}` → 204. Mã của người khác trả 404.

## Máy chủ MCP

`POST /api/v1/mcp` theo Streamable HTTP, JSON-RPC 2.0. Hỗ trợ `initialize`, `ping`, `tools/list`, `tools/call`.
Batch tối đa 20 yêu cầu, thân tối đa 64 KB. `GET` trả 405.

Công cụ (chỉ hiện khi mã có quyền): `list_tasks`, `add_task`, `toggle_task`, `list_due_cards`, `add_card`,
`review_card`, `list_exams`, `add_exam`, `progress`. Lỗi nghiệp vụ trả `isError: true` trong kết quả công cụ.

Ví dụ cấu hình (công cụ hỗ trợ MCP qua HTTP):

```json
{
  "mcpServers": {
    "study-focus-fox": {
      "url": "https://<tên-miền>/api/v1/mcp",
      "headers": { "Authorization": "Bearer sft_..." }
    }
  }
}
```
