import coupleBouquet from '../assets/couple-bouquet.jpg';
import coupleGarden from '../assets/couple-garden.jpg';
import coupleHero from '../assets/couple-hero.jpg';
import coupleRings from '../assets/couple-rings.jpg';
import doveLeft from '../assets/dove-left.png';
import doveRight from '../assets/dove-right.png';
import doveSoaring from '../assets/dove-soaring.png';
import floralCorner from '../assets/floral-corner.png';
import peonyArch from '../assets/peony-arch.png';
import petal1 from '../assets/petal-1.png';
import petal2 from '../assets/petal-2.png';
import petal3 from '../assets/petal-3.png';
import waxSeal from '../assets/wax-seal.svg';
import whiteDoves from '../assets/white-doves.png';

export interface WeddingPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  layout?: 'featured' | 'portrait' | 'landscape' | 'square';
}

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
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
    peonyArch: ImageAsset;
    floralCorner: ImageAsset;
    whiteDoves: ImageAsset;
    doveLeft: ImageAsset;
    doveRight: ImageAsset;
    doveSoaring: ImageAsset;
    waxSeal: ImageAsset;
    petalSprites: string[];
  };
  gallery: WeddingPhoto[];
}

/**
 * FILE CẤU HÌNH TRUNG TÂM — CHỈ CẦN SỬA FILE NÀY ĐỂ THAY THÔNG TIN & ẢNH CƯỚI THẬT.
 * Để thay ảnh cặp đôi của riêng bạn: chép file .jpg/.png vào `src/assets/` rồi đổi đường dẫn import ở đầu file.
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
      alt: 'Ảnh cưới cô dâu chú rể ôm nhau hạnh phúc dưới ánh nắng chiều dịu ấm',
      caption: 'Khoảnh khắc hẹn ước trọn đời',
      width: 720,
      height: 960,
      layout: 'featured',
    },
    peonyArch: {
      src: peonyArch,
      width: 1328,
      height: 456,
      alt: 'Vòm hoa mẫu đơn hồng, hoa hồng vườn và lá khuynh diệp thật',
    },
    floralCorner: {
      src: floralCorner,
      width: 420,
      height: 383,
      alt: 'Cụm hoa hồng phấn và lá khuynh diệp thật trang trí góc thiệp',
    },
    whiteDoves: {
      src: whiteDoves,
      width: 344,
      height: 219,
      alt: 'Cặp chim bồ câu trắng tung cánh bay cùng hoa hồng phấn',
    },
    doveLeft: {
      src: doveLeft,
      width: 316,
      height: 320,
      alt: 'Chim bồ câu trắng đang bay sang trái',
    },
    doveRight: {
      src: doveRight,
      width: 172,
      height: 319,
      alt: 'Chim bồ câu trắng đang bay sang phải',
    },
    doveSoaring: {
      src: doveSoaring,
      width: 508,
      height: 477,
      alt: 'Chim bồ câu trắng sải cánh tung bay thanh bình',
    },
    waxSeal: {
      src: waxSeal,
      width: 220,
      height: 220,
      alt: 'Con dấu sáp vàng champagne dập nổi họa tiết bồ câu và hoa mẫu đơn',
    },
    petalSprites: [petal1, petal2, petal3],
  },
  gallery: [
    {
      id: 'photo-hero',
      src: coupleHero,
      alt: 'Cô dâu trong chiếc voan trắng dịu dàng trong vòng tay chú rể dưới nắng chiều',
      caption: 'Ánh nắng chiều dịu êm — Nơi khởi đầu lời hứa trăm năm',
      width: 720,
      height: 960,
      layout: 'portrait',
    },
    {
      id: 'photo-bouquet',
      src: coupleBouquet,
      alt: 'Bó hoa cưới hoa hồng phấn, mẫu đơn và lá khuynh diệp trên tay cô dâu',
      caption: 'Bó hoa cưới rạng rỡ sắc hồng phấn và hương dịu nhẹ',
      width: 720,
      height: 960,
      layout: 'portrait',
    },
    {
      id: 'photo-garden',
      src: coupleGarden,
      alt: 'Cô dâu chú rể nắm tay nhau bước đi trên lối nhỏ rợp bóng cây xanh',
      caption: 'Sánh bước bên nhau trên con đường tràn ngập nắng mai',
      width: 960,
      height: 720,
      layout: 'landscape',
    },
    {
      id: 'photo-rings',
      src: coupleRings,
      alt: 'Đôi nhẫn cưới vàng lấp lánh nâng niu trên đôi bàn tay cô dâu áo ren trắng',
      caption: 'Tín vật gắn kết trọn đời',
      width: 800,
      height: 800,
      layout: 'square',
    },
  ],
};
