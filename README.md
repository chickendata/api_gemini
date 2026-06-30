# ✦ Gemini AI — Trợ lý AI (chat, tài liệu, ảnh)

Ứng dụng chat AI giao diện hiện đại, chạy bằng **Google Gemini** (bậc miễn phí). Backend gọi bằng `fetch` thuần → **không phụ thuộc thư viện nào**, deploy lên **Vercel** trong vài phút.

🔗 **Live demo:** _<dán link `*.vercel.app` của bạn vào đây sau khi deploy>_

## ✨ Tính năng

- 💬 **Chat real-time**, trả lời **stream từng chữ**.
- 🗂️ **Đa phiên trò chuyện** — sidebar nhiều cuộc chat, **lưu lịch sử** (localStorage), đổi/xóa.
- 🖼️ **Nhập ảnh (đa phương thức)** — upload ảnh rồi hỏi Gemini về ảnh đó.
- 📄 **Phân tích tài liệu** — đính kèm `.pdf` / `.txt` / `.md` / `.csv` / `.json`.
- 🎨 **Giao diện sáng/tối**, responsive (đẹp cả trên điện thoại).
- ✍️ **Render Markdown** đầy đủ + **tô màu cú pháp code** + nút **Copy** / **Tạo lại**.
- 🔎 **(Tuỳ chọn) Tìm kiếm web** bằng Google Search grounding.
- 🧪 **Chế độ demo** chạy không cần API key.

## 📸 Demo

> Thêm ảnh chụp / GIF vào đây để gây ấn tượng với nhà tuyển dụng:
> 1. Chạy app, quay màn hình (vd bằng [Kap](https://getkap.co) — miễn phí) thành file `demo.gif`.
> 2. Tạo thư mục `docs/` và bỏ ảnh vào, rồi nhúng:
>
> ```markdown
> ![Demo](docs/demo.gif)
> ```

## Cấu trúc

| File          | Vai trò                                                         |
| ------------- | --------------------------------------------------------------- |
| `index.html`  | Giao diện chat (static, HTML/CSS/JS thuần).                     |
| `api/chat.js` | **Serverless function của Vercel** — endpoint `POST /api/chat`. |
| `lib/chat.js` | Logic AI dùng chung (Gemini + demo) cho cả local lẫn Vercel.    |
| `server.js`   | Server chạy **local** khi dev (Vercel không dùng file này).     |

## Lấy API key Gemini miễn phí (chi tiết)

Gemini có bậc **miễn phí**, **không cần thẻ tín dụng**, chỉ cần tài khoản Google.

1. Mở **https://aistudio.google.com/apikey**
2. Đăng nhập bằng tài khoản **Google (Gmail)** cá nhân.
3. Lần đầu vào có thể hiện bảng điều khoản → tích đồng ý, bấm **Continue**.
4. Bấm nút **"Create API key"** (Tạo khóa API).
5. Khi được hỏi project: chọn **"Create API key in new project"** (tạo trong project mới) — AI Studio tự tạo giúp, bạn không cần làm gì thêm.
6. Một chuỗi key dạng **`AIza...`** hiện ra → bấm biểu tượng **copy** để sao chép.
7. Dán key vào nơi cần dùng (xem 2 cách bên dưới).

> 🔒 **Giữ key bí mật**: đừng dán key vào `index.html` hay commit lên GitHub. Chỉ đặt key qua **biến môi trường** (local) hoặc **Environment Variables** (Vercel).

**Dùng key — chạy local (khuyên dùng file `.env`):**

```bash
cp .env.example .env        # tạo file .env
# Mở .env, dán key thật vào dòng GEMINI_API_KEY=...
npm run dev                 # chạy và tự đọc .env
```

File `.env` đã được `.gitignore` bỏ qua → **không bao giờ bị đẩy lên GitHub**. Đây là chỗ an toàn để lưu key.

Hoặc gõ nhanh không cần file (key chỉ sống trong phiên terminal):

```bash
GEMINI_API_KEY=AIza...dán_key_vào_đây npm start
```

**Dùng key — trên Vercel:** Project → Settings → Environment Variables → thêm `GEMINI_API_KEY` = `AIza...` → Redeploy (xem mục Deploy bên dưới).

> ❌ **Không** dán key vào `README.md`, `index.html`, hay bất kỳ file nào sẽ commit lên Git.

> Hạn mức miễn phí (tham khảo): khoảng vài chục request/phút và hàng nghìn request/ngày với model Flash — quá đủ để demo. Nếu gặp lỗi `429` là chạm giới hạn tốc độ, chờ một lát rồi thử lại.

## Chạy local

```bash
# Chế độ DEMO (không cần key)
npm start

# AI thật, miễn phí (lấy key tại https://aistudio.google.com/apikey)
GEMINI_API_KEY=AIza... npm start
```

Mở http://localhost:3000

## Deploy lên Vercel

### Bước 1 — Lấy API key miễn phí

Xem mục **"Lấy API key Gemini miễn phí (chi tiết)"** ở trên — tạo key dạng `AIza...` tại https://aistudio.google.com/apikey.

### Bước 2 — Đưa code lên GitHub

```bash
git init
git add .
git commit -m "AI web app"
# Tạo repo trên github.com rồi:
git remote add origin https://github.com/<bạn>/<repo>.git
git push -u origin main
```

### Bước 3 — Import vào Vercel

1. Vào https://vercel.com → **Add New → Project** → chọn repo vừa push.
2. Framework Preset để **Other** (không cần build). Bấm **Deploy**.

### Bước 4 — Thêm API key vào Vercel

1. Vào **Project → Settings → Environment Variables**.
2. Thêm: `GEMINI_API_KEY` = `AIza...` (key ở Bước 1).
3. (Tuỳ chọn) `GEMINI_MODEL` = `gemini-2.5-flash`, `ENABLE_SEARCH` = `1`.
4. Vào tab **Deployments → Redeploy** để áp dụng biến môi trường.

Xong! Mở URL `*.vercel.app` mà Vercel cấp.

> ⚠️ Nếu **không** đặt `GEMINI_API_KEY` trên Vercel, app vẫn chạy nhưng ở **chế độ demo** (trả lời mô phỏng).

## Biến môi trường

| Biến             | Mặc định           | Ý nghĩa                                                |
| ---------------- | ------------------ | ------------------------------------------------------ |
| `GEMINI_API_KEY` | (trống → demo)     | API key Gemini. Có key thì dùng AI thật.               |
| `GEMINI_MODEL`   | `gemini-2.5-flash` | Đổi model (vd `gemini-2.5-pro`).                       |
| `ENABLE_SEARCH`  | `0`                | Đặt `1` để bật tìm kiếm web (Google Search grounding). |
| `PORT`           | `3000`             | Cổng server khi chạy local.                            |

## Lưu ý

- API key chỉ nằm ở server/function, **không lộ ra trình duyệt**.
- Lịch sử hội thoại lưu trong bộ nhớ trình duyệt (mất khi tải lại trang).
- Bậc miễn phí của Gemini có giới hạn request/phút và /ngày — đủ để demo.
- Vercel free (Hobby) giới hạn thời gian chạy function; Gemini Flash trả lời nhanh nên ổn.
