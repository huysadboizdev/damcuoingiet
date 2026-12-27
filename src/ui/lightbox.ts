import { DEFAULT_PHOTO_PLACEHOLDER, type WeddingPhoto } from '../config/wedding.config';

let supportsDisplayTransitionCache: boolean | undefined;

/**
 * Probes whether the browser genuinely transitions `display: block -> none` with `allow-discrete`.
 * Matches Modern Web Guidance (`animate-to-from-top-layer`) to catch Firefox 129+ partial support.
 */
function canTransitionDisplay(): boolean {
  if (supportsDisplayTransitionCache !== undefined) {
    return supportsDisplayTransitionCache;
  }
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
}

export function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

/**
 * Closes a modal `<dialog>` with smooth exit animation even in browsers lacking `overlay`
 * or discrete `display` transition support (Safari & Firefox fallback).
 */
export async function closeTopLayerDialog(dialog: HTMLDialogElement): Promise<void> {
  if (!dialog.open) {
    return;
  }
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    void dialog.offsetWidth;
    const animations =
      typeof dialog.getAnimations === 'function' ? dialog.getAnimations({ subtree: true }) : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((anim) => anim.finished)),
        new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) {
      return;
    }
    dialog.removeAttribute('data-closing');
  }

  dialog.close();
}

/**
 * Installs Safari light-dismiss fallback (`closedby="any"`) and smooth cancel interception.
 */
export function setupDialogFallbacks(dialog: HTMLDialogElement): void {
  dialog.addEventListener('cancel', (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      void closeTopLayerDialog(dialog);
    }
  });

  dialog.addEventListener('close', () => {
    dialog.removeAttribute('data-closing');
    dialog.returnValue = '';
  });

  if (!('closedBy' in HTMLDialogElement.prototype) && dialog.getAttribute('closedby') === 'any') {
    const isOutside = (event: PointerEvent): boolean => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutside(event);
    });
    dialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutside(event)) {
        void closeTopLayerDialog(dialog);
      }
      pressedOutside = false;
    });
  }
}

export interface PhotoLightbox {
  element: HTMLDialogElement;
  openAt: (index: number) => void;
}

/**
 * Creates a native modal `<dialog>` photo lightbox following Modern Web Guidance.
 */
export function createPhotoLightbox(photos: WeddingPhoto[]): PhotoLightbox {
  const dialog = document.createElement('dialog');
  dialog.className = 'photo-lightbox';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'lightbox-title');

  const frame = document.createElement('div');
  frame.className = 'photo-lightbox__frame';

  const header = document.createElement('div');
  header.className = 'photo-lightbox__header';

  const title = document.createElement('h2');
  title.id = 'lightbox-title';
  title.className = 'photo-lightbox__title';

  const counter = document.createElement('span');
  counter.className = 'photo-lightbox__counter';

  const closeForm = document.createElement('form');
  closeForm.method = 'dialog';
  closeForm.className = 'photo-lightbox__close-form';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'submit';
  closeBtn.value = 'close';
  closeBtn.className = 'photo-lightbox__close';
  closeBtn.setAttribute('aria-label', 'Đóng hộp thoại xem ảnh');
  closeBtn.setAttribute('autofocus', '');
  closeBtn.textContent = '✕';
  closeForm.append(closeBtn);

  header.append(title, counter, closeForm);

  const stage = document.createElement('div');
  stage.className = 'photo-lightbox__stage';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'photo-lightbox__nav photo-lightbox__nav--prev';
  prevBtn.setAttribute('aria-label', 'Ảnh trước');
  prevBtn.textContent = '‹';

  const img = document.createElement('img');
  img.className = 'photo-lightbox__img';
  img.decoding = 'async';

  const placeholder = document.createElement('div');
  placeholder.className = 'photo-lightbox__placeholder';
  const placeholderIcon = document.createElement('span');
  placeholderIcon.className = 'photo-placeholder__icon';
  placeholderIcon.setAttribute('aria-hidden', 'true');
  placeholderIcon.textContent = '✿';
  const placeholderLabel = document.createElement('span');
  placeholderLabel.className = 'photo-placeholder__label';
  placeholder.append(placeholderIcon, placeholderLabel);

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'photo-lightbox__nav photo-lightbox__nav--next';
  nextBtn.setAttribute('aria-label', 'Ảnh tiếp theo');
  nextBtn.textContent = '›';

  stage.append(prevBtn, img, placeholder, nextBtn);

  const caption = document.createElement('p');
  caption.className = 'photo-lightbox__caption';

  frame.append(header, stage, caption);
  dialog.append(frame);

  let activeIndex = 0;

  const renderPhoto = (index: number): void => {
    if (photos.length === 0) {
      return;
    }
    activeIndex = (index + photos.length) % photos.length;
    const item = photos[activeIndex];
    if (item.src) {
      img.src = item.src;
      img.alt = item.alt;
      img.width = item.width;
      img.height = item.height;
      img.hidden = false;
      placeholder.hidden = true;
    } else {
      img.removeAttribute('src');
      img.alt = '';
      img.hidden = true;
      placeholderLabel.textContent = item.placeholderLabel || DEFAULT_PHOTO_PLACEHOLDER;
      placeholder.hidden = false;
    }
    title.textContent = 'Album Ảnh Cưới';
    caption.textContent = item.caption;
    counter.textContent = `${activeIndex + 1} / ${photos.length}`;
  };

  closeForm.addEventListener('submit', (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      void closeTopLayerDialog(dialog);
    } else if (dialog.open) {
      // Also explicitly invoke dialog.close() for environments without native form[method=dialog] (e.g. jsdom)
      event.preventDefault();
      dialog.close();
    }
  });

  prevBtn.addEventListener('click', () => {
    renderPhoto(activeIndex - 1);
  });

  nextBtn.addEventListener('click', () => {
    renderPhoto(activeIndex + 1);
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderPhoto(activeIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderPhoto(activeIndex + 1);
    }
  });

  setupDialogFallbacks(dialog);

  return {
    element: dialog,
    openAt: (index: number) => {
      renderPhoto(index);
      if (!dialog.open) {
        dialog.showModal();
      }
    },
  };
}
