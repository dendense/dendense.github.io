import {
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  type Material,
  type Texture,
} from "three"

import { SEASONS, type Season } from "@/seasons"
import { bamboo, blossom, crystal, drift, drops, frost, ginkgo, icicle, leafSheet, maple, petal, speck } from "./season-art"

/*
 * What the seasons do to the lanyard.
 *   winter  frost grows over the card, the strap and the metal, icicles form, snow settles and falls.
 *           A hand on the card melts the frost under it; a hard swing shakes the snow off.
 *   spring  cherry blossoms open on the card and the strap, petals drift down.
 *   summer  drops of water bead and run on the card, under the moving shade of bamboo.
 *   autumn  maple and ginkgo leaves settle on the card and fall around it.
 * Each has a level from 0 to 1, so one season gives way to the next.
 */

type Look = { x: number; y: number; z: number; s: number; rx: number; ry: number; rz: number; late: number }
type Dress = { root: Group; card: Group; clip: Group; W: number; H: number; top: number; T: number; strap: number; clasp: number }
export type Beat = {
  dt: number
  calm: boolean
  path: Vector3[]
  hole: Vector2
  tilt: number
  /** where the hand holds the card, in the print's coordinates */
  touch: { u: number; v: number } | null
}

const { sin, cos, random, min, max, abs, hypot, floor } = Math
const clamp = (v: number) => min(1, max(0, v))
const between = (a: number, b: number) => a + random() * (b - a)
/** Opens a little too far, then settles. */
const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2)

/** seconds to arrive, seconds to leave */
const PACE: Record<Season, [number, number]> = { spring: [2.6, 0.9], summer: [2.6, 1], autumn: [2.4, 0.9], winter: [4.5, 1.4] }

const GLSL = /* glsl */ `
uniform float uFreeze;
uniform float uShade;
uniform float uSway;
uniform vec2 uRes;
uniform sampler2D uLeaf;
float sHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float sNoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(sHash(i), sHash(i + vec2(1, 0)), f.x), mix(sHash(i + vec2(0, 1)), sHash(i + vec2(1, 1)), f.x), f.y);
}
float sCloud(vec2 p){ return sNoise(p) * .55 + sNoise(p * 2.3 + 7.) * .3 + sNoise(p * 5.1 + 3.) * .15; }
float leafShade(){
  vec2 p = vec2(uRes.x - gl_FragCoord.x, uRes.y - gl_FragCoord.y) / max(uRes.y, uRes.x * .62);
  float c = cos(uSway), s = sin(uSway);
  p = mat2(c, s, -s, c) * p + .03;
  p += vec2(sin(p.y * 7. + uSway * 60.), cos(p.x * 6. + uSway * 45.)) * .004;
  vec2 q = vec2(p.x, 1. - p.y);
  float a = texture2D(uLeaf, q).r * .28;
  for (int i = 0; i < 6; i++) { float t = float(i) * 1.047; a += texture2D(uLeaf, q + vec2(cos(t), sin(t)) * .0065).r * .12; }
  return a * step(p.x, 1.) * step(p.y, 1.);
}
`

/** One kind of thing that falls past the card. */
class Fall {
  readonly mesh: InstancedMesh
  private items: { x: number; y: number; z: number; vx: number; vy: number; s: number; r: Vector3; w: Vector3; phase: number; age: number; on: boolean }[] = []
  private o = new Object3D()

  constructor(geometry: BufferGeometry, material: Material, most: number, private kind: { size: [number, number]; fall: [number, number]; sway: number; spin: number; flat?: boolean }) {
    this.mesh = new InstancedMesh(geometry, material, most)
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.renderOrder = 3
    for (let i = 0; i < most; i++)
      this.items.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 0, r: new Vector3(), w: new Vector3(), phase: random() * 9, age: 0, on: false })
  }

  private drop(p: (typeof this.items)[number], w: number, h: number, W: number, first: boolean) {
    const { size, fall, spin, flat } = this.kind
    p.on = true
    p.age = 0
    p.x = between(-0.56, 0.56) * w
    p.y = first ? between(0.05, 1.25) * h : h * 0.5 + between(20, 120)
    // in front of the card or behind it, never through it
    p.z = (random() < 0.35 ? between(-0.6, -0.2) : between(0.2, 0.9)) * W
    p.s = between(...size)
    p.vx = 0
    p.vy = -between(...fall)
    p.r.set(flat ? between(-0.6, 0.6) : random() * 6, flat ? between(-0.6, 0.6) : random() * 6, random() * 6)
    p.w.set(flat ? 0 : between(-spin, spin), flat ? 0 : between(-spin, spin), between(-spin, spin) * 0.6)
  }

  /** Throw a few off the top of the card. */
  burst(n: number, at: Vector2, W: number, v: Vector2) {
    for (let k = 0; k < n; k++) {
      const p = this.items[floor(random() * this.count)]
      if (!p) return
      p.on = true
      p.age = 0.35
      p.x = at.x + between(-0.5, 0.5) * W
      p.y = at.y + between(-0.02, 0.1) * W
      p.z = between(-0.02, 0.12) * W
      p.vx = v.x * between(0.15, 0.5) + between(-80, 80)
      p.vy = v.y * 0.3 + between(20, 150)
    }
  }

  count = 0

  update(level: number, more: boolean, dt: number, now: number, w: number, h: number, W: number, at: Vector2, H: number, v: Vector2) {
    this.count = Math.round(min(1, max(0.32, (w * h) / 1300000)) * this.items.length)
    const wake = more && !this.mesh.visible
    let any = false
    const wind = sin(now * 0.23) * 16 + sin(now * 0.61) * 9
    this.items.forEach((p, i) => {
      if (i >= this.count) p.on = false
      else if (!p.on && more) this.drop(p, w, h, W, wake || random() < 0.02)
      if (p.on) {
        any = true
        p.age += dt
        // the card drags the air along with it
        const near = Math.exp(-(((p.x - at.x) / (W * 0.8)) ** 2) - ((p.y - at.y + H * 0.45) / (H * 0.7)) ** 2)
        const ease = 1 - Math.exp(-dt * 1.7)
        const goal = wind + sin(now * 1.1 + p.phase) * this.kind.sway
        p.vx += (goal - p.vx) * ease + v.x * near * dt * 1.5
        p.vy += (-this.kind.fall[0] * (0.8 + (p.phase / 9) * 0.6) - p.vy) * ease + v.y * near * dt * 0.8
        p.x += p.vx * dt
        p.y += p.vy * dt
        const stir = 1 + min(3, hypot(p.vx, p.vy) / 260)
        p.r.addScaledVector(p.w, dt * stir)
        if (p.y < -h / 2 - 40 || abs(p.x) > w * 0.75) p.on = false
      }
      const s = p.on ? p.s * W * min(1, p.age * 1.8) * (more ? 1 : level) : 0
      this.o.position.set(p.x, p.y, p.z)
      this.o.rotation.set(p.r.x, p.r.y, p.r.z)
      this.o.scale.setScalar(max(s, 1e-4))
      this.o.updateMatrix()
      this.mesh.setMatrixAt(i, this.o.matrix)
    })
    this.mesh.visible = any && level > 0
    if (!this.mesh.visible) this.items.forEach((p) => (p.on = false))
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

export function createSeasons(scene: Scene, mats: { face: MeshPhysicalMaterial; edge: Material; strap: Material; steel: Material; chrome: Material }) {
  const blank = new DataTexture(new Uint8Array([0, 255, 0, 255]), 1, 1)
  const beads = Array.from({ length: 6 }, () => new Vector3())
  const u = {
    uFreeze: { value: 0 },
    uWet: { value: 0 },
    uShade: { value: 0 },
    uSway: { value: 0 },
    uGlint: { value: 0 },
    uTall: { value: 1.42 },
    uUnit: { value: 100 },
    uLong: { value: 20 },
    uRes: { value: new Vector2(1, 1) },
    /** where the hand is, how far its warmth reaches */
    uWarm: { value: new Vector4(0, 0, 0, 0) },
    uBeads: { value: beads },
    uFrost: { value: blank as Texture },
    uDrops: { value: blank as Texture },
    uLeaf: { value: blank as Texture },
  }

  type Shader = Parameters<Material["onBeforeCompile"]>[0]
  const patch = (m: Material, key: string, edit: (s: Shader) => void) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u)
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\n${GLSL}`)
        .replace("#include <opaque_fragment>", "if (uShade > .001) outgoingLight *= 1. - uShade * leafShade();\n#include <opaque_fragment>")
      edit(s)
    }
    m.customProgramCacheKey = () => key
  }
  /** Rime on a plain part: `where` gives the point the ice is laid out on, `most` how much of it. */
  const rime = (m: Material, key: string, where: string, most: string) =>
    patch(m, key, (s) => {
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vSpot;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;")
      s.fragmentShader = s.fragmentShader
        .replace("#include <clipping_planes_pars_fragment>", "#include <clipping_planes_pars_fragment>\nvarying vec3 vSpot;\nuniform float uUnit;\nuniform float uLong;")
        .replace(
          "#include <metalnessmap_fragment>",
          `#include <metalnessmap_fragment>
          if (uFreeze > .001) {
            vec2 spot = ${where};
            float grain = sCloud(spot);
            float open = uFreeze * (${most});
            float ice = smoothstep(1. - open, 1.16 - open * .82, grain) * min(1., uFreeze * 2.);
            float fine = .82 + .3 * sHash(floor(spot * 9.));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .87, .94) * fine, ice * .9);
            roughnessFactor = mix(roughnessFactor, .72, ice);
            metalnessFactor = mix(metalnessFactor, 0., ice);
          }`
        )
    })
  rime(mats.steel, "season-steel", "vSpot.xy / uUnit * 46. + vSpot.z / uUnit * 20.", ".66")
  rime(mats.chrome, "season-chrome", "vSpot.xy / uUnit * 60. + vSpot.z / uUnit * 40.", ".6")
  rime(mats.edge, "season-edge", "vSpot.xy / uUnit * 26. + vSpot.z / uUnit * 20.", ".72")
  // the strap freezes from the clip upwards, its edges first
  rime(mats.strap, "season-strap", "vec2(vMapUv.x * 7., vMapUv.y * uLong * 7.)", "mix(.78, .3, smoothstep(0., .5, vMapUv.y)) + .22 * smoothstep(.3, .5, abs(vMapUv.x - .5))")

  patch(mats.face, "season-face", (s) => {
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <clipping_planes_pars_fragment>",
        `#include <clipping_planes_pars_fragment>
        uniform float uWet; uniform float uTall; uniform float uGlint; uniform vec4 uWarm; uniform vec3 uBeads[6];
        uniform sampler2D uFrost; uniform sampler2D uDrops;
        float iceAt(vec2 at){
          vec4 f = texture2D(uFrost, at);
          float seen = smoothstep(f.g - .03, f.g + .12, uFreeze * 1.16);
          if (uWarm.z > .004) seen *= smoothstep(uWarm.z * .45, uWarm.z, distance(at * vec2(1., uTall), uWarm.xy * vec2(1., uTall)) + (sNoise(at * vec2(26., 26. * uTall)) - .5) * .06);
          return f.r * seen;
        }
        vec3 water = vec3(0.); float ice = 0.;`
      )
      .replace(
        "#include <map_fragment>",
        `
        vec2 at = vMapUv;
        if (uWet > .001) {
          vec4 d = texture2D(uDrops, at);
          water = vec3((d.rg - .502) * 2., d.b * smoothstep(d.a - .06, d.a, uWet * 1.02));
          for (int i = 0; i < 6; i++) {
            vec3 b = uBeads[i];
            if (b.z < .001) continue;
            vec2 q = (at - b.xy) * vec2(1., uTall) / b.z;
            q.y *= q.y > 0. ? .62 : 1.05;
            float l = length(q);
            if (l < 1.) water = vec3(q, smoothstep(1., .86, l));
          }
        }
        // a drop is a small lens: it shows the print next to it
        vec4 sampledDiffuseColor = texture2D(map, at - water.xy * water.z * vec2(.015, .015 / uTall));
        diffuseColor *= sampledDiffuseColor;
        diffuseColor.rgb += water.z * (.05 + .2 * pow(max(0., dot(water.xy, normalize(vec2(.55, -.8)))), 2.));
        diffuseColor.rgb *= 1. - water.z * .3 * smoothstep(.35, 1., length(water.xy));
        if (uFreeze > .001) {
          ice = iceAt(at);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.76, .86, .94), ice);
        }`
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .8, ice);")
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        if (uFreeze > .001) {
          vec2 px = vec2(1. / 640., 1. / (640. * uTall));
          normal = normalize(normal + vec3(iceAt(at - vec2(px.x, 0.)) - iceAt(at + vec2(px.x, 0.)), iceAt(at - vec2(0., px.y)) - iceAt(at + vec2(0., px.y)), 0.) * 1.3);
        }`
      )
      .replace(
        "#include <clearcoat_normal_fragment_maps>",
        `#include <clearcoat_normal_fragment_maps>
        clearcoatNormal = normalize(clearcoatNormal + vec3(water.xy * water.z * 1.25, 0.) + (normal - clearcoatNormal) * ice * .5);`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        if (ice > .05) {
          // crystals catch the light one by one as the card turns
          vec2 cell = floor(at * vec2(230., 230. * uTall));
          float r = sHash(cell);
          totalEmissiveRadiance += step(.965, r) * pow(.5 + .5 * sin(uGlint * (6. + r * 9.) + sHash(cell + 3.) * 60.), 14.) * ice * .9;
        }`
      )
  })

  // ---- things worn and things falling ----
  /** Petals and leaves are thin: light comes through, so their far side never goes dull. */
  const thin = (m: MeshStandardMaterial, through: number) => {
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `outgoingLight = mix(outgoingLight, diffuseColor.rgb, ${through.toFixed(2)});\n#include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => `season-thin-${through}`
    return m
  }
  const petalMat = thin(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.75, envMapIntensity: 0.75 }), 0.45)
  const iceMat = new MeshPhysicalMaterial({ color: 0xcfe0ec, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, depthWrite: false })
  iceMat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float rim = pow(1. - abs(normal.z), 1.5);
      outgoingLight = mix(outgoingLight, vec3(.36, .52, .64), rim * .62);
      diffuseColor.a = mix(.34, .95, rim);
      #include <opaque_fragment>`
    )
  }
  const snowMat = new MeshStandardMaterial({ color: 0xd5e2ee, roughness: 0.95, envMapIntensity: 0.62 })

  const wallShade = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }",
      fragmentShader: `${GLSL}\nvoid main(){ gl_FragColor = vec4(0., 0., 0., leafShade() * uShade * .24); }`,
    })
  )
  wallShade.frustumCulled = false
  wallShade.renderOrder = -3
  wallShade.visible = false
  scene.add(wallShade)

  const cut = (map: Texture) => thin(new MeshStandardMaterial({ map, side: DoubleSide, roughness: 0.7, alphaTest: 0.25, transparent: true, envMapIntensity: 0.8 }), 0.4)
  const flake = (map: Texture, color: number, opacity: number) => new MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, side: DoubleSide })

  /** Made the first time a season is worn. */
  type Kit = { falls: Fall[]; worn: { geometry: BufferGeometry; material: Material; card: Look[]; strap: { t: number; side: number; s: number; r: number; late: number }[] }[] }
  const kits: Partial<Record<Season, Kit>> = {}
  let tall = 1.42
  const kit = (season: Season): Kit => {
    const have = kits[season]
    if (have) return have
    let made: Kit = { falls: [], worn: [] }
    const look = (x: number, y: number, s: number, late: number, ry = 0, rz = random() * 6, rx = 0): Look => ({ x, y, z: 0, s, rx, ry, rz, late })
    if (season === "spring") {
      made = {
        falls: [new Fall(petal(), petalMat, 58, { size: [0.055, 0.1], fall: [46, 82], sway: 34, spin: 1.7 })],
        worn: [
          {
            geometry: blossom(),
            material: petalMat,
            // from the hole, in card widths; y below 0 counts from the bottom edge
            card: [
              look(-0.47, 0.055, 0.082, 0, -0.35, 0.3, -0.2), look(-0.345, 0.082, 0.07, 0.12, -0.1, 1.1, -0.35), look(-0.505, -0.09, 0.062, 0.2, -0.5, 2.0),
              look(-0.4, -0.005, 0.054, 0.3, 0.1, 0.8, 0.2), look(-0.235, 0.07, 0.05, 0.36, 0.2, 2.6, -0.3), look(-0.51, -0.185, 0.042, 0.44, -0.4, 1.5),
              look(0.485, 0.045, 0.07, 0.16, 0.4, 0.5, -0.2), look(0.375, 0.076, 0.052, 0.28, 0.1, 1.9, -0.3), look(0.512, -0.07, 0.044, 0.4, 0.5, 0.2),
              look(-0.485, -1.012, 0.066, 0.24, -0.35, 0.7, 0.2), look(-0.38, -1.03, 0.046, 0.38, 0, 2.2, 0.3), look(-0.515, -0.915, 0.044, 0.46, -0.4, 1.2),
            ],
            strap: [
              { t: 0.955, side: -0.5, s: 0.07, r: 0.4, late: 0.1 }, { t: 0.93, side: 0.42, s: 0.052, r: 1.4, late: 0.2 }, { t: 0.875, side: -0.42, s: 0.05, r: 2.3, late: 0.3 },
              { t: 0.8, side: 0.5, s: 0.062, r: 0.9, late: 0.36 }, { t: 0.735, side: -0.4, s: 0.046, r: 1.8, late: 0.42 }, { t: 0.62, side: 0.45, s: 0.05, r: 0.2, late: 0.5 }, { t: 0.5, side: -0.45, s: 0.044, r: 2.9, late: 0.56 },
            ],
          },
        ],
      }
    } else if (season === "autumn") {
      const red = cut(maple())
      const gold = cut(ginkgo())
      made = {
        falls: [
          new Fall(leafSheet(), red, 20, { size: [0.12, 0.2], fall: [58, 100], sway: 52, spin: 1.9 }),
          new Fall(leafSheet(), gold, 24, { size: [0.1, 0.17], fall: [52, 92], sway: 58, spin: 2.1 }),
        ],
        worn: [
          { geometry: leafSheet(), material: red, card: [look(-0.43, 0.05, 0.25, 0, -0.25, 0.5, -0.25), look(0.5, -0.0, 0.17, 0.25, 0.4, -0.7, -0.1), look(-0.47, -1.0, 0.18, 0.35, -0.3, 2.1, 0.2)], strap: [{ t: 0.9, side: 0.4, s: 0.15, r: -0.5, late: 0.2 }] },
          { geometry: leafSheet(), material: gold, card: [look(-0.27, 0.085, 0.18, 0.15, 0.15, -0.35, -0.3), look(-0.515, -0.11, 0.15, 0.3, -0.5, 1.2), look(0.41, 0.075, 0.19, 0.1, 0.2, 0.4, -0.3)], strap: [{ t: 0.95, side: -0.42, s: 0.15, r: 0.7, late: 0.1 }, { t: 0.72, side: -0.35, s: 0.12, r: 2.4, late: 0.4 }] },
        ],
      }
    } else if (season === "winter") {
      u.uFrost.value = frost(tall)
      made = {
        falls: [
          new Fall(new PlaneGeometry(1, 1), flake(crystal(), 0x8fabc2, 0.95), 34, { size: [0.045, 0.095], fall: [38, 74], sway: 26, spin: 0.9, flat: true }),
          new Fall(new PlaneGeometry(1, 1), flake(speck(), 0xbccddb, 0.95), 64, { size: [0.012, 0.03], fall: [44, 90], sway: 20, spin: 0, flat: true }),
        ],
        worn: [],
      }
    } else {
      u.uDrops.value = drops(tall)
      u.uLeaf.value = bamboo()
    }
    made.falls.forEach((f) => scene.add(f.mesh))
    return (kits[season] = made)
  }

  const level: Record<Season, number> = { spring: 0, summer: 0, autumn: 0, winter: 0 }
  let season: Season | null = null
  let dress: Dress | null = null
  let view = { w: 1, h: 1 }
  let now = 0
  let snowOn = 0
  let rest = 0
  const was = new Vector2(NaN, NaN)
  const speed = new Vector2()
  const runs = beads.map(() => ({ wait: random() * 3, v: 0, r: 0 }))

  // worn pieces, rebuilt with the card
  let worn: { season: Season; mesh: InstancedMesh; items: Look[]; strap?: { t: number; side: number; s: number; r: number; late: number }[]; at: number }[] = []
  let spikes: { mesh: Mesh; long: number }[] = []
  let caps: Mesh[] = []
  const o = new Object3D()
  const m = new Matrix4()

  const add = (parent: Group, mesh: Mesh) => {
    mesh.frustumCulled = false
    mesh.visible = false
    parent.add(mesh)
    return mesh
  }

  const wearPieces = (s: Season) => {
    if (!dress || worn.some((p) => p.season === s) || (s === "winter" && caps.length)) return
    const { root, card, clip, W, H, top, T, strap, clasp } = dress
    for (const w of kit(s).worn) {
      const onCard = new InstancedMesh(w.geometry, w.material, w.card.length)
      onCard.castShadow = onCard.receiveShadow = true
      add(card, onCard)
      const items = w.card.map((p) => ({ ...p, x: p.x * W, y: p.y < -0.5 ? top - H + (p.y + 1) * W : p.y * W, z: T / 2 + p.s * W * (s === "spring" ? 0.05 : 0.12), s: p.s * W }))
      worn.push({ season: s, mesh: onCard, items, at: -1 })
      const onStrap = new InstancedMesh(w.geometry, w.material, w.strap.length)
      onStrap.castShadow = true
      add(root, onStrap)
      worn.push({ season: s, mesh: onStrap, items: [], strap: w.strap, at: -1 })
    }
    if (s === "winter") {
      const ice = icicle()
      const spike = (parent: Group, x: number, y: number, z: number, r: number, long: number) => {
        const mesh = add(parent, new Mesh(ice, iceMat))
        mesh.position.set(x, y, z)
        mesh.scale.set(r, 0.001, r)
        mesh.renderOrder = 2
        spikes.push({ mesh, long })
      }
      const along = [[-0.445, 0.1], [-0.4, 0.17], [-0.345, 0.07], [-0.27, 0.12], [-0.215, 0.05], [-0.1, 0.075], [-0.03, 0.045], [0.09, 0.09], [0.15, 0.055], [0.26, 0.13], [0.315, 0.07], [0.375, 0.19], [0.43, 0.09], [0.465, 0.05]]
      for (const [x, l] of along) spike(card, x * W, top - H + W * 0.004, 0, W * (0.017 + l * 0.09), l * W)
      for (const [x, l] of [[-0.4, 0.06], [-0.22, 0.035], [0.3, 0.05], [0.43, 0.075]]) spike(clip, x * strap, clasp * 0.71, 0, W * (0.012 + l * 0.08), l * W)
      const cap = (parent: Group, x: number, y: number, long: number, deep: number, lumps: number) => {
        const mesh = add(parent, new Mesh(drift(long, deep, lumps), snowMat))
        mesh.position.set(x, y, 0)
        mesh.castShadow = true
        caps.push(mesh)
      }
      cap(card, -0.27 * W, top - W * 0.004, W * 0.42, T * 0.95, 1)
      cap(card, 0.265 * W, top - W * 0.004, W * 0.44, T * 0.95, 4)
    }
  }

  return {
    wear(next: Season | null) {
      season = next
      if (next) {
        kit(next)
        wearPieces(next)
      }
    },
    /** The card was built again: hang everything on the new one. */
    fit(next: Dress, w: number, h: number, dpr: number, long: number) {
      dress = next
      view = { w, h }
      worn = []
      spikes = []
      caps = []
      tall = next.H / next.W
      u.uTall.value = tall
      u.uUnit.value = next.W
      u.uLong.value = long / next.strap
      u.uRes.value.set(w * dpr, h * dpr)
      was.set(NaN, NaN)
      for (const s of SEASONS) if (s === season || level[s] > 0) wearPieces(s)
    },
    get busy() {
      return season !== null || SEASONS.some((s) => level[s] > 0)
    },
    update({ dt, calm, path, hole, tilt, touch }: Beat) {
      if (!dress) return
      const { W, H, strap } = dress
      now += dt
      for (const s of SEASONS) {
        const on = s === season
        level[s] = calm ? (on ? 1 : 0) : clamp(level[s] + (on ? dt / PACE[s][0] : -dt / PACE[s][1]))
      }
      if (dt > 0 && !Number.isNaN(was.x)) speed.lerp(new Vector2(hole.x - was.x, hole.y - was.y).divideScalar(dt), min(1, dt * 14))
      was.copy(hole)

      // a hard swing shakes things loose
      rest -= dt
      const fast = speed.length()
      if (!calm && fast > 700 && rest < 0) {
        rest = 0.28
        const edge = new Vector2(hole.x, hole.y + H * 0.05)
        if (season) kits[season]?.falls.forEach((f) => f.burst(min(9, 3 + floor(fast / 400)), edge, W, speed))
        if (season === "winter") snowOn *= 0.45
      }

      for (const s of SEASONS) {
        const k = kits[s]
        if (!k) continue
        for (const f of k.falls) if (!calm && (level[s] > 0 || f.mesh.visible)) f.update(level[s], s === season, dt, now, view.w, view.h, W, hole, H, speed)
      }

      for (const w of worn) {
        const l = level[w.season]
        w.mesh.visible = l > 0
        if (!l || (!w.strap && l === w.at)) continue
        w.at = l
        const open = (late: number) => max(1e-4, pop(clamp((l - late * 0.8) / 0.5)))
        if (w.strap)
          w.strap.forEach((p, i) => {
            const n = Math.round(p.t * (path.length - 1))
            const a = path[max(0, n - 1)]
            const b = path[min(path.length - 1, n + 1)]
            const d = hypot(b.x - a.x, b.y - a.y) || 1
            const lean = Math.atan2(b.x - a.x, a.y - b.y)
            o.position.set(path[n].x + ((a.y - b.y) / d) * p.side * strap, path[n].y + ((b.x - a.x) / d) * p.side * strap, W * 0.014)
            o.rotation.set(-0.15, p.side * 0.7, p.r + lean)
            o.scale.setScalar(p.s * W * open(p.late))
            o.updateMatrix()
            w.mesh.setMatrixAt(i, o.matrix)
          })
        else
          w.items.forEach((p, i) => {
            o.position.set(p.x, p.y, p.z)
            o.rotation.set(p.rx, p.ry, p.rz)
            o.scale.setScalar(p.s * open(p.late))
            o.updateMatrix()
            w.mesh.setMatrixAt(i, m.copy(o.matrix))
          })
        w.mesh.instanceMatrix.needsUpdate = true
      }

      // winter
      const f = level.winter
      u.uFreeze.value = f
      u.uGlint.value = now * 0.16 + hole.x * 0.006 + tilt * 2
      const warm = u.uWarm.value
      if (touch && f > 0) {
        warm.x = touch.u
        warm.y = touch.v
        warm.z = min(0.36, warm.z + dt * 0.3)
      } else warm.z = max(0, warm.z - dt * 0.05)
      const spikesOut = clamp((f - 0.45) / 0.55)
      spikes.forEach(({ mesh, long }, i) => {
        const g = clamp(spikesOut * 1.5 - (i % 5) * 0.1)
        mesh.visible = g > 0
        mesh.scale.y = max(0.001, long * g * (2 - g))
      })
      snowOn = calm ? f : f === 0 ? 0 : clamp(snowOn + (season === "winter" ? dt / 9 : -dt))
      caps.forEach((c, i) => {
        c.visible = snowOn > 0.01
        c.scale.set(1, W * (i ? 0.05 : 0.058) * snowOn ** 0.7, 1)
      })

      // summer
      const wet = level.summer
      u.uWet.value = wet
      u.uShade.value = wet * 0.42
      u.uSway.value = calm ? 0 : sin(now * 0.55) * 0.022 + sin(now * 1.27) * 0.009
      wallShade.visible = wet > 0
      if (wet > 0 && !calm)
        runs.forEach((r, i) => {
          const b = beads[i]
          r.wait -= dt
          if (r.r === 0) {
            if (r.wait > 0 || season !== "summer") return
            // left of the QR code, which stays dry
            b.set(between(0.06, 0.6), between(0.62, 0.97), 0)
            r.r = between(0.014, 0.024)
            r.wait = between(0.6, 2)
          }
          b.z = min(r.r, b.z + dt * 0.02)
          // it clings, lets go, runs, and clings again
          if (r.wait < 0) {
            r.v = r.v > 0 ? 0 : between(0.1, 0.42)
            r.wait = r.v > 0 ? between(0.25, 0.9) : between(0.2, 1.4)
          }
          b.x -= sin(tilt) * r.v * dt
          b.y -= (cos(tilt) * r.v * dt) / tall
          if (b.y < 0.01 || b.x < 0 || b.x > 1) {
            r.r = b.z = 0
            r.wait = between(0.4, 3)
          }
        })
    },
    tint(key: Color) {
      key.setRGB(1 - level.winter * 0.05, 1 - level.autumn * 0.035 - level.summer * 0.012, 1 - level.autumn * 0.1 - level.summer * 0.05)
    },
    dispose() {
      for (const s of SEASONS)
        kits[s]?.falls.forEach((f) => {
          f.mesh.geometry.dispose()
          f.mesh.dispose()
        })
    },
  }
}

