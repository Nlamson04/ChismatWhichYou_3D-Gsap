import { click, get, listen, loadLocal, storeLocal, press } from './dom'

export function snow() {
  const canvas = get<HTMLCanvasElement>('#snow'),
    ctx = canvas.getContext('2d')
  let w = 0,
    h = 0,
    quiet = false,
    enabled = loadLocal('snow') !== 'off',
    active = false
  const flakes = Array.from({ length: 114 }, (_, i) => {
    const z = [0.26, 0.53, 1, 0.32, 0.64][i % 5]
    return {
      x: 0,
      y: 0,
      r: (0.9 + Math.random() * 1.55) * z + 0.26,
      speed: z * (24 + Math.random() * 36),
      alpha: 0.2 + Math.random() * 0.58,
      phase: Math.random() * 6.28,
    }
  })
  function resize() {
    w = innerWidth
    h = innerHeight
    const scale = Math.min(devicePixelRatio, w < 800 ? 1.5 : 1.25)
    canvas.width = w * scale
    canvas.height = h * scale
    ctx?.setTransform(scale, 0, 0, scale, 0, 0)
    flakes.forEach((f) => {
      f.x = Math.random() * w
      f.y = Math.random() * h
    })
  }
  function tick(time: number, dt: number) {
    if (!ctx) return
    const s = Math.min(48, dt) * 0.001,
      wind = Math.sin(time * 0.38) * 7
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#fffcee'
    const count = w < 760 ? 45 : w < 1100 ? 72 : 114
    for (let i = 0; i < count; i++) {
      const f = flakes[i]
      f.x += (wind + Math.sin(f.phase + time * 0.75) * f.r * 6) * s
      f.y += s * f.speed
      if (f.y > h + 4) {
        f.y = -4
        f.x = Math.random() * w
      }
      if (f.x > w + 5) f.x = -4
      if (f.x < -5) f.x = w + 4
      ctx.globalAlpha = f.alpha
      ctx.beginPath()
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  function refresh() {
    const on = !!ctx && enabled && !quiet
    canvas.hidden = !on
    for (const id of ['#snow-button', '#snow-quick']) {
      press(id, on)
      get<HTMLButtonElement>(id).disabled = quiet || !ctx
      get(id).title = quiet ? 'Tuyết tạm dừng khi giảm chuyển động' : on ? 'Tắt tuyết' : 'Bật tuyết'
    }
    const next = on && !document.hidden && !document.querySelector('dialog[open]')
    active = next
  }
  function toggle() {
    enabled = !enabled
    storeLocal('snow', enabled ? 'on' : 'off')
    refresh()
  }
  resize()
  listen(window, 'resize', resize)
  listen(document, 'visibilitychange', refresh)
  click('#snow-button', toggle)
  click('#snow-quick', toggle)
  return {
    tick: (time: number, dt: number) => {
      if (active) tick(time, dt)
    },
    set: (reduced: boolean) => {
      quiet = reduced
      refresh()
    },
  }
}
