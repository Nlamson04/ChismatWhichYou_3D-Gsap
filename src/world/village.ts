import * as T from 'three'
import { Craft, type Kit, point, seed } from './craft'

/** Positions in metres, Y up. The library was authored facing -Y in Blender.
 * One shader covers the snow, stained wood, gilt, lit glass, wool and enamel.
 * The 3 data channels pack wood grain, silk weave and gold micro-roughness. */
function finish(fiber: T.Texture, sky: T.Fog) {
  return new T.ShaderMaterial({
    uniforms: { fiber: { value: fiber }, fogTone: { value: sky.color } },
    vertexColors: true,
    vertexShader: `varying vec3 n,v,p,base;varying vec2 grain;
    void main(){
      vec4 pos=modelMatrix*vec4(position,1.);
      vec4 eye=viewMatrix*pos;
      n=normalize(mat3(modelMatrix)*normal);
      v=cameraPosition-pos.xyz;
      p=position;
      base=color.rgb;
      grain=uv;
      gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader: `varying vec3 n,v,p,base;varying vec2 grain;
    uniform sampler2D fiber;
    uniform vec3 fogTone;
    void main(){
      vec3 N=normalize(n), V=normalize(v);
      vec3 L=normalize(vec3(-.35,.89,.45));
      float fres=pow(1.-max(0.,dot(N,V)),4.);
      vec3 H=normalize(V+L);
      float snow=step(.38,base.b)*step(base.r*.9,base.b);
      float warm=step(.93,base.r)*step(.696,base.g)*(1.-snow);
      float brass=step(.52,base.r)*step(.16,base.g)*(1.-snow)*(1.-warm);
      float silk=step(base.g*4.,base.r)*step(.105,base.r);
      vec2 uvw=(abs(N.y)>.65 ? p.xz : abs(N.x)>.68 ? p.zy : p.xy);
      vec3 weave=texture2D(fiber,uvw*vec2(.328,.729)+grain*.006).rgb;
      float grainWood=.73+.75*weave.r;
      vec3 col=base*mix(grainWood,1.03+(.5-weave.g)*.53,max(silk,snow));
      float key=max(0.,dot(N,L));
      float edge=max(0.,dot(N,normalize(vec3(.69,.53,-.61))));
      float d=length(v);
      vec3 sun=vec3(1.13,.95,.733);
      vec3 ambient=mix(vec3(.154,.17,.28),vec3(.29,.465,.73),N.y*.5+.5);
      vec3 outcol=col*(ambient+sun*key*.84+vec3(.3,.48,.75)*edge);
      float h=max(0.,dot(N,H));
      outcol+=pow(h,44.)*vec3(.32,.28,.245)*(.18+silk+.38*snow);
      outcol+=fres*vec3(.29,.46,.68)*(.18+edge*.34);
      // Cool reflected sky and warm strip lights on contrasting metal surfaces.
      vec3 R=reflect(-V,N);
      float env=.32+smoothstep(-.38,.61,R.y)+1.12*pow(abs(R.x),12.)+.34*pow(abs(R.z),24.);
      vec3 metal=col*env*(.97+.28*weave.b)+vec3(1.,.802,.474)*pow(h,26.)*1.43;
      outcol=mix(outcol,metal,brass*.94);
      outcol+=col*vec3(.48,.23,.135)*smoothstep(.44,.93,N.y)*.53;
      outcol+=col*(.31+.09*sin(uvw.y*190.))*silk;
      outcol=mix(outcol,vec3(1.7,.56,.115)*(.88+.21*sin(8.*p.y)),warm);
      outcol*=.64+.36*smoothstep(-.09,.56,p.y);
      gl_FragColor=vec4(mix(outcol,fogTone,smoothstep(12.,44.,d)),1.);
      #include <colorspace_fragment>
    }`,
  })
}
function leaves(t: T.Texture, sky: T.Fog) {
  return new T.ShaderMaterial({
    uniforms: { spray: { value: t }, fogTone: { value: sky.color } },
    side: T.DoubleSide,
    vertexShader: `varying vec2 tex;varying vec3 illumination;varying float depth;
      void main(){
        tex=uv;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        depth=-eye.z;
        vec3 dir=normalize(vec3(position.x,1.,position.z));
        float key=dot(dir,normalize(vec3(-.29,.68,.72)));
        float r=length(position.xz);
        float shade=.34+.675*smoothstep(.18,1.2,r+.163*position.y);
        illumination=shade*(vec3(.41,.565,.77)+max(0.,key)*vec3(.7,.58,.364));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `varying vec2 tex;varying vec3 illumination;varying float depth;
      uniform sampler2D spray;uniform vec3 fogTone;
      void main(){
        vec4 tile=texture2D(spray,tex);
        if(tile.a<.32)discard;
        gl_FragColor=vec4(mix(tile.rgb*illumination,fogTone,smoothstep(12.,44.,depth)),1.);
        #include <colorspace_fragment>
      }`,
  })
}

export function atelier(lib: T.Object3D, kit: Kit, scene: T.Scene, fiber: T.Texture, sprays: T.Texture) {
  const fog = scene.fog as T.Fog
  const paint = finish(fiber, fog),
    green = leaves(sprays, fog)
  const models = new Map<string, T.Mesh>(),
    lamps = new Map<string, number[]>()
  const stationary = new Map<T.Object3D, Craft>()
  const bulb = point(0, 0, 0)
  const neutrals = new Set<T.Material>()
  const colours = [0xffac38, 0xe26e22, 0xffe5a5, 0xff5841]
  lib.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const id = o.userData.label ?? o.name
    neutrals.add(o.material)
    o.material = id === 'Epicea' || id === 'Foret' ? green : paint
    models.set(id, o)
    const ps = o.userData.lamps as number[] | undefined
    if (ps) lamps.set(id, ps)
  })
  neutrals.forEach((m) => m.dispose())
  const place = (host: T.Object3D, id: string, x = 0, y = 0, z = 0, s = 1, rot = 0) => {
    const original = models.get(id)
    if (!original) throw Error('Missing Blender node ' + id)
    const o = new T.Mesh(original.geometry, original.material)
    o.name = id
    o.position.set(x, y, z)
    o.scale.setScalar(s)
    o.rotation.y = rot
    const dots = lamps.get(id)
    if (dots) {
      // Only the engine travels. Bake the other lamp coordinates once into each
      // street section, retaining the original per-bulb phase and intensity.
      const block = stationary.get(host)
      const batch = block ?? new Craft(kit)
      if (block) o.updateMatrix()
      for (let j = 0; j < dots.length; j += 5) {
        bulb.set(dots[j], dots[j + 2], -dots[j + 1])
        const phase = bulb.x * 33 + bulb.y * 5
        if (block) bulb.applyMatrix4(o.matrix)
        batch.light(bulb.x, bulb.y, bulb.z, dots[j + 3], colours[dots[j + 4]], phase)
      }
      if (!block) batch.finish(o, 'Lueurs')
    }
    host.add(o)
    return o
  }
  const body = place(scene, 'Neige', 2.52, 0, 3.22, 1, -0.385)
  const arm = place(body, 'Salut', -0.48, 1.54, 0.005)
  const train = place(scene, 'Express', -1.6, 0.14, 6)
  place(scene, 'Voie', 0, 0, 6)
  const rnd = seed(84632)
  const blocks: T.Group[] = []
  for (let i = 0; i < 9; i++) {
    const b = new Craft(kit),
      z = 4 - 15 * i
    const host = new T.Group()
    host.name = 'Vieille rue ' + i
    stationary.set(host, b)
    blocks.push(host)
    scene.add(host)
    const main = i === 0 || i === 7
    if (main || i === 5) {
      const x = main ? 5.65 : -4.95,
        tz = main ? z - 3 : -76
      place(host, 'Epicea', x, 0, tz)
      place(host, 'Noel', x, 0, tz)
    }
    if (main) {
      place(host, 'Chapelle', -6.34, 0, z - 13, 0.93, 0.18)
      place(host, 'Lanterne', -4.34, 0, z - 1.52)
      place(host, 'Lanterne', 9.46, 0, z - 1.52)
      place(host, 'Foret', -8.83, 0, z - 1.23, 1.08)
    }
    for (const side of [-1, 1]) {
      const X = side * (9.92 + rnd() * 2.21)
      const H = z - (side < 0 ? 9.55 : 8.3)
      const rot = -side * (0.378 + rnd() * 0.35)
      const size = 0.937 + 0.233 * rnd()
      if (!main || side > 0) {
        place(host, 'Maison', X, 0, H, size, rot)
        place(host, 'Bois', X, 0, H, size, rot)
      }
      place(
        host,
        'Foret',
        side * (main ? 13.58 : i === 6 ? 12.7 : i === 5 ? 10.75 : 8.2),
        0,
        z - 1.18,
        1.11 + rnd() * 0.38,
        rnd() * 3,
      )
      place(host, 'Foret', side * (12.6 + rnd() * 4), 0, z - 12, 1.34 + rnd() * 0.5, rnd() * 3)
      if (!main && i !== 5 && i !== 6) place(host, 'Lanterne', side * 4.35, 0, z - 1.15)
      if (i === 6 && side < 0) place(host, 'Lanterne', -6.22, 0, -89)
      for (let j = 0; j < 9; j++) {
        const x = side * (5.92 + rnd() * 11 + (i === 6 ? 2.41 : 0))
        b.ball(
          j % 2 ? 0xa8c0d8 : 0xbad0e5,
          x,
          -0.49,
          z - rnd() * 15,
          1.62 + rnd() * 2.6,
          0.54 + rnd() * 0.68,
          1 + rnd() * 2,
        )
      }
      if (i === 1 || i === 2 || i === 4) {
        let prev = point(0, 6, z)
        for (let j = 1; j <= 36; j++) {
          const t = j / 36,
            cur = point(t * 9 * side, 6 + 3 * t * t, z)
          b.rod(0x142236, prev, cur, 0.015, 4)
          prev = cur
          b.light(cur.x, cur.y - 0.061, cur.z, 0.762, colours[j % 3])
        }
      }
    }
    if (!main) {
      for (const s of [-1, 1])
        b.tube(0x4a3028, s * (i === 6 ? 12.7 : i === 5 ? 10.75 : 8.2), 4.2, z - 1.18, 0.192, 8.48, 0.55, 8)
    }
    b.finish(host, 'Neige')
  }
  stationary.clear()
  function dress(gift: T.Group, bow: T.Object3D, base: T.Object3D) {
    // Preserve all original painted parts and pivots. Derive fabric response
    // from their linear base colours, reserving the same shader for every prop.
    gift.traverse((m) => {
      if (!(m instanceof T.Mesh) || !(m.material instanceof T.MeshStandardMaterial)) return
      const g = m.geometry,
        c = m.material.color,
        n = g.attributes.position.count
      const data = new Float32Array(n * 3)
      for (let j = 0; j < n; j++) c.toArray(data, 3 * j)
      g.setAttribute('color', new T.BufferAttribute(data, 3))
      m.material.dispose()
      m.material = paint
    })
    place(base, 'Broderie')
    place(bow, 'Houx')
  }
  return { blocks, train, arm, dress }
}
