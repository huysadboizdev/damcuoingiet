# Minimalist thiepmoionl-Style Wedding Invitation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the wedding invitation into an ultra-clean, formal minimalist layout modeled on `thiepmoionl.com.vn` with zero birds, flowers, petals, or voile drapes, while preserving `?guest=` personalization, placeholder slots, native Lightbox, and static GitHub Pages / Nginx deployment.

**Architecture:** Remove obsolete bird, floral, wax seal, and canvas petal code/assets; decompose the invitation into focused typed modules (`countdown.ts`, `wedding.config.ts`, `moon-gate-cover.ts`, `gift-dialog.ts`, `countdown-band.ts`, `invitation-view.ts`) paired with clean layered CSS tokens (`tokens.css`, `base.css`, `moon-gate.css`, `invitation.css`). Enforce strict Red-Green-Refactor TDD across every module and verify visually on Desktop & Mobile.

**Tech Stack:** TypeScript 5.7, Vite 6, Vanilla DOM + SVG, CSS Custom Properties, Vitest + jsdom.

**Spec:** `docs/superpowers/specs/2027-01-01-minimalist-thiepmoionl-redesign-design.md`

## Global Constraints

- Zero bird, floral, botanical, or falling-petal imagery/animations anywhere in source or rendered DOM.
- Single unified Vietnamese font: `'Lora', Georgia, 'Times New Roman', serif`.
- Dual base-path compatibility: `VITE_BASE_PATH='/damcuoingiet/'` (GitHub Pages) and `/` (VPS/local preview).
- Placeholder labels remain intuitive (`"Bỏ ảnh cưới của bạn vào"`, `"Bỏ ảnh của bạn vào"`, `"Bỏ mã QR của bạn vào"`) when optional media `src` / `qrSrc` are absent.
- Native `<dialog>` top-layer transitions use `closeTopLayerDialog` and `setupDialogFallbacks` from `src/ui/lightbox.ts`.

---

### Task 1: Remove Unused Bird, Floral, Envelope & Petal Files

**Files:**
- Delete: `src/assets/white-doves.png`, `src/assets/dove-left.png`, `src/assets/dove-right.png`, `src/assets/dove-soaring.png`, `src/assets/peony-arch.png`, `src/assets/floral-corner.png`, `src/assets/petal-1.png`, `src/assets/petal-2.png`, `src/assets/petal-3.png`, `src/assets/wax-seal.svg`
- Delete: `src/motion/petal-engine.ts`, `src/ui/envelope-stage.ts`, `src/ui/wedding-gate.ts`, `src/styles/envelope.css`
- Delete: `tests/petal-engine.test.ts`, `tests/wedding-gate.test.ts`

- [ ] **Step 1: Delete obsolete assets, legacy stage/petal modules, and legacy unit tests cleanly**
- [ ] **Step 2: Commit file cleanup (or stage alongside new config replacement in Task 3 so TypeScript builds cleanly)**

---

### Task 2: Pure Countdown Module (`src/core/countdown.ts`)

**Files:**
- Create: `src/core/countdown.ts`
- Test: `tests/countdown.test.ts`

**Interfaces:**
- Produces: `CountdownSnapshot`, `computeCountdown(targetIsoDate: string, nowMs?: number): CountdownSnapshot`

- [ ] **Step 1: Write failing tests in `tests/countdown.test.ts`**

```typescript
import { describe, expect, it } from 'vitest';
import { computeCountdown } from '../src/core/countdown';

describe('computeCountdown', () => {
  it('computes days remaining and clock breakdown for an upcoming wedding timestamp', () => {
    const target = '2027-01-17T10:30:00+07:00';
    const now = new Date('2027-01-01T17:30:00+07:00').getTime();

    const snap = computeCountdown(target, now);
    expect(snap.status).toBe('upcoming');
    expect(snap.days).toBe(15);
    expect(snap.hours).toBe(17);
    expect(snap.minutes).toBe(0);
    expect(snap.seconds).toBe(0);
  });

  it('reports today when within 24h before ceremony start or on exact same calendar day', () => {
    const target = '2027-01-17T10:30:00+07:00';
    const sameDayMorning = new Date('2027-01-17T08:00:00+07:00').getTime();

    const snap = computeCountdown(target, sameDayMorning);
    expect(snap.status).toBe('upcoming');
    expect(snap.days).toBe(0);
    expect(snap.hours).toBe(2);
    expect(snap.minutes).toBe(30);
  });

  it('clamps passed dates cleanly to zero with status passed', () => {
    const target = '2027-01-17T10:30:00+07:00';
    const after = new Date('2027-01-18T12:00:00+07:00').getTime();

    const snap = computeCountdown(target, after);
    expect(snap.status).toBe('passed');
    expect(snap.days).toBe(0);
    expect(snap.hours).toBe(0);
    expect(snap.minutes).toBe(0);
    expect(snap.seconds).toBe(0);
  });
});
```

- [ ] **Step 2: Run `npm test -- tests/countdown.test.ts` and watch FAIL**
- [ ] **Step 3: Implement `src/core/countdown.ts` and verify tests PASS**

---

### Task 3: Minimalist `wedding.config.ts` Schema & Contract Tests

**Files:**
- Modify: `src/config/wedding.config.ts`
- Modify: `tests/wedding-config.test.ts`

**Interfaces:**
- Produces: `WeddingPhoto`, `PartyEvent`, `GiftAccount`, `WeddingConfig`, `DEFAULT_PHOTO_PLACEHOLDER`, `DEFAULT_PORTRAIT_PLACEHOLDER`, `DEFAULT_QR_PLACEHOLDER`, `weddingConfig`

- [ ] **Step 1: Update `tests/wedding-config.test.ts` to enforce the minimalist bird-free/flower-free schema**
- [ ] **Step 2: Run `npm test -- tests/wedding-config.test.ts` and watch FAIL**
- [ ] **Step 3: Implement `src/config/wedding.config.ts` with couple portraits, ceremony schedule fields, partyEvents, giftAccounts, and gallery placeholders, then confirm PASS**

---

### Task 4: Circular Moon-Gate Cover Component (`src/ui/moon-gate-cover.ts`)

**Files:**
- Create: `src/ui/moon-gate-cover.ts`
- Test: `tests/moon-gate.test.ts`

**Interfaces:**
- Consumes: `WeddingConfig`, `EnvelopeStateMachine`
- Produces: `MoonGateCoverController`, `createMoonGateCover(options)`

- [ ] **Step 1: Write failing tests in `tests/moon-gate.test.ts` verifying cover label, curved couple/date text, `?guest=` headline, trigger click (`opening` -> `open`), reduced motion immediate complete, `reset()`, and zero bird/flower/petal nodes**
- [ ] **Step 2: Run `npm test -- tests/moon-gate.test.ts` and watch FAIL**
- [ ] **Step 3: Implement `src/ui/moon-gate-cover.ts` using SVG `<textPath>` arcs + unique gradient/path IDs, clean DOM manipulation, and accessible trigger button; verify PASS**

---

### Task 5: Gift QR Dialog & Countdown Footer Band (`src/ui/gift-dialog.ts`, `src/ui/countdown-band.ts`)

**Files:**
- Create: `src/ui/gift-dialog.ts`
- Create: `src/ui/countdown-band.ts`
- Test: `tests/gift-dialog.test.ts`

**Interfaces:**
- Consumes: `GiftAccount`, `computeCountdown`, `closeTopLayerDialog`, `setupDialogFallbacks`
- Produces: `createGiftDialog(accounts)`, `createCountdownBand({ targetIsoDate, coupleDisplay, closingBlessing, guestActionButton })`

- [ ] **Step 1: Write failing tests in `tests/gift-dialog.test.ts` verifying `<dialog>` modal opens, displays groom/bride bank details & QR placeholders (`qrSrc` support included), copies account number to clipboard with live status confirmation + fallback, and closes via button**
- [ ] **Step 2: Run `npm test -- tests/gift-dialog.test.ts` and watch FAIL**
- [ ] **Step 3: Implement `src/ui/gift-dialog.ts` and `src/ui/countdown-band.ts` cleanly; verify PASS**

---

### Task 6: Minimalist Invitation Sheet & `main.ts` Assembly

**Files:**
- Modify: `src/ui/invitation-view.ts`
- Modify: `src/main.ts`
- Modify: `index.html`
- Test: `tests/minimalist-invitation.test.ts`

- [ ] **Step 1: Write failing tests in `tests/minimalist-invitation.test.ts` asserting exact section cadence (`Cô Dâu & Chú Rể`, `Hai Bên Gia Đình`, `Trân Trọng Kính Mời`, `Album Cưới`, `Tiệc Nhà Trai`, `Tiệc Nhà Gái`, `Mừng Cưới`, `Đếm Ngược Ngày Chung Đôi`), `aria-hidden` narrative guide thread, Lightbox click opening, Gift modal trigger, Guest URL update, and zero bird/flower/petal DOM elements**
- [ ] **Step 2: Run `npm test -- tests/minimalist-invitation.test.ts` and watch FAIL**
- [ ] **Step 3: Refactor `src/ui/invitation-view.ts`, simplify `src/main.ts`, and update `index.html` favicon to clean minimalist emblem; verify ALL unit tests PASS**

---

### Task 7: Minimalist `thiepmoionl` Visual Styling (`tokens.css`, `base.css`, `moon-gate.css`, `invitation.css`)

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/invitation.css`
- Create: `src/styles/moon-gate.css`

- [ ] **Step 1: Apply `#ECE5D5` outer canvas, `#FAF6EE` card sheet, `#23463A` forest sage, `#B8954F` bronze gold, `#9B5B4E` terracotta overlines, single `Lora` font, left vertical thread, double-bordered cards with corner geometric brackets, collage gallery, Gift dialog, and full-bleed dark forest countdown footer**
- [ ] **Step 2: Run full `npm test` + dual builds (`VITE_BASE_PATH='/damcuoingiet/' npm run build` and `npm run build`)**

---

### Task 8: Real Browser Verification, Git Commit & Demo Push

- [ ] **Step 1: Inspect live `http://localhost:4173/?guest=Gia+%C4%91%C3%ACnh+Anh+Nam` in real Chromium via `browser` subagent at Desktop `1440x900` & Mobile `390x844` (cover, opened sections top-to-bottom, Gift modal copy, Lightbox modal, zero failed network/console requests, zero horizontal overflow)**
- [ ] **Step 2: Review rendered screenshots directly via `read_file` and fix any visual spacing issues**
- [ ] **Step 3: Commit cleanly and push `origin main` so GitHub Actions deploys automatically to `https://huysadboizdev.github.io/damcuoingiet/` (verify live Actions + live page if enabled!)**
