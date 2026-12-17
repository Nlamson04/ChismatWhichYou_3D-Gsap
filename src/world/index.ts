import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { action, clamp, type Frame } from '../conductor'
import { get, signal } from '../dom'
import { palette, point } from './craft'
import { atelier } from './village'
import { scenery } from './sky'

function release(group: T.Object3D) {
  const materials = new Set<T.Material>()
  group.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Points) {
      o.geometry.dispose()
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m)
    }
  })
  materials.forEach((m) => m.dispose())
}
function route(width: number, height: number) {
  const aspect = width / height,
    narrow = width <= 760,
    portrait = narrow || aspect <= 0.9
  // Camera, point of interest, film position of that point and lens in degrees.
  const stops = [
    [0, 4.2, 18.6, 5.65, 5, 1, 0.754, 0.504, 40],
    [-0.32, 3, 3, 0, 3.24, -13, 0.5, 0.5, 48],
    [0.46, 3.8, -13, 0, 3.25, -30, 0.5, 0.5, 47],
    [-0.46, 3, -29, 5, 3, -44, 0.78, 0.5, 40],
    [0.12, 5, -41, 0, 2, -56, 0.5, 0.5, 51],
    [0.16, 4.6, -58, -4.95, 4.85, -76, 0.26, 0.49, 40],
    [-0.2, 4.26, -78.4, 4.1, 2.16, -89, 0.715, 0.53, 38],
    [0.45, 4.4, -86, 5.65, 5, -104, 0.76, 0.507, 40],
  ]
  if (portrait) {
    stops[0] = [0, 4.25, 22.8, 5.65, 5, 1, 0.55, 0.302, 54]
    stops[7] = [0, 4.2, -82.2, 5.65, 5, -104, 0.53, 0.333, 55]
  }
  if (narrow) {
    stops[5] = [0, 4.5, -54, -4.95, 5, -76, 0.5, 0.365, 51]
    stops[6] = [0, 4.75, -75.8, 4.1, 2.2, -89, 0.5, 0.36, 51]
    stops[3][6] = 0.5
  }
  // Portrait tablets keep the side by side copy. Fit both silhouettes inside
  // their half of the pane instead of using a desktop horizontal crop.
  if (!narrow && aspect < 1.38) {
    const fit = clamp((1.38 - aspect) / 0.63)
    stops[5][8] += fit * 21
    stops[6][8] += fit * 29
    if (!portrait) {
      stops[0][8] += fit * 15
      stops[7][8] += fit * 15
    }
  }
  const pos = new T.CatmullRomCurve3(
    stops.map((s) => point(s[0], s[1], s[2])),
    false,
    'catmullrom',
    0.43,
  )
  const aim = new T.CatmullRomCurve3(
    stops.map((s) => point(s[3], s[4], s[5])),
    false,
    'catmullrom',
    0.4,
  )
  const film = new T.CatmullRomCurve3(
    stops.map((s) => point(s[6], s[7], s[8])),
    false,
    'catmullrom',
    0.33,
  )
  const lens = point(0, 0, 0),
    target = point(0, 0, 0)
  return (cam: T.PerspectiveCamera, t: number) => {
    pos.getPoint(t, cam.position)
    aim.getPoint(t, target)
    film.getPoint(t, lens)
    cam.lookAt(target)
    cam.fov = lens.z
    cam.setViewOffset(width, height, width * (0.5 - lens.x), height * (0.5 - lens.y), width, height)
    cam.updateMatrixWorld()
    return target
  }
}
export function createWorld() {
  const canvas = get<HTMLCanvasElement>('#village')
  const root = document.documentElement
  const context = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!context) return
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: false,
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.11, 70)
  const kit = palette(),
    sky = scenery(scene)
  let town: ReturnType<typeof atelier> | undefined
  let ready = false
  const resources = new Set<T.Texture>()
  const star = get('#star'),
    tree = get('.wish-tree'),
    present = get('.present')
  const loader = new GLTFLoader()
  const gift = new T.Group()
  gift.position.set(4.1, 0.23, -89)
  scene.add(gift)
  let bow: T.Object3D | undefined, lid: T.Object3D | undefined
  let lost = false,
    disposed = false,
    frames = 0,
    shown = false
  let width = 0,
    height = 0,
    follow: ReturnType<typeof route>
  let tx = 0,
    ty = 0,
    gx = 0,
    gy = 0
  let last = -1,
    previousTime = -1,
    previousFX = -1,
    dirty = true
  let aim = point(0, 0, 0)
  const focus = point(-4.95, 9.32, -76),
    box = point(4.1, 2.18, -89),
    project = point(0, 0, 0)
  const screen = { star: [-1, -1], gift: [-1, -1] }
  const caster = new T.Raycaster(),
    cursor = new T.Vector2()
  const hitStar = new T.Sphere(focus, 1.15),
    hitGift = new T.Sphere(box, 2.42)
  let hover = ''
  const hit = (x: number, y: number) => {
    if (!shown || last < 4.6 || last > 6.55) return ''
    cursor.set((2 * x) / width - 1, 1 - (2 * y) / height)
    caster.setFromCamera(cursor, camera)
    if (Math.abs(last - 5) < 0.44 && caster.ray.intersectsSphere(hitStar)) return 'star'
    if (lid && Math.abs(last - 6) < 0.53 && caster.ray.intersectsSphere(hitGift)) return 'gift'
    return ''
  }
  function pointer(e: MouseEvent) {
    const target = e.target as HTMLElement
    const inside = target.closest('#wish,#gift') && !target.closest('button,a,.wish-copy,.gift-copy')
    const pick = inside ? hit(e.clientX, e.clientY) : ''
    if (pick !== hover) {
      hover = pick
      root.classList.toggle('hot', !!hover)
      dirty = true
    }
    if (e.type === 'click' && pick && !target.closest('.present')) {
      get(pick === 'star' ? '#star' : '#unwrap').click()
    }
  }
  document.addEventListener('click', pointer, { signal })
  document.addEventListener('pointermove', pointer, { signal, passive: true })
  const textures = new T.TextureLoader()
  async function map(file: string, colour = false) {
    const tex = await textures.loadAsync('./assets/models/' + file)
    if (disposed) {
      tex.dispose()
      throw Error('Disposed')
    }
    resources.add(tex)
    tex.flipY = false
    if (colour) tex.colorSpace = T.SRGBColorSpace
    else tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = Math.min(2, renderer.capabilities.getMaxAnisotropy())
    return tex
  }
  async function warm() {
    const [lib, fiber, sprays, packageModel] = await Promise.all([
      loader.loadAsync('./assets/models/veille.glb'),
      map('fiber.png'),
      map('sprays.png', true),
      loader.loadAsync('./assets/models/present.glb').catch(() => undefined),
    ])
    if (disposed) {
      release(lib.scene)
      if (packageModel) release(packageModel.scene)
      return
    }
    town = atelier(lib.scene, kit, scene, fiber, sprays)
    const model = packageModel?.scene
    if (model) {
      bow = model.getObjectByName('bow')
      lid = model.getObjectByName('lid')
      if (bow && lid) {
        town.dress(model, bow, model.getObjectByName('base') ?? model)
        gift.add(model)
        root.classList.add('wrapped')
      } else {
        release(model)
        lid = bow = undefined
      }
    }
    // Prepare all materials before traversing the timeline, including offscreen props.
    for (const map of resources) renderer.initTexture(map)
    await renderer.compileAsync(scene, camera)
    if (disposed) return
    // compileAsync does not force the driver to upload off-camera vertex buffers.
    // Prime them on one pixel while the illustrated cover is still visible.
    if (!lost) {
      const culled: T.Object3D[] = []
      scene.traverse((o) => {
        if (o.frustumCulled) {
          culled.push(o)
          o.frustumCulled = false
        }
      })
      renderer.setScissorTest(true)
      renderer.setScissor(0, 0, 1, 1)
      try {
        renderer.render(scene, camera)
      } finally {
        renderer.setScissorTest(false)
        for (const o of culled) o.frustumCulled = true
      }
    }
    ready = true
    dirty = true
  }
  void warm().catch(() => {
    if (!disposed) dispose()
  })
  function show(on: boolean) {
    if (shown === on) return
    root.classList.toggle('world-ready', on)
    shown = on
    if (on) resize()
    if (!on) {
      root.classList.remove('hot')
      star.removeAttribute('style')
      present.style.removeProperty('translate')
      hover = ''
    }
  }
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      lost = true
      show(false)
      // Detach the old context's VAOs and buffer listeners while that context is
      // lost. Three will re-upload the CPU geometry on the first restored frame.
      release(scene)
      for (const tex of resources) tex.dispose()
    },
    { signal },
  )
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      lost = false
      dirty = true
      last = -1
    },
    { signal },
  )
  function resize() {
    const ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.55 : 1.35)
    if (width !== innerWidth || height !== innerHeight || renderer.getPixelRatio() !== ratio) {
      width = innerWidth
      height = innerHeight
      renderer.setDrawingBufferSize(width, height, ratio)
      kit.sparks.uniforms.pixel.value = height * ratio * 1.23
      follow = route(width, height)
    }
    const a = tree.getBoundingClientRect(),
      g = get('#gift').getBoundingClientRect()
    tx = a.left
    ty = a.top + scrollY
    gx = g.left + present.offsetLeft + present.offsetWidth * 0.5
    gy = g.top + scrollY + present.offsetTop + present.offsetHeight * 0.5
    dirty = true
  }
  function draw(frame: Frame, time: number, quiet: boolean) {
    if (disposed || lost || quiet) {
      show(false)
      return
    }
    if (width !== innerWidth || height !== innerHeight) resize()
    if (!ready || !town) return
    const { arm, train, blocks } = town
    const { route: r } = frame,
      p = r / 7,
      fx = action.wish + action.lid + action.bow
    // Only the tiny glints change while stationary. Snow continues on the shared ticker.
    if (!dirty && r === last && fx === previousFX && time - previousTime < 0.066) return
    dirty = false
    previousFX = fx
    previousTime = time
    last = r
    aim = follow(camera, p)
    const z = camera.position.z
    sky(p, width / height, camera)
    kit.sparks.uniforms.uTime.value = time
    blocks.forEach((o, i) => {
      const d = z - (4 - 15 * i)
      o.visible = d < 43 && d > -16.5
    })
    arm.rotation.z = 0.24 + 0.36 * Math.sin(13 * r)
    train.position.z = 6
    train.position.y = 0.14
    train.position.x = -1.6 + clamp(r * 2.8) * 24
    train.visible = z > 5 && r < 0.41
    gift.visible = !!lid && z < -50 && z > -89.7 && r < 6.88
    if (lid && bow && gift.visible) {
      gift.rotation.y = -0.075 + 0.175 * Math.sin((r - 6) * 4) + (hover === 'gift' ? 0.07 : 0)
      gift.scale.setScalar(1.09 * (1 - clamp((r - 6.57) / 0.31)))
      gift.position.y = 0.035 + Math.sin(action.lid * Math.PI) * 0.24
      lid.position.set(action.lid * 1.28, action.lid * 2.16, 0)
      lid.rotation.z = -action.lid * 0.54
      bow.position.set(-action.bow * 0.35, action.bow * 1.73, 0)
      bow.rotation.z = action.bow * 0.42
      bow.visible = action.bow < 0.98
      lid.visible = action.lid < 0.99
      project.copy(box).project(camera)
      const x = (1 + project.x) * width * 0.5,
        y = (1 - project.y) * height * 0.5
      screen.gift = [x, y]
      if (Math.abs(r - 6) < 0.77) present.style.translate = `${x - gx}px ${y + scrollY - gy}px`
    }
    if (Math.abs(r - 5) < 0.73) {
      project.copy(focus).project(camera)
      const x = (1 + project.x) * width * 0.5,
        y = (1 - project.y) * height * 0.5
      screen.star = [x, y]
      star.style.left = x - tx + 'px'
      star.style.top = y + scrollY - ty + 'px'
      star.style.setProperty('--shine', String(action.wish))
    }
    renderer.render(scene, camera)
    frames++
    show(true)
  }
  function dispose() {
    if (disposed) return
    disposed = true
    show(false)
    root.classList.remove('wrapped')
    release(scene)
    for (const tex of resources) tex.dispose()
    resources.clear()
    scene.clear()
    renderer.dispose()
  }
  signal.addEventListener('abort', dispose, { once: true })
  return {
    draw,
    resize,
    dispose,
    suspend: () => show(false),
    inspect: () => ({
      frames,
      shown,
      lost,
      disposed,
      model: !!lid,
      library: ready,
      screen,
      position: camera.position.toArray(),
      target: aim.toArray(),
      fov: camera.fov,
      pose: town?.arm.rotation.z,
      train: town?.train.position.x,
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
    }),
  }
}
