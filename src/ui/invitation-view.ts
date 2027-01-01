import {
  DEFAULT_PHOTO_PLACEHOLDER,
  DEFAULT_PORTRAIT_PLACEHOLDER,
  type FamilyInfo,
  type PartyEvent,
  type WeddingConfig,
  type WeddingPhoto,
} from '../config/wedding.config';
import { buildGuestInviteUrl } from '../core/guest';
import { createCountdownBand } from './countdown-band';
import { createGiftDialog } from './gift-dialog';
import { closeTopLayerDialog, createPhotoLightbox, setupDialogFallbacks } from './lightbox';
import {
  attachCardCornerBrackets,
  createCircularArcRingSvg,
  createFramedHeading,
  createGeometricDivider,
  createPlaceholderBox,
} from './minimalist-ornaments';

export interface InvitationViewController {
  element: HTMLElement;
  focusHeading: () => void;
  setGuestName: (name: string) => void;
  destroy: () => void;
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
    'Nhập tên khách mời hoặc gia đình để tạo đường dẫn riêng. Khi gửi qua Zalo hoặc Messenger, tên khách sẽ tự hiện trang trọng trên cổng mở và thiệp mời.';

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
  copyBtn.className = 'btn-sage';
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

function createPersonCircleCard(
  photo: WeddingPhoto,
  curvedName: string,
  staggerClass: string
): HTMLElement {
  const figure = document.createElement('figure');
  figure.className = `couple-circle ${staggerClass}`;

  const frame = document.createElement('div');
  frame.className = 'couple-circle__frame';

  const svg = createCircularArcRingSvg({
    size: 280,
    ringRadius: 100,
    dottedRadius: 93,
    topText: curvedName.toLocaleUpperCase('vi-VN'),
    topRadius: 116,
    bottomDotAnglesDeg: [46, 68, 90, 112, 134],
  });

  const aperture = document.createElement('div');
  aperture.className = 'couple-circle__aperture';

  if (photo.src) {
    const img = document.createElement('img');
    img.className = 'couple-circle__img';
    img.src = photo.src;
    img.alt = photo.alt;
    img.width = photo.width;
    img.height = photo.height;
    img.loading = 'lazy';
    img.decoding = 'async';
    aperture.append(img);
  } else {
    aperture.append(
      createPlaceholderBox(
        photo.placeholderLabel || DEFAULT_PORTRAIT_PLACEHOLDER,
        'couple-circle__placeholder'
      )
    );
  }

  frame.append(svg, aperture);
  figure.append(frame);
  return figure;
}

function createFamilyColumn(family: FamilyInfo): HTMLElement {
  const col = document.createElement('div');
  col.className = 'families-cols__side';

  const title = document.createElement('p');
  title.className = 'families-cols__title';
  title.textContent = family.sideTitle;

  const tick = document.createElement('span');
  tick.className = 'families-cols__tick';
  tick.setAttribute('aria-hidden', 'true');

  const p1 = document.createElement('p');
  p1.className = 'families-cols__parent';
  p1.textContent = family.parents[0];

  const p2 = document.createElement('p');
  p2.className = 'families-cols__parent';
  p2.textContent = family.parents[1];

  const residence = document.createElement('p');
  residence.className = 'families-cols__address';
  residence.textContent = family.residence;

  const rule = document.createElement('span');
  rule.className = 'families-cols__rule';
  rule.setAttribute('aria-hidden', 'true');

  col.append(title, tick, p1, p2, residence, rule);
  return col;
}

function createPartyCardSection(party: PartyEvent): HTMLElement {
  const section = document.createElement('section');
  section.className = 'section-block';
  section.setAttribute('aria-labelledby', `${party.id}-title`);

  const heading = createFramedHeading(party.heading, party.subtitle, {
    headingId: `${party.id}-title`,
  });

  const card = document.createElement('div');
  card.className = 'double-card party-card';
  card.setAttribute('data-reveal', '');
  attachCardCornerBrackets(card);

  const overline = document.createElement('p');
  overline.className = 'double-card__overline';
  overline.textContent = 'Được tổ chức vào';

  const timeEl = document.createElement('p');
  timeEl.className = 'party-card__time';
  timeEl.textContent = party.timeLabel;

  const solarEl = document.createElement('p');
  solarEl.className = 'party-card__solar';
  solarEl.textContent = party.solarDateLabel;

  const lunarEl = document.createElement('p');
  lunarEl.className = 'double-card__lunar';
  lunarEl.textContent = party.lunarDate;

  const atDivider = document.createElement('div');
  atDivider.className = 'party-card__at';
  atDivider.textContent = 'TẠI';

  const venueName = document.createElement('p');
  venueName.className = 'party-card__venue';
  venueName.textContent = party.venueName;

  const addrEl = document.createElement('p');
  addrEl.className = 'party-card__address';
  addrEl.textContent = party.address;

  const mapBtn = document.createElement('a');
  mapBtn.className = 'btn-outline party-card__map';
  mapBtn.href = party.mapsUrl;
  mapBtn.target = '_blank';
  mapBtn.rel = 'noopener noreferrer';
  mapBtn.textContent = 'Xem Bản Đồ Đường Đi';

  const noteEl = document.createElement('p');
  noteEl.className = 'party-card__closing';
  noteEl.textContent = party.closingNote;

  card.append(
    overline,
    timeEl,
    solarEl,
    lunarEl,
    atDivider,
    venueName,
    addrEl,
    mapBtn,
    noteEl
  );
  section.append(heading, card);
  return section;
}

/**
 * Renders the minimalist thiepmoionl-style wedding invitation sheet, native dialogs,
 * narrative guide thread, and live countdown footer band (strictly bird-free & flower-free).
 */
export function createInvitationView(
  config: WeddingConfig,
  guestName: string
): InvitationViewController {
  const main = document.createElement('main');
  main.className = 'invitation';

  const sheet = document.createElement('article');
  sheet.className = 'invitation__sheet';

  const thread = document.createElement('div');
  thread.className = 'sheet__thread';
  thread.setAttribute('aria-hidden', 'true');
  sheet.append(thread);

  /* --- Top Guest Invitation Salutation --- */
  const salutation = document.createElement('header');
  salutation.className = 'invitation__salutation';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'invitation__eyebrow';
  eyebrow.textContent = `Thiệp Báo Hỷ · ${config.ceremony.solarCompactDate}`;

  const guestPill = document.createElement('p');
  guestPill.className = 'invitation__guest-line';
  const guestPrefix = document.createTextNode(`${config.invitationHeadline}: `);
  const guestNameEl = document.createElement('strong');
  guestNameEl.className = 'invitation__guest-name';
  guestNameEl.textContent = guestName;
  guestPill.append(guestPrefix, guestNameEl);
  salutation.append(eyebrow, guestPill);

  /* --- 1. CÔ DÂU & CHÚ RỂ --- */
  const coupleSection = document.createElement('section');
  coupleSection.className = 'section-block';
  coupleSection.setAttribute('aria-labelledby', 'couple-heading-title');

  const coupleHeading = createFramedHeading('Cô Dâu & Chú Rể', 'the bride & groom', {
    headingId: 'couple-heading-title',
  });

  const circlesRow = document.createElement('div');
  circlesRow.className = 'couple-circles';
  circlesRow.setAttribute('data-reveal', '');
  circlesRow.append(
    createPersonCircleCard(
      config.assets.groomPortrait,
      config.groom.firstName,
      'couple-circle--groom'
    ),
    createPersonCircleCard(
      config.assets.bridePortrait,
      config.bride.firstName,
      'couple-circle--bride'
    )
  );

  coupleSection.append(coupleHeading, circlesRow, createGeometricDivider());

  /* --- 2. HAI BÊN GIA ĐÌNH --- */
  const familiesSection = document.createElement('section');
  familiesSection.className = 'section-block families-section';
  familiesSection.setAttribute('aria-labelledby', 'families-heading-title');

  const familiesHeading = createFramedHeading('Hai Bên Gia Đình', 'our families', {
    headingId: 'families-heading-title',
  });

  const familiesCols = document.createElement('div');
  familiesCols.className = 'families-cols';
  familiesCols.setAttribute('data-reveal', '');

  const centerRule = document.createElement('div');
  centerRule.className = 'families-cols__divider';
  centerRule.setAttribute('aria-hidden', 'true');

  familiesCols.append(
    createFamilyColumn(config.groomFamily),
    centerRule,
    createFamilyColumn(config.brideFamily)
  );

  const announcementWrap = document.createElement('div');
  announcementWrap.className = 'families-announcement';
  announcementWrap.setAttribute('data-reveal', '');

  const announceLine = document.createElement('p');
  announceLine.className = 'families-announcement__overline';
  announceLine.textContent = config.announcementHeadline;

  const fullNamesStack = document.createElement('h1');
  fullNamesStack.className = 'families-announcement__names';
  fullNamesStack.tabIndex = -1;

  const groomLine = document.createElement('span');
  groomLine.className = 'families-announcement__person';
  groomLine.textContent = config.groom.fullName;

  const ampLine = document.createElement('span');
  ampLine.className = 'families-announcement__amp';
  ampLine.textContent = '— & —';

  const brideLine = document.createElement('span');
  brideLine.className = 'families-announcement__person';
  brideLine.textContent = config.bride.fullName;

  fullNamesStack.append(groomLine, ampLine, brideLine);
  announcementWrap.append(createGeometricDivider(true), announceLine, fullNamesStack);

  familiesSection.append(familiesHeading, familiesCols, announcementWrap);

  /* --- 3. TRÂN TRỌNG KÍNH MỜI (NGHI THỨC LỄ CƯỚI) --- */
  const ceremonySection = document.createElement('section');
  ceremonySection.className = 'section-block';
  ceremonySection.setAttribute('aria-labelledby', 'ceremony-heading-title');

  const ceremonyHeading = createFramedHeading(
    config.ceremony.title,
    config.ceremony.subtitle,
    { headingId: 'ceremony-heading-title' }
  );

  const ceremonyCard = document.createElement('div');
  ceremonyCard.className = 'double-card ceremony-card';
  ceremonyCard.setAttribute('data-reveal', '');
  attachCardCornerBrackets(ceremonyCard);

  const emblem = createGeometricDivider(true);
  const ceremonyOverline = document.createElement('p');
  ceremonyOverline.className = 'double-card__overline';
  ceremonyOverline.textContent = config.ceremony.overline;

  const hostLocation = document.createElement('p');
  hostLocation.className = 'ceremony-card__location';
  hostLocation.textContent = config.ceremony.hostLocation;

  const ceremonyTime = document.createElement('p');
  ceremonyTime.className = 'ceremony-card__time';
  ceremonyTime.textContent = config.ceremony.timeLabel;

  const dateSplit = document.createElement('div');
  dateSplit.className = 'ceremony-card__date-split';

  const dow = document.createElement('span');
  dow.className = 'ceremony-card__date-side';
  dow.textContent = config.ceremony.dayOfWeek;

  const dayBig = document.createElement('span');
  dayBig.className = 'ceremony-card__day-num';
  dayBig.textContent = config.ceremony.dayNumber;

  const monthSide = document.createElement('span');
  monthSide.className = 'ceremony-card__date-side';
  monthSide.textContent = config.ceremony.monthLabel;

  dateSplit.append(dow, dayBig, monthSide);

  const yearEl = document.createElement('p');
  yearEl.className = 'ceremony-card__year';
  yearEl.textContent = config.ceremony.year.split('').join(' ');

  const lunarEl = document.createElement('p');
  lunarEl.className = 'double-card__lunar';
  lunarEl.textContent = config.ceremony.lunarDate;

  ceremonyCard.append(
    emblem,
    ceremonyOverline,
    hostLocation,
    ceremonyTime,
    dateSplit,
    yearEl,
    lunarEl,
    createGeometricDivider(true)
  );
  ceremonySection.append(ceremonyHeading, ceremonyCard);

  /* --- 4. ALBUM CƯỚI --- */
  const gallerySection = document.createElement('section');
  gallerySection.className = 'section-block';
  gallerySection.setAttribute('aria-labelledby', 'album-heading-title');

  const albumHeading = createFramedHeading('Album Cưới', 'wedding album', {
    headingId: 'album-heading-title',
  });

  const lightbox = createPhotoLightbox(config.gallery);
  const galleryGrid = document.createElement('div');
  galleryGrid.className = 'gallery-collage';

  config.gallery.forEach((photo, index) => {
    const figure = document.createElement('figure');
    figure.className = `gallery-item gallery-item--${photo.layout || 'portrait'}`;
    figure.setAttribute('data-reveal', '');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-item__btn';
    btn.setAttribute('aria-label', `Phóng to khung ảnh: ${photo.caption}`);

    const mat = document.createElement('span');
    mat.className = 'gallery-item__mat';

    if (photo.src) {
      const img = document.createElement('img');
      img.className = 'gallery-item__img';
      img.src = photo.src;
      img.alt = photo.alt;
      img.width = photo.width;
      img.height = photo.height;
      img.loading = 'lazy';
      img.decoding = 'async';
      mat.append(img);
    } else {
      mat.append(
        createPlaceholderBox(
          photo.placeholderLabel || DEFAULT_PHOTO_PLACEHOLDER,
          'gallery-item__placeholder'
        )
      );
    }

    const figcap = document.createElement('figcaption');
    figcap.className = 'gallery-item__caption';
    figcap.textContent = photo.caption;

    btn.append(mat);
    btn.addEventListener('click', () => {
      lightbox.openAt(index);
    });

    figure.append(btn, figcap);
    galleryGrid.append(figure);
  });

  gallerySection.append(albumHeading, galleryGrid);

  /* --- 5. TIỆC NHÀ TRAI & TIỆC NHÀ GÁI --- */
  const partySections = config.partyEvents.map((party) => createPartyCardSection(party));

  /* --- 6. MỪNG CƯỚI --- */
  const giftSection = document.createElement('section');
  giftSection.className = 'section-block gift-section';
  giftSection.setAttribute('aria-labelledby', 'gift-heading-title');

  const giftHeading = createFramedHeading('Mừng Cưới', 'gửi chút yêu thương', {
    headingId: 'gift-heading-title',
  });

  const giftEmblem = document.createElement('div');
  giftEmblem.className = 'gift-section__emblem';
  giftEmblem.setAttribute('aria-hidden', 'true');
  giftEmblem.textContent = '◇';

  const giftDialog = createGiftDialog(config.giftAccounts);
  const giftCta = document.createElement('button');
  giftCta.type = 'button';
  giftCta.className = 'btn-sage gift-section__cta';
  giftCta.textContent = 'Mừng Cưới';
  giftCta.addEventListener('click', () => {
    giftDialog.openModal();
  });

  const giftNote = document.createElement('p');
  giftNote.className = 'gift-section__note';
  giftNote.textContent = config.thankYouNote;

  giftSection.append(
    giftHeading,
    giftEmblem,
    giftCta,
    createGeometricDivider(true),
    giftNote
  );

  /* --- 7. ĐẾM NGƯỢC NGÀY CHUNG ĐÔI & THANK YOU --- */
  const hostLinkModal = createHostLinkDialog(guestName);
  const openHostModalBtn = document.createElement('button');
  openHostModalBtn.type = 'button';
  openHostModalBtn.textContent = 'Tạo link mời theo tên khách';
  openHostModalBtn.addEventListener('click', () => {
    hostLinkModal.openModal();
  });

  const countdownBand = createCountdownBand({
    targetIsoDate: config.ceremony.isoDate,
    coupleNames: `${config.groom.firstName} & ${config.bride.firstName}`,
    closingBlessing: config.closingBlessing,
    guestModalBtn: openHostModalBtn,
  });

  sheet.append(
    salutation,
    coupleSection,
    familiesSection,
    ceremonySection,
    gallerySection,
    ...partySections,
    giftSection,
    countdownBand.element
  );

  main.append(sheet, lightbox.element, giftDialog.dialog, hostLinkModal.dialog);

  return {
    element: main,
    focusHeading: () => {
      fullNamesStack.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    setGuestName: (name: string) => {
      guestNameEl.textContent = name;
    },
    destroy: () => {
      countdownBand.destroy();
    },
  };
}
