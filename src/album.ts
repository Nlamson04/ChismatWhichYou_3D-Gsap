import { gsap } from 'gsap'
import { all, get, listen, click, signal } from './dom'
import type { Motion } from './motion'
import { personal as p } from './data/personalization'

export function album(motion: Motion, open: (id: string) => void) {
  const viewer = get<HTMLDialogElement>('#viewer')
  const photo = get<HTMLImageElement>('#large-photo')
  const prints = all<HTMLAnchorElement>('.print')
  let index = 0
  const broken = new Set<number>()
  const available = () => prints.filter((_, i) => !broken.has(i))
  function display(el: HTMLAnchorElement) {
    const valid = available()
    if (!el || !valid.length) {
      viewer.close()
      return
    }
    index = valid.indexOf(el)
    const item = p.photoGallery[Number(el.dataset.photo)]
    photo.alt = item.alt
    photo.src = el.href
    get('#counter').textContent = String(index + 1).padStart(2, '0') + ' / ' + valid.length
    get('#caption').textContent = item.caption
    if (!motion.quiet())
      gsap.fromTo(photo, { opacity: 0.5 }, { opacity: 1, duration: 0.27, overwrite: true })
  }
  function step(n: number) {
    const valid = available()
    display(valid[(index + n + valid.length) % valid.length])
  }
  function fail(el: HTMLAnchorElement) {
    broken.add(Number(el.dataset.photo))
    el.hidden = true
    if (!available().length) get('.album').hidden = true
    motion.refresh()
    if (viewer.open) step(0)
  }
  prints.forEach((el) => {
    const img = el.querySelector('img')!
    listen(img, 'error', () => fail(el))
    if (img.complete && !img.naturalWidth) fail(el)
    listen(el, 'click', (e) => {
      e.preventDefault()
      display(el)
      open('#viewer')
    })
  })
  listen(photo, 'error', () => {
    const el = available()[index]
    if (el) fail(el)
  })
  click('#next', () => step(1))
  click('#prev', () => step(-1))
  viewer.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    },
    { signal },
  )
  let x = 0,
    y = 0
  photo.addEventListener(
    'touchstart',
    (e) => {
      x = e.touches[0].clientX
      y = e.touches[0].clientY
    },
    { passive: true, signal },
  )
  photo.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - x
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y))
        step(dx < 0 ? 1 : -1)
    },
    { passive: true, signal },
  )
  signal.addEventListener('abort', () => {
    gsap.killTweensOf(photo)
  })
}
