# damcuoingiet

Thiệp cưới online tương tác theo phong cách Vườn Hoa Hoàng Gia: hiệu ứng mở phong bì 3D với con dấu sáp vàng champagne, đôi chim bồ câu trắng bay tự nhiên, hoa mẫu đơn & khuynh diệp thật, hiệu ứng cánh hoa rơi Canvas mượt mà, khung ảnh cưới tạo hình cổng rạp cưới và cá nhân hóa lời mời theo tên khách (`?guest=`).

## Xem nhanh & tùy biến nội dung

- Chỉnh thông tin cô dâu, chú rể, hai gia đình, thời gian, địa điểm và gắn ảnh cưới thật tại `src/config/wedding.config.ts`.
- Chia sẻ thiệp cá nhân hóa bằng tham số URL `?guest=Ten+Khach+Moi` hoặc nút **Tạo link mời theo tên khách** ở cuối thiệp.

## Phát triển & triển khai

```bash
npm install
npm test
npm run dev
npm run build
```

- **GitHub Pages Demo**: tự động build và deploy khi push lên nhánh `main` qua `.github/workflows/deploy-pages.yml`.
- **VPS / Nginx**: cấu hình mẫu đặt tại `deploy/nginx-wedding.conf`.
