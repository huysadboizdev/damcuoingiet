import { describe, expect, it } from 'vitest';
import { weddingConfig } from '../src/config/wedding.config';

describe('weddingConfig contract', () => {
  it('provides non-empty Vietnamese couple, parents, date, and venue metadata', () => {
    expect(weddingConfig.groom.fullName.trim().length).toBeGreaterThan(0);
    expect(weddingConfig.bride.fullName.trim().length).toBeGreaterThan(0);
    expect(weddingConfig.groomFamily.parents.length).toBe(2);
    expect(weddingConfig.brideFamily.parents.length).toBe(2);
    expect(weddingConfig.ceremony.solarDate.trim().length).toBeGreaterThan(0);
    expect(weddingConfig.ceremony.lunarDate.trim().length).toBeGreaterThan(0);
    expect(weddingConfig.venue.mapsUrl.startsWith('https://')).toBe(true);
  });

  it('provides real photographic floral, dove, petal sprite assets and photo placeholder slots', () => {
    expect(weddingConfig.assets.heroPortrait.src).toBeUndefined();
    expect(weddingConfig.assets.heroPortrait.placeholderLabel).toBe('Bỏ ảnh cưới của bạn vào');
    expect(weddingConfig.assets.peonyArch.src.endsWith('.png')).toBe(true);
    expect(weddingConfig.assets.floralCorner.src.endsWith('.png')).toBe(true);
    expect(weddingConfig.assets.whiteDoves.src.endsWith('.png')).toBe(true);
    expect(weddingConfig.assets.doveLeft.src.endsWith('.png')).toBe(true);
    expect(weddingConfig.assets.doveRight.src.endsWith('.png')).toBe(true);
    expect(weddingConfig.assets.doveSoaring.src.endsWith('.png')).toBe(true);
    expect(weddingConfig.assets.waxSeal.src.length).toBeGreaterThan(0);
    expect(weddingConfig.assets.petalSprites.length).toBe(3);

    expect(weddingConfig.gallery.length).toBeGreaterThanOrEqual(4);
    for (const photo of weddingConfig.gallery) {
      expect(photo.src).toBeUndefined();
      expect(photo.placeholderLabel).toBe('Bỏ ảnh cưới của bạn vào');
      expect(photo.alt.trim().length).toBeGreaterThan(0);
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
    }
  });
});
