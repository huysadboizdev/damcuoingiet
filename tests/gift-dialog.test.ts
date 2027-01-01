// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_QR_PLACEHOLDER, weddingConfig } from '../src/config/wedding.config';
import { createGiftDialog } from '../src/ui/gift-dialog';

describe('createGiftDialog', () => {
  it('opens modal with groom and bride transfer accounts and QR placeholder slots', async () => {
    const giftDialog = createGiftDialog(weddingConfig.giftAccounts);
    document.body.append(giftDialog.dialog);

    giftDialog.dialog.showModal = vi.fn(() => {
      giftDialog.dialog.setAttribute('open', '');
    });
    giftDialog.dialog.close = vi.fn(() => {
      giftDialog.dialog.removeAttribute('open');
      giftDialog.dialog.dispatchEvent(new Event('close'));
    });

    giftDialog.openModal();
    expect(giftDialog.dialog.open).toBe(true);

    const text = giftDialog.dialog.textContent ?? '';
    expect(text).toContain('Mừng Cưới');
    expect(text).toContain('Vietcombank');
    expect(text).toContain('0011009988776');
    expect(text).toContain('NGUYEN MINH QUAN');
    expect(text).toContain('Techcombank');
    expect(text).toContain('1903888999001');
    expect(text).toContain('TRAN THAO VY');
    expect(text).toContain(DEFAULT_QR_PLACEHOLDER);

    const closeBtn = giftDialog.dialog.querySelector<HTMLButtonElement>('.gift-dialog__close');
    closeBtn?.click();
    await vi.waitFor(() => {
      expect(giftDialog.dialog.open).toBe(false);
    });

    giftDialog.dialog.remove();
  });

  it('copies account number to clipboard with accessible status and falls back cleanly', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const giftDialog = createGiftDialog([
      {
        ...weddingConfig.giftAccounts[0],
        qrSrc: '/assets/qr-groom.png',
      },
    ]);
    document.body.append(giftDialog.dialog);
    giftDialog.dialog.showModal = vi.fn(() => giftDialog.dialog.setAttribute('open', ''));

    const qrImg = giftDialog.dialog.querySelector<HTMLImageElement>('.gift-card__qr-img');
    expect(qrImg?.getAttribute('src')).toBe('/assets/qr-groom.png');

    const copyBtn = giftDialog.dialog.querySelector<HTMLButtonElement>('.gift-card__copy');
    copyBtn?.click();

    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('0011009988776');
      expect(giftDialog.dialog.querySelector('.gift-dialog__status')?.textContent).toContain(
        'Đã sao chép'
      );
    });

    // Simulate missing clipboard support gracefully
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
    copyBtn?.click();
    await vi.waitFor(() => {
      expect(giftDialog.dialog.querySelector('.gift-dialog__status')?.textContent).toContain(
        '0011009988776'
      );
    });

    giftDialog.dialog.remove();
  });
});
