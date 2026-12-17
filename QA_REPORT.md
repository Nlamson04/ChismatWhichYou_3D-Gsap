# Giáng sinh có em · Kiểm tra bản Extra

Ngày 17/12/2026 trên máy Windows của dự án. [Mở bản dựng](http://127.0.0.1:4196/) · [Màn hình đầu](screenshots/1440x900/home.jpg) · [Cảnh quà](screenshots/390x844/gift.jpg) · [Thư viện Blender](blender/extra/Veille.blend)

## Khung vòm trên điện thoại

Bản cập nhật phần Không khí Giáng sinh đã được [kiểm tra ở 12 kích thước](reports/mobile-arch/layout.json), gồm điện thoại dọc và ngang, máy tính bảng và máy tính. [Thử thao tác cảm ứng](reports/mobile-arch/touch.json) trên Chromium mô phỏng 390 × 844 gồm cuộn, vuốt ngang, chuyển bằng mũi tên và bàn phím, xoay màn hình, giảm chuyển động và quay lại chế độ thường. Xem [ảnh các cảnh](screenshots/mobile-arch/) hoặc chạy lại bằng `node tests/winter-scenes.mjs` và `node tests/winter-touch.mjs` khi bản dựng đã mở trên cổng 4196.

## Kết quả cuộn

Các số liệu hiệu năng bên dưới được ghi ở bản Extra trước đợt chỉnh khung vòm trên điện thoại.

Chromium 160, ANGLE D3D11 trên AMD Radeon 610M. Các lượt đo dùng bản production tại máy, màn hình 60 Hz. Máy tính dùng khung nhìn 1440 × 900. Điện thoại mô phỏng dùng khung nhìn 390 × 844, DPR 2 và thao tác cảm ứng. Cả hai chạy trên cùng GPU máy tính. Chưa có số liệu từ điện thoại vật lý, Safari hay thiết bị Android độc lập. FPS tính từ khoảng cách giữa các lần trình duyệt gọi requestAnimationFrame, không đo số khung thực sự xuất ra màn hình.

| Phép đo | FPS toàn trang | FPS riêng album | Khung chậm nhất toàn trang |
| --- | --- | --- | --- |
| Con lăn máy tính, 3 vòng | 58,9–59,8 | Không tách riêng | 66,6 ms |
| Vuốt mô phỏng xuống, 17 cử chỉ | 57,2 | 54,4 | 66,8 ms |
| Vuốt mô phỏng lên, 17 cử chỉ | 57,7 | 58,0 | 66,7 ms |
| Cuộn theo khung 1440 px, lần đầu | 57,8 | 58,2 | 66,7 ms |
| Cuộn theo khung 390 px, lần đầu | 58,7 | 58,4 | 66,6 ms |

Khung chậm nhất khi lần đầu đến album theo kịch bản cuộn từng khung là **50,0 ms trên máy tính** và **33,4 ms trên màn hình hẹp**. Khi vuốt xuống, riêng album có khung 50,0 ms. Không lặp lại khung 233 ms trong những lượt đo này. Chưa đạt 60 FPS cố định. Ở phép đo con lăn, 21 ScrollTrigger và 225 bộ lắng nghe sự kiện không tăng qua các vòng.

Bản ghi GPU độc lập với phép đo FPS còn ghi nhận 83 ms tại y = 1275, 83 ms tại y = 10521, 67 ms tại y = 662, 83 ms tại y = 588. Truy vết có thêm chi phí ghi sự kiện. Có thể xem dữ liệu thô cho [con lăn](reports/journey.json), [vuốt](reports/extra/swipe.json), [cuộn theo khung](reports/extra/route.json), [GPU](reports/profile.json) và [mẫu ngắn](reports/performance.json).

Mỗi lần đo toàn tuyến tự động đi 320 bước cho mỗi chiều, đủ hai vòng đi và về. Chỉ đổi vị trí cuộn tài liệu. Vùng album tính từ 1,65 chiều cao màn hình trước mốc Kỷ niệm đến Điều ước. Phép thử vuốt dùng sự kiện cảm ứng của Chromium và chỉ lấy các khung có thay đổi vị trí trang. Với phép thử này vùng album bắt đầu trước mốc Kỷ niệm một màn hình. Các phép thử chờ cảnh sẵn sàng, không cuộn thử trước khi đo lượt đầu.

## Nguyên nhân và thay đổi

- [Truy vết ban đầu](reports/extra/baseline/profile.json) ghi khung 233 ms tại vị trí 8.005 px. Hàng đợi GPU dừng khi Chromium vẽ nền có nhiều điểm màu. [Thử nghiệm tách lớp](reports/extra/isolate.json) giúp loại trừ việc chỉ đổi cách nạp ảnh. Bản mới dùng dải màu PNG 2.048 mẫu, nội suy theo alpha, tách khung xoay, ảnh và chú thích. [Thử nghiệm trên điện thoại](reports/extra/phone-probe.json) cũng chỉ ra chi phí vẽ nền nút mở quà. Băng dán, ruy băng và sắc vàng của nút được chuẩn bị trước.
- [Truy vết vuốt ban đầu](reports/extra/swipe-trace-prior.json) ghi 300 ms ở y = 729, trong đó 294 ms thuộc xử lý sự kiện. Trên trình duyệt hỗ trợ Pointer Events, thao tác vuốt không còn gọi khởi tạo thiết bị âm thanh qua touchend. Trang vẫn yêu cầu phát nhạc khi mở. Nếu trình duyệt chặn, một lần chạm, nhấp hoặc nhấn phím hợp lệ sẽ thử lại. Tùy chọn tạm dừng của người xem có ưu tiên. [Lần vuốt xuống đo lại](reports/extra/swipe.json) có khung dài nhất 66,8 ms.
- Khi trang chuyển từ minh họa sang WebGL trên thiết bị hẹp, bộ theo dõi kích thước đo lại chiều dài nếu bố cục thay đổi. Camera dùng đúng một tiến trình. Lenis trên máy tính và cuộn gốc trên điện thoại đều chuyển vị trí qua cùng bộ điều phối.
- Three.js nạp trước texture và biên dịch chương trình đổ bóng. Một lượt vẽ giới hạn trong một pixel chuẩn bị bộ đệm hình học trước khi hiện cảnh. Bầu trời vẽ sau lớp đặc để tránh tính lại điểm ảnh đã bị che. Gom đèn theo cụm giảm từ 46 xuống 38 lệnh vẽ ở cảnh đầu máy tính. Giữ khử răng cưa, trần DPR 1,35 và 1,55 tương ứng máy tính và điện thoại, 16 ảnh, tuyết, chuyển động theo cuộn, hiệu ứng ánh sáng và mở quà.
- Mốc 60 FPS áp dụng cho lúc cuộn. Khi đứng yên, lớp WebGL giảm tần suất cập nhật ánh đèn. Tuyết và giao diện vẫn chạy trên ticker chung. Khi ẩn tab, quá trình vẽ dừng.

### Kiểm tra lại vị trí khi tải trang

Trong [lần kiểm tra ban đầu](reports/extra/reload-early.log) có một lần trình duyệt chuyển về 8.127 px thay vì 10.967 px sau khi tải lại. Bản sửa đợi phông chữ và sự kiện pageshow hoàn tất rồi khôi phục vị trí đã lưu sau khi đo các đoạn ghim. Nếu người xem cuộn, chạm hoặc dùng phím trước đó, ưu tiên thao tác của họ. [10 lần thử mới](reports/extra/reload.log) giữ đúng cả vị trí Điều ước và hai vị trí lệch +260 px, −2.850 px so với mốc này.

## Tài sản 3D

[Blender MCP 5.3.1](blender/extra/) tạo thư viện riêng. [Bản kiểm tra GLB](reports/extra/audit.json) có 13 mesh, 78.454 tam giác và 3.776.140 byte. Artisan báo 0 mặt suy biến, 0 lỗi hướng mặt, 0 lưới thiếu UV và 0 lưới trống vật liệu. Hai lưới hở là các dải cành cây có mặt trước và sau. GLB báo không nhúng ảnh vì [vật liệu chạy trên trang](src/world/village.ts) dùng UV, màu đỉnh và hai ảnh riêng [fiber](public/assets/models/fiber.png), [sprays](public/assets/models/sprays.png). Tệp hộp quà đã sơn được giữ nguyên, có thêm viền thêu và ô rô. Xem [chi tiết thư viện](WORLD_BIBLE.md) và [danh mục nguồn](ASSET_MANIFEST.json).

## Kiểm tra toàn trang

- [13 kiểm thử tự động](reports/extra/test.log) gồm ngày giờ Việt Nam, tiến trình cuộn, tệp Blender xuất sang web, cấu trúc GLB và bản đồ vật liệu. [Kiểm tra mã](reports/extra/lint.log), TypeScript và [bản dựng](reports/extra/build.log) hoàn tất.
- [12 nhóm thao tác](reports/browser.json) gồm nhạc tự phát và khi bị chặn, xem album, điều ước, lá thư, lưu thiệp, giảm chuyển động, trang tĩnh, tài nguyên thiếu và ngày lễ. Các phản hồi 404 có chủ ý được ghi riêng trong mục expected.
- [14 nhóm kiểm tra cảnh](reports/world.json) gồm chiều đi và về, thay cỡ cửa sổ, chạm sao và hộp quà, mất và phục hồi WebGL, thiếu GLB hoặc từng ảnh vật liệu, dừng và hủy. Sau khi hủy, số bộ hình học và texture do renderer giữ về 0. [Tải lại](reports/extra/reload.log) 10 lần với ảnh tải chậm ở ba vị trí và [ẩn tab trong Edge](reports/visibility.json) đã được thử riêng.
- [Sáu khung nhìn](reports/scenes.json) gồm 1920 × 1080, 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844 và 375 × 812. Ảnh kiểm thử tại [screenshots](screenshots/) và [các cảnh chuyển tiếp](screenshots/transitions/). [Video cuộn thử hai chiều](reports/forward-reverse.webm) dùng để xem bố cục. Quá trình ghi video không dùng để đo FPS.
- [136 mục](reports/extra/assets.json) khớp SHA-256, gồm 105 tài nguyên công khai trong bản dựng. Đã so sánh 25 tệp trong assets/models qua HTTP trên máy. 16 ảnh và 16 ảnh thu nhỏ đều có mặt. Tệp present.glb khớp từng byte với bản gốc.

[Hướng dẫn chạy lại](README.md) · [Kết quả trước khi nâng cấp](reports/extra/baseline/QA_REPORT.md)

Thư, ảnh, bản nhạc, video và ảnh chụp kiểm thử được giữ tại máy. Chưa xuất bản lên mạng.
