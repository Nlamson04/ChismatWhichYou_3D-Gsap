import {stops,names} from './conductor'
import { personal as p } from './data/personalization'
import { symbols } from './data/symbols'
const safe = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const name = safe(p.recipientName)
const paths: Record<string, string> = {
  music:
    'M9 18V5l12-3v13M9 9l12-3M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M21 15a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
  snow: 'M12 1v22M2.5 6.5l19 11m0-11-19 11M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1 0-4m10 14v-4l4-1M3 14l4 1v4M17 5v4l4 1',
  gift: 'M3 11v10h18V11M2 7h20v4H2zM12 7v14M12 7C5 7 4 5 5 3s5-1 7 4Zm0 0c7 0 8-2 7-4s-5-1-7 4Z',
  arrow: 'M2 12h19m-7-7 7 7-7 7',
  down: 'M12 3v18m-7-7 7 7 7-7',
  close: 'M5 5l14 14M5 19 19 5',
  volume: 'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12',
  motion: 'M8 5v14m8-14v14',
  heart: 'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',
  download: 'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',
  copy: 'M9 8h12v13H9zM15 5V2H3v13h3',
  mail: 'M2 5h20v14H2zM2 5l10 8L22 5',
}
const icon = (key: string) =>
  `<svg class="icon ${key === 'close' ? 'cross' : key}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const deco = (n: string) => './assets/decorations/' + n
const image = (n: string) => './assets/images/' + n + '.webp'
const pic = (n: string, alt: string, cls = '', hero = false) =>
  `<picture class="${cls}"><source media="(max-width:760px)" srcset="${image('small-' + n)}${cls === 'scene-art' ? ' 1x, ' + image(n) + ' 2x' : ''}"><img src="${image(n)}" alt="${alt}" width="${['christmas-tree', 'christmas-street', 'nativity', 'love-letter'].includes(n) ? 1122 : 1672}" height="${['christmas-tree', 'christmas-street', 'nativity', 'love-letter'].includes(n) ? 1402 : 941}" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`
const ornament = `<span class="flourish" aria-hidden="true"><i></i>✦<i></i></span>`
const label = (n: string) => `<div class="label"><i></i>${n}<i></i></div>`
const x = `<button class="close" aria-label="Đóng">${icon('close')}</button>`
const letter = `<article class="paper"><span class="holly">❦</span><h2 id="letter-title">Gửi ${name}, cô gái anh yêu.</h2><p>Giáng sinh ${p.christmasYear},</p>
 ${p.loveLetter.map((line) => `<p>${safe(line)}</p>`).join('')}
 <p><strong>Merry Christmas, ${name}.</strong></p><p class="dear">Anh yêu em. <span>❤️</span></p><p class="sign">${safe(p.senderName)}</p></article>`
export function page() {
  return `
<a class="skip" href="#christmas-magic">Bỏ qua phần mở đầu</a>
<canvas id="village" aria-hidden="true"></canvas>
<canvas id="snow" aria-hidden="true"></canvas>
<header>
 <a class="brand" href="#home" aria-label="Giáng sinh có em • Trang đầu"><img src="${deco('logo.svg')}" width="44" height="51" alt=""><span>Giáng sinh có em</span></a>
 <div class="controls">
 <button id="music" aria-label="Bật nhạc Giáng sinh" aria-pressed="false">${icon('music')}<span>Bật nhạc</span></button>
 <button id="settings" title="Âm lượng và chuyển động" aria-label="Âm lượng và chuyển động" aria-expanded="false" aria-controls="tools"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h4m4 0h8M4 16h8m4 0h4"/><circle cx="10" cy="8" r="2"/><circle cx="14" cy="16" r="2"/></svg></button>
 </div>
 <aside id="tools" data-lenis-prevent hidden>
 <label for="volume">Âm lượng nhạc</label>
 <div><input type="range" id="volume" min="0" max="100" value="35"><button id="mute" aria-pressed="false" aria-label="Tắt tiếng">${icon('volume')}</button></div>
 <button id="snow-button" aria-pressed="true">${icon('snow')}<span>Tuyết rơi</span></button>
 <button id="reduce" aria-pressed="false">${icon('motion')}<span>Giảm chuyển động</span></button>
 <nav id="route" aria-label="Các điểm dừng"><strong>Hành trình <small id="where">01 / 08</small></strong>${stops.map((id,i)=>`<a href="#${id}">${names[i]}</a>`).join('')}</nav>
 </aside>
</header>
<audio id="song" loop preload="none" src="${safe(p.audioFile)}"></audio>
<main>
<section id="home" aria-labelledby="hero-title">
 ${pic('christmas-village', 'Ngôi làng trong tuyết, cây thông rực sáng dưới ánh trăng', 'vista', true)}
 <div class="lights" aria-hidden="true"></div>
 <img class="pine" alt="" src="${deco('pine.svg')}" width="360" height="170">
 <div class="hero-copy">
   <div class="year"><i></i><b>✧</b> ${p.christmasYear} <b>✧</b><i></i></div>
   <h1 id="hero-title"><span class="mask"><span class="caps" lang="en">Merry Christmas</span></span> <span class="mask handwriting"><span>${name}</span></span></h1>
   <div class="hero-intro"><p>${safe(p.greeting)}</p><p>${safe(p.intro)}</p></div>
   <a class="primary" data-magnetic href="#gift" id="open-gift">${icon('gift')} Mở món quà của anh ${icon('arrow')}</a>
 </div>
 <div class="footnote"><span class="date">24 <i></i> 25 . 12 . ${p.christmasYear}</span>
 <a href="#christmas-magic" class="begin"><span class="mouse"></span><span>Cuộn xuống<span class="long"> để bắt đầu hành trình Giáng sinh của chúng mình.</span></span></a>
 <button id="snow-quick" aria-pressed="true">${icon('snow')}<span>Tuyết rơi</span></button></div>
</section>
<div class="countdown" id="countdown"><div><span class="eyebrow">Thứ Năm 24/12 · Lễ vọng &nbsp; / &nbsp; Thứ Sáu 25/12 · Lễ chính</span><p id="season">Đếm ngược đến Giáng sinh.</p></div><div class="clock" role="timer" aria-live="off" hidden>${['Ngày', 'Giờ', 'Phút', 'Giây'].map((u) => `<span><b>00</b> ${u}</span>`).join('')}</div></div>
<section id="christmas-magic" class="magic">
 <div class="magic-reel"><div class="magic-pin">
 <div class="magic-copy">${label('Không khí Giáng sinh')}
 <h2 data-motion-text>Giáng sinh là mùa của những điều <em>kỳ diệu.</em></h2>
 <div class="magic-message"><p>Khi những con phố bắt đầu lung linh ánh đèn, khi tiếng chuông ngân vang và những giai điệu Giáng sinh trở lại, thế giới dường như trở nên dịu dàng hơn.</p>
 <p class="thought">Và giữa tất cả những điều đẹp đẽ ấy, anh lại nghĩ đến em.</p>
 <button id="journal-open" aria-haspopup="dialog">Dạo phố cùng anh ${icon('arrow')}</button></div>
 <div class="magic-index" aria-hidden="true">01 <i><b></b></i> 04</div>
 </div>
 <div class="scene-mount"><div class="scenes" id="winter-scenes">${[
   ['christmas-village', 'Tuyết rơi trên mái nhà'],
   ['christmas-street', 'Con phố sáng đèn'],
   ['christmas-tree', 'Cây thông bên cửa sổ'],
   ['cozy-christmas', 'Hơi ấm sum vầy'],
 ]
   .map(
     ([key, alt], i) =>
       `<figure>${pic(key, alt, 'scene-art')}<figcaption><span class="scene-number">0${i + 1} &nbsp; / &nbsp; </span><span class="scene-caption">${alt}</span></figcaption></figure>`,
   )
   .join('')}</div>
 </div><div class="scene-nav" role="group" aria-label="Chuyển cảnh Giáng sinh">
   <button type="button" class="scene-prev" aria-label="Cảnh trước" aria-controls="winter-scenes">${icon('arrow')}</button>
   <div class="scene-meter" aria-hidden="true"><span>01</span><i><b></b></i>04</div>
   <button type="button" class="scene-next" aria-label="Cảnh tiếp theo" aria-controls="winter-scenes">${icon('arrow')}</button>
 </div>
 </div></div>
</section>
<section id="symbols">
 <div class="symbols-pin">
 <div class="symbols-title">${label('Chín biểu tượng')}<h2 data-motion-text>Những điều nhỏ bé <em>làm nên Giáng sinh.</em></h2></div>
 <div class="gallery"><div class="strip">${symbols.map(([k, title, copy], i) => `<article><img width="410" height="410" loading="lazy" src="${deco(k + '.webp')}" alt="${title}"><small>0${i + 1}</small><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div></div>
 <div class="strip-progress" aria-hidden="true"><i></i></div>
 </div>
</section>
<section id="warmth" class="photo-scene" data-parallax-section>
 ${pic('cozy-christmas', 'Lò sưởi, tất đỏ, hai cốc sô-cô-la nóng và bánh khúc cây', 'vista')}
 <div class="fire" aria-hidden="true"></div>
 <div class="words">
 ${label('Mùa đông của chúng mình')}
 <h2 data-motion-text>Điều ấm áp nhất <em>của mùa đông.</em></h2>
 <p data-reveal>Người ta nói mùa đông trở nên ấm áp hơn khi có một người để yêu thương.</p>
 <p data-reveal>Với anh, sự ấm áp ấy không chỉ đến từ ánh lửa, chiếc áo len hay một cốc sô-cô-la nóng.</p>
 <p class="thought" data-reveal>Mà còn đến từ việc biết rằng, trong thế giới rộng lớn này, anh có em.</p>
 </div>
</section>
<section id="memories">
 ${label('Album của chúng mình')}
 <h2 data-motion-text>Những khoảnh khắc <em>có em.</em></h2>
 <p class="album-note">${safe(p.dedication)}</p>
 <div class="album" data-reveal-group>
 ${p.photoGallery.map(({ id, alt, caption, width, height }, i) => `<a class="print" aria-haspopup="dialog" data-reveal-item href="./assets/photos/photo-${id}.webp" data-photo="${i}" style="--turn:${[-2.3, 1.3, -1, 2.1][i % 4]}deg"><figure><div><img loading="lazy" decoding="async" width="${width}" height="${height}" src="./assets/photos/thumb-${id}.webp" alt="${safe(alt)}"></div><figcaption>${safe(caption)}</figcaption></figure></a>`).join('')}
 </div>
</section>
<section id="wish">
 <div class="wish-tree">${pic('christmas-tree', 'Cây thông trang trí ruy băng đỏ và ngôi sao vàng')}
 <button id="star" aria-label="Chạm vào ngôi sao và ước một điều nhé." aria-haspopup="dialog"><img src="${deco('star.svg')}" width="62" height="62" alt=""></button>
 <div class="bulbs" aria-hidden="true"></div></div>
 <div class="wish-copy">${label('Dành cho ' + name)}<h2 data-motion-text>Điều ước Giáng sinh <em>của em.</em></h2>
 <button class="link" id="make-wish">Chạm vào ngôi sao và ước một điều nhé. <span>✧</span></button>
 <noscript><p>${safe(p.wish)}</p></noscript></div>
</section>
<section id="gift">
 <div class="gift-copy">${label('Từ anh, gửi em')}<h2 data-motion-text>Một món quà chỉ <em>dành riêng cho em.</em></h2>
 <p>${safe(p.nickname)} à, anh có một món quà nhỏ muốn dành tặng em.</p>
 <button class="primary" id="unwrap" aria-haspopup="dialog" data-magnetic>${icon('gift')} Mở quà của anh ${icon('arrow')}</button>
 <button id="skip-open" hidden>Đọc thư ngay</button></div>
 <div class="present" aria-hidden="true">
 <div class="aura"></div><div class="box">
 <img loading="lazy" src="${deco('gift-base.png')}" alt="" width="768" height="768">
 <div class="envelope"><div class="note">${name}<small lang="en">${safe(p.subtitle)}</small></div><div class="flap"></div><img loading="lazy" src="${deco('seal.svg')}" alt=""></div>
 <div class="top"><img loading="lazy" src="${deco('gift-lid.png')}" alt="" width="768" height="768"><img class="bow" loading="lazy" src="${deco('gift-bow.png')}" alt="" width="768" height="768"></div></div>
 </div>
</section>
<noscript>${letter.replace('id="letter-title"', '')}</noscript>
<section id="finale" class="photo-scene" data-parallax-section>
 ${pic('christmas-finale', 'Cây thông vàng trong quảng trường làng về đêm', 'vista')}
 <div class="last">${label(p.christmasDate)}
 <h2 data-motion-text lang="en">Merry Christmas, My Love.</h2>
 <div class="script">${name}</div>
 <p>${safe(p.postcardMessage)}</p><p>${safe(p.closing)}</p>
 <p class="thought">${safe(p.finalMessage)}</p>
 <div class="actions"><button id="reread">${icon('mail')} Đọc lại lá thư</button><button id="replay">${icon('gift')} Mở lại món quà</button>
 <button id="download">${icon('download')} Lưu thiệp Giáng sinh</button><button id="copy">${icon('copy')} Copy lời chúc</button></div></div>
 <footer><span>Made with love, especially for ${name}.</span><a href="#home">Trở về đầu trang ${icon('down')}</a></footer>
</section>
</main>
<dialog id="journal" data-lenis-prevent aria-labelledby="journal-title">${x}
 ${ornament}<h2 id="journal-title">Đêm 24, mình đi chậm thôi em nhé.</h2>
 <p>Đêm lễ vọng, thứ Năm 24/12/2026, anh muốn nắm tay em đi từ quán cà phê góc phố tới nhà thờ. Đèn vàng mắc ngang đường, đèn màu chớp bên cửa kính trung tâm thương mại. Nơ đỏ gợi tình yêu, cành thông xanh gợi sức sống, còn tuyết trắng thì tinh khôi như tờ giấy anh vừa trải ra để viết cho em.</p>
 <p>Em có nghe thấy không? Từ đầu tháng Mười Hai đã có <i>Jingle Bells</i>, <i>We Wish You a Merry Christmas</i> và <i>All I Want for Christmas Is You</i>. Tối nay, khi tiếng chuông nhà thờ ngân lên, anh muốn đứng lại nghe trọn bài <i>Đêm Thánh Vô Cùng</i> (Silent Night) cùng em.</p>
 <p>Trong tiệm bánh có hương quế, hồi, gừng nướng và mùi gỗ thông. Mình gọi hai cốc sô-cô-la nóng, bẻ đôi chiếc bánh quy gừng. Phần nhiều sô-cô-la hơn anh để em.</p>
 <p>Sáng lễ chính, thứ Sáu 25/12/2026, mình chụp thêm một tấm ảnh nhé. Rồi cùng mang quà đến cho những người cần một chút ấm áp, trước khi về quây quần bên đĩa gà tây quay và chiếc bánh khúc cây.</p>
 <p class="thought">Giữa phố đông như thế, anh vẫn chỉ tìm tay em.</p></dialog>
<dialog id="viewer" aria-labelledby="caption" data-lenis-prevent>${x}<img alt="" id="large-photo"><div class="picture-controls"><button id="prev" aria-label="Ảnh trước">${icon('arrow')}</button><div><span id="counter"></span><p id="caption" aria-live="polite"></p></div><button id="next" aria-label="Ảnh tiếp">${icon('arrow')}</button></div></dialog>
<dialog id="wish-dialog" aria-labelledby="wish-title" data-lenis-prevent>${x}${ornament}<h2 id="wish-title">Điều ước của em</h2><p>${safe(p.wish)}</p>
<form id="wish-form"><label for="wish-text">Năm nay em ước điều gì?</label><textarea maxlength="800" rows="4" id="wish-text"></textarea><small>Lưu trên trình duyệt này. Người dùng chung máy có thể đọc được.</small><div><button class="primary" type="submit">Lưu điều ước</button><button id="erase" type="button">Xóa</button></div></form>
<p role="status" id="saved"></p></dialog>
<dialog id="letter" aria-labelledby="letter-title" data-lenis-prevent><div class="letterbar"><span>✧ &nbsp; ${safe(p.christmasDate)}</span>${x}</div>${letter}</dialog>
<div id="toast" hidden role="status"></div>
<noscript><style>#tools,.controls,.begin .mouse,.footnote button,#star,.actions,#unwrap,.magic-index,.strip-progress,#make-wish,#journal-open{display:none}header{position:absolute}.print{display:block!important}</style></noscript>
`
}
