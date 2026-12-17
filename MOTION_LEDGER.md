# Chuyển động theo hành trình

|Phần|Điều khiển|Khi cuộn ngược hoặc giảm chuyển động|
|---|---|---|
|Tiến trình|scrollY chuẩn hóa trên chiều dài thật. Nội suy đoạn giữa các điểm đo sau khi refresh|Không tích lũy bước. Mọi tọa độ được tính lại|
|Máy quay|Ba đường cong Catmull–Rom cho vị trí, điểm nhìn, vị trí trên khung và góc nhìn|Đọc trực tiếp route/7. Bật giảm chuyển động trả về tranh tĩnh|
|Nhân vật|Cánh tay người tuyết và tàu phụ thuộc quãng đường. Ánh đèn, sương và trời chuyển dần|Tái lập theo đường đi. Tuyết và đốm sáng có nhịp nền riêng trong ticker|
|Sân ga|Lời chào lần đầu vào trang, giấy và chữ đi lên khi rời|Lời chào trở lại theo cuộn|
|Phố|4 tranh mở bằng mặt nạ trong 2,15 lần chiều cao màn hình|Scrub trực tiếp. Trên màn nhỏ xem lần lượt|
|Biểu tượng|Quãng pin bằng 1,13 lần chiều rộng cần dịch|Đảo dải tranh và đường chỉ vàng. Không đủ chỗ thì dùng lưới|
|Lời nhắn và ảnh|Từng từ, từng hàng ảnh và tiêu đề xuất hiện khi vào khung|Scrub từ 97% đến 68% chiều cao, có thể đảo chiều|
|Điều hướng|Chọn mốc bằng liên kết, chỉ thị chương nằm trong cài đặt. Hover, nút hút nhẹ và cursor sao có giới hạn|Cuộn native trên máy cảm ứng, nhảy ngay khi giảm chuyển động|
|Điều ước|Chiếu tọa độ sao lên nút bàn phím. Hiệu ứng sáng và chuông kéo dài khoảng 1,07 giây|Mở hộp thoại trực tiếp khi giảm chuyển động|
|Quà|GSAP cập nhật trạng thái nơ và nắp, Three.js áp vào model. Phong bì, con dấu, thư do DOM trình bày. Toàn cảnh khoảng 3,52 giây|Bỏ qua, Esc hoặc mở lại. Reset khi ra khỏi cảnh|
|Cuối trang|Hiện footer theo khoảng còn lại tới cuối trang|Có thể đọc, lưu và quay lại bằng bàn phím|

Camera không có timeline GSAP. Các tham số tương tác nhất thời độc lập với tiến trình. Khi đứng yên, chỉ cập nhật đèn 3D khoảng 15 lần/giây. Khi máy quay di chuyển, renderer chạy theo từng nhịp. Tắt hoạt động nền khi tab bị ẩn. Dùng AbortController và context GSAP để thu hồi tài nguyên.
