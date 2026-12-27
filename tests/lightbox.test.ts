// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createPhotoLightbox } from '../src/ui/lightbox';
import { weddingConfig } from '../src/config/wedding.config';

describe('createPhotoLightbox', () => {
  it('opens on selected photo, navigates next, and closes when clicking the close button', async () => {
    const lightbox = createPhotoLightbox(weddingConfig.gallery);
    document.body.append(lightbox.element);

    // jsdom lacks native HTMLDialogElement.prototype.showModal / close by default
    lightbox.element.showModal = vi.fn(() => {
      lightbox.element.setAttribute('open', '');
    });
    lightbox.element.close = vi.fn(() => {
      lightbox.element.removeAttribute('open');
      lightbox.element.dispatchEvent(new Event('close'));
    });

    lightbox.openAt(0);
    expect(lightbox.element.open).toBe(true);
    expect(lightbox.element.querySelector('.photo-lightbox__counter')?.textContent).toBe('1 / 4');

    const img = lightbox.element.querySelector<HTMLImageElement>('.photo-lightbox__img');
    const placeholder = lightbox.element.querySelector<HTMLElement>('.photo-lightbox__placeholder');
    expect(img?.hidden).toBe(true);
    expect(placeholder?.hidden).toBe(false);
    expect(placeholder?.textContent).toContain('Bỏ ảnh cưới của bạn vào');

    const nextBtn = lightbox.element.querySelector<HTMLButtonElement>('.photo-lightbox__nav--next');
    nextBtn?.click();
    expect(lightbox.element.querySelector('.photo-lightbox__counter')?.textContent).toBe('2 / 4');

    const closeBtn = lightbox.element.querySelector<HTMLButtonElement>('.photo-lightbox__close');
    expect(closeBtn).not.toBeNull();
    closeBtn?.click();

    await vi.waitFor(() => {
      expect(lightbox.element.open).toBe(false);
    });

    lightbox.element.remove();
  });

  it('renders the image and hides the placeholder when a photo src is provided', () => {
    const lightbox = createPhotoLightbox([
      {
        id: 'real-photo',
        src: '/assets/my-wedding.jpg',
        alt: 'Ảnh cưới thật',
        caption: 'Ảnh cưới của chúng tôi',
        width: 800,
        height: 1000,
      },
    ]);
    document.body.append(lightbox.element);
    lightbox.element.showModal = vi.fn(() => lightbox.element.setAttribute('open', ''));

    lightbox.openAt(0);
    const img = lightbox.element.querySelector<HTMLImageElement>('.photo-lightbox__img');
    const placeholder = lightbox.element.querySelector<HTMLElement>('.photo-lightbox__placeholder');

    expect(img?.hidden).toBe(false);
    expect(img?.getAttribute('src')).toBe('/assets/my-wedding.jpg');
    expect(placeholder?.hidden).toBe(true);

    lightbox.element.remove();
  });
});
