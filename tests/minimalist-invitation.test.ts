// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { weddingConfig } from '../src/config/wedding.config';
import { createInvitationView } from '../src/ui/invitation-view';

describe('createInvitationView minimalist layout', () => {
  it('renders formal thiepmoionl sections in order with zero birds or flowers', () => {
    const view = createInvitationView(weddingConfig, 'Gia đình Anh Minh');

    const thread = view.element.querySelector('.sheet__thread');
    expect(thread).not.toBeNull();
    expect(thread?.getAttribute('aria-hidden')).toBe('true');

    const headings = Array.from(view.element.querySelectorAll('.framed-heading__title')).map((el) =>
      el.textContent?.trim()
    );
    expect(headings).toEqual([
      'Cô Dâu & Chú Rể',
      'Hai Bên Gia Đình',
      'Trân Trọng Kính Mời',
      'Album Cưới',
      'Tiệc Nhà Trai',
      'Tiệc Nhà Gái',
      'Mừng Cưới',
      'Đếm Ngược Ngày Chung Đôi',
    ]);

    const fullText = view.element.textContent ?? '';
    expect(fullText).toContain('Gia đình Anh Minh');
    expect(fullText).toContain('Trân trọng cảm ơn');
    expect(fullText).not.toContain('✿');
    expect(view.element.querySelector('.wedding-gate')).toBeNull();
    expect(view.element.querySelector('.hero__doves')).toBeNull();
    expect(view.element.querySelector('.hero__arch')).toBeNull();
    expect(view.element.querySelector('.invitation__corner')).toBeNull();

    view.destroy();
  });

  it('wires photo gallery lightbox, gift dialog, and guest link modal cleanly', () => {
    const view = createInvitationView(weddingConfig, 'Quý Khách');
    document.body.append(view.element);

    const photoLightbox = view.element.querySelector<HTMLDialogElement>('dialog.photo-lightbox');
    const giftDialog = view.element.querySelector<HTMLDialogElement>('dialog.gift-dialog');
    const hostDialog = view.element.querySelector<HTMLDialogElement>('dialog.host-link-dialog');

    expect(photoLightbox).not.toBeNull();
    expect(giftDialog).not.toBeNull();
    expect(hostDialog).not.toBeNull();

    if (photoLightbox) {
      photoLightbox.showModal = vi.fn(() => photoLightbox.setAttribute('open', ''));
    }
    if (giftDialog) {
      giftDialog.showModal = vi.fn(() => giftDialog.setAttribute('open', ''));
    }
    if (hostDialog) {
      hostDialog.showModal = vi.fn(() => hostDialog.setAttribute('open', ''));
    }

    const galleryBtns = view.element.querySelectorAll<HTMLButtonElement>('.gallery-item__btn');
    expect(galleryBtns.length).toBe(weddingConfig.gallery.length);
    galleryBtns[1]?.click();
    expect(photoLightbox?.open).toBe(true);
    expect(photoLightbox?.querySelector('.photo-lightbox__counter')?.textContent).toBe('2 / 4');

    const giftBtn = view.element.querySelector<HTMLButtonElement>('.gift-section__cta');
    giftBtn?.click();
    expect(giftDialog?.open).toBe(true);

    view.setGuestName('Bạn Thân Hưng');
    expect(view.element.textContent).toContain('Bạn Thân Hưng');

    view.destroy();
    view.element.remove();
  });
});
