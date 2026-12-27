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

  it('provides a hero portrait and at least 4 gallery photos with explicit dimensions and alt text', () => {
    expect(weddingConfig.assets.heroPortrait.src.length).toBeGreaterThan(0);
    expect(weddingConfig.assets.peonyArch.src.length).toBeGreaterThan(0);
    expect(weddingConfig.assets.whiteDoves.src.length).toBeGreaterThan(0);
    expect(weddingConfig.assets.waxSeal.src.length).toBeGreaterThan(0);

    expect(weddingConfig.gallery.length).toBeGreaterThanOrEqual(4);
    for (const photo of weddingConfig.gallery) {
      expect(photo.src.length).toBeGreaterThan(0);
      expect(photo.alt.trim().length).toBeGreaterThan(0);
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
    }
  });
});
