# Kiểm tra chuyển động

> Bản ghi trước khi nâng cấp mô hình Extra. Số liệu, ảnh và giới hạn hiện tại có trong [báo cáo mới](../QA_REPORT.md). Dữ liệu gốc còn trong [bản đối chiếu](../reports/extra/baseline/).

Kiểm tra trên bản Vite production. Ảnh chụp trong cùng thư mục dùng tên theo ID chương. Dải màn hình ở [máy tính](../screenshots/transitions/1280.jpg) và [điện thoại](../screenshots/transitions/390.jpg) ghi 12 thời điểm giữa các chương mỗi loại. [Ghi hình WebM](../reports/forward-reverse.webm) minh họa cuộn đi và về ở phần đầu. Video kiểm tra không thu âm, không dùng video để tính FPS.

|Khung|Bố cục|Pin|Ảnh tải được|Tràn ngang|
|---|---|---:|---:|---:|
|[1920 × 1080](../screenshots/1920x1080/home.jpg)|Hai cột|2|16|0|
|[1440 × 900](../screenshots/1440x900/home.jpg)|Hai cột|2|16|0|
|[1280 × 720](../screenshots/1280x720/home.jpg)|Hai cột, tranh thu theo chiều cao|2|16|0|
|[768 × 1024](../screenshots/768x1024/home.jpg)|Tiêu đề dưới cây, quà bên phải|0|16|0|
|[390 × 844](../screenshots/390x844/home.jpg)|Chạm, một cột nội dung|0|16|0|
|[375 × 812](../screenshots/375x812/home.jpg)|Chạm, một cột nội dung|0|16|0|

- Tên Lê Hoài Anh được kiểm tra đúng dấu. Các từ trong tiêu đề đạt độ hiện ít nhất 0,99 khi dừng ở mỗi chương. Mở ảnh vòm, trượt dải tranh và ảnh cuối được kiểm tra bằng tọa độ, ảnh chụp, độ hiện của ảnh và vị trí sau khi đổi hướng.
- Đối chiếu [tranh vòm](../screenshots/1440x900/christmas-magic-middle.jpg), [cuối dải biểu tượng](../screenshots/1440x900/symbols-end.jpg), [lò sưởi](../screenshots/390x844/warmth.jpg), [album](../screenshots/390x844/album-all.jpg), [hộp điều ước](../screenshots/390x844/wish-panel.jpg), [phong bì](../screenshots/768x1024/opening.jpg), [thư](../screenshots/390x844/letter.jpg) và [lời kết](../screenshots/1440x900/footer.jpg).
- Đã thử mở quà liên tiếp, bỏ qua, đọc lại, đóng bằng phím, cuộn trong thư, quay về đầu, mở ảnh bằng bàn phím và vuốt ngang. Đã kiểm tra nhạc ở hai chính sách autoplay, thay âm lượng, tắt tiếng và tắt tuyết.
- Khi giảm chuyển động, không có đoạn ghim. Trang ở chế độ không JavaScript vẫn có ảnh, lời chúc và thư. Khi thiếu WebGL2 có thể dùng ngôi sao trên tranh. Khi thiếu GLB vẫn mở thư bằng các lớp kết xuất.

Dữ liệu kiểm tra nằm ở [scenes.json](../reports/scenes.json), [browser.json](../reports/browser.json) và [world.json](../reports/world.json). Các cỡ điện thoại và máy tính bảng được mô phỏng trên Chromium, chưa thử trên thiết bị iOS hoặc Android vật lý.
