# Minimalist Wedding Invitation Redesign (`thiepmoionl` Style, No Birds or Flowers)

**Date:** 2027-01-01
**Status:** Approved for implementation (`"triển khai đi"`)
**Reference:** `https://thiepmoionl.com.vn/t/trong-phien-linh-giang-pqwk` (stripped completely of birds, flowers, petals, and lotus drawings)

## 1. Goal & Scope Boundaries

Transform the existing wedding invitation into an ultra-clean, formal, minimalist editorial card matching the refined typography, color system, Moon-Gate opening cover, vertical narrative guide, double-bordered ceremonial cards, photo collage, Gift QR modal, and live Countdown footer of `thiepmoionl.com.vn`, while honoring the explicit user constraint:
- **Zero birds** (`white-doves`, `dove-left`, `dove-right`, `dove-soaring` deleted).
- **Zero flowers or botanical ornaments** (`peony-arch`, `floral-corner`, `wax-seal`, wedding-gate floral/voile layer, and lotus drawings completely excluded).
- **Zero falling petal animation** (`petal-1..3` sprites and `PetalCanvasEngine` canvas loop deleted).
- **Unified Vietnamese Typography (`Lora`)** preserved across every heading, label, script-like italic flourish, numeral, and paragraph so diacritics always render cleanly.
- **No backend required**: runs 100% statically on GitHub Pages (`/damcuoingiet/`) and Nginx VPS (`/`).

## 2. Visual System & Tokens (`src/styles/tokens.css`, `src/styles/base.css`)

- **Canvas & Sheet Geometry**:
  - Outer desktop canvas: warm sand/parchment `#ECE5D5`.
  - Centered invitation sheet (`max-width: 640px`): warm cream `#FAF6EE`, subtle hairline border `1px solid rgba(35, 70, 58, 0.16)`, elevated shadow `0 24px 60px -24px rgba(31, 45, 39, 0.18)`.
  - Narrative thread along left inner edge of sheet: continuous thin vertical hairline (`rgba(35, 70, 58, 0.2)`) with geometric diamond/dot node markers per section.
- **Palette**:
  - Primary forest sage: `#23463A` (headings, primary buttons, dark countdown footer band) & `#1A362C` (deep hover/gradient bottom).
  - Antique bronze gold: `#B8954F` (accent dots, large day numeral, curved rim accents, gold italic thank-you).
  - Terracotta overline: `#9B5B4E` (micro uppercase event role titles such as `NHÀ TRAI`, `NHÀ GÁI`, `HÔN LỄ ĐƯỢC CỬ HÀNH TẠI`).
  - Ink primary `#23463A`, ink body `#3A4640`, ink muted `#767E77`, on-dark cream `#F7F2E8`.
- **Card & Heading Motifs**:
  - **Framed Section Heading**: Tracked uppercase serif title flanked by gold dots (`•`) between top and bottom hairline borders, followed by an italic muted subtitle.
  - **Double-Bordered Cards**: Crisp outer and inner thin borders (`border` + inset `::after` hairline) with geometric hairline L-brackets & micro gold dots at corners — strictly geometric, zero floral vectors.

## 3. Page Architecture & Ordered Sections

1. **Moon-Gate Circular Cover (`src/ui/moon-gate-cover.ts`, `src/styles/moon-gate.css`)**:
   - Top horizontal-lined label `THIỆP MỜI CƯỚI · 17.01.2027`, framed `TIN VUI` heading.
   - Interactive circular button (`button.moon-gate__trigger`) displaying the central cover photo aperture (`"Bỏ ảnh cưới của bạn vào"` when unset, or `coverPortrait.src` when provided) enclosed in twin concentric dotted/solid circles with cardinal gold dots and curved SVG `<textPath>` arcs: couple names above (`MINH QUÂN & THẢO VY`) and date below (`CHỦ NHẬT · 17 · 01 · 2027`).
   - Personalized guest invitation line below (`Trân Trọng Kính Mời: [guestName]` parsed from `?guest=`) and action trigger opening the cover into the main sheet (respecting `prefers-reduced-motion`).
   - Fixed subtle replay control button (`✉ Xem lại cổng mở`) top-right once opened.

2. **`CÔ DÂU & CHÚ RỂ` (`the bride & groom`)**:
   - Staggered twin circular portrait frames (`groomPortrait`, `bridePortrait`) with curved SVG name headers above each circle and dotted gold bottom rims (clean minimalist placeholders `"Bỏ ảnh của bạn vào"` when unset).

3. **`HAI BÊN GIA ĐÌNH` (`our families`)**:
   - Persistent two-column symmetrical grid (`grid-template-columns: 1fr auto 1fr`) separated by a center vertical hairline across both Desktop and Mobile (`390px`).
   - Formal invitation headline (`TRÂN TRỌNG KÍNH MỜI QUÝ VỊ TỚI DỰ LỄ THÀNH HÔN CỦA CON CHÚNG TÔI`) and large italic stacked full names (`Nguyễn Minh Quân — & — Trần Thảo Vy`).

4. **`TRÂN TRỌNG KÍNH MỜI` (`the wedding ceremony`)**:
   - Double-bordered ceremonial card (`HÔN LỄ ĐƯỢC CỬ HÀNH TẠI`, `TƯ GIA NHÀ TRAI`, `VÀO LÚC 10:30`), horizontal split-date display (`CHỦ NHẬT | 17 | THÁNG 01` with prominent antique gold numeral), `2 0 2 7`, lunar date, and geometric diamond crest.

5. **`ALBUM CƯỚI` (`wedding album`)**:
   - Collage grid inside clean white-cream hairline frames (`1` featured full-width frame, `2` side-by-side portrait frames, `1` wide landscape closing frame). Clicking any item opens the existing native `<dialog>` `createPhotoLightbox(config.gallery)`.

6. **`TIỆC NHÀ TRAI` & `TIỆC NHÀ GÁI` (`the wedding party`)**:
   - Two elevated double-bordered cards configured via `config.partyEvents`, displaying reception time, solar & lunar dates, venue name, street address, map link button (`Xem Bản Đồ Đường Đi`), and closing reception note.

7. **`MỪNG CƯỚI` (`gửi chút yêu thương`)**:
   - Geometric diamond crest, gradient forest-sage CTA button `Mừng cưới` opening native `<dialog>` `createGiftDialog(config.giftAccounts)` (Modern Web Guidance `closeTopLayerDialog` + `setupDialogFallbacks` compliant), presenting Groom & Bride bank accounts, copy-to-clipboard action with `aria-live` feedback (and clipboard fallback), and QR slot (`"Bỏ mã QR của bạn vào"` when unset or `qrSrc` image when configured).

8. **`ĐẾM NGƯỢC NGÀY CHUNG ĐÔI` & `TRÂN TRỌNG CẢM ƠN` (`src/core/countdown.ts`, `src/ui/countdown-band.ts`)**:
   - Full-width forest-sage band at bottom of the sheet showing `D-XX` (or `HÔM NAY LÀ NGÀY VUI` / `ĐÃ CHUNG ĐÔI TRỌN VẸN` for `today`/`passed`) and real-time `Giờ | Phút | Giây` ticker with clean timer teardown via `destroy()`.
   - Followed by `— THANK YOU —`, antique gold italic *"Trân trọng cảm ơn"*, `— MINH QUÂN & THẢO VY —`, closing blessing, and button `Tạo link mời theo tên khách` opening the existing guest URL modal.

## 4. Data Contracts & Pure Modules

- `src/config/wedding.config.ts`: Replace `assets` (dove/floral/petal fields) with `coverPortrait`, `groomPortrait`, `bridePortrait`, add `ceremonyIsoDate` (`2027-01-17T10:30:00+07:00`), `partyEvents` (array of groom & bride party entries), and `giftAccounts` (groom & bride transfer details + optional `qrSrc`).
- `src/core/countdown.ts`: Pure timezone-safe timestamp diff utility returning `{ status: 'upcoming' | 'today' | 'passed', daysRemaining, hours, minutes, seconds }` clamped cleanly at `0`.
- `src/core/cover-state.ts` (reusing `src/core/envelope-state.ts` state machine semantics cleanly): Governs `sealed -> opening -> open` + `replay()`.

## 5. Verification Strategy

- **TDD Unit Tests (Vitest + jsdom)**:
  - `tests/countdown.test.ts`: upcoming (`D-16`), exact day (`today`), and past (`passed`, zero-clamped) boundaries.
  - `tests/moon-gate.test.ts`: circular Moon-Gate cover opening sequence, `?guest=` personalization display, curved couple/date text, reduced motion, zero birds/flowers.
  - `tests/gift-dialog.test.ts`: opening `<dialog>`, copy account number clipboard behavior & fallback, QR placeholder vs image `src`.
  - `tests/minimalist-invitation.test.ts`: full rendered tree verification ensuring all sections exist in order, vertical narrative thread is decorative (`aria-hidden`), two-family grid renders cleanly, and **zero** `.petal-canvas`, dove `<img>`, floral `<img>`, or peony assets appear in the DOM.
  - Existing `tests/guest.test.ts`, `tests/envelope-state.test.ts`, `tests/lightbox.test.ts`, `tests/wedding-config.test.ts` kept green.
- **Dual Production Builds & Real Browser QA**:
  - `npm test`, `VITE_BASE_PATH='/damcuoingiet/' npm run build`, and root `npm run build` (`http://localhost:4173/`).
  - Visual browser audit across Desktop (`1440x900`) & Mobile (`390x844`), inspecting cover, opened invitation top-to-bottom, Gift modal, Lightbox modal, zero horizontal overflow, zero console/network errors, then deploy to `origin/main` for GitHub Pages.
