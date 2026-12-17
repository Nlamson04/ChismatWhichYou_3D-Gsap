import { click, get, listen, loadLocal, storeLocal, press, signal, notify } from './dom'
export function audio() {
  const song = get<HTMLAudioElement>('#song'),
    volume = get<HTMLInputElement>('#volume')
  volume.value = loadLocal('volume') || '35'
  song.volume = Number(volume.value) / 100
  song.muted = loadLocal('mute') === 'yes'
  let waitingForGesture = false,
    starting = false,
    restart = false,
    context: AudioContext | undefined,
    gain: GainNode | undefined
  function state() {
    const playing = !song.paused
    press('#music', playing)
    press('#mute', song.muted)
    get('#music span').textContent = playing ? 'Dừng nhạc' : 'Bật nhạc'
    get('#music').setAttribute('aria-label', playing ? 'Tạm dừng nhạc Giáng sinh' : 'Bật nhạc Giáng sinh')
    get('#mute').setAttribute('aria-label', song.muted ? 'Bật lại tiếng' : 'Tắt tiếng')
    if (gain) gain.gain.value = song.muted || !playing ? 0 : Number(volume.value) / 100
  }
  function missing() {
    get('#music').hidden = true
    get('#tools label').hidden = true
    get('#tools div').hidden = true
    notify('Bản nhạc chưa sẵn sàng. Em vẫn có thể xem trọn món quà.')
  }
  async function play() {
    if (document.hidden) {
      restart = true
      return
    }
    if (starting || song.error) return
    waitingForGesture = false
    starting = true
    try {
      await song.play()
    } catch (e) {
      if ((e as Error).name === 'NotAllowedError') waitingForGesture = true
      else if (!song.error && (e as Error).name !== 'AbortError') notify('Chạm vào nốt nhạc để thử lại nhé.')
    } finally {
      starting = false
      state()
    }
  }
  function activateChimes() {
    if (window.AudioContext && context?.state !== 'running') {
      try {
        if (!context) {
          context = new AudioContext()
          gain = context.createGain()
          gain.connect(context.destination)
        }
        void context.resume().catch(() => {})
      } catch {}
    }
    state()
  }
  // Browsers may require activation for audible playback. Only retry a
  // policy rejection; an explicit pause always takes precedence.
  function onGesture(event: Event) {
    if (!event.isTrusted || document.hidden || song.error) return
    if (event instanceof KeyboardEvent && (event.repeat || event.ctrlKey || event.altKey || event.metaKey))
      return
    if ((event.target as Element)?.closest?.('#music')) return
    if (!context || context.state === 'suspended') activateChimes()
    if (waitingForGesture) void play()
  }
  // Touch scrolling fires touchend too. Pointer capture is cancelled by a
  // native pan, so only a tap can pay the first audio-device activation cost.
  const releaseEvent = 'PointerEvent' in window ? 'pointerup' : 'touchend'
  for (const event of ['click', 'keydown', releaseEvent]) {
    document.addEventListener(event, onGesture, { capture: true, passive: true, signal })
  }
  click('#music', () => {
    waitingForGesture = false
    restart = false
    if (!song.paused || starting) {
      song.pause()
      return
    }
    activateChimes()
    void play()
  })
  listen(volume, 'input', () => {
    song.volume = Number(volume.value) / 100
    storeLocal('volume', volume.value)
    state()
  })
  click('#mute', () => {
    song.muted = !song.muted
    storeLocal('mute', song.muted ? 'yes' : 'no')
    state()
  })
  listen(song, 'play', state)
  listen(song, 'pause', state)
  listen(song, 'error', missing)
  listen(document, 'visibilitychange', () => {
    if (document.hidden) {
      restart = restart || !song.paused
      song.pause()
    } else if (restart) {
      restart = false
      void play()
    }
  })
  signal.addEventListener('abort', () => {
    song.pause()
    void context?.close()
  })
  state()
  if (!song.getAttribute('src')) missing()
  else void play()
  return (type: 'wish' | 'gift' | 'letter') => {
    if (song.paused || song.muted || !context || !gain) return
    const ctx = context,
      output = gain
    const notes = { wish: [1046, 1318, 1568], gift: [784, 988, 1175], letter: [1318, 1568] }
    notes[type].forEach((hz, i) => {
      const oscillator = ctx.createOscillator(),
        v = ctx.createGain(),
        at = ctx.currentTime + i * 0.145
      oscillator.frequency.value = hz
      oscillator.connect(v)
      v.connect(output)
      v.gain.setValueAtTime(0, at)
      v.gain.linearRampToValueAtTime(0.075, at + 0.017)
      v.gain.exponentialRampToValueAtTime(0.0001, at + 1.1)
      oscillator.start(at)
      oscillator.stop(at + 1.15)
      oscillator.onended = () => {
        oscillator.disconnect()
        v.disconnect()
      }
    })
  }
}
