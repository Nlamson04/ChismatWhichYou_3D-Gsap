import { personal as p } from './data/personalization'
import { countdown } from './time'
import { all, get, click, listen, life, signal } from './dom'
import { motion } from './motion'
import { audio } from './audio'
import { card } from './card'
import { album } from './album'
import { surprise, lights } from './surprise'

const numbers = all('.clock b')
function updateClock() {
  const result = countdown(Date.now(), p.countdownTarget)
  get('#season').textContent = result.message.replace('Hoài Anh', p.nickname)
  get('.clock').hidden = result.mode === 'after' || result.mode === 'day'
  numbers.forEach((digit, i) => {
    if (digit.textContent !== result.parts[i]) digit.textContent = result.parts[i]
  })
}
updateClock()
const timer = window.setInterval(() => {
  if (!document.hidden) updateClock()
}, 1000)
listen(document, 'visibilitychange', updateClock)
signal.addEventListener('abort', () => clearInterval(timer))
const panel = get('#tools'),
  settings = get('#settings')
function setPanel(open: boolean) {
  panel.hidden = !open
  settings.setAttribute('aria-expanded', String(open))
}
click('#settings', () => setPanel(panel.hidden))
for (const event of ['click', 'focusin'])
  listen(document, event, (e) => {
    if (!panel.hidden && !(e.target as Element).closest('#settings,#tools')) setPanel(false)
  })
document.addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setPanel(false)
      settings.focus()
    }
  },
  { signal },
)

lights()
const journey = motion()
let origin: HTMLElement | null = null
function open(id: string) {
  if (document.querySelector('dialog[open]')) return
  origin = document.activeElement as HTMLElement
  const dialog = get<HTMLDialogElement>(id)
  dialog.showModal()
  dialog.scrollTop = 0
  journey.modal()
}
for (const dialog of all<HTMLDialogElement>('dialog')) {
  listen(dialog.querySelector('.close')!, 'click', () => dialog.close())
  dialog.addEventListener(
    'click',
    (e) => {
      if (e.target !== dialog) return
      const r = dialog.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close()
    },
    { signal },
  )
  listen(dialog, 'close', () => {
    journey.modal()
    origin?.focus({ preventScroll: true })
    origin = null
  })
}
click('#journal-open', () => open('#journal'))
for (const link of all('#route a')) listen(link, 'click', () => setPanel(false))
album(journey, open)
surprise(journey, open, audio())
card()
function imageFallback(image: HTMLImageElement) {
  if (image.closest('.print,#viewer')) return
  image.style.visibility = 'hidden'
  if (image.closest('.box')) {
    get('.present').classList.add('unavailable')
  }
}
for (const image of all<HTMLImageElement>('img')) {
  listen(image, 'error', () => imageFallback(image))
  if (image.complete && !image.naturalWidth && image.getAttribute('src')) imageFallback(image)
}
window.addEventListener(
  'pagehide',
  (e) => {
    if (!e.persisted) life.abort()
  },
  { signal },
)
if (import.meta.hot) import.meta.hot.dispose(() => life.abort())
