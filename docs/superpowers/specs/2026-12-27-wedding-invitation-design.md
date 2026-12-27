# Design Spec: Thiệp Cưới Online — Lãng Mạn Vườn Hoa Hoàng Gia

**Date:** 2026-12-27  
**Status:** Approved for Implementation (GitHub Pages Demo first; VPS + Custom Domain Runbook included)  
**Workspace:** `d:\damcuoingiet`

---

## 1. Mục tiêu & Tầm nhìn

Xây dựng một thiệp cưới online trang trọng, tinh tế mang phong cách **Lãng mạn Vườn hoa Hoàng gia**, nổi bật với:
1. **Hiệu ứng mở thiệp 4 nhịp** (phong bì giấy mỹ thuật, con dấu sáp vàng kim, nắp lật 3D, cặp bồ câu trắng bay dẫn lối và hoa rơi).
2. **Bộ ảnh cưới & tài nguyên nghệ thuật đồng bộ** tạo bằng AI (`image-generator` / Nano Banana) kết hợp **1 file cấu hình tập trung** (`src/config/wedding.config.ts`) để chủ nhân thay tên hai họ, ngày giờ, địa điểm và ảnh thật trong 1 phút.
3. **Hiệu ứng cánh hoa rơi Canvas 60fps** mượt mà, có nút tạm dừng/bật (WCAG 2.2.2) và tự tôn trọng `prefers-reduced-motion`.
4. **Cá nhân hóa tên khách mời qua URL (`?guest=...`)** trên cả bìa phong bì lẫn lời mời bên trong thiệp, kèm công cụ tạo nhanh link mời cá nhân hóa cho cô dâu/chú rể.
5. **Triển khai kép**: Demo tức thì trên **GitHub Pages** (`VITE_BASE_PATH`), kèm tài liệu đầy đủ để chuyển sang **VPS + Tên miền riêng** (Nginx + HTTPS Let's Encrypt) về sau.

---

## 2. Ngôn ngữ Thẩm mỹ & Typography

| Thành phần | Giá trị / Lựa chọn | Vai trò |
|---|---|---|
| Nền giấy chính | `#FAF6F0` (Ivory Cream) | Nền giấy mỹ thuật ấm, trang trọng |
| Nền khối phụ / phong bì | `#F3ECE1` (Silk Parchment) | Phân tách nhẹ giữa phong bì và thẻ thiệp |
| Điểm nhấn ánh kim | `#C8A25A` (Champagne Gold), tối `#9A7836` | Viền mảnh, con dấu sáp, nút CTA chính |
| Điểm nhấn hoa | `#E6B8BE` (Blush Peony), `#D48C9A` | Cánh hoa rơi, dải trang trí nhẹ |
| Chữ chính | `#2D2420` (Warm Espresso) | Độ tương phản >= 10:1 trên nền ngà |
| Chữ phụ | `#6E5D55` (Muted Cocoa) | Nhãn phụ, chú thích ngày âm lịch, phụ đề |
| Font tiêu đề Serif | `Cormorant Garamond` (subset `vietnamese`) | Tên cặp đôi, tiêu đề trang trọng |
| Font thư pháp | `Great Vibes` / `Dancing Script` (subset `vietnamese`) | Chữ ký trang trí, lời mời đầu thiệp |
| Font nội dung | `Lora` (subset `vietnamese`) | Văn bản lời ngỏ, thông tin lễ cưới rõ nét |

> **Lưu ý dấu tiếng Việt:** Phải khai báo Google Fonts kèm subset `latin,vietnamese` và fallback system serif (`Georgia, "Times New Roman", serif`) để dấu thanh tiếng Việt luôn hiển thị đồng nhất, không bị nhảy font.

---

## 3. Trải nghiệm Người dùng & Kịch bản Hiệu ứng

### 3.1. Sân khấu Mở Thiệp 4 Nhịp (`EnvelopeStage`)
1. **Nhịp 1 (`sealed`)**: Toàn màn hình hiển thị phong bì ngà kem viền hoa mẫu đơn bốn góc. Mặt phong bì ghi *"Trân trọng kính mời"* và tên khách mời lấy từ `?guest=...` (mặc định *"Quý Khách"*). Chính giữa nắp phong bì là **con dấu sáp vàng kim** họa tiết hoa & bồ câu kèm nút kích hoạt có `aria-label` rõ ràng.
2. **Nhịp 2 (`opening`)**: Khi bấm mở (click / Enter / Space): con dấu sáp lóe sáng và tách ra, nắp phong bì lật ngược 3D (`perspective` + `rotateX`), tấm thiệp lụa bên trong trượt dần lên.
3. **Nhịp 3 (Dove Flight & Petal Burst)**: Cặp chim bồ câu trắng nghệ thuật lướt theo đường cong mềm mại sang hai phía, đồng thời `PetalCanvasEngine` giải phóng làn cánh hoa mẫu đơn rơi nhẹ nhàng.
4. **Nhịp 4 (`open`)**: Sân khấu phong bì tan mượt (`opacity` + `visibility`/`inert`), nhường chỗ cho trang thiệp chính ở vị trí đầu trang. Thanh điều khiển góc màn hình cung cấp:
   - Nút **"Tạm dừng hoa rơi" / "Bật hoa rơi"** (không dùng `aria-pressed` khi đổi nhãn theo WCAG 2.2.2).
   - Nút **"Mở lại phong bì"** để xem lại hiệu ứng mở bất cứ lúc nào.

### 3.2. Các Phân đoạn Thiệp Chính (`InvitationView`)
1. **Hero (Bìa Thiệp Chính)**: Vòm hoa mẫu đơn & cặp bồ câu trắng ôm lấy ảnh cưới chính (`fetchpriority="high"`, không `loading="lazy"`), tên Cô dâu & Chú rể, ngày cưới Dương lịch & Âm lịch, lời kính mời cá nhân hóa theo `?guest=`.
2. **Gia đình Hai bên & Lời Ngỏ**: Cột Nhà Trai – Nhà Gái cân xứng trang trọng, lời chúc phúc và tuyên bố hôn lễ.
3. **Câu Chuyện & Album Ảnh Cưới**: Lưới ảnh cưới nghệ thuật bất đối xứng (4–5 ảnh AI mẫu chất lượng cao với `loading="lazy"` và `width`/`height` cố định để CLS = 0). Nhấn vào ảnh bất kỳ mở hộp thoại phóng to.
4. **Thông Tin Hôn Lễ & Địa Điểm**: Thời gian, địa điểm tổ chức (Lễ Thành Hôn / Tiệc Cưới), nút mở **Google Maps** chỉ đường trực tiếp.
5. **Chân Thiệp & Công Cụ Tạo Link Mời**: Lời cảm ơn kết thiệp cùng nút nhỏ **"Tạo link mời theo tên khách"** mở `<dialog>` giúp chủ nhà gõ tên khách (ví dụ *Gia đình Anh Minh*) và sao chép nhanh URL có sẵn `?guest=...`.

---

## 4. Kiến trúc Module & Luồng Dữ liệu

```
d:\damcuoingiet\
├── .github/workflows/deploy-pages.yml   # CI/CD tự động build & deploy GitHub Pages
├── docs/superpowers/
│   ├── specs/2026-12-27-wedding-invitation-design.md
│   └── plans/2026-12-27-wedding-invitation-plan.md
├── index.html                           # Tài liệu HTML5 ngữ nghĩa, font links, SEO/OG tags
├── package.json                         # vite, typescript, vitest, jsdom
├── tsconfig.json                        # Strict TypeScript config
├── vite.config.ts                       # Dùng VITE_BASE_PATH cho GitHub Pages & VPS
├── src/
│   ├── assets/                          # Ảnh cưới, hoa mẫu đơn, bồ câu, dấu sáp (Vite asset imports)
│   ├── config/
│   │   └── wedding.config.ts            # File cấu hình duy nhất (Cô dâu, Chú rể, Ngày, Ảnh, Maps)
│   ├── core/
│   │   ├── guest.ts                     # Parse/sanitize ?guest= & tạo link mời cá nhân hóa
│   │   └── envelope-state.ts            # State machine ('sealed' | 'opening' | 'open')
│   ├── motion/
│   │   ├── petal-engine.ts              # Physics & Canvas 2D renderer cho cánh hoa rơi
│   │   └── scroll-reveal.ts             # CSS Scroll-Driven Animations + IntersectionObserver fallback
│   ├── ui/
│   │   ├── envelope-stage.ts            # Render & điều phối hiệu ứng phong bì + bồ câu
│   │   ├── invitation-view.ts           # Render các section thiệp cưới & host link builder
│   │   └── lightbox.ts                  # Native <dialog closedby="any"> + Safari & exit fallbacks
│   ├── styles/
│   │   ├── tokens.css                   # CSS custom properties bảng màu & typography
│   │   ├── base.css                     # Reset, layout editorial, focus-visible
│   │   ├── envelope.css                 # 3D envelope perspective, seal, dove keyframes
│   │   └── invitation.css               # Hero, family grid, gallery, dialog animations
│   └── main.ts                          # Entry point kết nối config, motion, UI
└── tests/
    ├── guest.test.ts                    # Unit tests cho parseGuestName & buildGuestInviteUrl
    ├── envelope-state.test.ts           # Unit tests cho envelope state transitions
    ├── petal-engine.test.ts             # Unit tests cho particle bounds, pause, reduced-motion
    └── wedding-config.test.ts           # Contract test đảm bảo config hợp lệ, đủ ảnh
```

### Luồng Dữ liệu & Xử lý Lỗi
- **Cá nhân hóa `?guest=`**:
  - Đọc `URLSearchParams(window.location.search).get('guest')`.
  - Chuẩn hóa khoảng trắng, loại bỏ ký tự điều khiển, giới hạn tối đa 60 ký tự (cắt an toàn kèm `…` nếu quá dài), gán vào DOM **chỉ qua `textContent`** (chống XSS tuyệt đối).
  - Nếu trống hoặc chỉ có khoảng trắng, dùng `weddingConfig.defaultGuestTitle` (`"Quý Khách"`).
- **Lỗi tải ảnh / tài nguyên**:
  - Dùng ES import từ `src/assets/*` để Vite đóng gói kèm hash, tự động khớp mọi `base` URL (`/damcuoingiet/` trên GitHub Pages hoặc `/` trên VPS).
  - Gắn `width`, `height`, `alt` đầy đủ cho mọi `<img>`; không dùng `loading="lazy"` cho ảnh Hero/Phong bì.
- **Khả năng tiếp cận & Thiết bị yếu**:
  - Chế độ `prefers-reduced-motion: reduce`: giữ phong bì tĩnh trang nhã (mở tức thì bằng fade nhẹ 0.1s), tắt cánh hoa rơi tự động (vẫn cho phép bật thủ công nếu muốn).
  - Lightbox & Host Link Dialog tuân thủ `Modern Web Guidance`: dùng `<dialog closedby="any">` + `showModal()`, `overscroll-behavior: contain` trên `dialog:modal` và `dialog::backdrop` (`overflow: hidden`), fallback pointer-outside cho Safari và `data-closing` + `getAnimations()` fallback cho Firefox/Safari.

---

## 5. Chiến lược Kiểm thử & Nghiệm thu

1. **TDD Unit Tests (`vitest`)**:
   - `tests/guest.test.ts`: Decode `+` / `%20`, dấu tiếng Việt UTF-8, trim khoảng trắng, cắt chuỗi >60 ký tự, fallback khi rỗng, chống chuỗi HTML injection khi xuất text, `buildGuestInviteUrl` giữ nguyên pathname trên subpath GitHub Pages.
   - `tests/envelope-state.test.ts`: Chuyển trạng thái `sealed -> opening -> open`, chặn mở trùng khi đang `opening`, mở thẳng sang `open` khi `reducedMotion = true`, reset về `sealed` khi replay.
   - `tests/petal-engine.test.ts`: Khởi tạo đúng số cánh hoa theo độ rộng viewport, cập nhật vị trí theo `dt`, tự gói lại khi rơi khỏi đáy màn hình, dừng cập nhật khi `paused = true`.
   - `tests/wedding-config.test.ts`: Kiểm tra toàn bộ trường bắt buộc trong `weddingConfig` không rỗng, ảnh gallery hợp lệ.
2. **Build Dual-Base Verification**:
   - `npm run build` (root `/` cho VPS) thoát mã `0`.
   - `$env:VITE_BASE_PATH='/damcuoingiet/'; npm run build` (subpath cho GitHub Pages) thoát mã `0` và mọi asset trong `dist/index.html` có tiền tố `/damcuoingiet/`.
3. **Browser Visual & Functional Verification (`browser` subagent)**:
   - Mở `npm run preview` trong trình duyệt thật ở cả Desktop (`1440x900`) và Mobile (`390x844`) với URL `?guest=Gia+dinh+Anh+Minh`.
   - Xác minh: phong bì hiện đúng tên khách mời, bấm con dấu sáp chạy mượt hiệu ứng mở thiệp + bồ câu + hoa rơi, toàn bộ ảnh cưới tải hoàn chỉnh không lỗi console, bấm ảnh mở lightbox `<dialog>` và đóng bằng `Esc` / click ngoài, nút tạm dừng hoa rơi & nút tạo link mời hoạt động chuẩn.

---

## 6. Kiến trúc Triển khai Kép (GitHub Demo -> VPS + Domain)

1. **Giai đoạn 1 — GitHub Pages Demo (Ngay bây giờ)**:
   - File `.github/workflows/deploy-pages.yml` tự động chạy `npm ci`, `npm test`, và `VITE_BASE_PATH=/${{ github.event.repository.name }}/ npm run build` mỗi khi push lên nhánh `main`, rồi deploy lên GitHub Pages qua `actions/deploy-pages@v4`.
   - Không cần hardcode tên repo trong `vite.config.ts` vì workflow tự lấy `${{ github.event.repository.name }}`!
2. **Giai đoạn 2 — Production VPS + Tên miền riêng (Sau này)**:
   - Build với base mặc định `/`: `npm run build` tạo thư mục `dist/`.
   - Cấu hình **Nginx** mẫu (`deploy/nginx-wedding.conf`) phục vụ tĩnh `dist/`, bật `gzip`, cache `immutable` 1 năm cho `/assets/*`, `no-cache` cho `index.html`, và cấp chứng chỉ SSL miễn phí bằng **Certbot (Let's Encrypt)** cho tên miền riêng của bạn.
   - Quy trình chuyển đổi từ GitHub sang VPS được ghi từng bước rõ ràng trong Implementation Plan (`docs/superpowers/plans/2026-12-27-wedding-invitation-plan.md`).
