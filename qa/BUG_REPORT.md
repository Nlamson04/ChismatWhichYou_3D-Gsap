# Lỗi và cách xử lý

> Bản ghi trước khi nâng cấp mô hình Extra. Số liệu, ảnh và giới hạn hiện tại có trong [báo cáo mới](../QA_REPORT.md). Dữ liệu gốc còn trong [bản đối chiếu](../reports/extra/baseline/).

|Mức|Hiện tượng và nguyên nhân|Cách sửa|Đối chiếu|
|---|---|---|---|
|P1|Tải lại ở Điều ước đôi khi về 8.127 thay vì 10.967 px. Hai khoảng ghim đang bị tháo hoặc tạo lại khi trình duyệt lưu và khôi phục vị trí.|motion.ts ghi vị trí trong sessionStorage trước khi teardown. Đợi phông chữ và refresh để khôi phục trong cùng tab, chỉ khi URL và chiều rộng khớp, chưa có thao tác mới. Ưu tiên vị trí thực nếu đã cuộn khỏi hash.|[Trước](../reports/before/reload.log) · [Sau](../reports/reload.log) · [Kiểm tra thao tác](../reports/browser.json)|
|P1|Cảnh báo INVALID_OPERATION khi giải phóng hình học sau lúc mất và khôi phục WebGL. Tài nguyên của context cũ còn giữ listener GPU.|world/index.ts giải phóng geometry và material lúc context mất, giữ dữ liệu CPU để nạp lại. Khi không có context thì tranh vẫn dùng được.|[Log ban đầu](../reports/before/world.json) · [Bài context và cleanup](../reports/world.json)|
|P1|Khung dọc đặt cây thông ở dưới lời chúc, đồng thời nền CSS cũ che phần kết. Phép dịch trục Y của film bị đảo.|Đổi dấu setViewOffset theo hệ tọa độ màn hình và bố trí lại lớp chữ, ảnh dự phòng trong world.css.|[Trước](../reports/before/check-390-0.jpg) · [Sau](../screenshots/390x844/home.jpg)|
|P2|Một cột đèn xuyên nơ quà, tuyết chạm chân hộp, tàu chưa đặt đúng ray.|Đổi vị trí đạo cụ dọc tuyến trong village.ts và đặt trục bánh trên ray. Xoay hộp cho thấy cả cạnh và nơ.|[Trước](../reports/before/check-1440-6.jpg) · [Sau](../screenshots/1440x900/gift.jpg)|
|P2|Ở 768 × 1024 hộp quà bị cắt bên phải và nền cảnh sau lọt vào. Góc nhìn cho màn ngang quá hẹp trong khung dọc chia đôi.|Nới góc ống kính theo tỉ lệ, dành đủ chiều cao cho quà và cây, căn lại phần kết trên tablet.|[Trước](../reports/before/tablet-gift.jpg) · [Sau](../screenshots/768x1024/gift.jpg) · [Kết](../screenshots/768x1024/footer.jpg)|
|QA|Playwright giữ focus cho trang nên thao tác đổi tab trong bối cảnh mặc định không phát visibilitychange. Thử nghiệm đầu thiếu bằng chứng.|tests/visibility.mjs mở Edge bằng hồ sơ tạm và pipe cục bộ, kích hoạt tab thứ hai thật rồi quay lại. Đếm số cập nhật lúc hidden và visible.|[Kết quả đổi tab](../reports/visibility.json)|
|Build|Cụm JavaScript Three.js đầu tiên khoảng 599 kB sau minify.|Chia riêng core, renderer, loader và mã thế giới trong vite.config.ts. Trình nạp 3D chạy sau HTML, không nạp khi mở ở chế độ giảm chuyển động.|[Build](../reports/build.log)|

Mẫu GLB không nhúng ảnh và không có UV. Bộ kiểm tra [audit_glb](../reports/model.txt) ghi nhận các cảnh báo này. Các vật liệu dùng màu trực tiếp, độ kim loại và độ nhám. Chúng không lấy mẫu ảnh qua UV. Đã kiểm tra bề mặt trong ảnh mở quà. Nếu bổ sung họa tiết dạng ảnh thì cần tạo UV trước.

Lỗi 404 trong mục expected của browser.json do kịch bản cố tình chặn ảnh, nhạc và lớp quà. Kiểm tra đường tải bình thường tách riêng. Không ghi số lỗi cũ thành kết quả bản mới.

### Điểm còn cần theo dõi

Lần cuộn đầu còn khựng ngắn ở đoạn chuyển sang album. Thử nghiệm Chromium cho thấy thời gian dài nằm ở tác vụ raster GPU. Đã tách các lớp chữ, nút và khung ảnh trên máy tính để bộ tổng hợp có thể tái sử dụng chúng. Trong lần đo cuối, khung chậm trên đường về đầu trang đã giảm, nhưng vẫn còn một khung 233,4 ms ở lượt đi đầu. [Hiệu năng](PERFORMANCE_REPORT.md) trình bày đầy đủ các lượt.

Hai lần chạy thử tự động cạnh tranh tài nguyên với ghi hình. Một ảnh chụp hoàn tất sau lúc nút bỏ qua đã tự ẩn, và một phép đo ẩn tab bắt đầu trước sự kiện hidden. Đã tách chụp mở hộp khỏi bài thử bấm bỏ qua, đo thời gian ẩn tính từ trạng thái trình duyệt và chạy lại từng bài. [Kiểm tra quà](../reports/world.json) và [đổi tab](../reports/visibility.json) ghi kết quả sau sửa.
