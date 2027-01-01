/*
 * Toàn bộ nội dung cá nhân hoá nằm trong file này.
 * Sửa xong, chỉ cần tải lại trang — không phải đụng vào HTML/CSS.
 *
 * Xem README.md để biết cách thay ảnh, nhạc, QR quà mừng và chạy server.
 */
window.WEDDING_CONFIG = {
  /* ---------- SEO & chia sẻ ---------- */
  meta: {
    title: "Vũ Nguyệt & Đình Huy | Thiệp cưới",
    description:
      "Trân trọng kính mời bạn đến dự lễ thành hôn và tiệc cưới của Vũ Nguyệt & Đình Huy.",
    themeColor: "#465c3d",
    ogImage: "assets/img/poster.jpg" // nên đổi thành URL ảnh tuyệt đối sau khi deploy
  },

  api: {
    // "" = gọi /api/... trên cùng domain. Chỉ cần đổi nếu đặt backend ở domain khác.
    baseUrl: ""
  },

  /* ---------- Hai bạn ---------- */
  couple: {
    combined: "Vũ Nguyệt & Đình Huy", // tiêu đề lớn dưới phong bì
    bride: "Vũ Nguyệt",
    groom: "Đình Huy",
    brideDisplay: "Vũ Nguyệt", // tên chữ viết tay phần lễ vu quy
    groomDisplay: "Đình Huy",
    brideInitial: "N", // hai chữ trên dấu sáp
    groomInitial: "H",
    ampersand: "&"
  },

  /* ---------- Ngày cưới & lịch âm ---------- */
  date: {
    // Dùng cho lịch, thứ trong tuần và các dòng ngày tháng tự sinh.
    // Định dạng YYYY-MM-DD (có thể kèm T16:00:00+07:00 cũng được).
    iso: "2026-12-29",
    // Ngày âm lịch hiển thị cố định trong thiệp — tự cập nhật khi đổi ngày dương.
    lunar: "Tức Ngày 10 Tháng 10 Năm Bính Ngọ",
    // Mẫu gốc ghi "CHỦ NHẬT" cho 29.12.2026 (thực tế là Thứ Ba). Giữ đúng chữ mẫu;
    // đặt "" nếu muốn tự tính thứ theo date.iso khi đổi ngày cưới.
    weekdayOverride: "CHỦ NHẬT"
  },

  hero: {
    title: "We got married",
    inviteLine: "Trân trọng kính mời",
    inviteSubline: "Dự buổi tiệc mừng\nchung vui cùng gia đình chúng tôi"
  },

  families: {
    brideLabel: "Nhà gái",
    groomLabel: "Nhà trai",
    brideParents: "Ông Lê Văn Tài\nBà Lê Thị Xuyến",
    groomParents: "Ông Nguyễn Văn Hải\nBà Lê Thị Phương"
  },

  engagement: {
    heading: "Trân trọng báo tin lễ vu quy của",
    quoteLeft: "Em là bình yên anh muốn giữ",
    quoteRight: "Anh là hạnh phúc em muốn trao."
  },

  /* ---------- Tiệc cưới (khối xanh lớn) ---------- */
  reception: {
    heading: "Dự buổi tiệc chung vui",
    timeLabel: "Vào lúc",
    time: "16:00",
    venueType: "Trung tâm hội nghị tiệc cưới",
    venueName: "CineLove", // tên địa điểm, hiển thị bằng chữ viết tay
    address: "48 Lê Văn Lương, Nhân Chính, TP. Hà Nội",
    mapUrl:
      "https://www.google.com/maps/dir/?api=1&destination=48%20L%C3%AA%20V%C4%83n%20L%C6%B0%C6%A1ng%2C%20Nh%C3%A2n%20Ch%C3%ADnh%2C%20TP.%20H%C3%A0%20N%E1%BB%99i"
  },

  /* ---------- Lễ thành hôn ---------- */
  ceremony: {
    heading: "Tham dự lễ thành hôn",
    timeLabel: "vào lúc",
    time: "09:00",
    venueLabel: "Tư gia nhà trai",
    address: "48 Lê Văn Lương, Nhân Chính, TP. Hà Nội",
    presence: "Sự hiện diện của {guest}\nLà niềm vinh hạnh cho gia đình chúng tôi"
  },

  /* ---------- Tên khách mời ---------- */
  guest: {
    defaultName: "Quý Khách", // dùng khi link không có ?to=
    queryParams: ["to", "guest", "name"] // ?to=Ch%C3%BA%20Ba
  },

  /* ---------- Lời cảm ơn ---------- */
  thanks: {
    title: "Lời Cảm Ơn",
    text:
      "Trân trọng cảm ơn Quý khách đã dành thời gian đến chung vui và chúc phúc cho chúng tôi. Sự hiện diện của Quý vị là niềm vinh hạnh và hạnh phúc lớn lao của gia đình chúng tôi."
  },

  /* ---------- Xác nhận tham dự ---------- */
  rsvp: {
    intro:
      "Vui lòng điền xác nhận để chúng mình đón tiếp và chuẩn bị được chu đáo hơn\nTrân trọng!",
    description:
      "Vui lòng xác nhận tham dự để chúng mình chuẩn bị được chu đáo và trọn vẹn",
    buttonLabel: "Gửi xác nhận",
    maxGuests: 10,
    // Để trống = gửi về /api/rsvp của server kèm theo.
    // Có thể dán URL Google Apps Script / Formspree / API riêng.
    endpoint: ""
  },

  /* ---------- Quà mừng / mã QR ---------- */
  gift: {
    label: "Gửi Quà Mừng",
    note: "Quét mã QR để gửi lời chúc mừng đến cô dâu chú rể.",
    // Chuỗi được encode vào QR khi qrImage để trống.
    qrData: "Cảm ơn bạn đã đến chung vui!",
    // Nếu có ảnh QR ngân hàng / Momo, điền đường dẫn vào đây (ưu tiên hơn qrData).
    qrImage: "",
    // Thông tin chuyển khoản hiển thị dưới QR (không bắt buộc).
    bankInfo: ""
  },

  /* ---------- Nhạc nền ---------- */
  music: {
    src: "assets/audio/bgm.mp3",
    volume: 0.55,
    autoplay: true // trình duyệt sẽ tự phát sau thao tác đầu tiên nếu bị chặn
  },

  /* ---------- Hộp lời chúc ---------- */
  wishes: {
    // true = bật dải lời chúc trôi bên trái (lớp overlay giống CineLove).
    // Mặc định tắt để không che thiệp; nút "Gửi lời chúc" vẫn luôn hoạt động.
    showFloating: false,
    maxFloating: 12,
    seed: [
      { name: "Quang", message: "Chúc hai bạn trăm năm hạnh phúc!" },
      { name: "Thảo", message: "Một hành trình hạnh phúc đang chờ đón hai bạn!" },
      { name: "Phương", message: "Chúc hai bạn trăm năm hòa hợp, hạnh phúc!" },
      { name: "Thu Hà", message: "Chúc cho tình yêu của hai bạn mỗi ngày một lớn mạnh!" },
      { name: "Nam", message: "May your love story be beautiful and endless!" },
      { name: "Hồng Nhung", message: "Chúc hai bạn luôn vui vẻ, thấu hiểu và nâng đỡ nhau!" },
      { name: "Minh", message: "Chúc hai bạn một đời bình an, nắm tay nhau đi hết con đường!" },
      { name: "Mai Anh", message: "Chúc hai bạn sớm có một tổ ấm thật nhiều tiếng cười!" }
    ]
  },

  /* ---------- Ảnh ---------- */
  // Thay đường dẫn từng ảnh bằng ảnh cưới của bạn.
  // Tỉ lệ đẹp nhất: ảnh dọc cho hero/ceremony/gallery, ảnh ngang cho thanksBg.
  photos: {
    heroLeft: "assets/img/photo-hero-left.webp",
    heroRight: "assets/img/photo-hero-right.webp",
    calendar: "assets/img/photo-calendar.webp",
    ceremonyLeft: "assets/img/photo-ceremony-left.webp",
    ceremonyRight: "assets/img/photo-ceremony-right.webp",
    gallery1: "assets/img/photo-gallery-01.webp",
    gallery2: "assets/img/photo-gallery-02.webp",
    gallery3: "assets/img/photo-gallery-03.webp",
    gallery4: "assets/img/photo-gallery-04.webp",
    gallery5: "assets/img/photo-gallery-05.webp",
    gallery6: "assets/img/photo-gallery-06.webp",
    gallery7: "assets/img/photo-gallery-07.webp",
    rsvpBg: "assets/img/photo-rsvp-bg.webp",
    thanksBg: "assets/img/photo-thanks-bg.webp",
    miniCard: "assets/img/hero-mini-card.webp"
  }
};
