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
});
