# Thiết lập đăng nhập (Firebase Auth) và dữ liệu (Cloudflare KV)

Phạm vi: đăng nhập ở `/tai-khoan/`. Dữ liệu học nằm trong Cloudflare KV, do Worker đọc và ghi.
Firebase chỉ dùng để **đăng nhập**. Không dùng Firestore, không dùng Cloud Functions, không dùng tài khoản dịch vụ.

Gói miễn phí (Spark) đủ cho nhóm học nhỏ. Giới hạn chính xem mục 6.

## 0. Trước khi bắt đầu

Cần có:

- Tài khoản Cloudflare, đã có ứng dụng Workers của dự án này.
- Tài khoản Google (dùng để tạo dự án Firebase và đăng nhập thử).
- Quyền sửa repo GitHub `MoLik-Labs/STUDY-SITE`, để sửa `wrangler.jsonc`.
- Gói miễn phí là đủ. Không cần thẻ thanh toán, không cần nâng lên gói Blaze.

Thời gian làm trọn bộ: khoảng 30 phút lần đầu.

## 1. Tạo dự án Firebase (một lần)

1. Vào console.firebase.google.com, tạo dự án (ví dụ `study-focus-fox`). Không bật Google Analytics.
2. **Project settings → Your apps → Web**: đăng ký một ứng dụng web. Ghi lại 4 giá trị:
   `apiKey`, `authDomain`, `projectId`, `appId`.
3. **Build → Authentication → Get started**. Bật:
   - **Email/Password**, với **Email link (passwordless sign-in)** bật cùng lúc.
   - **Google** (chọn email hỗ trợ dự án).
4. **Authentication → Settings → Authorized domains**: thêm tên miền Workers của bạn (ví dụ
   `foxfocus.<tài-khoản>.workers.dev`) và `localhost` nếu thử trên máy.

Xong khi: Authentication hiện hai phương thức đã bật và tên miền có trong danh sách.

## 2. Khai báo biến trên Cloudflare Workers

**Workers & Pages → (ứng dụng) → Settings → Variables and Secrets**, thêm dạng *Text*:

| Biến | Giá trị | Bắt buộc |
|---|---|---|
| `FIREBASE_API_KEY` | `apiKey` | có |
| `FIREBASE_PROJECT_ID` | `projectId` | có |
| `FIREBASE_APP_ID` | `appId` | có |
| `FIREBASE_AUTH_DOMAIN` | `authDomain` (mặc định `<projectId>.firebaseapp.com`) | không |
| `FIREBASE_APPCHECK_SITE_KEY` | khoá reCAPTCHA v3 (xem mục 4) | không |

Đây là khoá **công khai** của ứng dụng web. Không phải bí mật, nhưng bảo vệ dữ liệu không dựa vào nó.
Dữ liệu được bảo vệ bởi Worker: mỗi yêu cầu phải mang ID token của Firebase, và Worker chỉ cho đọc
hoặc ghi dữ liệu của đúng uid trong token đó.

**Không** đặt tệp tài khoản dịch vụ (JSON có `private_key`) vào bất kỳ biến nào. Worker từ chối giá trị có dạng đó.
Bản hiện tại không cần tài khoản dịch vụ.

## 3. Tạo Cloudflare KV (một lần)

Từ máy có repo và đã đăng nhập Cloudflare:

```bash
npx wrangler kv namespace create DATA
```

Lệnh in ra một `id`. Trong `wrangler.jsonc`, bỏ comment khối và điền id:

```jsonc
"kv_namespaces": [{ "binding": "DATA", "id": "<id-vừa-in-ra>" }],
```

Commit, rồi deploy lại (Workers Builds hoặc `npx wrangler deploy`).

Chưa làm bước này thì trang vẫn chạy, nhưng API dữ liệu trả 503 "chưa được bật". Trang Tài khoản sẽ báo điều đó.

Xong khi: `curl -i https://<tên-miền>/api/v1/plan` trả 401 (không phải 503).

## 4. App Check (tuỳ chọn, nên làm)

App Check gắn thêm token do trình duyệt thật tạo, qua reCAPTCHA v3 (người dùng không phải bấm gì).
Nó chặn script lạ dùng khoá công khai để tạo tài khoản hàng loạt. App Check **không thay** việc Worker kiểm quyền.

1. https://www.google.com/recaptcha/admin: tạo khoá **reCAPTCHA v3**, thêm tên miền Workers.
2. Điền khoá site key vào `FIREBASE_APPCHECK_SITE_KEY`.
3. Firebase Console → **App Check** → đăng ký ứng dụng web với cùng khoá.
4. Chỉ bật **Enforce** sau khi đăng nhập thử thành công và App Check báo yêu cầu đã đi qua.

## 5. Kiểm tra sau khi thiết lập

1. Mở `/tai-khoan/`, nhập email, nhận liên kết, bấm vào liên kết. Trang hiện email đã đăng nhập.
2. Thêm một việc ở trang chính, tải lại trang: việc vẫn còn.
3. Mở trang trên máy khác đã đăng nhập cùng tài khoản: kế hoạch hiện giống hệt.
4. Vào Vật lí (`/physic/`) rồi đăng nhập: tiến độ đồng bộ.
5. Xoá tài khoản (cần đăng nhập vừa xong): mọi dữ liệu trên máy chủ bị xoá.

## 6. Giới hạn gói miễn phí

Giới hạn Firebase theo tài liệu chính thức (kiểm tra 2026-10-20). Giới hạn KV theo trang giá Cloudflare Workers. Xem lại trước khi dựa vào các con số này.

| Dịch vụ | Giới hạn | Ghi chú |
|---|---|---|
| Firebase Auth, liên kết email | 5 email mỗi ngày | Gói trả phí tăng lên nhiều lần |
| Firebase Auth, email xác nhận | 10.000 mỗi ngày | |
| Firebase Auth, đặt lại mật khẩu | 1.500 mỗi ngày | |
| Cloudflare KV, đọc | 100.000 lượt mỗi ngày | |
| Cloudflare KV, ghi, xoá | 1.000 lượt mỗi ngày | Giới hạn chặt nhất. Mỗi lần đồng bộ là một lần ghi |
| Cloudflare KV, liệt kê | 1.000 lượt mỗi ngày | Bản hiện tại không dùng liệt kê khi đồng bộ |
| Cloudflare KV, lưu trữ | 1 GB | Dữ liệu một người học vài KB đến vài trăm KB |
| Cloudflare KV, ghi cùng một khoá | 1 lần mỗi giây | Đồng bộ được gom lại, không ghi liên tục |

Khi hết lượt ghi KV trong ngày, đồng bộ báo lỗi và dữ liệu vẫn giữ trên máy. Lần đồng bộ sau sẽ thử lại.
Nếu nhiều người dùng cùng lúc, cân nhắc gói Workers trả phí (ghi KV cao hơn nhiều).

**Quy mô đang dùng: gia đình và ít bạn bè, dưới 10 người.** Với quy mô này, giới hạn KV đủ dùng: mỗi người đồng bộ
vài chục lần mỗi ngày, mỗi lần là một lần ghi, nên cả nhóm vẫn dưới 1.000 lượt ghi mỗi ngày. Điểm cần lưu ý là
**liên kết email: 5 email mỗi ngày cho cả dự án**. Vì vậy khuyến nghị mọi người đăng nhập bằng Google (không giới hạn
theo cách này), chỉ dùng email khi không có tài khoản Google.

Số giới hạn Auth là dự án chung: một ngày hết lượt thì mọi người đăng nhập bằng email đều chờ đến ngày mai.
Thông báo cho người dùng là: "Hết lượt gửi email hôm nay trên gói miễn phí. Thử lại ngày mai."

## 7. Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách sửa |
|---|---|---|
| Nút đăng nhập không làm gì | Thiếu biến `FIREBASE_*` | Kiểm tra mục 2 |
| "Tên miền này chưa được thêm" | Tên miền chưa có trong Authorized domains | Thêm ở mục 1.4 |
| Đăng nhập được nhưng không đồng bộ | Chưa tạo KV (mục 3) hoặc `wrangler.jsonc` chưa có binding | Làm mục 3 rồi deploy |
| "Dữ liệu chưa sẵn sàng trên bản này" | Binding `DATA` thiếu | Làm mục 3 |
| "Vượt hạn mức miễn phí" hoặc lỗi ghi | Hết 1.000 lượt ghi KV trong ngày | Chờ đến ngày mai hoặc nâng gói |

Trang Quyền riêng tư (`/quyen-rieng-tu/`) mô tả cho người dùng dữ liệu nào được lưu và lưu ở đâu.
