import sizes from './photo-sizes.json'
const captions: [number, string, string][] = [
  [
    1,
    'Hai đứa trong chiếc gương tròn, giữa nơ đỏ và những quả châu',
    'Chiếc gương nhỏ vừa đủ cho hai đứa.',
  ],
  [3, 'Hai đứa đội mũ và chụp ảnh trước gương', 'Thích nhất là được đứng cạnh em.'],
  [4, 'Hai đứa tựa đầu bên nhau dưới nắng', 'Ước gì thời gian chậm lại một chút.'],
  [6, 'Hai đứa hiện lên trong chiếc gương cầu trên cao', 'Một góc thế giới có cả hai ta.'],
  [2, 'Em đeo kính, giơ hai tay trước ống kính', 'Hai chữ V, một nụ cười sau khẩu trang.'],
  [5, 'Hai gương mặt ghé sát vào khung hình', 'Lại gần nhau một chút nữa.'],
  [7, 'Em mặc tạp dề hồng với chiếc lá xanh ngộ nghĩnh', 'Chiếc lá xanh và đôi má phồng.'],
  [8, 'Em ngồi giữa hoa trắng trong khu vườn', 'Hoa xinh, người bên hoa còn xinh hơn.'],
  [9, 'Hai khung chân dung áo đen giữa tán cây', 'Hai khung hình nhỏ, một khoảng xanh.'],
  [10, 'Em mặc váy sọc đỏ, chụp qua gương', 'Sắc đỏ anh thích.'],
  [11, 'Em che nắng bằng tay, áo sơ mi trắng', 'Nắng lọt qua kẽ tay.'],
  [12, 'Em chống cằm và nhìn vào ống kính', 'Ánh nhìn làm anh quên mất định nói gì.'],
  [13, 'Em mặc váy sáng màu, giữa hoa và gấu bông', 'Giữa những dịu dàng.'],
  [14, 'Em khoác áo xanh bên những tán lá', 'Mùa xanh của anh.'],
  [15, 'Em bên bàn ăn dưới ánh đèn vàng', 'Thêm thật nhiều bữa tối cùng nhau nhé.'],
  [16, 'Em đứng trên vỉa hè dưới ánh đèn phố', 'Và thêm thật nhiều lần đi cạnh nhau.'],
]
export const memories = captions.map(([i, alt, caption]) => ({
  id: String(i).padStart(2, '0'),
  alt,
  caption,
  width: sizes[i - 1][0],
  height: sizes[i - 1][1],
}))
