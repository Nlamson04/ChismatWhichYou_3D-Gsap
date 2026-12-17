# Kiểm tra cuộn và vị trí đọc

> Bản ghi trước khi nâng cấp mô hình Extra. Số liệu, ảnh và giới hạn hiện tại có trong [báo cáo mới](../QA_REPORT.md). Dữ liệu gốc còn trong [bản đối chiếu](../reports/extra/baseline/).

Bản production cổng 4196. Dùng Playwright với Chromium và một phiên Microsoft Edge riêng cho việc đổi tab. Các phép đo tọa độ lấy từ API kiểm tra chỉ có khi URL mang `?qa`. Không bật API này khi mở thiệp thông thường.

|Thử nghiệm|Cách kiểm tra và kết quả|Bằng chứng|
|---|---|---|
|01 · Xuôi chậm|Đi lần lượt qua 85 tọa độ từ đầu tới cuối. Kiểm tra scrollY, tiến trình, Lenis, khung ngang và khoảng ghim.|[world](../reports/world.json)|
|02 · Ngược|So khớp lại 85 mẫu gồm XYZ máy, XYZ điểm nhìn, FOV, góc tay, vị trí tàu và tiến trình cục bộ ở độ chính xác 5 chữ số thập phân.|[world](../reports/world.json)|
|03 · Nhanh|Bánh xe đi từ 0 tới khoảng 307 px ở nhịp ngắn, sau đó tới 5.203 px bằng một lượt lớn, rồi đảo chiều. Đầu và cuối dải tranh đều tới được.|[browser](../reports/browser.json)|
|04 · Kéo scrollbar|Bật thanh cuộn trên Chromium 1440 × 900. Nhấn, kéo núm thật qua 20 bước. Kiểm tra mức dịch chuyển lớn hơn 500 px.|[performance](../reports/performance.json)|
|05 · Chạm|Gửi touchStart, chuỗi touchMove và touchEnd trên khung 390 × 844. Không có Lenis trên khung này. Đã thử vuốt trình xem ảnh. Chưa dùng trackpad cơ học.|[world](../reports/world.json) · [album](../reports/browser.json)|
|06 · Điều hướng|Bấm đủ tám điểm dừng, kiểm tra aria-current và tọa độ dừng sai khác dưới 2 px. Kiểm tra hộp nhật ký và thoát bằng Esc.|[world](../reports/world.json)|
|07 · Reload|Ở trang không có hash, kiểm tra tọa độ và pose máy sau khi tải lại giữa dải ngang. Có hash, tải lại 5 lần tại 10.967, 11.227 và 8.117 px, giữ chính xác vị trí kể cả khi đã cuộn khỏi mục chọn.|[trước](../reports/before/reload.log) · [sau](../reports/reload.log)|
|08 · Đổi kích cỡ|Thay đổi chiều rộng khi cuộn tới 760, 1280, 740 và 1440. Pin thay đổi 0, 2, 0, 2. Số trigger trở lại mức cũ trên cùng khung.|[cycles](../reports/world.json)|
|09 · Đổi tab|Edge chuyển sang tài nguyên SVG cùng origin. Trong 10,537 giây ẩn, bộ đếm cập nhật giữ ở 13 và bộ đếm render giữ ở 4. Khi trở lại tăng tới 42 và 12.|[visibility](../reports/visibility.json)|
|10 · Giảm chuyển động|Thay đổi thiết lập hệ điều hành hai vòng và thử nút thủ công. Khi bật, số trigger, Lenis và pin đang chạy đều bằng 0. Khi tắt, số trigger trở về ban đầu.|[world](../reports/world.json) · [browser](../reports/browser.json)|

Khi Lenis quản lý bánh xe, tham số lerp là 0,08. Conductor không thêm một tầng làm mượt. Mỗi vị trí được suy ra từ quãng đường cuộn thật, vì vậy thao tác kéo thanh cuộn và cuộn cảm ứng không cần bộ dịch riêng. Máy quay giữ khung cuối ở phần chân trang. Đốm sáng, tuyết đang rơi và tương tác mở thư có thời gian riêng, không dùng làm tiêu chí trùng khớp từng pixel.

Đoạn ghi [đi và về](../reports/forward-reverse.webm) dành để kiểm tra nhịp và hướng, không dùng làm số đo hiệu năng.
