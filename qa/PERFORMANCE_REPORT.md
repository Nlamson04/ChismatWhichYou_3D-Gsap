# Đo chuyển động và tài nguyên

> Bản ghi trước khi nâng cấp mô hình Extra. Số liệu, ảnh và giới hạn hiện tại có trong [báo cáo mới](../QA_REPORT.md). Dữ liệu gốc còn trong [bản đối chiếu](../reports/extra/baseline/).

Trình duyệt Chromium 160.0.8195.19 trên Windows, ANGLE Direct3D 11, AMD Radeon 610M. Trang từ máy chủ Vite preview, tài nguyên cục bộ. Số đo là nhịp callback requestAnimationFrame trong trình duyệt. Không phải cam kết tốc độ trên thiết bị khác. Không ghi video đồng thời trong phép đo chính.

## Mẫu khoảng 2,3 giây từ đầu trang

|Khung|Đứng yên, FPS|Cuộn, FPS|p95 khung, ms|Khung dài nhất, ms|Số khung trên 25 ms|LCP, ms|CLS|
|---|---:|---:|---:|---:|---:|---:|---:|
|1440 × 900|60|57,4|16,8|83,4|2|1608|0,0114|
|390 × 844|60|57,8|16,8|49,9|4|432|0,0000|

Dùng bánh xe trên máy tính và cuộn mượt gốc ở khung điện thoại với DPR thiết bị mô phỏng bằng 2. Tốc độ trong bảng tính từ callback trình duyệt trong cả khoảng đo, gồm thời gian chậm dần. Hai mẫu đều có render WebGL trong khi di chuyển. Khi đứng yên, cảnh 3D chỉ vẽ lại ánh đèn khoảng 15 lần mỗi giây. Canvas 2D vẫn vẽ tuyết ở nhịp trình duyệt. Kéo thanh cuộn thật trên khung desktop từ đầu tới 7313 px. [Bản ghi chi tiết](../reports/performance.json).

## Ba lượt cuộn trọn trang ở 1440 × 900

|Lượt|Hướng|FPS|Thời gian chuyển động, ms|Khung trên 25 ms|Chậm nhất trong nhóm trên 25 ms|Listener cuối|Geometry cuối|
|---|---|---:|---:|---:|---:|---:|---:|
|1|Đi|55,8|6433|6|233,4 ms|212|44|
|1|Về|60|5933|0|—|212|44|
|2|Đi|59,5|5950|3|33,4 ms|212|44|
|2|Về|59,7|5983|2|33,4 ms|212|44|
|3|Đi|58,9|6100|7|33,4 ms|212|44|
|3|Về|59,3|6000|4|33,4 ms|212|44|

Trung bình cộng sáu lượt là 58,9 FPS. [Chi tiết từng lượt, heap JS và số khung 3D](../reports/journey.json). Test gửi các sự kiện bánh xe 390 px, cách nhau ít nhất 95 ms. Khoảng đo tính từ chuyển động đầu đến cuối. Mỗi lượt kiểm tra đủ 16 ảnh, một canvas WebGL, hai pin, số trigger, vị trí cuối, trạng thái WebGL và lỗi ảnh. Các lần thử có chạy tác vụ khác cùng máy đã xuất hiện khung dài, gồm [lượt có đo và đọc tệp đồng thời](../reports/before/journey-with-shell.json). Đã chạy lại riêng sáu chiều liên tục, không mở thêm tiến trình trong lúc lấy mẫu.

## Biện pháp và giới hạn

- Ghép hình theo từng cụm phố và vật liệu. Hạt phát sáng chung shader, không dựng đèn vật lý riêng cho mỗi bóng. Giới hạn DPR 1,35 và 1,55 tùy màn hình, giữ khử răng cưa. Loại cụm xa ngoài màn sương, giảm số tam giác mặt đất và tránh cấp lại vùng vẽ khi refresh không đổi kích thước.
- Ở đầu trang 1440 × 900 có 17 lệnh vẽ và 157426 tam giác. Hộp dùng màu vật liệu. Mảng hình học ở RAM được giữ để phục hồi sau khi mất WebGL. Không dùng texture ảnh trong renderer 3D. Tranh, phông và ảnh thật do trình duyệt tải cho DOM, không nằm trong bộ đếm texture của Three.js.
- Kiểm tra [dispose](../reports/world.json) xác nhận không còn trigger, pin, Lenis, geometry hay texture đang được module quản lý và không tăng bộ đếm khung sau khi hủy. Đây là phép kiểm trong phiên hữu hạn, không đo bộ nhớ GPU của cả hệ điều hành.
- Mục tiêu khoảng 60 FPS, có thể hụt khung trên lượt tải đầu hoặc khi tài nguyên máy bị chia sẻ. Không thử điện thoại thật và không có số đo trên mạng di động.

## Kiểm tra các khung chậm

[Trace Chromium trước khi tách lớp](../reports/before/profile.json) cho thấy GPU mất nhiều thời gian raster ở đầu album và khi quay về sân ga. Sau khi đặt chữ, nút và khung ảnh trên các lớp có thể tái sử dụng ở desktop, lượt về đầu tiên đạt 60 FPS, không có khung trên 25 ms trong mẫu này. Lượt đi đầu còn một khung 233,4 ms ở gần đầu album. Hai lượt đi tiếp không vượt 33,4 ms. Tắt riêng ảnh trong thử nghiệm chẩn đoán vẫn tái hiện lần chậm này nên chưa thể kết luận do tệp ảnh. Bản bàn giao giữ đủ ảnh, độ phân giải và hiệu ứng. Xem [trước](../reports/before/journey-first.json) và [sau](../reports/journey.json).
