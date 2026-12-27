// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { weddingConfig } from '../src/config/wedding.config';
import { createInvitationView } from '../src/ui/invitation-view';

describe('wedding gate photo frames', () => {
  it('renders the hero portrait slot as an accessible decorative wedding gate', () => {
    const view = createInvitationView(weddingConfig, 'Gia đình Anh Nam');
    const heroGate = view.element.querySelector('.hero__wedding-gate');

    expect(heroGate).not.toBeNull();
    expect(heroGate?.querySelector('.hero__portrait-placeholder')?.textContent).toContain(
      'Bỏ ảnh cưới của bạn vào'
    );

    const backdrop = heroGate?.querySelector('.wedding-gate__backdrop');
    expect(backdrop).not.toBeNull();
    expect(backdrop?.getAttribute('aria-hidden')).toBe('true');

    const florals = heroGate?.querySelectorAll<HTMLImageElement>('.wedding-gate__floral') ?? [];
    expect(florals.length).toBeGreaterThanOrEqual(2);
    for (const floral of florals) {
      expect(floral.getAttribute('alt')).toBe('');
      expect(floral.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('preserves real wedding photo inside the hero gate window when src is provided', () => {
    const customConfig = {
      ...weddingConfig,
      assets: {
        ...weddingConfig.assets,
        heroPortrait: {
          ...weddingConfig.assets.heroPortrait,
          src: '/assets/couple-hero.jpg',
          alt: 'Ảnh cưới đôi uyên ương dưới cổng hoa',
        },
      },
    };

    const view = createInvitationView(customConfig, 'Quý Khách');
    const img = view.element.querySelector<HTMLImageElement>(
      '.hero__wedding-gate .hero__portrait-img'
    );

    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('/assets/couple-hero.jpg');
    expect(img?.getAttribute('fetchpriority')).toBe('high');
    expect(view.element.querySelector('.hero__wedding-gate .wedding-gate__backdrop')).not.toBeNull();
  });

  it('renders synchronized mini wedding gates on gallery items and keeps lightbox clickable', () => {
    const view = createInvitationView(weddingConfig, 'Quý Khách');
    const items = view.element.querySelectorAll('.gallery-item');
    expect(items.length).toBe(weddingConfig.gallery.length);

    items.forEach((item) => {
      const gate = item.querySelector('.wedding-gate--gallery');
      const btn = item.querySelector<HTMLButtonElement>('.gallery-item__btn');
      const caption = item.querySelector('figcaption.gallery-item__caption');

      expect(gate).not.toBeNull();
      expect(btn).not.toBeNull();
      expect(caption).not.toBeNull();

      // Button remains valid interactive trigger with accessible name matching caption
      expect(btn?.getAttribute('aria-label')).toContain(caption?.textContent ?? '');

      const florals = gate?.querySelectorAll<HTMLImageElement>('.wedding-gate__floral') ?? [];
      expect(florals.length).toBeGreaterThanOrEqual(1);
      for (const floral of florals) {
        expect(floral.getAttribute('alt')).toBe('');
        expect(floral.getAttribute('aria-hidden')).toBe('true');
      }
    });

    // Verify clicking the third gallery card opens the native dialog lightbox at index 2
    const lightbox = view.element.querySelector<HTMLDialogElement>('dialog.photo-lightbox');
    expect(lightbox).not.toBeNull();
    if (lightbox) {
      lightbox.showModal = vi.fn(() => lightbox.setAttribute('open', ''));
    }

    const thirdBtn = items[2].querySelector<HTMLButtonElement>('.gallery-item__btn');
    thirdBtn?.click();

    expect(lightbox?.open).toBe(true);
    expect(lightbox?.querySelector('.photo-lightbox__counter')?.textContent).toBe('3 / 4');
  });

  it('generates unique SVG gradient IDs across hero and gallery wedding gates', () => {
    const view = createInvitationView(weddingConfig, 'Quý Khách');
    const ids = Array.from(
      view.element.querySelectorAll('.wedding-gate svg [id]')
    ).map((el) => el.id);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
