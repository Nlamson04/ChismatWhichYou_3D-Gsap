# Giáng sinh có em • Christmas with You 2026

Hãy hoàn thiện một món quà Giáng sinh bằng tiếng Việt cho người yêu tôi, **Lê Hoài Anh**. Hãy để em có cảm giác anh đang đi bên em từ sân ga phủ tuyết đến quảng trường đêm Giáng sinh. Người kể xưng anh, gọi em và Hoài Anh. Đừng bịa tên người gửi, địa điểm hẹn hò hay kỷ niệm. Giữ nguyên lá thư và ảnh do tôi cung cấp.

Làm việc trong `D:\src Code\WEB-3D-PROJECTS\Test\Three.js Scroll Worlds + GSAP`. Bắt đầu từ bản sao của Christmas with You và chỉ chỉnh sửa trong thư mục đích. Đọc toàn bộ hai skill `build-threejs-scroll-worlds` và `cinematic-gsap-lenis-motion-system`, demo và các tài liệu kỹ thuật. Áp dụng [MASTER PROMPT](brief/MASTER.txt) về nội dung và [UNIVERSAL MASTER PATCH](brief/PATCH.txt) về kiến trúc. Nếu có khác biệt về Three.js, GSAP, Lenis, ScrollTrigger hoặc quyền điều khiển camera thì PATCH được ưu tiên.

## Trải nghiệm

1. **Sân ga.** Một ngôi làng tuyết 3D có đường ray, tàu đỏ, người tuyết vẫy tay, tháp chuông, đèn đường, sao vàng và thông trang trí. Giữ nền chữ đủ tối. Dùng dòng “Merry Christmas” và tên “Lê Hoài Anh” viết tay màu vàng. Có lối tắt tới quà, đồng hồ theo giờ Việt Nam, thứ Năm 24/12/2026 là đêm lễ vọng, thứ Sáu 25/12/2026 là lễ chính. Thử thời điểm trước, trong và sau lễ.
2. **Phố đêm.** Dạo phố qua bốn tranh mùa đông. Kể về đèn nháy, sắc đỏ yêu thương, xanh thường xuân, tuyết trắng, cửa hiệu, nhà thờ và chuông đêm 24. Có giai điệu Giáng sinh, quế, hồi, bánh gừng, sô-cô-la nóng, bữa tối, những hộp quà được trao đi và lời hẹn ở bên nhau.
3. **Chín biểu tượng.** Kết hợp tranh và lời gợi chuyện về thông Noel, sao Bêlem, hang đá và máng cỏ, ông già Noel, vòng lá mùa Vọng, tất, chuông, kẹo gậy, Bûche de Noël. Chỉ giữ ngang khi chiều rộng và chiều cao cho phép.
4. **Bên lò sưởi.** Để anh nói với em vì sao mùa đông này ấm áp. Giảm nhịp chuyển động, dành thời gian đọc.
5. **Kỷ niệm.** Hiển thị ngay cả 16 ảnh, không buộc mở thêm. Xem lớn bằng chạm, vuốt, mũi tên hoặc bàn phím.
6. **Điều ước.** Chạm ngôi sao trên cây hoặc dùng nút có thể focus để mở lời chúc, viết, lưu và xóa ngay trên máy. Không truyền điều ước qua mạng.
7. **Món quà.** Tận dụng mẫu Blender hiện có. Nơ bung, nắp hé, ánh sáng và sao thoát ra, phong bì màu ngà nhô lên, sáp mở, thư hiện ra. Có nút bỏ qua, đọc lại và mở lại.
8. **Lời chúc.** Khép lại tại quảng trường sáng đèn với tên em, lời chúc, tải thiệp PNG, sao chép và trở về đầu.

Giữ nhạc có sẵn. Yêu cầu phát khi mở trang, thử lại ở tương tác đầu nếu bị chặn và tôn trọng nút tạm dừng. Có âm lượng, tắt tiếng, bật tắt tuyết và giảm chuyển động. Không khôi phục hàng điều hướng hoặc thanh tiến độ ở mép trên. Cho chọn chương trong bảng điều khiển. Bảo vệ ảnh, nhạc và thông tin cá nhân, chỉ chạy cục bộ.

## Quy tắc kỹ thuật và bàn giao

Dùng một scene, một renderer và một camera Three.js liên tục. Dùng một nguồn tiến trình dựa trên chiều cao thực của tài liệu sau refresh. Máy quay thẳng theo vị trí đó, không damping lần hai. Cùng một vị trí tái lập được cảnh khi quay lại. Thay đổi môi trường, sương, ánh đèn và nhân vật theo từng mốc. Chuyển cảnh thuận nghịch, không dịch chuyển tức thời. Lenis chạy trong một GSAP ticker, tắt autoRaf. ScrollTrigger chỉ điều khiển DOM. Trên cảm ứng dùng cuộn tự nhiên. Có chuyển chữ theo từ, ảnh mở dần, parallax, hover, nút hút nhẹ, con trỏ, thao tác chạm và footer. Giữ toàn bộ nội dung khi tắt chuyển động hoặc mất WebGL.

Chạy build, lint, kiểm thử thời gian và trình duyệt. Kiểm tra sáu kích thước, cuộn hai chiều nhanh chậm, kéo thanh cuộn, chạm, đổi chương, tải lại giữa trang, đổi cỡ lúc chạy, đổi tab, lỗi tài nguyên, giảm chuyển động, bàn phím, thu hồi GPU và giải phóng toàn bộ listener, trigger, ticker. Đo tốc độ khung hình thay vì ước lượng. Sửa lỗi, chụp lại, kiểm tra lại. Giao source, dist, cấu hình cá nhân, danh mục tài nguyên, ảnh thật từ trình duyệt, năm báo cáo trong qa, tài liệu vận hành và URL chạy được trên máy.

