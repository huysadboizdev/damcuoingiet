import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PHOTO_PLACEHOLDER,
  DEFAULT_PORTRAIT_PLACEHOLDER,
  DEFAULT_QR_PLACEHOLDER,
  weddingConfig,
} from '../src/config/wedding.config';

describe('weddingConfig minimalist thiepmoionl contract', () => {
  it('provides complete Vietnamese couple, parents, ceremony date, and party venue metadata', () => {
    expect(weddingConfig.groom.fullName.trim().length).toBeGreaterThan(0);
    expect(weddingConfig.bride.fullName.trim().length).toBeGreaterThan(0);
    expect(weddingConfig.groomFamily.parents.length).toBe(2);
    expect(weddingConfig.brideFamily.parents.length).toBe(2);

    expect(weddingConfig.ceremony.dayNumber).toBe('17');
    expect(weddingConfig.ceremony.monthLabel).toContain('01');
    expect(weddingConfig.ceremony.year).toBe('2027');
    expect(Number.isNaN(Date.parse(weddingConfig.ceremony.isoDate))).toBe(false);

    expect(weddingConfig.partyEvents.length).toBeGreaterThanOrEqual(2);
    for (const party of weddingConfig.partyEvents) {
      expect(party.heading.trim().length).toBeGreaterThan(0);
      expect(party.venueName.trim().length).toBeGreaterThan(0);
      expect(party.mapsUrl.startsWith('https://')).toBe(true);
    }
  });

  it('uses clean placeholder photo and QR slots with zero bird or floral assets', () => {
    const assetKeys = Object.keys(weddingConfig.assets);
    expect(assetKeys).toEqual(['coverPortrait', 'groomPortrait', 'bridePortrait']);
    expect(weddingConfig.assets.coverPortrait.src).toBeUndefined();
    expect(weddingConfig.assets.coverPortrait.placeholderLabel).toBe(DEFAULT_PHOTO_PLACEHOLDER);
    expect(weddingConfig.assets.groomPortrait.src).toBeUndefined();
    expect(weddingConfig.assets.groomPortrait.placeholderLabel).toBe(DEFAULT_PORTRAIT_PLACEHOLDER);
    expect(weddingConfig.assets.bridePortrait.src).toBeUndefined();
    expect(weddingConfig.assets.bridePortrait.placeholderLabel).toBe(DEFAULT_PORTRAIT_PLACEHOLDER);

    expect(weddingConfig.gallery.length).toBeGreaterThanOrEqual(4);
    for (const photo of weddingConfig.gallery) {
      expect(photo.src).toBeUndefined();
      expect(photo.placeholderLabel).toBe(DEFAULT_PHOTO_PLACEHOLDER);
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
    }

    expect(weddingConfig.giftAccounts.length).toBe(2);
    for (const account of weddingConfig.giftAccounts) {
      expect(account.bankName.trim().length).toBeGreaterThan(0);
      expect(account.accountNumber.trim().length).toBeGreaterThan(0);
      expect(account.qrSrc).toBeUndefined();
      expect(account.qrPlaceholderLabel).toBe(DEFAULT_QR_PLACEHOLDER);
    }
  });
});
