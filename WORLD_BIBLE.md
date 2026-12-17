# Đường về dưới tuyết

Đêm 24/12/2026. Anh đưa Hoài Anh từ sân ga qua phố nhà thờ, dừng bên cửa sổ rồi mở món quà. Nhịp cuối là lời chúc ngày 25. Góc nhìn như đứng trong quả cầu tuyết, lam đêm, tuyết trắng xanh, sơn đỏ, đồng xước và đèn mật ong. Dành khoảng tối sau lời chúc.

Một đơn vị bằng khoảng một mét trong mô hình thu nhỏ. Trục đi dọc −Z. Cùng một trời sao, hai hàng nhà, rặng thông và đèn ven đường nối các mốc. Cụm xa tan trong sương. Gom vật liệu theo cụm, dùng ánh sáng giả lập cho hàng trăm bóng, giới hạn mật độ điểm ảnh. Không tải ngoài.

|Mốc|Cảnh và nhịp|Tương tác thay thế|
|---|---|---|
|home|Cây thông, tàu đón khách, người tuyết chào|Mở quà hoặc cuộn|
|christmas-magic|Phố nhà thờ, bốn tấm ảnh dọc lối đi|Nhật ký, ảnh xếp dọc trên màn hẹp|
|symbols|Dây đèn ngang phố, chín tranh|Dải tranh đảo chiều, lưới khi tắt chuyển động|
|warmth|Ánh lửa phía cửa sổ|Ba đoạn lời nhắn|
|memories|Album giấy ngà giữa rừng|16 ảnh, phím mũi tên và vuốt|
|wish|Cây bên trái, đỉnh sao phát sáng|Chạm sao hoặc nút, lưu cục bộ|
|gift|Hộp quà sơn đỏ thắt nơ|Chạm hộp hoặc nút, bỏ qua, thư|
|finale|Thông cuối quảng trường, trời hửng|Đọc lại, lưu, sao chép, về đầu|

Mỗi mốc có vị trí máy, điểm nhìn và tiêu cự theo tỉ lệ khung. Khi giảm chuyển động dùng tranh tĩnh. Nếu mất WebGL trả về tranh, nếu GLB lỗi giữ ảnh kết xuất. Kiểm tra bằng ảnh thật từng cỡ, đối chiếu mốc xuôi và ngược, đo cả khung chậm và tài nguyên sau khi hủy.

## Thư viện Extra

Tệp [Veille.blend](blender/extra/Veille.blend) giữ đơn vị mét và gốc của từng bộ phận. [Bản xuất](public/assets/models/veille.glb) mang UV, pháp tuyến, màu đỉnh và vị trí bóng đèn. Three.js dùng chung hình học cho chín cụm phố. Ánh sáng chấm của tàu di chuyển theo tàu. Các đèn cố định gộp theo cụm, giữ pha sáng riêng của từng bóng.

| Nhóm trong Blender | Vai trò |
| --- | --- |
| Maison, Bois, Chapelle, Lanterne | Nhà gỗ, khung xà, tháp đồng hồ và đèn phố |
| Epicea, Foret, Noel | Cành cong phủ tuyết, rừng ven đường, quả châu, sao và 1.035 điểm sáng trên cây chính |
| Express, Voie | Đầu máy hơi nước, toa khách, ray và tà vẹt |
| Neige, Salut | Người tuyết, mũ, khăn và tay vẫy |
| Broderie, Houx | Viền thêu và cành ô rô lắp vào hộp gốc, nơ và nắp giữ điểm xoay |

Thư viện mở riêng trong trình xem GLB chỉ thể hiện hình học và màu đỉnh. Hai vật liệu trong [village.ts](src/world/village.ts) đọc bản đồ cành cây có kênh alpha và bản đồ gỗ, lụa, độ nhám của vàng từ [thư mục mô hình](public/assets/models/). Để tạo lại các PNG từ nguồn gốc cần kho vật liệu Poly Haven cục bộ của BlenderMCP 5.3 và [atelier.mjs](scripts/atelier.mjs). Các PNG đã được lưu sẵn, không cần kho này để dựng hoặc xem trang.
