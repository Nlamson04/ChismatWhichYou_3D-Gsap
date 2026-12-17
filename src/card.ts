import { click, get, notify } from './dom'
import { personal as p } from './data/personalization'

export function card() {
  const btn = get<HTMLButtonElement>('#download')
  click('#download', async () => {
    btn.disabled = true
    try {
      const image = new Image()
      image.src = './assets/images/christmas-finale.webp'
      await Promise.all([
        image.decode(),
        document.fonts.ready,
        document.fonts.load('134px "Great Vibes"', p.recipientName),
      ])
      const canvas = document.createElement('canvas')
      canvas.width = 1800
      canvas.height = 1080
      const ctx = canvas.getContext('2d')!
      const scale = Math.max(1800 / image.width, 1080 / image.height)
      const w = image.width * scale,
        h = image.height * scale
      ctx.drawImage(image, (1800 - w) / 2, (1080 - h) / 2, w, h)
      const shade = ctx.createLinearGradient(0, 0, 1500, 0)
      shade.addColorStop(0, '#041329f2')
      shade.addColorStop(0.57, '#051731bb')
      shade.addColorStop(1, '#0815200a')
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, 1800, 1080)
      ctx.strokeStyle = '#f6d796'
      ctx.lineWidth = 2
      ctx.strokeRect(35, 35, 1730, 1010)
      ctx.lineWidth = 1
      ctx.strokeRect(44, 44, 1712, 992)
      ctx.textAlign = 'center'
      const gold = '#ffdf9c',
        cream = '#fff8e5'
      function line(text: string, y: number, font: string, color = cream, width = 930) {
        ctx.fillStyle = color
        ctx.font = font
        ctx.fillText(text, 545, y, width)
      }
      line('✧     ' + p.christmasDate + '     ✧', 244, '32px "Be Vietnam Pro", sans-serif', gold)
      line('MERRY CHRISTMAS', 367, '500 82px "Cormorant Garamond", serif')
      line(p.recipientName, 535, '140px "Great Vibes", cursive', gold)
      line('✦', 622, '33px Georgia', gold)
      const font = 'italic 500 51px "Cormorant Garamond", serif'
      let text = '',
        y = 716
      ctx.font = font
      for (const word of p.postcardMessage.split(' ')) {
        if (ctx.measureText(text + word).width > 800) {
          line(text.trim(), y, font)
          text = ''
          y += 64
        }
        text += word + ' '
      }
      line(text.trim(), y, font)
      line(p.senderName, 926, 'italic 500 37px "Cormorant Garamond", serif', gold)
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject()), 'image/png'),
      )
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'Giang-sinh-co-em-' + p.christmasYear + '.png'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      notify('Thiệp đã sẵn sàng để lưu.')
    } catch {
      notify('Chưa tạo được thiệp. Em thử lại sau nhé.')
    } finally {
      btn.disabled = false
    }
  })
  click('#copy', async () => {
    const greeting =
      'Merry Christmas, ' +
      p.recipientName +
      '!\n' +
      [p.postcardMessage, p.closing, p.finalMessage].join('\n')
    try {
      await navigator.clipboard.writeText(greeting)
      notify('Đã sao chép lời chúc.')
    } catch {
      const area = document.createElement('textarea')
      area.value = greeting
      area.style.position = 'fixed'
      area.style.top = '0'
      document.body.append(area)
      area.select()
      let done = false
      try {
        done = document.execCommand('copy')
      } catch {}
      area.remove()
      get('#copy').focus({ preventScroll: true })
      if (done) notify('Đã sao chép lời chúc.')
      else window.prompt('Sao chép lời chúc này nhé.', greeting)
    }
  })
}
