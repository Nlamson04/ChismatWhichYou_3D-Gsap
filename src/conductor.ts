export const stops = [
  'home',
  'christmas-magic',
  'symbols',
  'warmth',
  'memories',
  'wish',
  'gift',
  'finale',
] as const
export const names = [
  'Sân ga',
  'Phố đêm',
  'Biểu tượng',
  'Bên lò sưởi',
  'Kỷ niệm',
  'Điều ước',
  'Món quà',
  'Lời chúc',
] as const
export const clamp = (v: number) => Math.min(1, Math.max(0, v))
export type Frame = ReturnType<typeof unified>
/** Measured native offsets include both pin spacers. No spring, RAF or clock. */
export function unified(y: number, anchors: number[], max: number) {
  const progress = clamp(y / Math.max(1, max))
  const distance = progress * max
  const chapter = Math.max(
    0,
    anchors.findLastIndex((h) => distance >= h - 0.001),
  )
  const local = clamp(
    (distance - anchors[chapter]) / Math.max(1, (anchors[chapter + 1] ?? max) - anchors[chapter]),
  )
  const route = Math.min(stops.length - 1, chapter + local)
  return { progress, route, chapter, local, id: stops[chapter] }
}
export const action = { lid: 0, bow: 0, wish: 0 }
