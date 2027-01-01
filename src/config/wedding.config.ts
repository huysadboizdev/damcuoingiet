export const DEFAULT_PHOTO_PLACEHOLDER = 'Bỏ ảnh cưới của bạn vào';
export const DEFAULT_PORTRAIT_PLACEHOLDER = 'Bỏ ảnh của bạn vào';
export const DEFAULT_QR_PLACEHOLDER = 'Bỏ mã QR của bạn vào';

export interface WeddingPhoto {
  id: string;
  src?: string;
  placeholderLabel?: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  layout?: 'featured' | 'portrait' | 'landscape';
}

export interface FamilyInfo {
  sideTitle: string;
  parents: [string, string];
  residence: string;
}

export interface PartyEvent {
  id: string;
  heading: string;
  subtitle: string;
  timeLabel: string;
  solarDateLabel: string;
  lunarDate: string;
  venueName: string;
  address: string;
  mapsUrl: string;
  closingNote: string;
}

export interface GiftAccount {
  id: string;
  roleLabel: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qrSrc?: string;
  qrAlt: string;
  qrPlaceholderLabel: string;
}

export interface WeddingConfig {
  defaultGuestTitle: string;
  invitationHeadline: string;
  announcementHeadline: string;
  thankYouNote: string;
  closingBlessing: string;
  groom: {
    firstName: string;
    fullName: string;
    orderLabel: string;
  };
  bride: {
    firstName: string;
    fullName: string;
    orderLabel: string;
  };
  groomFamily: FamilyInfo;
  brideFamily: FamilyInfo;
  ceremony: {
    title: string;
    subtitle: string;
    overline: string;
    hostLocation: string;
    timeLabel: string;
    dayOfWeek: string;
    dayNumber: string;
    monthLabel: string;
    year: string;
    solarDate: string;
    solarCompactDate: string;
    lunarDate: string;
    isoDate: string;
  };
  partyEvents: PartyEvent[];
  giftAccounts: GiftAccount[];
  assets: {
    coverPortrait: WeddingPhoto;
    groomPortrait: WeddingPhoto;
    bridePortrait: WeddingPhoto;
  };
  gallery: WeddingPhoto[];
}

/**
 * FILE CẤU HÌNH TRUNG TÂM — CHỈ CẦN SỬA FILE NÀY ĐỂ ĐỔI THÔNG TIN, ẢNH CƯỚI & MÃ QR THẬT.
 * Chép file .jpg/.png vào `src/assets/`, import ở đầu file rồi gắn `src` (ảnh cưới) hoặc `qrSrc` (mã QR).
 */
export const weddingConfig: WeddingConfig = {
  defaultGuestTitle: 'Quý Khách',
  invitationHeadline: 'Trân Trọng Kính Mời',
  announcementHeadline: 'Trân trọng báo tin lễ thành hôn của con chúng tôi',
  thankYouNote: 'Sự hiện diện của Quý Khách là niềm vinh hạnh lớn lao đối với hai gia đình.',
  closingBlessing:
    'Trân trọng cảm ơn những lời chúc phúc và tình cảm quý báu của Quý Khách dành cho đôi uyên ương.',
  groom: {
    firstName: 'Minh Quân',
    fullName: 'Nguyễn Minh Quân',
    orderLabel: 'Chú Rể',
  },
  bride: {
    firstName: 'Thảo Vy',
    fullName: 'Trần Thảo Vy',
    orderLabel: 'Cô Dâu',
  },
  groomFamily: {
    sideTitle: 'Nhà Trai',
    parents: ['Ông Nguyễn Hoàng Nam', 'Bà Phạm Thu Hà'],
    residence: 'Phường Hoàn Kiếm, Thành phố Hà Nội',
  },
  brideFamily: {
    sideTitle: 'Nhà Gái',
    parents: ['Ông Trần Quốc Bảo', 'Bà Lê Ngọc Lan'],
    residence: 'Phường Bến Nghé, Thành phố Hồ Chí Minh',
  },
  ceremony: {
    title: 'Trân Trọng Kính Mời',
    subtitle: 'the wedding ceremony',
    overline: 'Hôn lễ được cử hành tại',
    hostLocation: 'Tư Gia Nhà Trai',
    timeLabel: 'Vào lúc 10:30',
    dayOfWeek: 'Chủ Nhật',
    dayNumber: '17',
    monthLabel: 'Tháng 01',
    year: '2027',
    solarDate: '17 · 01 · 2027',
    solarCompactDate: '17.01.2027',
    lunarDate: '(Nhằm ngày 10 tháng Chạp năm Bính Ngọ)',
    isoDate: '2027-01-17T10:30:00+07:00',
  },
  partyEvents: [
    {
      id: 'groom-party',
      heading: 'Tiệc Nhà Trai',
      subtitle: 'the wedding party',
      timeLabel: '11:30',
      solarDateLabel: 'Chủ Nhật · 17 · 01 · 2027',
      lunarDate: '(Nhằm ngày 10 tháng Chạp năm Bính Ngọ)',
      venueName: 'Tư Gia Nhà Trai',
      address: 'Số 28 Phố Tràng Tiền, Phường Hoàn Kiếm, Thành phố Hà Nội',
      mapsUrl: 'https://maps.google.com/?q=Hoan+Kiem+Hanoi+Vietnam',
      closingNote: 'Rất hân hạnh được đón tiếp',
    },
    {
      id: 'bride-party',
      heading: 'Tiệc Nhà Gái',
      subtitle: 'the wedding party',
      timeLabel: '17:00',
      solarDateLabel: 'Thứ Bảy · 16 · 01 · 2027',
      lunarDate: '(Nhằm ngày 09 tháng Chạp năm Bính Ngọ)',
      venueName: 'Trung Tâm Tiệc Cưới Hoàng Gia',
      address: 'Số 88 Đường Nguyễn Huệ, Quận 1, Thành phố Hồ Chí Minh',
      mapsUrl: 'https://maps.google.com/?q=Ho+Chi+Minh+City+Vietnam',
      closingNote: 'Rất hân hạnh được đón tiếp',
    },
  ],
  giftAccounts: [
    {
      id: 'gift-groom',
      roleLabel: 'Mừng Cưới Nhà Trai · Chú Rể',
      bankName: 'Vietcombank',
      accountNumber: '0011009988776',
      accountHolder: 'NGUYEN MINH QUAN',
      qrAlt: 'Mã QR chuyển khoản mừng cưới Chú Rể Nguyễn Minh Quân',
      qrPlaceholderLabel: DEFAULT_QR_PLACEHOLDER,
    },
    {
      id: 'gift-bride',
      roleLabel: 'Mừng Cưới Nhà Gái · Cô Dâu',
      bankName: 'Techcombank',
      accountNumber: '1903888999001',
      accountHolder: 'TRAN THAO VY',
      qrAlt: 'Mã QR chuyển khoản mừng cưới Cô Dâu Trần Thảo Vy',
      qrPlaceholderLabel: DEFAULT_QR_PLACEHOLDER,
    },
  ],
  assets: {
    coverPortrait: {
      id: 'cover-portrait',
      placeholderLabel: DEFAULT_PHOTO_PLACEHOLDER,
      alt: 'Khung ảnh chính trên cổng Nguyệt Môn — bỏ ảnh cưới của bạn vào đây',
      caption: 'Nguyệt Môn Báo Hỷ',
      width: 720,
      height: 720,
    },
    groomPortrait: {
      id: 'groom-portrait',
      placeholderLabel: DEFAULT_PORTRAIT_PLACEHOLDER,
      alt: 'Khung chân dung Chú Rể Minh Quân',
      caption: 'Chú Rể Minh Quân',
      width: 480,
      height: 480,
    },
    bridePortrait: {
      id: 'bride-portrait',
      placeholderLabel: DEFAULT_PORTRAIT_PLACEHOLDER,
      alt: 'Khung chân dung Cô Dâu Thảo Vy',
      caption: 'Cô Dâu Thảo Vy',
      width: 480,
      height: 480,
    },
  },
  gallery: [
    {
      id: 'photo-hero',
      placeholderLabel: DEFAULT_PHOTO_PLACEHOLDER,
      alt: 'Khung ảnh cưới 1 — bỏ ảnh cưới của bạn vào đây',
      caption: 'Khoảnh khắc hạnh phúc đầu tiên',
      width: 960,
      height: 640,
      layout: 'featured',
    },
    {
      id: 'photo-couple-left',
      placeholderLabel: DEFAULT_PHOTO_PLACEHOLDER,
      alt: 'Khung ảnh cưới 2 — bỏ ảnh cưới của bạn vào đây',
      caption: 'Nụ cười rạng rỡ ngày chung đôi',
      width: 720,
      height: 900,
      layout: 'portrait',
    },
    {
      id: 'photo-couple-right',
      placeholderLabel: DEFAULT_PHOTO_PLACEHOLDER,
      alt: 'Khung ảnh cưới 3 — bỏ ảnh cưới của bạn vào đây',
      caption: 'Sánh bước bên nhau trên hành trình mới',
      width: 720,
      height: 900,
      layout: 'portrait',
    },
    {
      id: 'photo-wide',
      placeholderLabel: DEFAULT_PHOTO_PLACEHOLDER,
      alt: 'Khung ảnh cưới 4 — bỏ ảnh cưới của bạn vào đây',
      caption: 'Hẹn ước trăm năm',
      width: 960,
      height: 640,
      layout: 'landscape',
    },
  ],
};
