import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { all, get } from './dom'

// CSS holds the arch in place. Only the page scroll advances the pictures,
// including when a button, keyboard or sideways gesture selects a scene.
export function winterScenes(
  signal: AbortSignal,
  quiet: boolean,
  jump: (y: number, instant: boolean) => void,
) {
  const section = get('#christmas-magic')
  const reel = get('.magic-reel')
  const panel = get('.magic-pin')
  const message = get('.magic-message')
  const frame = get('#winter-scenes')
  const slides = all('.scenes figure')
  const prev = get('.scene-prev')
  const next = get('.scene-next')
  const number = get('.scene-meter span')
  const last = slides.length - 1
  const rail = get('.scene-meter b')
  let active = -1
  let trigger: ScrollTrigger | undefined

  section.classList.add('story')
  frame.setAttribute('role', 'group')
  reel.after(message)
  function show(index: number) {
    if (active === index) return
    active = index
    number.textContent = String(index + 1).padStart(2, '0')
    prev.setAttribute('aria-disabled', String(index === 0))
    next.setAttribute('aria-disabled', String(index === last))
    slides.forEach((photo, i) => {
      photo.setAttribute('aria-hidden', String(i !== active))
      if (quiet) photo.hidden = i !== active
    })
    frame.setAttribute('aria-label', 'Cảnh ' + (index + 1) + ' trên ' + slides.length)
    if (quiet) rail.style.transform = 'scaleX(' + (index + 1) / slides.length + ')'
  }
  show(0)
  if (!quiet) {
    // Zoom follows the finger continuously. Once the reader crosses a
    // midpoint, finish the wipe even if they stop scrolling there.
    const drift = gsap.timeline({ paused: true })
    const timeline = gsap.timeline({ paused: true })
    slides.forEach((slide, i) => {
      if (i) {
        // Lift the frame while counter-moving the artwork. The wipe uses
        // composited transforms, with no second scroll loop or camera changes.
        const wipe = { duration: 0.54, ease: 'power1.inOut' }
        timeline.fromTo(slide, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, ...wipe }, i - 0.77)
        timeline.fromTo(slide.querySelector('picture'), { yPercent: -93 }, { yPercent: 0, ...wipe }, i - 0.77)
        timeline.fromTo(
          slide.querySelector('.scene-caption'),
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.38, ease: 'power2.out' },
          i - 0.46,
        )
      }
      if (i < last)
        timeline.to(
          slide.querySelector('.scene-caption'),
          { opacity: 0, duration: 0.24, ease: 'sine.in' },
          i + 0.24,
        )
      const begin = Math.max(0, i - 0.84)
      const end = Math.min(last, i + 0.84)
      drift.fromTo(
        slide.querySelector('img'),
        { scale: 1.085 },
        { scale: 1, duration: end - begin, ease: 'none' },
        begin,
      )
    })
    timeline.fromTo(rail, { scaleX: 1 / slides.length }, { scaleX: 1, ease: 'none', duration: last }, 0)
    let transition: gsap.core.Tween | undefined
    function follow(self: ScrollTrigger, initial = false) {
      const index = Math.round(self.progress * last)
      if (index === active && !initial) return
      transition?.kill()
      show(index)
      const distance = Math.abs(index - timeline.time())
      if (initial || !self.isActive || distance > 1.4) {
        timeline.time(index)
      } else {
        transition = timeline.tweenTo(index, { duration: 0.66 * distance, ease: 'none' })
      }
    }
    signal.addEventListener('abort', () => transition?.kill(), { once: true })
    trigger = ScrollTrigger.create({
      animation: drift,
      trigger: reel,
      start: 'top top',
      end: () => '+=' + Math.max(1, reel.offsetHeight - panel.offsetHeight),
      scrub: true,
      refreshPriority: 2,
      onUpdate: (self) => follow(self),
      onRefresh: (self) => follow(self, true),
    })
  }

  function select(index: number) {
    if (index < 0 || index > last || index === active) return
    if (!trigger) {
      show(index)
      return
    }
    jump(trigger.start + ((trigger.end - trigger.start) * index) / last, false)
  }
  prev.addEventListener('click', () => select(active - 1), { signal })
  next.addEventListener('click', () => select(active + 1), { signal })
  get('.scene-nav').addEventListener(
    'keydown',
    (event) => {
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
      if (!direction) return
      event.preventDefault()
      select(active + direction)
    },
    { signal },
  )
  let start: { x: number; y: number; id: number } | undefined
  frame.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || event.pointerType === 'mouse') return
      start = { x: event.clientX, y: event.clientY, id: event.pointerId }
      frame.setPointerCapture(event.pointerId)
    },
    { signal, passive: true },
  )
  frame.addEventListener(
    'pointercancel',
    () => {
      start = undefined
    },
    { signal, passive: true },
  )
  frame.addEventListener(
    'pointerup',
    (event) => {
      if (!start || start.id !== event.pointerId) return
      const dx = event.clientX - start.x,
        dy = event.clientY - start.y
      start = undefined
      if (Math.abs(dx) > 36 && Math.abs(dx) > 1.45 * Math.abs(dy)) select(active - Math.sign(dx))
    },
    { signal, passive: true },
  )
  signal.addEventListener(
    'abort',
    () => {
      section.classList.remove('story')
      frame.removeAttribute('role')
      frame.removeAttribute('aria-label')
      get('.magic-index').before(message)
      slides.forEach((photo) => {
        photo.hidden = false
        photo.removeAttribute('aria-hidden')
      })
      if (quiet) rail.style.removeProperty('transform')
      prev.removeAttribute('aria-disabled')
      next.removeAttribute('aria-disabled')
    },
    { once: true },
  )
}
