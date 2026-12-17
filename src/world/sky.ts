import * as T from 'three'
import { point, seed } from './craft'
export function scenery(scene: T.Scene) {
  const sky = new T.ShaderMaterial({
    depthTest: true,
    depthWrite: false,
    uniforms: {
      fogRGB: { value: new T.Color() },
      floorEdge: { value: 0.36 },
      sun: { value: 0 },
      aspect: { value: 1 },
      heading: { value: 0 },
    },
    vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `varying vec2 coord;uniform vec3 fogRGB;uniform float sun,aspect,heading,floorEdge;
 float hash(vec2 p){return fract(53.51*fract(dot(floor(p),vec2(.06711056,.00583715))));}
 float ridge(float x){return sin(x)*.7+sin(x*2.77)*.35+sin(x*6.9)*.14+sin(x*22.)*.06;}
 void main(){
 vec2 uv=coord;uv.x=(uv.x-.5)*aspect+heading;
 float h=smoothstep(.38,1.06,uv.y);
 vec3 col=mix(vec3(.25,.408,.586),vec3(.018,.061,.155),h);
 col+=sun*vec3(.37,.13,.048)*(1.-h);
 float m=length(uv-vec2(aspect>.9?.115:-.188,.811));
 col+=vec3(.85,.76,.58)*(.51*exp(-m*15.)+.21*exp(-m*6.));
 col=mix(col,vec3(1.,.962,.817),1.-smoothstep(.032,.034,m));
 vec2 sky=uv*78.; float pick=hash(sky);
 float d=length(fract(sky)-.5);
 col+=vec3(.79,.86,1.)*step(.91,pick)*(1.-smoothstep(.0,.062+(pick-.91)*.9,d));
 for(int i=0;i<3;++i){
 float n=float(i);
 float y=.586-.058*n+.071*ridge(uv.x*13.+n*2.6+heading);
 vec3 mountain=mix(vec3(.196,.294,.435),vec3(.056,.148,.244),n*.48)+sun*vec3(.2,.069,.03);
 col=mix(col,mountain,1.-smoothstep(y,y+.005,uv.y));
 }
 col=mix(mix(vec3(.204,.306,.463),vec3(.655,.474,.468),sun),col,smoothstep(.399,.597,uv.y));
 float band=1.-smoothstep(.015,.104,abs(uv.y-.53+.023*ridge(uv.x*3.)));
 col+=band*vec3(.052,.033,.01);
 float ring=max(0.,1.-abs(m-.032)*760.);
 col+=ring*.15;
 col=mix(fogRGB,col,smoothstep(floorEdge,floorEdge+.126,uv.y));
 col+=(hash(gl_FragCoord.xy)-.5)*.009;
 gl_FragColor=vec4(col,1.);
 }`,
  })
  const skyPlane = new T.Mesh(new T.PlaneGeometry(2, 2), sky)
  skyPlane.frustumCulled = false
  // At far depth the opaque village and snowfield can reject expensive sky fragments.
  skyPlane.renderOrder = 100
  scene.add(skyPlane)
  const floor = new T.PlaneGeometry(56, 166, 68, 170)
  floor.rotateX(-Math.PI / 2)
  floor.translate(0, -0.018, -54)
  const rnd = seed(1402),
    colors = []
  const v = floor.attributes.position
  const snow = new T.Color(),
    shade = new T.Color(0x294465),
    gold = new T.Color(0xffbf76)
  const pool = (x: number, z: number, r: number) => Math.exp(-(x * x + z * z) / (r * r))
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      z = v.getZ(i),
      ax = Math.abs(x)
    const street = ((z + 154.6) % 15) - 7.5
    v.setY(i, 0.013 * Math.sin(x * 3 + z * 0.5) + 0.022 * rnd() - 0.044)
    snow
      .set(0xabc8e3)
      .lerp(shade, 0.2 + 0.41 * Math.min(1, ax * 0.14) + 0.055 * Math.cos(2 * x + z) + 0.041 * rnd())
    snow.lerp(gold, 0.85 * pool(ax - 4.2, street, 2.2))
    for (const [xx, zz, r] of [
      [5.65, 1, 3.25],
      [5.65, -104, 3.25],
      [-4.95, -76, 3.3],
      [4.1, -89, 2.2],
      [2.52, 3.22, 1.14],
    ]) {
      snow.lerp(gold, 0.83 * pool(x - xx, z - zz, r * 1.55)).lerp(shade, pool(x - xx, z - zz, r) * 0.94)
    }
    snow.lerp(shade, Math.min(1, 0.82 * pool(x - 2.62, z - 3.07, 0.88) + 0.97 * pool(x - 4.12, z + 89, 2.3)))
    colors.push(snow.r, snow.g, snow.b)
  }
  floor.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  scene.add(new T.Mesh(floor, new T.MeshBasicMaterial({ vertexColors: true })))
  // Soft floor shadows share one procedural mask, without an extra render pass.
  const shadowMaterial = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 v;varying float depth;
      void main(){v=uv-.5;vec4 p=modelViewMatrix*vec4(position,1.);depth=-p.z;
        gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 v;varying float depth;
      void main(){
        float r=dot(v,v);
        float fade=1.-smoothstep(16.,38.,depth);
        gl_FragColor=vec4(.037,.064,.129,fade*(.65*exp(-r*21.)+.29*exp(-r*65.)));
      }`,
  })
  const quad = new T.PlaneGeometry(1, 1)
  quad.rotateX(-Math.PI * 0.5)
  const poolShadow = (x: number, z: number, w: number, d: number) => {
    const decal = new T.Mesh(quad, shadowMaterial)
    decal.position.set(x, 0.001, z)
    decal.scale.set(w, 1, d)
    scene.add(decal)
    return decal
  }
  for (const [x, z] of [
    [5.65, 1],
    [-4.95, -76],
    [5.65, -104],
  ])
    poolShadow(x, z, 13, 10)
  poolShadow(2.52, 3.2, 3.68, 2.67)
  const parcelShadow = poolShadow(4.1, -89, 11.7, 10.8)
  const contact = poolShadow(4.1, -89, 6.7, 6.3)
  contact.material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: shadowMaterial.vertexShader,
    fragmentShader: `varying vec2 v;
      void main(){
        vec2 d=max(abs(v)-vec2(.271,.23),0.);
        gl_FragColor=vec4(.082,.028,.035,.57*exp(-dot(d,d)*282.));
      }`,
  })
  for (const z of [2.48, -102.52]) for (const x of [-4.34, 9.46]) poolShadow(x, z, 2.5, 2.1)
  const trainShadow = poolShadow(-3, 6, 20, 3.86)
  const moon = new T.DirectionalLight(0xffe1ad, 2.03)
  moon.position.set(-7, 13, 6)
  const rim = new T.DirectionalLight(0x87c7ff, 1.63)
  rim.position.set(4, 7, -10)
  scene.add(moon, rim, new T.HemisphereLight(0xc9dfff, 0xa4a2c7, 1.37))
  const light = new T.PointLight(0xffb35d, 48, 12)
  const path = new T.CatmullRomCurve3([
    point(4.1, 3.4, 5.9),
    point(1, 3, -6),
    point(-1, 4, -23),
    point(3, 3, -39),
    point(-2, 4, -52),
    point(-4.15, 3.2, -72),
    point(3, 4.5, -85),
    point(3, 4, -100),
  ])
  scene.add(light)
  const night = new T.Color(0x344e76),
    dawn = new T.Color(0xc78377)
  const fog = (scene.fog = new T.Fog(0x344e76, 13, 44))
  const horizon = point(0, 0, 0)
  return (progress: number, width: number, camera: T.PerspectiveCamera) => {
    const sunset = Math.pow(progress, 8)
    sky.uniforms.sun.value = sunset
    sky.uniforms.aspect.value = width
    sky.uniforms.heading.value = camera.rotation.y * 0.4
    fog.color.copy(night).lerp(dawn, sunset * 0.8)
    // The film offset changes as the lens frames each prop. Project the far
    // ground line through that same lens to blend the horizon into the fog.
    camera.getWorldDirection(horizon)
    horizon.y = 0
    horizon.normalize().multiplyScalar(64).add(camera.position)
    horizon.y = 0
    horizon.project(camera)
    sky.uniforms.floorEdge.value = Math.min(0.63, 0.51 + horizon.y * 0.5)
    sky.uniforms.fogRGB.value.copyLinearToSRGB(fog.color)
    moon.intensity = 1.95 + Math.sin(progress * Math.PI) ** 2 * 0.5 + sunset
    path.getPoint(progress, light.position)
    const parcelSize = 1 - Math.max(0, Math.min(1, (progress * 7 - 6.57) / 0.31))
    parcelShadow.visible = contact.visible = parcelSize > 0 && progress * 7 > 3.9
    contact.scale.set(6.7 * parcelSize, 1, 6.3 * parcelSize)
    contact.rotation.y = -0.075 + 0.175 * Math.sin((progress * 7 - 6) * 4)
    parcelShadow.scale.set(11.7 * parcelSize, 1, 10.8 * parcelSize)
    trainShadow.position.x = -4.47 + Math.min(1, progress * 19.6) * 24
    trainShadow.visible = progress < 0.058
  }
}
