import coupleGarden from '../assets/couple-garden.svg';
import coupleHero from '../assets/couple-hero.svg';
import coupleRings from '../assets/couple-rings.svg';
import coupleVeil from '../assets/couple-veil.svg';
import peonyArch from '../assets/peony-arch.svg';
import waxSeal from '../assets/wax-seal.svg';
import whiteDoves from '../assets/white-doves.svg';

export interface WeddingPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  layout?: 'featured' | 'portrait' | 'landscape' | 'square';
}

export interface FamilyInfo {
  sideTitle: string;
  parents: [string, string];
  residence: string;
}

export interface WeddingConfig {
  defaultGuestTitle: string;
  invitationHeadline: string;
  openingQuote: string;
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
    timeLabel: string;
    dayOfWeek: string;
    solarDate: string;
    lunarDate: string;
    receptionNote: string;
  };
  venue: {
    name: string;
    hall: string;
    address: string;
    mapsUrl: string;
  };
  closingBlessing: string;
  assets: {
    heroPortrait: WeddingPhoto;
    peonyArch: { src: string; width: number; height: number; alt: string };
    whiteDoves: { src: string; width: number; height: number; alt: string };
    waxSeal: { src: string; width: number; height: number; alt: string };
  };
  gallery: WeddingPhoto[];
}

/**
 * FILE CẤU HÌNH TRUNG TÂM — CHỈ CẦN SỬA FILE NÀY ĐỂ THAY THÔNG TIN & ẢNH CƯỚI THẬT.
 * Để thay ảnh thật: chép file .jpg/.png vào `src/assets/` rồi đổi đường dẫn import ở đầu file.
 */
export const weddingConfig: WeddingConfig = {
  defaultGuestTitle: 'Quý Khách',
  invitationHeadline: 'Trân Trọng Kính Mời',
  openingQuote:
    'Giữa vườn hoa rực rỡ và đôi cánh bồ câu trắng thanh bình, chúng tôi trân trọng mời bạn tới chung vui trong ngày trọng đại đánh dấu hành trình trăm năm.',
  groom: {
    firstName: 'Minh Quân',
    fullName: 'Nguyễn Minh Quân',
    orderLabel: 'Trưởng nam',
  },
  bride: {
    firstName: 'Thảo Vy',
    fullName: 'Trần Thảo Vy',
    orderLabel: 'Út nữ',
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
    title: 'Lễ Thành Hôn & Tiệc Mừng',
    timeLabel: '11 giờ 00',
    dayOfWeek: 'Chủ Nhật',
    solarDate: '17 · 01 · 2027',
    lunarDate: 'Nhằm ngày 10 tháng Chạp năm Bính Ngọ',
    receptionNote: 'Đón khách từ 10:30 · Khai tiệc chính thức lúc 11:30',
  },
  venue: {
    name: 'Trung Tâm Hội Nghị & Tiệc Cưới Hoàng Gia',
    hall: 'Sảnh Vườn Hoa Mẫu Đơn — Tầng 2',
    address: 'Số 88 Đường Hoa Hồng, Quận 1, Thành phố Hồ Chí Minh',
    mapsUrl: 'https://maps.google.com/?q=Ho+Chi+Minh+City+Vietnam',
  },
  closingBlessing:
    'Sự hiện diện của Quý Khách là niềm vinh hạnh lớn lao và là lời chúc phúc quý giá nhất dành cho đôi uyên ương.',
  assets: {
    heroPortrait: {
      id: 'hero-portrait',
      src: coupleHero,
      alt: 'Ảnh cưới Minh Quân và Thảo Vy đứng dưới vòm hoa mẫu đơn trong nắng chiều vàng',
      caption: 'Khoảnh khắc hẹn ước dưới vòm hoa mẫu đơn',
      width: 720,
      height: 960,
      layout: 'featured',
    },
    peonyArch: {
      src: peonyArch,
      width: 1200,
      height: 420,
      alt: 'Vòm hoa mẫu đơn hồng phấn và nhành lá ô-liu ánh vàng kim',
    },
    whiteDoves: {
      src: whiteDoves,
      width: 420,
      height: 200,
      alt: 'Đôi chim bồ câu trắng tung cánh mang ruy băng hoa mẫu đơn',
    },
    waxSeal: {
      src: waxSeal,
      width: 220,
      height: 220,
      alt: 'Con dấu sáp vàng champagne chạm khắc bồ câu và hoa mẫu đơn',
    },
  },
  gallery: [
    {
      id: 'photo-arch',
      src: coupleHero,
      alt: 'Cô dâu Thảo Vy và chú rể Minh Quân dưới cổng hoa mẫu đơn',
      caption: 'Dưới vòm hoa mẫu đơn — Nơi khởi đầu lời hứa trăm năm',
      width: 720,
      height: 960,
      layout: 'portrait',
    },
    {
      id: 'photo-garden',
      src: coupleGarden,
      alt: 'Cô dâu chú rể nắm tay dạo bước trong khu vườn hoàng gia ngập nắng',
      caption: 'Sánh bước bên nhau trên lối nhỏ khu vườn nắng mai',
      width: 960,
      height: 720,
      layout: 'landscape',
    },
    {
      id: 'photo-veil',
      src: coupleVeil,
      alt: 'Khoảnh khắc dịu dàng dưới tấm voan cưới lụa mỏng và hoa hồng phấn',
      caption: 'Ánh hoàng hôn xuyên qua tấm voan lụa dịu êm',
      width: 720,
      height: 960,
      layout: 'portrait',
    },
    {
      id: 'photo-rings',
      src: coupleRings,
      alt: 'Đôi nhẫn cưới vàng champagne đặt cạnh hoa mẫu đơn và dải lụa',
      caption: 'Tín vật gắn kết trọn đời',
      width: 800,
      height: 800,
      layout: 'square',
    },
  ],
};
