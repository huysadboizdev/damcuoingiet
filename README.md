# Thiệp cưới xanh rêu — Phong bì xanh rêu ảnh polaroid

Bản dựng lại độc lập của mẫu thiệp **“Thiệp cưới phong bì xanh rêu ảnh polaroid”** (CineLove, mã C148). Giao diện giữ nguyên bố cục gốc: canvas 500px, phong bì xanh rêu, ảnh polaroid, lịch trái tim, gallery ảnh, khối lễ thành hôn, RSVP, quà mừng và lời cảm ơn.

Ngoài phần thiệp tĩnh, site có thêm lớp tính năng hoàn chỉnh: cá nhân hoá tên khách mời, lịch tự sinh theo ngày cưới, xác nhận tham dự, hộp lời chúc, QR quà mừng, nhạc nền và server nhỏ để lưu dữ liệu.

## Xem trước

- [Giao diện trên điện thoại](preview/mobile.png)
- [Giao diện trên desktop](preview/desktop.png)
- [Toàn bộ thiệp trên điện thoại](preview/full-mobile.webp)
- Hộp thoại: [RSVP](preview/dialog-rsvp.png) · [Lời chúc](preview/dialog-wish.png) · [Quà mừng](preview/dialog-gift.png)

## Chạy thử

Yêu cầu Node.js 18 trở lên.

```bash
cd thiep-cuoi-xanh-reu
node server.mjs
```

Mở: <http://127.0.0.1:8765>

Biến môi trường:

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `8765` | Cổng server |
| `HOST` | `127.0.0.1` | Đổi thành `0.0.0.0` để mở trong mạng LAN |
| `DATA_DIR` | `./data` | Thư mục lưu RSVP và lời chúc |
| `ADMIN_TOKEN` | trống | Bật endpoint xem RSVP có token |
| `CORS_ORIGIN` | trống | Cho phép gọi API từ domain khác |

Ví dụ PowerShell:

```powershell
$env:PORT = '8080'
$env:HOST = '0.0.0.0'
$env:ADMIN_TOKEN = 'mot-chuoi-bi-mat'
node server.mjs
```

Nếu chỉ mở trực tiếp `index.html` (không chạy server), giao diện + nhạc + QR + hiệu ứng vẫn hoạt động; RSVP và lời chúc sẽ chỉ lưu trong `localStorage` của trình duyệt, không gửi đến máy chủ.

## Có gì trong site

- **Đúng bố cục mẫu**: 80 lớp thiết kế, 82 hiệu ứng xuất hiện khi cuộn, 9 font viết tay/serif riêng, toàn bộ ảnh và SVG được self-host.
- **Responsive**: canvas 500px được thu phóng theo bề ngang màn hình, không tràn ngang trên điện thoại; desktop căn giữa.
- **Nhạc nền**: nút tròn ở góc trên, tự thử phát sau thao tác đầu tiên nếu trình duyệt chặn autoplay.
- **Tên khách mời**: thêm `?to=Tên%20Khách` vào link, chữ “Quý Khách” trong thiệp tự đổi thành tên riêng.
- **Lịch tự động**: đổi ngày trong `config.js`, lưới lịch tự cập nhật; dòng thứ mặc định giữ đúng chữ mẫu “CHỦ NHẬT”, đặt `weekdayOverride: ""` để tự tính theo ngày.
- **RSVP**: form xác nhận tham dự, số người, lời nhắn; lưu vào `data/rsvps.json` khi chạy server.
- **Hộp lời chúc**: khách gửi lời chúc, lưu vào `data/wishes.json` khi chạy server.
- **Quà mừng**: nút “Gửi Quà Mừng” mở modal QR. QR được sinh từ chuỗi cấu hình hoặc dùng ảnh QR ngân hàng.
- **SEO / chia sẻ**: title, description, Open Graph, favicon.
- **Có thể deploy tĩnh** hoặc chạy bằng Node server kèm theo.

## Cá nhân hoá trong 1 file

Mở `assets/js/config.js`. Mọi nội dung chính nằm ở đó:

```js
window.WEDDING_CONFIG = {
  couple: {
    combined: "Ngọc Anh & Mạnh Đức",
    brideDisplay: "Ngọc Anh",
    groomDisplay: "Văn Đức",
    brideInitial: "A",
    groomInitial: "Đ"
  },
  date: {
    iso: "2026-12-29",
    lunar: "Tức Ngày 10 Tháng 10 Năm Bính Ngọ",
    weekdayOverride: "CHỦ NHẬT"
  },
  reception: { time: "16:00", venueName: "CineLove", address: "...", mapUrl: "..." },
  ceremony: { time: "09:00", venueLabel: "Tư gia nhà trai", address: "..." },
  rsvp: { maxGuests: 10, endpoint: "" },
  gift: { qrData: "Cảm ơn bạn đã đến chung vui!", qrImage: "", bankInfo: "" }
  // ...
};
```

Những chỗ nên sửa đầu tiên:

1. `couple.*`: tên cô dâu chú rể, tên viết tay, hai chữ trên dấu sáp.
2. `date.iso` (định dạng `YYYY-MM-DD`) và `date.lunar`.
3. Thông tin tiệc cưới trong `reception.*`, `ceremony.*`.
4. `families.brideParents` / `groomParents` (xuống dòng bằng `\n`).
5. `rsvp`, `gift`, `music`, `wishes`, `photos`.

Lưu ý:

- **Thứ trong tuần**: mặc định giữ đúng chữ của mẫu gốc — `weekdayOverride: "CHỦ NHẬT"` — dù ngày 29.12.2026 thực tế là Thứ Ba. Khi đổi ngày cưới, đặt `weekdayOverride: ""` để site tự tính thứ theo `date.iso`.
- **Ngày âm lịch** không tự tính; hãy sửa `date.lunar` theo ngày mới.
- Sau khi sửa `config.js`, chỉ cần tải lại trang. Nếu trình duyệt cache, nhấn `Ctrl+F5`.

## Link có tên khách mời

```text
http://127.0.0.1:8765/?to=Ch%C3%BA%20Ba
http://127.0.0.1:8765/?guest=C%C3%B4%20T%C6%B0
```

Tên lấy từ tham số `to`, `guest` hoặc `name` (đổi danh sách trong `guest.queryParams`). Tên được đưa vào dòng chữ “Quý Khách” và “Sự hiện diện của …”.

Sau khi deploy, tạo link riêng cho từng khách bằng cách mã hoá tên (dùng `encodeURIComponent` hoặc một trang web URL-encode bất kỳ).

## Thay ảnh

Ảnh nằm trong `assets/img/`. Cách nhanh nhất là thay file cùng tên, hoặc trỏ đường dẫn mới trong `config.photos`:

| Khóa | Vị trí trong thiệp | File demo |
|---|---|---|
| `heroLeft` | Polaroid bên trái trên phong bì | `photo-hero-left.webp` |
| `heroRight` | Polaroid bên phải trên phong bì | `photo-hero-right.webp` |
| `calendar` | Ảnh studio bên trái lịch | `photo-calendar.webp` |
| `ceremonyLeft` | Ảnh lớn bên trái dải chữ | `photo-ceremony-left.webp` |
| `ceremonyRight` | Ảnh lớn bên phải dải chữ | `photo-ceremony-right.webp` |
| `gallery1` … `gallery3` | Hàng trên gallery (trái, giữa, phải) | `photo-gallery-01.webp` … `03.webp` |
| `gallery4` | Ảnh ngang lớn giữa gallery | `photo-gallery-04.webp` |
| `gallery5` … `gallery7` | Hàng dưới gallery (trái, giữa, phải) | `photo-gallery-05.webp` … `07.webp` |
| `rsvpBg` | Nền mờ phía sau khối RSVP | `photo-rsvp-bg.webp` |
| `thanksBg` | Nền ảnh phía sau Lời Cảm Ơn | `photo-thanks-bg.webp` |
| `miniCard` | Tấm thiệp kem nhỏ trong phong bì | `hero-mini-card.webp` |

Gợi ý tỉ lệ: ảnh dọc cho hero/ceremony/gallery, ảnh ngang cho `thanksBg`. Ảnh hiện tại là ảnh demo lấy từ mẫu CineLove (có watermark mờ) — hãy thay bằng ảnh cưới của bạn bè trước khi gửi khách.

Các lớp trang trí (phong bì, dấu sáp, hoa, nền gradient…) nằm trong `assets/img/` với tên `hero-layer-*`, `deco-*`, `crop-*`.

## Nhạc nền

- File: `assets/audio/bgm.mp3` (nhạc demo lấy từ mẫu CineLove).
- Đổi file hoặc sửa `config.music.src`, `volume`, `autoplay`.
- Trình duyệt thường chặn autoplay có tiếng. Site sẽ thử phát; nếu bị chặn, nhạc sẽ tự bắt đầu ở thao tác chạm/cuộn đầu tiên, hoặc khách có thể bấm nút tròn góc trên.
- Nếu file lỗi, nút nhạc tự ẩn.

## Quà mừng / QR

Trong `config.gift`:

- `qrData`: chuỗi để sinh QR. Mặc định là lời cảm ơn (QR minh hoạ).
- `qrImage`: nếu có, ảnh này được ưu tiên hiển thị thay cho QR sinh tự động. Hãy dùng ảnh QR ngân hàng / Momo thật.
- `bankInfo`: văn bản hiển thị dưới QR, ví dụ số tài khoản / tên chủ tài khoản.
- `note`: câu mô tả phía trên QR.

Nên thay QR demo bằng QR nhận quà thật trước khi gửi khách.

## RSVP, lời chúc và dữ liệu

Server kèm theo có các API:

| Phương thức | Đường dẫn | Tác dụng |
|---|---|---|
| `GET` | `/api/health` | Kiểm tra server |
| `GET` | `/api/wishes` | Danh sách lời chúc |
| `POST` | `/api/wishes` | Gửi lời chúc `{ name, message }` |
| `POST` | `/api/rsvp` | Xác nhận tham dự `{ name, attending, guests, note, event }` |
| `GET` | `/api/rsvps?token=...` | Xem toàn bộ RSVP (chỉ khi đặt `ADMIN_TOKEN`) |

Dữ liệu ghi vào:

- `data/wishes.json`: lời chúc. File này có sẵn 8 lời chúc mẫu.
- `data/rsvps.json`: danh sách xác nhận tham dự, ban đầu rỗng.

Hai file này không được serve ra ngoài qua server. Đừng để lộ thư mục `data` khi deploy.

Bật xem RSVP:

```powershell
$env:ADMIN_TOKEN = 'token-cua-ban'
node server.mjs
```

Sau đó gọi:

```text
http://127.0.0.1:8765/api/rsvps?token=token-cua-ban
```

Nếu chỉ deploy tĩnh (GitHub Pages, Netlify…) mà không có backend, form vẫn cho gửi nhưng dữ liệu chỉ lưu trên máy khách và câu thông báo sẽ ghi “chưa kết nối được máy chủ”. Với tiệc cưới thật, hãy chạy kèm server hoặc trỏ API đến backend riêng:

- `api.baseUrl`: đổi base URL của `/api/wishes` và `/api/rsvp`.
- `rsvp.endpoint`: URL riêng cho POST xác nhận (ví dụ Google Apps Script, Formspree…).

Định dạng phản hồi tối thiểu:

- `GET /api/wishes` trả `{ "wishes": [ { "name": "...", "message": "..." } ] }`.
- `POST /api/wishes` trả 2xx, tốt nhất kèm `{ "wishes": [...] }`.
- `POST /api/rsvp` trả 2xx.

## Triển khai

### Cách 1 — Node server (khuyến nghị)

- Chạy `node server.mjs` trên máy chủ / VPS / Render / Railway / Fly.io…
- Đặt `HOST=0.0.0.0`, `PORT` theo nền tảng.
- Dùng ổ đĩa bền vững (persistent disk) cho `DATA_DIR` nếu muốn giữ RSVP và lời chúc; nhiều PaaS xoá ổ đĩa tạm khi redeploy.
- Có thể đặt `ADMIN_TOKEN` để xem RSVP qua API.

### Cách 2 — Host tĩnh

Upload các file sau lên host tĩnh: `index.html`, `favicon.svg`, thư mục `assets/`.

- Toàn bộ giao diện, nhạc, QR, hiệu ứng, tên khách mời vẫn chạy.
- RSVP và lời chúc rơi về `localStorage` của khách — **không phù hợp để thu thập RSVP thật**.
- `server.mjs`, `package.json`, `data/` không cần upload.

### Sau khi deploy

- Cập nhật `og:image` trong `index.html` thành URL ảnh tuyệt đối (ví dụ `https://tenmien.com/assets/img/poster.jpg`) để Zalo/Facebook hiển thị ảnh đẹp khi chia sẻ.
- Cập nhật `meta.title`, `meta.description` trong cả `index.html` và `assets/js/config.js` nếu đổi tên cặp / ngày cưới.
- Nếu đặt site dưới thư mục con, cần cấu hình lại đường dẫn asset hoặc deploy ở domain gốc.

## Cấu trúc thư mục

```text
thiep-cuoi-xanh-reu/
├─ index.html                 # Trang chính + canvas thiệp + các dialog
├─ favicon.svg
├─ server.mjs                 # Static server + API RSVP / lời chúc
├─ package.json
├─ README.md
├─ assets/
│  ├─ audio/bgm.mp3
│  ├─ css/
│  │  ├─ fonts.css            # @font-face của 9 font
│  │  ├─ invite.css           # CSS gốc của thiệp
│  │  └─ app.css              # Responsive + overlay + dialog
│  ├─ fonts/*.woff2
│  ├─ img/*.webp|png|jpg
│  ├─ js/
│  │  ├─ config.js            # Nội dung cá nhân hoá
│  │  └─ app.js               # Logic
│  └─ vendor/
│     ├─ qrcode.min.js
│     └─ qrcode-LICENSE.txt
├─ data/
│  ├─ wishes.json
│  └─ rsvps.json
└─ preview/                   # Ảnh chụp giao diện (nếu có)
```

## Tuỳ chọn thêm

- `wishes.showFloating = true`: bật dải lời chúc trôi bên trái giống lớp overlay của CineLove. Mặc định tắt để thiệp luôn sạch; nút “Gửi lời chúc” vẫn luôn có.
- `music.autoplay = false`: tắt tự phát, chỉ phát khi bấm nút.
- `wishes.seed`: danh sách lời chúc mẫu. Khi chạy server, `data/wishes.json` là bản chính.
- `rsvp.maxGuests`: số người tối đa trong dropdown (mặc định 10).

## Ghi chú kỹ thuật

- Canvas thiệp giữ đúng 500px như bản gốc, sau đó JS scale theo `min(1, viewportWidth / 500)`; phù hợp 320px → desktop.
- Hiệu ứng cuộn: mỗi lớp có `data-reveal` (`slide-up`/`fade-in`), delay gốc; tôn trọng `prefers-reduced-motion`.
- Ảnh, font, nhạc được self-host, không gọi ra CineLove lúc chạy.
- `index.html` chứa canvas gốc đã tối ưu; phần tương tác nằm trong `assets/js/app.js`.
- QR dùng thư viện MIT `qrcode-generator` (Kazuhiko Arase), sinh SVG offline.
- Bố cục và bộ ảnh/font/nhạc minh hoạ được tham chiếu từ mẫu công khai của CineLove (mã C148). Trước khi gửi khách, hãy thay tên, ngày, địa điểm, ảnh và nhạc bằng thông tin thật của cặp đôi.

## Kiểm thử đã chạy

Bản bàn giao đã được kiểm tra bằng Chrome headless:

- 55/55 kiểm tra đạt: render desktop/mobile, scale canvas, font, ảnh, lịch, tên khách mời, nhạc, RSVP, lời chúc, QR, focus/dialog, localStorage và API server.
- Không có request lỗi, không phụ thuộc mạng ngoài.
- Đã kiểm tra trường hợp trình duyệt chặn autoplay: bấm nút nhạc lần đầu sẽ phát nhạc.
