import { action } from './conductor'
import { gsap } from 'gsap'
import { all, click, get, listen, loadLocal, storeLocal, signal } from './dom'
import type { Motion } from './motion'
import type { audio } from './audio'

export function lights() {
  const group = get('.bulbs')
  for (let j = 0; j < 20; j++) {
    const dot = document.createElement('i')
    dot.style.top = 21 + j * 3 + '%'
    dot.style.left = 48 + Math.sin(j * 2.1) * (6 + j * 1.25) + '%'
    group.append(dot)
  }
}

function burst(parent: HTMLElement, at: number, top: string, timeline: gsap.core.Timeline) {
  for (let i = 0; i < 19; i++) {
    const el = document.createElement('span')
    el.className = 'burst'
    el.textContent = i % 8 === 7 ? '♥' : ['✦', '✧', '❄', '✧'][i % 4]
    el.setAttribute('aria-hidden', 'true')
    el.style.top = top
    el.style.left = '49%'
    el.style.opacity = '0'
    parent.append(el)
    const angle = (i / 19) * Math.PI * 2,
      distance = parent.clientWidth * (0.25 + ((i * 17) % 13) * 0.025)
    timeline
      .fromTo(
        el,
        { scale: 0.2, opacity: 0 },
        { scale: 0.43 + ((i * 7) % 11) * 0.05, opacity: 1, duration: 0.21 },
        at + i * 0.013,
      )
      .to(
        el,
        {
          x: Math.sin(angle) * distance,
          y: Math.cos(angle) * distance * 0.76 - distance * 0.36,
          rotation: i * 19,
          duration: 1.08,
          ease: 'power3.out',
        },
        at + i * 0.013,
      )
      .to(el, { opacity: 0, duration: 0.57 }, at + 0.42 + i * 0.013)
  }
}
export function surprise(m: Motion, open: (id: string) => void, chime: ReturnType<typeof audio>) {
  const skip = get('#skip-open'),
    button = get<HTMLButtonElement>('#unwrap')
  const wish = get<HTMLTextAreaElement>('#wish-text'),
    saved = get('#saved')
  const key = 'wish'
  wish.value = loadLocal(key) || ''
  listen(get('#wish-form'), 'submit', (e) => {
    e.preventDefault()
    if (!wish.value.trim()) {
      saved.textContent = 'Em viết một điều ước trước nhé.'
      wish.focus()
      return
    }
    saved.textContent = storeLocal(key, wish.value.trim())
      ? 'Đã lưu điều ước ở trình duyệt này. Mong điều ước của em thành hiện thực.'
      : 'Trình duyệt đang chặn lưu trữ. Hãy sao chép điều ước trước khi rời trang.'
  })
  click('#erase', () => {
    if (storeLocal(key, null)) {
      wish.value = ''
      saved.textContent = 'Đã xóa điều ước trên trình duyệt này.'
    } else saved.textContent = 'Trình duyệt đang chặn truy cập dữ liệu.'
  })
  let sequence: gsap.Context | undefined,
    opening = false,
    kind: 'wish' | 'gift' | null = null,
    returnTo: HTMLElement | null = null
  function reset() {
    sequence?.revert()
    sequence = undefined
    action.bow = action.lid = action.wish = 0
    all('.burst').forEach((el) => el.remove())
    skip.hidden = true
    button.disabled = false
    opening = false
    kind = null
  }
  function finish() {
    const id = kind === 'wish' ? '#wish-dialog' : '#letter'
    reset()
    if (document.querySelector('dialog[open]')) return
    returnTo?.focus({ preventScroll: true })
    open(id)
    if (!m.quiet() && id === '#letter') {
      sequence = gsap.context(() => {
        gsap.from('#letter', {
          opacity: 0.72,
          scale: 0.96,
          y: 14,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
        gsap.from('#letter .paper p', {
          y: 6,
          opacity: 0.6,
          stagger: 0.025,
          duration: 0.4,
          clearProps: 'transform,opacity',
        })
      })
    }
  }
  function startWish(e: Event) {
    if (opening) return
    opening = true
    kind = 'wish'
    returnTo = e.currentTarget as HTMLElement
    saved.textContent = ''
    chime('wish')
    if (m.quiet()) {
      finish()
      return
    }
    sequence = gsap.context(() => {
      const tl = gsap.timeline()
      tl.to(action, { wish: 1, duration: 0.4, yoyo: true, repeat: 1 }, 0)
      tl.to('#star img', {
        scale: 1.32,
        filter: 'brightness(1.7) drop-shadow(0 0 19px #ffd878)',
        duration: 0.38,
        yoyo: true,
        repeat: 1,
      }).to(
        '.bulbs i',
        { scale: 2.35, opacity: 1, duration: 0.2, stagger: 0.023, repeat: 1, yoyo: true },
        0.06,
      )
      burst(get('#star'), 0.12, '50%', tl)
      tl.call(finish, [], 1.07)
    })
  }
  click('#make-wish', startWish)
  click('#star', startWish)
  function unwrap() {
    if (opening || document.querySelector('dialog[open]')) return
    opening = true
    kind = 'gift'
    returnTo = button
    chime('gift')
    if (m.quiet() || get('.present').classList.contains('unavailable')) {
      finish()
      return
    }
    skip.hidden = false
    skip.focus({ preventScroll: true })
    button.disabled = true
    sequence = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      tl.to('.box', { yPercent: -6, duration: 0.56 })
        .to('.bow', { rotation: 11, xPercent: 4, yPercent: -6, scale: 1.15, duration: 0.5 }, 0.36)
        .to('.bow', { yPercent: -13, rotation: -13, opacity: 0, duration: 0.41 }, 0.72)
        .to('.top', { yPercent: -47, xPercent: 18, rotation: 17, duration: 0.87 }, 0.88)
        .to('.top', { opacity: 0, duration: 0.35 }, 1.3)
        .to('.aura', { opacity: 1, scale: 1.4, duration: 0.75 }, 0.78)
        .to('.box>img', { yPercent: 11, opacity: 0.48, duration: 0.9 }, 1.12)
        .fromTo(
          '.envelope',
          { autoAlpha: 0, yPercent: 20, rotation: 4, scale: 0.63 },
          { autoAlpha: 1, yPercent: -52, rotation: 0, scale: 1.22, duration: 0.92 },
          1.22,
        )
        .call(() => chime('letter'), [], 2.08)
        .to('.envelope img', { rotation: 65, y: 34, scale: 0.55, opacity: 0, duration: 0.43 }, 2.1)
        .to('.flap', { rotationX: 179, duration: 0.54 }, 2.34)
        .to('.note', { yPercent: -29, scale: 1.13, duration: 0.53 }, 2.74)
        .to('.note', { scaleY: 1.48, duration: 0.37 }, 3.18)
        .call(finish, [], 3.52)
      tl.to(action, { bow: 1, duration: 0.78 }, 0.36).to(action, { lid: 1, duration: 0.83 }, 0.88)
      burst(get('.present'), 1.06, '42%', tl)
    })
  }
  click('#unwrap', unwrap)
  click('.present', unwrap)
  click('#skip-open', finish)
  click('#reread', () => {
    if (!opening) {
      returnTo = get('#reread')
      kind = 'gift'
      finish()
    }
  })
  click('#replay', () => {
    if (!opening) {
      m.go('gift', true)
      unwrap()
    }
  })
  for (const id of ['#letter', '#wish-dialog']) listen(get(id), 'close', reset)
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && opening) {
        e.preventDefault()
        reset()
        returnTo?.focus({ preventScroll: true })
      }
    },
    { signal },
  )
  listen(window, 'scroll', () => {
    if (!opening) return
    const rect = get('#' + kind).getBoundingClientRect()
    if (rect.bottom < 0 || rect.top > innerHeight) reset()
  })
  signal.addEventListener('abort', reset)
}
