# Đối chiếu kiến trúc

> Bản ghi trước khi nâng cấp mô hình Extra. Số liệu, ảnh và giới hạn hiện tại có trong [báo cáo mới](../QA_REPORT.md). Dữ liệu gốc còn trong [bản đối chiếu](../reports/extra/baseline/).

|Trách nhiệm|Bản nguồn|Bản hiện tại|
|---|---|---|
|Điều phối|Lenis desktop cập nhật trong ticker. Tuyết có callback ticker riêng|Một callback trong motion.ts. Gọi lenis.raf với mili giây, lấy scrollY, tính trạng thái, dựng cảnh và vẽ tuyết. autoRaf tắt|
|Hình ảnh|Tranh WebP, bốn ảnh vòm và ba lớp kết xuất của quà|Thêm world/index.ts, craft.ts, sky.ts, village.ts và mô hình GLB. Giữ nguyên tranh dự phòng, ảnh cá nhân và nhạc|
|Tiến trình|Đo khối DOM cho header và khi resize|conductor.ts lấy khoảng cách từ đầu trang sau refresh, nội suy giữa tám mốc thật. Hai đoạn ghim nằm trong chiều dài tài liệu|
|Camera|Chưa có camera WebGL|Một PerspectiveCamera. Đường vị trí, hướng nhìn và tiêu cự nhận cùng tham số. Không dùng tween hoặc damping cho camera|
|Giao diện|Một số reveal chỉ diễn một lần|ScrollTrigger scrub trực tiếp cho chữ, mặt nạ ảnh, dải tranh và footer. Lời chào lần đầu và mở thư là các hoạt cảnh độc lập|
|Tương tác|Chạm nút và hình hộp|Raycaster cho hình cầu quanh quà và sao. Nút DOM trên ngôi sao chiếu theo camera, có phím và nút mở riêng|
|Thiết bị|Cảm ứng cuộn tự nhiên|Giữ cuộn gốc, không ghim. Giảm chuyển động bỏ Lenis, trigger và cảnh động. Bộ ảnh, thư, quà và lời chúc vẫn truy cập được|
|Vòng đời|AbortController và GSAP context|Gỡ ticker, Lenis, listener và observer. Dọn geometry, VAO, material và renderer thuộc cảnh. Tạm dừng khi ẩn tab hoặc có dialog|

Không có camera thứ hai và không dùng scrollerProxy. Canvas thứ hai là lớp tuyết 2D chạy chung callback, không có WebGL context thứ hai. Mã dựng thế giới được nạp động, chia thành nhóm core, renderer, GLTF và world. Shader đốm sáng làm việc với điểm màu gộp theo cụm. Ánh sáng mô phỏng từ đèn nhà không tạo hàng trăm PointLight.

[Kiểm tra trạng thái](../reports/world.json) ghi số trigger, hình học, vị trí máy và tọa độ chạm. [Bản đồ thế giới](../WORLD_BIBLE.md) và [sổ chuyển động](../MOTION_LEDGER.md) giải thích từng cảnh.
