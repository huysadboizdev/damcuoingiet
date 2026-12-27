import {
  DEFAULT_PHOTO_PLACEHOLDER,
  type FamilyInfo,
  type WeddingConfig,
} from '../config/wedding.config';
import { buildGuestInviteUrl } from '../core/guest';
import { closeTopLayerDialog, createPhotoLightbox, setupDialogFallbacks } from './lightbox';
import { createWeddingGate } from './wedding-gate';

function createPhotoPlaceholder(label: string, variantClass: string): HTMLSpanElement {
  const box = document.createElement('span');
  box.className = `photo-placeholder ${variantClass}`;

  const icon = document.createElement('span');
  icon.className = 'photo-placeholder__icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '✿';

  const text = document.createElement('span');
  text.className = 'photo-placeholder__label';
  text.textContent = label;

  box.append(icon, text);
  return box;
}

export interface InvitationViewController {
  element: HTMLElement;
  focusHeading: () => void;
  setGuestName: (name: string) => void;
}

function createDivider(symbol = '❦'): HTMLDivElement {
  const divider = document.createElement('div');
  divider.className = 'floral-divider';
  divider.setAttribute('aria-hidden', 'true');

  const mark = document.createElement('span');
  mark.className = 'floral-divider__mark';
  mark.textContent = symbol;
  divider.append(mark);
  return divider;
}

function createSectionHeading(eyebrow: string, title: string): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'section-heading';
  wrapper.setAttribute('data-reveal', '');

  const eyebrowEl = document.createElement('p');
  eyebrowEl.className = 'section-heading__eyebrow';
  eyebrowEl.textContent = eyebrow;

  const titleEl = document.createElement('h2');
  titleEl.className = 'section-heading__title';
  titleEl.textContent = title;

  wrapper.append(eyebrowEl, titleEl);
  return wrapper;
}

function createFamilyCard(
  family: FamilyInfo,
  childOrder: string,
  childFullName: string
): HTMLElement {
  const card = document.createElement('article');
  card.className = 'family-card';

  const side = document.createElement('p');
  side.className = 'family-card__side';
  side.textContent = family.sideTitle;

  const p1 = document.createElement('p');
  p1.className = 'family-card__parent';
  p1.textContent = family.parents[0];

  const p2 = document.createElement('p');
  p2.className = 'family-card__parent';
  p2.textContent = family.parents[1];

  const residence = document.createElement('p');
  residence.className = 'family-card__residence';
  residence.textContent = family.residence;

  const child = document.createElement('p');
  child.className = 'family-card__child';
  child.textContent = `${childOrder}: ${childFullName}`;

  card.append(side, p1, p2, residence, child);
  return card;
}

function createHostLinkDialog(initialGuest: string): {
  dialog: HTMLDialogElement;
  openModal: () => void;
} {
  const dialog = document.createElement('dialog');
  dialog.className = 'host-link-dialog';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'host-link-title');

  const body = document.createElement('div');
  body.className = 'host-link-dialog__body';

  const top = document.createElement('div');
  top.className = 'host-link-dialog__top';

  const title = document.createElement('h2');
  title.id = 'host-link-title';
  title.className = 'host-link-dialog__title';
  title.textContent = 'Tạo Link Mời Cá Nhân Hóa';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'host-link-dialog__close';
  closeBtn.setAttribute('aria-label', 'Đóng hộp thoại tạo link');
  closeBtn.textContent = '✕';

  top.append(title, closeBtn);

  const desc = document.createElement('p');
  desc.className = 'host-link-dialog__desc';
  desc.textContent =
    'Nhập tên khách mời hoặc gia đình để tạo đường dẫn riêng. Khi gửi link qua Zalo hoặc Messenger, tên khách sẽ tự hiện trang trọng trên phong bì và thiệp mời.';

  const label = document.createElement('label');
  label.className = 'host-link-dialog__label';
  label.textContent = 'Tên hiển thị trên thiệp';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'host-link-dialog__input';
  input.maxLength = 60;
  input.placeholder = 'Ví dụ: Gia đình Anh Nam';
  input.value = initialGuest === 'Quý Khách' ? '' : initialGuest;
  input.setAttribute('autofocus', '');
  label.append(input);

  const preview = document.createElement('div');
  preview.className = 'host-link-dialog__preview';

  const actions = document.createElement('div');
  actions.className = 'host-link-dialog__actions';

  const status = document.createElement('p');
  status.className = 'host-link-dialog__status';
  status.setAttribute('aria-live', 'polite');

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn-champagne';
  copyBtn.textContent = 'Sao chép đường dẫn';

  actions.append(status, copyBtn);
  body.append(top, desc, label, preview, actions);
  dialog.append(body);

  const updatePreview = (): string => {
    const generated = buildGuestInviteUrl(window.location.href, input.value);
    preview.textContent = generated;
    return generated;
  };

  input.addEventListener('input', () => {
    status.textContent = '';
    updatePreview();
  });

  copyBtn.addEventListener('click', async () => {
    const url = updatePreview();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        status.textContent = 'Đã sao chép đường dẫn mời!';
      } else {
        status.textContent = 'Vui lòng bôi đen và sao chép link ở trên.';
      }
    } catch {
      status.textContent = 'Không thể tự động chép; hãy chọn link ở trên.';
    }
  });

  closeBtn.addEventListener('click', () => {
    void closeTopLayerDialog(dialog);
  });

  setupDialogFallbacks(dialog);

  return {
    dialog,
    openModal: () => {
      status.textContent = '';
      updatePreview();
      if (!dialog.open) {
        dialog.showModal();
      }
    },
  };
}

/**
 * Renders the main royal floral wedding invitation view, gallery lightbox, and host link modal.
 */
export function createInvitationView(
  config: WeddingConfig,
  guestName: string
): InvitationViewController {
  const main = document.createElement('main');
  main.className = 'invitation';

  const sheet = document.createElement('article');
  sheet.className = 'invitation__sheet';

  /* --- 1. HERO SECTION --- */
  const hero = document.createElement('header');
  hero.className = 'hero';

  const archImg = document.createElement('img');
  archImg.className = 'hero__arch';
  archImg.src = config.assets.peonyArch.src;
  archImg.alt = config.assets.peonyArch.alt;
  archImg.width = config.assets.peonyArch.width;
  archImg.height = config.assets.peonyArch.height;
  archImg.decoding = 'async';

  const heroDoves = document.createElement('img');
  heroDoves.className = 'hero__doves';
  heroDoves.src = config.assets.whiteDoves.src;
  heroDoves.alt = config.assets.whiteDoves.alt;
  heroDoves.width = config.assets.whiteDoves.width;
  heroDoves.height = config.assets.whiteDoves.height;
  heroDoves.decoding = 'async';

  const heroEyebrow = document.createElement('p');
  heroEyebrow.className = 'hero__eyebrow';
  heroEyebrow.textContent = 'Lễ Thành Hôn';

  const heroNames = document.createElement('h1');
  heroNames.className = 'hero__names';
  heroNames.tabIndex = -1;

  const groomSpan = document.createElement('span');
  groomSpan.className = 'hero__name-part';
  groomSpan.textContent = config.groom.firstName;
  const ampSpan = document.createElement('span');
  ampSpan.className = 'hero__names-amp';
  ampSpan.textContent = '&';
  const brideSpan = document.createElement('span');
  brideSpan.className = 'hero__name-part';
  brideSpan.textContent = config.bride.firstName;
  heroNames.append(groomSpan, ampSpan, brideSpan);

  const guestBanner = document.createElement('p');
  guestBanner.className = 'hero__guest-banner';
  const bannerPrefix = document.createTextNode(`${config.invitationHeadline}: `);
  const guestNameEl = document.createElement('strong');
  guestNameEl.className = 'hero__guest-name';
  guestNameEl.textContent = guestName;
  guestBanner.append(bannerPrefix, guestNameEl);

  const heroConfig = config.assets.heroPortrait;
  let portraitMedia: HTMLElement;
  if (heroConfig.src) {
    const heroPortrait = document.createElement('img');
    heroPortrait.className = 'hero__portrait-img';
    heroPortrait.src = heroConfig.src;
    heroPortrait.alt = heroConfig.alt;
    heroPortrait.width = heroConfig.width;
    heroPortrait.height = heroConfig.height;
    heroPortrait.setAttribute('fetchpriority', 'high');
    portraitMedia = heroPortrait;
  } else {
    portraitMedia = createPhotoPlaceholder(
      heroConfig.placeholderLabel || DEFAULT_PHOTO_PLACEHOLDER,
      'hero__portrait-placeholder'
    );
  }

  const portraitGate = createWeddingGate({
    variant: 'hero',
    slotContent: portraitMedia,
    floralAsset: config.assets.floralCorner,
  });

  const datePlaque = document.createElement('div');
  datePlaque.className = 'hero__date-plaque';

  const dateMain = document.createElement('span');
  dateMain.className = 'hero__date-main';
  dateMain.textContent = `${config.ceremony.dayOfWeek} · ${config.ceremony.timeLabel} · ${config.ceremony.solarDate}`;

  const dateLunar = document.createElement('span');
  dateLunar.className = 'hero__date-lunar';
  dateLunar.textContent = config.ceremony.lunarDate;

  datePlaque.append(dateMain, dateLunar);
  hero.append(archImg, heroDoves, heroEyebrow, heroNames, guestBanner, portraitGate, datePlaque);

  /* --- 2. BLESSING & TWO FAMILIES --- */
  const blessingSection = document.createElement('section');
  blessingSection.className = 'blessing';
  blessingSection.setAttribute('aria-label', 'Lời ngỏ và thông tin hai gia đình');
  blessingSection.setAttribute('data-reveal', '');

  const quoteEl = document.createElement('p');
  quoteEl.className = 'blessing__quote';
  quoteEl.textContent = `“${config.openingQuote}”`;

  const familiesGrid = document.createElement('div');
  familiesGrid.className = 'families-grid';
  familiesGrid.append(
    createFamilyCard(config.groomFamily, config.groom.orderLabel, config.groom.fullName),
    createFamilyCard(config.brideFamily, config.bride.orderLabel, config.bride.fullName)
  );
  blessingSection.append(quoteEl, familiesGrid);

  /* --- 3. EDITORIAL WEDDING ALBUM --- */
  const gallerySection = document.createElement('section');
  gallerySection.setAttribute('aria-labelledby', 'album-heading-title');

  const albumHeading = createSectionHeading('Khoảnh Khắc Hạnh Phúc', 'Album Ảnh Cưới');
  const albumTitle = albumHeading.querySelector('h2');
  if (albumTitle) {
    albumTitle.id = 'album-heading-title';
  }

  const lightbox = createPhotoLightbox(config.gallery);
  const galleryGrid = document.createElement('div');
  galleryGrid.className = 'gallery-grid';

  config.gallery.forEach((photo, index) => {
    const figure = document.createElement('figure');
    figure.className = `gallery-item gallery-item--${photo.layout || 'portrait'}`;
    figure.setAttribute('data-reveal', '');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-item__btn';
    btn.setAttribute('aria-label', `Phóng to khung ảnh: ${photo.caption}`);

    let mediaNode: HTMLElement;
    if (photo.src) {
      const img = document.createElement('img');
      img.className = 'gallery-item__img';
      img.src = photo.src;
      img.alt = photo.alt;
      img.width = photo.width;
      img.height = photo.height;
      img.loading = 'lazy';
      img.decoding = 'async';
      mediaNode = img;
    } else {
      mediaNode = createPhotoPlaceholder(
        photo.placeholderLabel || DEFAULT_PHOTO_PLACEHOLDER,
        'gallery-item__placeholder'
      );
    }

    const isWide = photo.layout === 'landscape' || photo.layout === 'square';
    const gateFrame = createWeddingGate({
      variant: isWide ? 'gallery-arch' : 'gallery-portrait',
      slotContent: mediaNode,
      floralAsset: config.assets.floralCorner,
      floralSide: index % 2 === 0 ? 'left' : 'right',
    });

    const figcap = document.createElement('figcaption');
    figcap.className = 'gallery-item__caption';
    figcap.textContent = photo.caption;

    btn.append(gateFrame);
    btn.addEventListener('click', () => {
      lightbox.openAt(index);
    });

    figure.append(btn, figcap);
    galleryGrid.append(figure);
  });

  gallerySection.append(albumHeading, galleryGrid);

  /* --- 4. CEREMONY SCHEDULE & VENUE --- */
  const ceremonySection = document.createElement('section');
  ceremonySection.setAttribute('aria-labelledby', 'ceremony-heading-title');

  const ceremonyHeading = createSectionHeading('Thời Gian & Địa Điểm', config.ceremony.title);
  const ceremonyTitle = ceremonyHeading.querySelector('h2');
  if (ceremonyTitle) {
    ceremonyTitle.id = 'ceremony-heading-title';
  }

  const ceremonyCard = document.createElement('div');
  ceremonyCard.className = 'ceremony-card';
  ceremonyCard.setAttribute('data-reveal', '');

  const timeEl = document.createElement('p');
  timeEl.className = 'ceremony-card__time';
  timeEl.textContent = `${config.ceremony.timeLabel} · ${config.ceremony.dayOfWeek}, ${config.ceremony.solarDate}`;

  const noteEl = document.createElement('p');
  noteEl.className = 'ceremony-card__note';
  noteEl.textContent = config.ceremony.receptionNote;

  const venueName = document.createElement('p');
  venueName.className = 'ceremony-card__venue';
  venueName.textContent = config.venue.name;

  const venueHall = document.createElement('p');
  venueHall.className = 'ceremony-card__hall';
  venueHall.textContent = config.venue.hall;

  const venueAddr = document.createElement('p');
  venueAddr.className = 'ceremony-card__address';
  venueAddr.textContent = config.venue.address;

  const mapsLink = document.createElement('a');
  mapsLink.className = 'btn-champagne';
  mapsLink.href = config.venue.mapsUrl;
  mapsLink.target = '_blank';
  mapsLink.rel = 'noopener noreferrer';
  mapsLink.textContent = 'Xem Bản Đồ Đường Đi';

  ceremonyCard.append(timeEl, noteEl, venueName, venueHall, venueAddr, mapsLink);
  ceremonySection.append(ceremonyHeading, ceremonyCard);

  /* --- 5. FOOTER & HOST LINK GENERATOR --- */
  const footer = document.createElement('footer');
  footer.className = 'invitation-footer';
  footer.setAttribute('data-reveal', '');

  const footerDoves = document.createElement('img');
  footerDoves.className = 'invitation-footer__doves';
  footerDoves.src = config.assets.doveSoaring.src;
  footerDoves.alt = config.assets.doveSoaring.alt;
  footerDoves.width = config.assets.doveSoaring.width;
  footerDoves.height = config.assets.doveSoaring.height;
  footerDoves.loading = 'lazy';

  const footerCornerLeft = document.createElement('img');
  footerCornerLeft.className = 'invitation__corner invitation__corner--left';
  footerCornerLeft.src = config.assets.floralCorner.src;
  footerCornerLeft.alt = '';
  footerCornerLeft.setAttribute('aria-hidden', 'true');
  footerCornerLeft.width = config.assets.floralCorner.width;
  footerCornerLeft.height = config.assets.floralCorner.height;
  footerCornerLeft.loading = 'lazy';

  const footerCornerRight = document.createElement('img');
  footerCornerRight.className = 'invitation__corner invitation__corner--right';
  footerCornerRight.src = config.assets.floralCorner.src;
  footerCornerRight.alt = '';
  footerCornerRight.setAttribute('aria-hidden', 'true');
  footerCornerRight.width = config.assets.floralCorner.width;
  footerCornerRight.height = config.assets.floralCorner.height;
  footerCornerRight.loading = 'lazy';

  const footerBlessing = document.createElement('p');
  footerBlessing.className = 'invitation-footer__blessing';
  footerBlessing.textContent = config.closingBlessing;

  const footerMonogram = document.createElement('p');
  footerMonogram.className = 'invitation-footer__monogram';
  footerMonogram.textContent = `${config.groom.firstName} ♥ ${config.bride.firstName}`;

  const hostLinkModal = createHostLinkDialog(guestName);
  const openHostModalBtn = document.createElement('button');
  openHostModalBtn.type = 'button';
  openHostModalBtn.className = 'btn-outline';
  openHostModalBtn.textContent = 'Tạo link mời theo tên khách';
  openHostModalBtn.addEventListener('click', () => {
    hostLinkModal.openModal();
  });

  footer.append(footerDoves, footerBlessing, footerMonogram, openHostModalBtn);

  sheet.append(
    hero,
    createDivider('❦'),
    blessingSection,
    createDivider('✿'),
    gallerySection,
    createDivider('❦'),
    ceremonySection,
    footer,
    footerCornerLeft,
    footerCornerRight
  );

  main.append(sheet, lightbox.element, hostLinkModal.dialog);

  return {
    element: main,
    focusHeading: () => {
      heroNames.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    setGuestName: (name: string) => {
      guestNameEl.textContent = name;
    },
  };
}
