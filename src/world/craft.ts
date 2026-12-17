import * as T from 'three'
export const pi = Math.PI,
  tau = 2 * pi
export function seed(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
}
export const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const cube = new T.BoxGeometry(),
  orb = new T.SphereGeometry(1, 10, 7)
const shapes = new Map<string, T.BufferGeometry>()
function cylinder(top: number, sides: number) {
  const key = top + ':' + sides
  if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(top, 1, 1, sides))
  return shapes.get(key)!
}
type Pool = { p: number[]; n: number[]; c: number[]; idx: number[] }
function pool(): Pool {
  return { p: [], n: [], c: [], idx: [] }
}
const mat = new T.Matrix4(),
  norm = new T.Matrix3(),
  v = point(0, 0, 0),
  q = new T.Quaternion(),
  tint = new T.Color()
const rotation = new T.Euler()
export function palette() {
  return {
    lit: new T.MeshPhongMaterial({
      vertexColors: true,
      specular: 0x292739,
      shininess: 26,
      side: T.DoubleSide,
    }),
    glow: new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    sparks: new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, pixel: { value: 1 } },
      vertexShader: `attribute vec3 hue;attribute float size,phase; uniform float uTime,pixel;
      varying vec3 colorV;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float f=.88+.12*cos(uTime*1.7+phase);
        colorV=hue*f*(1.-smoothstep(16.,44.,-p.z));
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(size*pixel/max(1.,-p.z),1.,205.);
      }`,
      fragmentShader: `varying vec3 colorV;
      void main(){float d=length(gl_PointCoord-.5)*2.;
        float a=.88*pow(max(0.,1.-d),3.5)+1.62*(1.-smoothstep(.045,.14,d));
        gl_FragColor=vec4(colorV*a,1.);
      }`,
    }),
  }
}
export type Kit = ReturnType<typeof palette>
/** Bake transforms once. Each block needs at most 3 calls, independent of the number of lights. */
export class Craft {
  private solid = pool()
  private flame = pool()
  private positions: number[] = []
  private hues: number[] = []
  private phases: number[] = []
  private radii: number[] = []
  constructor(private kit: Kit) {}
  shape(
    g: T.BufferGeometry,
    color: number,
    at: T.Vector3,
    scale: T.Vector3,
    rx = 0,
    ry = 0,
    rz = 0,
    lit = true,
    orient?: T.Quaternion,
  ) {
    const out = lit ? this.solid : this.flame
    const start = out.p.length / 3
    mat.compose(at, orient || q.setFromEuler(rotation.set(rx, ry, rz, 'YXZ')), scale)
    norm.getNormalMatrix(mat)
    const { position, normal } = g.attributes
    tint.setHex(color)
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mat)
      out.p.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i).applyNormalMatrix(norm)
      out.n.push(v.x, v.y, v.z)
      out.c.push(tint.r, tint.g, tint.b)
    }
    const id = g.index
    for (let i = 0; i < (id?.count ?? position.count); i++) out.idx.push(start + (id ? id.getX(i) : i))
  }
  box(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    ry = 0,
    lit = true,
  ) {
    this.shape(cube, c, point(x, y, z), point(w, h, d), 0, ry, rz, lit)
  }
  ball(c: number, x: number, y: number, z: number, w: number, h = w, d = w, lit = true) {
    this.shape(orb, c, point(x, y, z), point(w, h, d), 0, 0, 0, lit)
  }
  tube(
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    top = 1,
    sides = 12,
    rx = 0,
    rz = 0,
  ) {
    this.shape(cylinder(top, sides), c, point(x, y, z), point(r, h, r), rx, 0, rz)
  }
  rod(c: number, a: T.Vector3, b: T.Vector3, r: number, sides = 7) {
    const mid = a.clone().lerp(b, 0.5),
      rot = new T.Quaternion().setFromUnitVectors(point(0, 1, 0), b.clone().sub(a).normalize())
    this.shape(cylinder(1, sides), c, mid, point(r, a.distanceTo(b), r), 0, 0, 0, true, rot)
  }
  light(x: number, y: number, z: number, r: number, c = 0xffb34e, phase = x * 33 + y * 5) {
    tint.setHex(c, T.LinearSRGBColorSpace)
    this.positions.push(x, y, z)
    this.hues.push(tint.r, tint.g, tint.b)
    this.phases.push(phase)
    this.radii.push(r)
  }
  finish(parent: T.Object3D, name: string) {
    const group = new T.Group()
    group.name = name
    for (const a of [this.solid, this.flame]) {
      if (!a.idx.length) continue
      const g = new T.BufferGeometry()
      for (const [key, data] of [
        ['position', a.p],
        ['normal', a.n],
        ['color', a.c],
      ] as const)
        g.setAttribute(key, new T.Float32BufferAttribute(data, 3))
      g.setIndex(a.idx)
      group.add(new T.Mesh(g, a === this.solid ? this.kit.lit : this.kit.glow))
    }
    if (this.radii.length) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
      g.setAttribute('hue', new T.Float32BufferAttribute(this.hues, 3))
      g.setAttribute('phase', new T.Float32BufferAttribute(this.phases, 1))
      g.setAttribute('size', new T.Float32BufferAttribute(this.radii, 1))
      group.add(new T.Points(g, this.kit.sparks))
    }
    parent.add(group)
    return group
  }
}
