# Thiệp Cưới Online (Lãng Mạn Vườn Hoa Hoàng Gia) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `subagent-driven-development` (recommended) or `executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify a formal, romantic royal-garden online wedding invitation featuring a 3D wax-seal envelope opening sequence, white doves animation, Canvas falling peony petals, AI-generated wedding artwork, URL `?guest=` personalization, native `<dialog>` photo lightbox, and dual deployment support (GitHub Pages demo now + VPS/custom domain runbook for later).

**Architecture:** Vite + modular TypeScript + modern CSS (`@starting-style`, `transition-behavior: allow-discrete`, native `<dialog closedby="any">`, CSS Scroll-Driven Animations with `IntersectionObserver` fallback) + HiDPI Canvas 2D petal particle engine. All couple details, family names, ceremony schedule, map links, and imported AI image assets live in one central typed file `src/config/wedding.config.ts`. Asset URLs use Vite ES module imports and `VITE_BASE_PATH` so the exact same codebase deploys cleanly both to a GitHub Pages subpath (`/repo-name/`) and a root VPS domain (`/`).

**Tech Stack:** Vite 6, TypeScript 5, Vitest + jsdom, Vanilla CSS3, HTML5 `<dialog>`, Canvas 2D, GitHub Actions (`actions/deploy-pages@v4`), Nginx (VPS runbook).

**Spec:** [2026-12-27-wedding-invitation-design.md](file:///d:/damcuoingiet/docs/superpowers/specs/2026-12-27-wedding-invitation-design.md)

## Global Constraints

- Aesthetic palette: Ivory `#FAF6F0`, Silk `#F3ECE1`, Champagne Gold `#C8A25A` (dark accent `#9A7836`), Peony Blush `#E6B8BE`, Warm Espresso text `#2D2420`, Muted Cocoa `#6E5D55`.
- Typography: Google Fonts `Cormorant Garamond`, `Great Vibes`, and `Lora` loaded with Vietnamese support (`latin,vietnamese` via Google Fonts URL) plus serif system fallbacks.
- Personalization security: `?guest=` parameter MUST be normalized, bounded to 60 characters, defaulted to `"Quý Khách"`, and written to DOM exclusively via `textContent` (never `innerHTML`).
- Modern Web Guidance compliance:
  - Lightbox and Host Link dialogs MUST use native `<dialog closedby="any">` + `showModal()`, NEVER add `role="dialog"` or `aria-modal`, NEVER lock root scroll with `overflow: hidden`/`position: fixed` on `html`/`body`, MUST set `overscroll-behavior: contain` on `dialog:modal` and `overflow: hidden; overscroll-behavior: contain;` on `dialog::backdrop`, and MUST include Safari `closedBy` pointer fallback + `supportsTopLayerExit()` `data-closing` exit fallback.
  - Persistent petal animation MUST provide a visible Pause/Play `<button>` that swaps text labels without setting `aria-pressed` (WCAG 2.2.2), and MUST respect `prefers-reduced-motion`.
  - Envelope/Hero primary portrait uses `fetchpriority="high"` without `loading="lazy"`; below-the-fold gallery portraits use `loading="lazy"` without `fetchpriority="low"`, and all `<img>` tags declare explicit `width` and `height`.
- Dual deployment: `vite.config.ts` MUST read `process.env.VITE_BASE_PATH || '/'`.

---

### Task 1: Project Scaffolding, Tooling & Deployment Config

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `.gitignore`
- Create: `.github/workflows/deploy-pages.yml`
- Create: `deploy/nginx-wedding.conf`

**Interfaces:**
- Produces: Build (`npm run build`), typecheck (`npx tsc --noEmit`), test runner (`npm test`), preview server (`npm run preview`), GitHub Pages workflow reading `VITE_BASE_PATH`.

- [ ] **Step 1: Initialize `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`**

`package.json`:
```json
{
  "name": "damcuoingiet-wedding-invitation",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview --port 4173 --strictPort",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "devDependencies": {
    "jsdom": "^25.0.1",
    "typescript": "^5.7.2",
    "vite": "^6.0.3",
    "vitest": "^2.1.8"
  }
}
```

`vite.config.ts`:
```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    target: 'esnext',
    assetsInlineLimit: 4096,
  },
});
```

- [ ] **Step 2: Create `index.html` with Vietnamese typography, semantic landmarks, and Open Graph metadata**

Includes Google Fonts (`Cormorant Garamond`, `Great Vibes`, `Lora`), Vietnamese `<title>` and `<meta name="description">`, and `<div id="app"></div>` loading `/src/main.ts`.

- [ ] **Step 3: Create `.github/workflows/deploy-pages.yml` and `deploy/nginx-wedding.conf`**

Workflow uses `actions/checkout@v4`, `actions/setup-node@v4`, runs `npm ci`, `npm test`, `VITE_BASE_PATH="/${{ github.event.repository.name }}/" npm run build`, uploads `./dist` via `actions/upload-pages-artifact@v3`, and deploys via `actions/deploy-pages@v4`.

- [ ] **Step 4: Install dependencies and verify toolchain**

Run: `npm install && npx tsc --noEmit`
Expected: Exit code 0, `node_modules` installed cleanly.

- [ ] **Step 5: Initialize git repository and commit scaffolding**

Run: `git init -b main && git add . && git commit -m "chore: scaffold wedding invitation project with Vite, Vitest, and deploy configs"`

---

### Task 2: Generate Cohesive AI Wedding & Floral Assets (`image-generator`)

**Files:**
- Create: `src/assets/couple-hero.png`
- Create: `src/assets/couple-garden.png`
- Create: `src/assets/couple-veil.png`
- Create: `src/assets/couple-rings.png`
- Create: `src/assets/peony-arch.png`
- Create: `src/assets/white-doves.png`
- Create: `src/assets/wax-seal.png`

**Interfaces:**
- Produces: Static PNG assets in `src/assets/` matching `#FAF6F0` / `#C8A25A` / `#E6B8BE` Royal Floral Garden palette, imported by `src/config/wedding.config.ts`.

- [ ] **Step 1: Generate 4 wedding photographs via `image-generator` subagent**
  - `couple-hero.png`: Romantic fine-art portrait of a graceful Vietnamese bride in ivory lace gown and groom in tailored champagne-charcoal suit standing under a lush blush-pink and ivory peony floral arch, golden hour soft bokeh, editorial luxury wedding photography.
  - `couple-garden.png`: Full-length romantic wedding photo of the same Vietnamese couple walking hand-in-hand through a sunlit European-inspired royal rose and peony garden, soft warm cream and champagne tones, timeless elegance.
  - `couple-veil.png`: Intimate close-up wedding portrait beneath a flowing translucent silk bridal veil surrounded by soft blush peonies, warm golden backlight, serene joyful expressions.
  - `couple-rings.png`: Fine-art flat-lay detail of delicate wedding rings resting beside ivory silk ribbon, blush peony petals, and warm champagne calligraphy paper, soft natural lighting.

- [ ] **Step 2: Generate floral arch, white doves, and champagne gold wax seal assets via `image-generator` subagent**
  - `peony-arch.png`: Watercolor & fine-art botanical illustration of lush ivory and blush-pink peonies with delicate eucalyptus and champagne-gold foliage forming an elegant top floral arch border isolated cleanly on warm ivory `#FAF6F0` background, no text.
  - `white-doves.png`: Pair of graceful white doves in gentle flight carrying a delicate sprig of blush peony blossom, fine-art watercolor and champagne gold ink style on clean solid warm ivory `#FAF6F0` background, no text.
  - `wax-seal.png`: Luxury embossed champagne-gold metallic wax seal medallion centered on warm ivory `#FAF6F0` background, engraved with an intricate dove and peony monogram emblem, realistic soft studio shadow, no text.

- [ ] **Step 3: Inspect generated assets visually using `read_file`**
  Verify every generated PNG is clean, cohesive in palette, free of garbled text/watermarks, and sized properly.

- [ ] **Step 4: Commit AI assets**
  Run: `git add src/assets && git commit -m "assets: add AI-generated royal floral wedding portraits, doves, and wax seal"`

---

### Task 3: Central Wedding Config & Guest Personalization Module (TDD)

**Files:**
- Create: `src/core/guest.ts`
- Create: `src/config/wedding.config.ts`
- Test: `tests/guest.test.ts`
- Test: `tests/wedding-config.test.ts`

**Interfaces:**
- Produces:
  - `parseGuestName(search: string, fallback?: string): string`
  - `buildGuestInviteUrl(currentHref: string, guestName: string): string`
  - `WeddingConfig` interface and `weddingConfig: WeddingConfig`

- [ ] **Step 1: Write failing tests in `tests/guest.test.ts` and `tests/wedding-config.test.ts`**

```typescript
import { describe, expect, it } from 'vitest';
import { buildGuestInviteUrl, parseGuestName } from '../src/core/guest';

describe('parseGuestName', () => {
  it('returns fallback when guest query parameter is absent or empty', () => {
    expect(parseGuestName('')).toBe('Quý Khách');
    expect(parseGuestName('?guest=   ')).toBe('Quý Khách');
    expect(parseGuestName('?other=1', 'Bạn Thân')).toBe('Bạn Thân');
  });

  it('decodes UTF-8 Vietnamese guest names and normalizes whitespace', () => {
    expect(parseGuestName('?guest=Gia+%C4%91%C3%ACnh++Anh+Minh')).toBe('Gia đình Anh Minh');
    expect(parseGuestName('?guest=Ch%E1%BB%8B%20Lan%20Anh')).toBe('Chị Lan Anh');
  });

  it('strips control characters and truncates names over 60 chars cleanly', () => {
    const longName = 'Gia đình '.repeat(12);
    const parsed = parseGuestName(`?guest=${encodeURIComponent(longName)}`);
    expect(parsed.length).toBeLessThanOrEqual(60);
    expect(parsed.endsWith('…')).toBe(true);
    expect(parseGuestName('?guest=Anh%0ATu%E1%BA%A5n')).toBe('Anh Tuấn');
  });
});

describe('buildGuestInviteUrl', () => {
  it('preserves GitHub Pages subpath and replaces existing guest param', () => {
    const url = buildGuestInviteUrl(
      'https://user.github.io/damcuoingiet/?guest=Old&mode=preview',
      'Gia đình Anh Nam'
    );
    expect(url).toBe('https://user.github.io/damcuoingiet/?guest=Gia+%C4%91%C3%ACnh+Anh+Nam&mode=preview');
  });

  it('omits guest param when guestName is blank', () => {
    const url = buildGuestInviteUrl('https://example.com/invite/?guest=Minh', '   ');
    expect(url).toBe('https://example.com/invite/');
  });
});
```

- [ ] **Step 2: Run tests to verify RED**
Run: `npm test`
Expected: FAIL because `src/core/guest.ts` and `src/config/wedding.config.ts` do not exist yet.

- [ ] **Step 3: Implement `src/core/guest.ts` and `src/config/wedding.config.ts`**

`src/core/guest.ts` implements `parseGuestName` and `buildGuestInviteUrl` cleanly using `URLSearchParams` and `URL`. `src/config/wedding.config.ts` imports all PNGs from `../assets/*` and exports strongly typed `weddingConfig` with complete Vietnamese sample wedding data (groom, bride, both parents, solar/lunar date, ceremony + reception times, venue address, Google Maps URL, story quote, 4 album photos with dimensions and descriptive Vietnamese `alt` text).

- [ ] **Step 4: Run tests to verify GREEN**
Run: `npm test`
Expected: All tests in `guest.test.ts` and `wedding-config.test.ts` PASS.

- [ ] **Step 5: Commit**
Run: `git add src/core/guest.ts src/config/wedding.config.ts tests/guest.test.ts tests/wedding-config.test.ts && git commit -m "feat: add typed wedding configuration and URL guest personalization"`

---

### Task 4: Envelope State Machine & Canvas Falling Petal Engine (TDD)

**Files:**
- Create: `src/core/envelope-state.ts`
- Create: `src/motion/petal-engine.ts`
- Test: `tests/envelope-state.test.ts`
- Test: `tests/petal-engine.test.ts`

**Interfaces:**
- Produces:
  - `EnvelopePhase = 'sealed' | 'opening' | 'open'`
  - `EnvelopeStateMachine` (`getPhase`, `open`, `completeOpen`, `replay`)
  - `Petal` interface, `createPetal`, `stepPetals`, `computePetalCount`, `PetalCanvasEngine`

- [ ] **Step 1: Write failing tests in `tests/envelope-state.test.ts` and `tests/petal-engine.test.ts`**

Tests cover:
- `EnvelopeStateMachine`: initial `'sealed'`, `open({ reducedMotion: false })` -> `'opening'`, ignores duplicate `open()` while `'opening'`, `completeOpen()` -> `'open'`, `open({ reducedMotion: true })` jumps straight to `'open'`, `replay()` resets to `'sealed'`.
- `PetalEngine`: `computePetalCount(width)` scales sensibly between mobile (18) and desktop (36); `stepPetals(petals, dt, width, height)` advances `y` downward, applies horizontal wind drift, wraps petals past `height + margin` back above top `-margin`, and preserves exact coordinates when `paused === true`.

- [ ] **Step 2: Run tests to verify RED**
Run: `npm test`
Expected: FAIL on missing `envelope-state.ts` and `petal-engine.ts`.

- [ ] **Step 3: Implement `src/core/envelope-state.ts` and `src/motion/petal-engine.ts`**

`PetalCanvasEngine` renders layered soft-blush and ivory peony petals using Canvas Bezier paths with subtle gradient shading and rotation/foreshortening (`scaleX`), caps DPR at `Math.min(window.devicePixelRatio || 1, 2)`, auto-pauses when `document.hidden` is true, and exposes `setPaused(paused: boolean)` and `burst(count: number)` for the opening moment.

- [ ] **Step 4: Run tests to verify GREEN**
Run: `npm test`
Expected: All unit tests PASS.

- [ ] **Step 5: Commit**
Run: `git add src/core/envelope-state.ts src/motion/petal-engine.ts tests/envelope-state.test.ts tests/petal-engine.test.ts && git commit -m "feat: add envelope state machine and HiDPI falling petal engine"`

---

### Task 5: Native `<dialog>` Lightbox, Scroll Reveals & Royal Garden Styles

**Files:**
- Create: `src/ui/lightbox.ts`
- Create: `src/motion/scroll-reveal.ts`
- Create: `src/styles/tokens.css`
- Create: `src/styles/base.css`
- Create: `src/styles/envelope.css`
- Create: `src/styles/invitation.css`

**Interfaces:**
- Consumes: `WeddingPhoto` from `src/config/wedding.config.ts`
- Produces:
  - `createPhotoLightbox(photos: WeddingPhoto[]): { element: HTMLDialogElement; openAt(index: number): void }`
  - `setupDialogFallbacks(dialog: HTMLDialogElement): void`
  - `closeTopLayerDialog(dialog: HTMLDialogElement): Promise<void>`
  - `initScrollReveals(root: ParentNode): () => void`

- [ ] **Step 1: Implement `src/ui/lightbox.ts` following Modern Web Guidance**
  - Uses `<dialog class="photo-lightbox" closedby="any" aria-labelledby="lightbox-caption">`.
  - Never sets `role="dialog"` or `aria-modal`.
  - Implements Safari `closedby="any"` pointerdown+pointerup outside rect fallback.
  - Implements `canTransitionDisplay()` + `supportsTopLayerExit()` with `data-closing` and `getAnimations({ subtree: true })` so Firefox and Safari get smooth exit fades too.
  - Provides visible close `<button>`, Previous/Next buttons, `ArrowLeft`/`ArrowRight` keyboard navigation.

- [ ] **Step 2: Implement `src/motion/scroll-reveal.ts`**
  - Checks `@supports` via `CSS.supports('(animation-timeline: view()) and (animation-range: entry)')` and `matchMedia('(prefers-reduced-motion: no-preference)').matches`.
  - When scroll-driven timelines aren't natively supported, uses `IntersectionObserver` to add `.is-revealed` cleanly once in view (ensuring elements remain `opacity: 1` when reduced-motion is preferred).

- [ ] **Step 3: Author stylesheets (`tokens.css`, `base.css`, `envelope.css`, `invitation.css`)**
  - `tokens.css`: All palette tokens, spacing, shadows, font stacks.
  - `envelope.css`: 3D envelope perspective, diagonal flap folds, gold foil border, wax seal glow & break animation, dual dove flight curve animations (`@media (prefers-reduced-motion: no-preference)`), accessible focus styles.
  - `invitation.css`: Hero floral arch & dove framing, two-family symmetric grid, editorial gallery grid, ceremony cards, floating control bar (Pause/Play petals + Replay envelope), `<dialog>` entry/exit `@starting-style` + `transition-behavior: allow-discrete` + `overlay` + `overscroll-behavior: contain`.

- [ ] **Step 4: Typecheck**
Run: `npx tsc --noEmit`
Expected: Exit code 0.

- [ ] **Step 5: Commit**
Run: `git add src/ui/lightbox.ts src/motion/scroll-reveal.ts src/styles && git commit -m "feat: add accessible dialog lightbox, scroll reveals, and royal floral styles"`

---

### Task 6: Envelope Stage, Main Invitation View, Host Link Builder & Entry Point

**Files:**
- Create: `src/ui/envelope-stage.ts`
- Create: `src/ui/invitation-view.ts`
- Create: `src/main.ts`

**Interfaces:**
- Consumes: `weddingConfig`, `parseGuestName`, `buildGuestInviteUrl`, `EnvelopeStateMachine`, `PetalCanvasEngine`, `createPhotoLightbox`, `setupDialogFallbacks`, `closeTopLayerDialog`, `initScrollReveals`.
- Produces: Complete mounted interactive wedding invitation application.

- [ ] **Step 1: Implement `src/ui/envelope-stage.ts`**
  - Renders the 3D envelope stage with top/bottom floral accents, personalized guest greeting set strictly via `textContent`, champagne wax seal button, animated dove pair overlay, and skips/abbreviates motion cleanly when `prefers-reduced-motion: reduce`.

- [ ] **Step 2: Implement `src/ui/invitation-view.ts`**
  - Renders all semantic `<main>` sections: Hero (floral arch, doves, `fetchpriority="high"` main portrait, couple names, solar & lunar dates, personalized invite line), Family & Blessing grid, Editorial Photo Gallery wired to `lightbox.openAt(i)`, Ceremony Schedule & Google Maps button, Footer with dove crest + subtle "Tạo link mời theo tên khách" button opening a native `<dialog closedby="any">` link-generator modal (copying `?guest=...` link via `navigator.clipboard.writeText`).
  - Also renders floating top-right control pill with **Tạm dừng hoa rơi / Bật hoa rơi** button (swapping label text cleanly without `aria-pressed`) and **Mở lại thiệp** button.

- [ ] **Step 3: Wire `src/main.ts` and test full build**
Run: `npm test && npm run build`
Expected: All unit tests pass, TypeScript clean, Vite build succeeds.

- [ ] **Step 4: Commit**
Run: `git add src/ui/envelope-stage.ts src/ui/invitation-view.ts src/main.ts && git commit -m "feat: assemble interactive wedding invitation stage, gallery, and guest link builder"`

---

### Task 7: Verification — Dual Builds, Visual Browser Inspection & Code Review

**Files:**
- Verify all files in `d:\damcuoingiet`

- [ ] **Step 1: Verify unit tests & both build modes (VPS root `/` and GitHub Pages subpath `/damcuoingiet/`)**

Run in PowerShell:
```powershell
npm test
npm run build
$env:VITE_BASE_PATH='/damcuoingiet/'; npm run build; Remove-Item Env:VITE_BASE_PATH
```
Expected: All tests pass, both builds exit 0, and `dist/index.html` references `/damcuoingiet/assets/...` when `VITE_BASE_PATH=/damcuoingiet/` is set.

- [ ] **Step 2: Visual & interactive verification via `browser` subagent**
  - Start local preview daemon (`npm run preview`).
  - Dispatch `browser` subagent to open `http://localhost:4173/?guest=Gia+dinh+Anh+Minh`:
    1. Verify envelope displays `"Gia đình Anh Minh"`, wax seal, floral corners, and zero horizontal overflow on desktop (`1440x900`) and mobile (`390x844`).
    2. Click wax seal to open envelope; verify dove flight & falling petals animation and full transition to Hero invitation view.
    3. Verify all wedding photos load (`naturalWidth > 0`), open lightbox on a photo, verify `<dialog>` renders and closes cleanly via Close button or `Esc`.
    4. Verify Pause/Play petals control toggles properly, Replay Envelope control resets to sealed state, and Host Link Builder modal generates a valid `?guest=` URL.
    5. Verify zero browser console/page errors.

- [ ] **Step 3: Fix any visual/functional defects found, re-run verification**

- [ ] **Step 4: Clean git commit of verified state**

---

## Deployment Runbook (Dành cho AI & Chủ dự án đọc lại khi triển khai)

### A. Demo ngay trên GitHub Pages (Free Hosting + Subpath `*.github.io/<repo>/`)

1. Tạo repository mới trên GitHub (ví dụ `damcuoingiet`), có thể để Public (miễn phí GitHub Pages).
2. Thêm remote và đẩy nhánh `main` từ `d:\damcuoingiet`:
   ```powershell
   git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
   git push -u origin main
   ```
3. Trên GitHub Repository -> **Settings** -> **Pages** -> mục **Build and deployment** -> **Source**: chọn **GitHub Actions**.
4. Workflow `.github/workflows/deploy-pages.yml` sẽ tự động chạy `npm test`, build với `VITE_BASE_PATH="/<REPO_NAME>/"` và xuất bản lên:
   `https://<USERNAME>.github.io/<REPO_NAME>/`
5. Gửi link cá nhân hóa cho khách mời bằng cách nối `?guest=Ten+Khach`, hoặc bấm nút **Tạo link mời** ở cuối trang thiệp.

### B. Chuyển sang VPS + Tên miền riêng (Production sau này)

> **Hướng dẫn cho AI khi được yêu cầu deploy lên VPS:** Đọc `deploy/nginx-wedding.conf`, kiểm tra SSH/IP VPS và tên miền của người dùng, rồi thực hiện đúng các bước dưới đây.

1. **Chuẩn bị DNS**: Trỏ bản ghi `A` (và `www` `CNAME` hoặc `A`) của tên miền về IP Public của VPS.
2. **Build bản Production cho root domain (`/`)**:
   ```powershell
   Remove-Item Env:VITE_BASE_PATH -ErrorAction SilentlyContinue
   npm run build
   ```
   (Hoặc build trực tiếp trên VPS nếu VPS có Node.js >= 20).
3. **Cài Nginx & upload `dist/` lên VPS (Ubuntu/Debian)**:
   ```bash
   sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx
   sudo mkdir -p /var/www/damcuoingiet
   ```
   Upload toàn bộ nội dung thư mục `dist/` vào `/var/www/damcuoingiet/`.
4. **Áp dụng cấu hình Nginx (`deploy/nginx-wedding.conf`)**:
   - Copy `deploy/nginx-wedding.conf` vào `/etc/nginx/sites-available/damcuoingiet`.
   - Thay `server_name wedding.example.com www.wedding.example.com;` bằng tên miền thật.
   - Kích hoạt site và kiểm tra:
     ```bash
     sudo ln -sf /etc/nginx/sites-available/damcuoingiet /etc/nginx/sites-enabled/damcuoingiet
     sudo nginx -t && sudo systemctl reload nginx
     ```
5. **Bật HTTPS miễn phí với Let's Encrypt**:
   ```bash
   sudo certbot --nginx -d <DOMAIN> -d www.<DOMAIN> --redirect
   ```
6. **Xác minh sau deploy**: Kiểm tra `curl -I https://<DOMAIN>`, mở trang với `?guest=...`, kiểm tra chứng chỉ SSL tự gia hạn (`sudo certbot renew --dry-run`).
