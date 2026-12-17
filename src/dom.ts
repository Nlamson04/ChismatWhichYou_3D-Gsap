export const get = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
export const all = <T extends HTMLElement = HTMLElement>(q: string) =>
  Array.from(document.querySelectorAll<T>(q))
export const life = new AbortController()
export const { signal } = life
export function listen(target: EventTarget, type: string, handler: EventListener) {
  target.addEventListener(type, handler, { signal })
}
export function click(selector: string, handler: EventListener) {
  listen(get(selector), 'click', handler)
}
let timer = 0
export function notify(message: string) {
  const toast = get('#toast')
  toast.hidden = false
  toast.textContent = message
  clearTimeout(timer)
  timer = window.setTimeout(() => (toast.hidden = true), 3500)
}
export function loadLocal(key: string) {
  try {
    return localStorage.getItem('christmas-26.' + key)
  } catch {
    return null
  }
}
export function storeLocal(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem('christmas-26.' + key)
    else localStorage.setItem('christmas-26.' + key, value)
    return true
  } catch {
    return false
  }
}
export function press(selector: string, enabled: boolean) {
  get(selector).setAttribute('aria-pressed', String(enabled))
}
signal.addEventListener('abort', () => clearTimeout(timer))
