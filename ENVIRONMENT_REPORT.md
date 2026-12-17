# Môi trường triển khai

Ngày 17 tháng 12 năm 2026, Windows, PowerShell. Thư mục đích ban đầu trống. Thư mục nguồn và đích không nằm trong repo Git có thể dùng để tạo diff. Đã sao chép mã và tài nguyên sang thư mục mới, không sao chép bản build hay node_modules cũ.

|Thành phần|Phiên bản hoặc cách sử dụng|
|---|---|
|Node.js và npm|26.13.0 và 11.20.0|
|Vite, TypeScript|7.3.8 và 5.9.3, ESM và HTML tĩnh|
|Three.js và type|0.180.0, WebGL2, GLTFLoader|
|GSAP và Lenis|3.15.1 và 1.3.31, ScrollTrigger đi kèm GSAP|
|Blender|5.3.1, MCP xác nhận đúng phiên bản và có Artisan. Không thay đổi cảnh đang mở. Bản sao mô hình đã sơn được xuất trong phiên nền tắt tự chạy mã|
|Playwright|Chromium 160, GPU ANGLE D3D11 AMD Radeon 610M. Bài đổi tab chạy riêng trên Edge 159|
|Máy chủ|Vite dev 127.0.0.1 cổng 5196. Production preview cổng 4196|

Đã đọc hai skill và đối chiếu cách dựng đường máy, điểm sáng, đoạn pin, quyền sở hữu vòng lặp và dọn tài nguyên. Skill Three.js nằm dưới thư mục .agents của người dùng. Skill chuyển động đọc từ bản đã rà soát trong AgentSkills/MengTo-Skills-reviewed. Dùng browser-real-world-qa cho các vòng kiểm tra trình duyệt. Không sửa thư viện skill.

Không cần dịch vụ ngoài để hiển thị. Ảnh, nhạc, phông chữ và mô hình đều cục bộ. Thư mục brief lưu yêu cầu nguồn, không được đưa vào dist. Bản build gồm ảnh đã chuyển WebP và bài hát riêng. Không triển khai công khai.
