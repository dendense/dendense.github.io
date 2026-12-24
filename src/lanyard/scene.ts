import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DynamicDrawUsage,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoToneMapping,
  Path,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  BoxGeometry,
  type Material,
  type Texture,
} from "three"

import type { Season } from "@/seasons"
import { brushed, cardFace, softCard, softStrap, strapPrint, weaveNormal, type Copy } from "./print"
import { createSeasons } from "./seasons"

/*
 * Draws the lanyard. World units are CSS pixels, with the origin in the middle of
 * the page, so the physics can hand over its points as they are.
 */

export type Size = { cardW: number; cardH: number; clasp: number; strap: number; link: number }
export type Pose = { points: { x: number; y: number }[]; links: number; turn: number; pitch: number; dt: number; calm: boolean; still: boolean; touch: { u: number; v: number } | null }

const HOLE = 0.055 // hole centre, as a share of card height
const SAMPLES = 90 // cross-sections along the strap
const THREADS = 18
const TUCK = 0.09 // how far the strap runs into the clip, as a share of the clasp

/** A softbox studio: broad light from the top left, a strip on the right, dark below. */
function studio(renderer: WebGLRenderer) {
  const room = new Scene()
  const add = (w: number, h: number, x: number, y: number, z: number, power: number, roll = 0) => {
    const box = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(power, power, power), side: 2 }))
    box.position.set(x, y, z)
    box.lookAt(0, 0, 0)
    box.rotateZ(roll)
    room.add(box)
  }
  room.add(new Mesh(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({ color: new Color(0.07, 0.07, 0.072), side: BackSide })))
  add(9, 7, -7, 8, 8, 7)
  add(2.2, 12, 9, 2, 6, 6)
  // the streak that slides over the card as it turns
  add(0.8, 14, -5.9, 0.4, 11, 3, 0.5)
  add(0.2, 14, -7, 0.4, 10.3, 2.4, 0.5)
  add(14, 5, 0, 12, -4, 4)
  add(10, 4, 0, -9, 6, 0.7)
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(room, 0.035).texture
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  pmrem.dispose()
  return env
}

function roundedCard(w: number, h: number, r: number, hole: number) {
  const top = h * HOLE
  const x = w / 2
  const y0 = top - h
  const s = new Shape()
  s.moveTo(-x + r, y0)
  s.lineTo(x - r, y0)
  s.absarc(x - r, y0 + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x, top - r)
  s.absarc(x - r, top - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, top)
  s.absarc(-x + r, top - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-x, y0 + r)
  s.absarc(-x + r, y0 + r, r, Math.PI, Math.PI * 1.5, false)
  s.holes.push(new Path().absarc(0, 0, hole, 0, Math.PI * 2, true))
  return s
}

/** Trapezoid with round corners: the clip's face. */
function clipShape(top: number, bottom: number, h: number, r: number) {
  const s = new Shape()
  const pts = [new Vector2(-top / 2, h), new Vector2(-bottom / 2, 0), new Vector2(bottom / 2, 0), new Vector2(top / 2, h)]
  pts.forEach((p, i) => {
    const before = pts[(i + 3) % 4]
    const after = pts[(i + 1) % 4]
    const a = p.clone().add(before.clone().sub(p).setLength(r))
    const b = p.clone().add(after.clone().sub(p).setLength(r))
    if (i === 0) s.moveTo(a.x, a.y)
    else s.lineTo(a.x, a.y)
    s.quadraticCurveTo(p.x, p.y, b.x, b.y)
  })
  s.closePath()
  return s
}

/** A flat band with rounded edges that is reshaped every frame. */
class Band {
  readonly geometry = new BufferGeometry()
  private ring: { x: number; z: number; nx: number; nz: number; u: number }[] = []
  private position: BufferAttribute
  private normal: BufferAttribute

  constructor(width: number, thick: number) {
    const a = width / 2
    const b = thick / 2
    const arc = 5
    for (let side = 0; side < 2; side++)
      for (let i = 0; i < arc; i++) {
        const t = -Math.PI / 2 + side * Math.PI + (i / (arc - 1)) * Math.PI
        const x = (side ? -1 : 1) * (a - b) + Math.cos(t) * b
        this.ring.push({ x, z: Math.sin(t) * b, nx: Math.cos(t), nz: Math.sin(t), u: x / width + 0.5 })
      }
    this.ring.push(this.ring[0])
    const n = this.ring.length
    const uv = new Float32Array(SAMPLES * n * 2)
    const index: number[] = []
    for (let i = 0; i < SAMPLES; i++)
      for (let j = 0; j < n; j++) {
        uv[(i * n + j) * 2] = this.ring[j].u
        uv[(i * n + j) * 2 + 1] = 1 - i / (SAMPLES - 1)
        if (i < SAMPLES - 1 && j < n - 1) {
          const p = i * n + j
          index.push(p, p + 1, p + n, p + 1, p + n + 1, p + n)
        }
      }
    this.position = new BufferAttribute(new Float32Array(SAMPLES * n * 3), 3).setUsage(DynamicDrawUsage)
    this.normal = new BufferAttribute(new Float32Array(SAMPLES * n * 3), 3).setUsage(DynamicDrawUsage)
    this.geometry.setAttribute("position", this.position)
    this.geometry.setAttribute("normal", this.normal)
    this.geometry.setAttribute("uv", new BufferAttribute(uv, 2))
    this.geometry.setIndex(index)
  }

  /** `path[i]` is the centre line, `twist(t)` the turn about it, t from 0 to 1. */
  bend(path: Vector3[], twist: (t: number) => number) {
    const n = this.ring.length
    for (let i = 0; i < SAMPLES; i++) {
      const p = path[i]
      const a = path[Math.max(0, i - 1)]
      const b = path[Math.min(SAMPLES - 1, i + 1)]
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const sx = -(b.y - a.y) / l
      const sy = (b.x - a.x) / l
      const f = twist(i / (SAMPLES - 1))
      const c = Math.cos(f)
      const s = Math.sin(f)
      this.ring.forEach((q, j) => {
        const k = i * n + j
        const flat = q.x * c + q.z * s
        this.position.setXYZ(k, p.x + sx * flat, p.y + sy * flat, p.z - q.x * s + q.z * c)
        const nf = q.nx * c + q.nz * s
        this.normal.setXYZ(k, sx * nf, sy * nf, -q.nx * s + q.nz * c)
      })
    }
    this.position.needsUpdate = this.normal.needsUpdate = true
  }
}

export function createScene(el: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas: el, alpha: true, antialias: true, powerPreference: "high-performance" })
  // no tone curve: the print has to match the three colours of the page
  renderer.toneMapping = NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.8
  // the reflections live on the graphics card only, so draw them again if it was reset
  const relight = () => {
    scene.environment = studio(renderer)
  }
  el.addEventListener("webglcontextrestored", relight)
  const camera = new PerspectiveCamera(28, 1, 10, 20000)

  const key = new DirectionalLight(0xffffff, 1.35)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 5
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.6
  scene.add(key, key.target, new HemisphereLight(0xffffff, 0xe6e6ea, 0.62))

  const weave = weaveNormal()
  const scratches = brushed()
  const strapMat = new MeshStandardMaterial({ roughness: 1, metalness: 0, normalMap: weave, normalScale: new Vector2(0.9, 0.9) })
  const faceMat = new MeshPhysicalMaterial({ roughness: 1, metalness: 0, bumpScale: 1.4, specularIntensity: 0.18, clearcoat: 1, clearcoatRoughness: 0.07 })
  const edgeMat = new MeshPhysicalMaterial({ color: 0x2a2a2f, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 })
  const steel = new MeshStandardMaterial({ color: 0xb6b8bd, metalness: 1, roughness: 0.62, roughnessMap: scratches, bumpMap: scratches, bumpScale: 0.35 })
  const chrome = new MeshStandardMaterial({ color: 0xdcdde0, metalness: 1, roughness: 0.17 })
  const shade = (map: Texture, opacity: number) =>
    new MeshBasicMaterial({ map, color: 0x000000, transparent: true, opacity, depthWrite: false, toneMapped: false })
  const strapShade = shade(softStrap(), 0.1)
  const cardShade = shade(softCard(28.4), 0.2)

  const seasons = createSeasons(scene, { face: faceMat, edge: edgeMat, strap: strapMat, steel, chrome })

  let built: Group | null = null
  let band: Band
  let bandShade: Band
  let card: Group
  let clip: Group
  let hook: Group
  let wall: Mesh
  let size: Size
  let view = { w: 1, h: 1 }
  let copy: Copy | null = null

  const paint = (next: Copy) => {
    copy = next
    if (!size) return
    const face = cardFace(next, (size.cardH / size.cardW) * 20)
    faceMat.map?.dispose()
    faceMat.roughnessMap?.dispose()
    faceMat.map = face.color
    faceMat.roughnessMap = faceMat.bumpMap = face.surface
    faceMat.needsUpdate = true
    const long = size.link * 14 + size.clasp * TUCK
    strapMat.map?.dispose()
    strapMat.map = strapPrint(next, long / size.strap, THREADS, (size.clasp * TUCK) / long)
    weave.repeat.set(THREADS / 2, ((THREADS / 2) * long) / size.strap)
    strapMat.needsUpdate = true
  }

  const build = () => {
    if (built) {
      scene.remove(built)
      built.traverse((o) => o instanceof Mesh && o.geometry.dispose())
    }
    built = new Group()
    scene.add(built)
    const W = size.cardW
    const H = size.cardH
    const mesh = (g: BufferGeometry, m: Material | Material[], parent: Group, cast = true) => {
      const o = new Mesh(g, m)
      o.castShadow = cast
      o.receiveShadow = true
      o.frustumCulled = false
      parent.add(o)
      return o
    }

    band = new Band(size.strap, W * 0.012)
    mesh(band.geometry, strapMat, built)
    bandShade = new Band(size.strap * 2.1, 0.01)
    const s = mesh(bandShade.geometry, strapShade, built, false)
    s.receiveShadow = false
    s.renderOrder = -2

    // Card: laminated plastic with a soft edge and a metal eyelet
    card = new Group()
    card.rotation.order = "ZYX"
    built.add(card)
    const T = W * 0.018
    const bevel = W * 0.0045
    const hole = W * 0.036
    const g = new ExtrudeGeometry(roundedCard(W, H, W * 0.05, hole), {
      depth: T - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: -bevel,
      bevelSegments: 5,
      curveSegments: 28,
    })
    g.translate(0, 0, -T / 2 + bevel)
    const pos = g.attributes.position
    const nor = g.attributes.normal
    const uv = g.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      // the back is plain: every point there reads one inked spot of the print
      if (nor.getZ(i) < -0.5) uv.setXY(i, 0.03, 0.97)
      else uv.setXY(i, pos.getX(i) / W + 0.5, (pos.getY(i) - (H * HOLE - H)) / H)
    }
    mesh(g, [faceMat, edgeMat], card)

    const lip = W * 0.0062
    const profile = Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2
      const wide = W * 0.0115
      return new Vector2(hole + Math.cos(a) * wide, Math.sin(a) * (T / 2 + lip))
    })
    const eyelet = new LatheGeometry(profile, 56)
    eyelet.rotateX(Math.PI / 2)
    mesh(eyelet, chrome, card)

    // Clip: a pressed steel plate the strap is sewn into, above the hook
    const L = size.clasp
    clip = new Group()
    clip.rotation.order = "ZYX"
    built.add(clip)
    const clipH = L * 0.36
    const clipY = L * 0.7
    const depth = W * 0.026
    const b = W * 0.006
    const shape = clipShape(size.strap * 1.18, size.strap * 0.9, clipH, W * 0.018)
    const slot = new Path()
    const sw = size.strap * 0.24
    const sr = W * 0.0065
    slot.moveTo(-sw, clipH * 0.42 - sr)
    slot.absarc(-sw, clipH * 0.42, sr, -Math.PI / 2, Math.PI / 2, true)
    slot.lineTo(sw, clipH * 0.42 + sr)
    slot.absarc(sw, clipH * 0.42, sr, Math.PI / 2, -Math.PI / 2, true)
    slot.closePath()
    shape.holes.push(slot)
    const plate = new ExtrudeGeometry(shape, {
      depth: depth - b * 2,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelOffset: -b,
      bevelSegments: 5,
      curveSegments: 14,
    })
    plate.translate(0, clipY, -depth / 2 + b)
    const puv = plate.attributes.uv
    for (let i = 0; i < puv.count; i++) puv.setXY(i, puv.getX(i) / (W * 0.3), puv.getY(i) / (W * 0.3))
    mesh(plate, steel, clip)
    // dark lining, so the slot reads as a recess and not as a hole
    const lining = mesh(new BoxGeometry(sw * 2.6, sr * 4, depth * 0.3), edgeMat, clip, false)
    lining.position.set(0, clipY + clipH * 0.42, 0)

    // Swivel: collar, neck and ball, turned in one piece
    const neck = new LatheGeometry(
      [
        [0, 0], [0.013, 0.001], [0.019, 0.007], [0.019, 0.014], [0.012, 0.019], [0.01, 0.024], [0.01, 0.034], [0.017, 0.038], [0.017, 0.05], [0, 0.05],
      ].map(([r, y]) => new Vector2(r * W, y * W)),
      32
    )
    neck.translate(0, clipY - W * 0.044, 0)
    mesh(neck, chrome, clip)

    // Hook: a closed oval that stands side on, so it really passes through the eyelet
    hook = new Group()
    clip.add(hook)
    const wire = W * 0.0088
    const low = hole - wire - W * 0.004
    const high = clipY - W * 0.036
    const half = W * 0.03
    const oval = new CatmullRomCurve3(
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2
        const straight = (high - low) / 2 - half
        return new Vector3(Math.cos(a) * half, (high + low) / 2 + Math.sin(a) * half + Math.sign(Math.sin(a)) * straight, 0)
      }),
      true
    )
    mesh(new TubeGeometry(oval, 120, wire, 14, true), chrome, hook)
    // the spring gate on one side of it
    const gate = mesh(new CylinderGeometry(wire * 1.32, wire * 1.32, (high - low) * 0.34, 20), steel, hook)
    gate.position.set(half, (high + low) / 2 + W * 0.004, 0)
    hook.rotation.y = 0.95

    // the card's shadow on the wall behind it
    const k = 200 / 120
    wall = mesh(new PlaneGeometry(W * k, (H * (200 * 1.42)) / (200 * 1.42 - 80)), cardShade, built, false) as Mesh
    wall.receiveShadow = false
    wall.renderOrder = -1

    seasons.fit({ root: built, card, clip, W, H, top: H * HOLE, T, strap: size.strap, clasp: L }, view.w, view.h, renderer.getPixelRatio(), size.link * 14 + L * TUCK)
  }

  const path = Array.from({ length: SAMPLES }, () => new Vector3())

  return {
    paint,
    wear: (season: Season | null) => seasons.wear(season),
    /** true while a season still moves on its own */
    get busy() {
      return seasons.busy
    },
    resize(next: Size, w: number, h: number) {
      size = next
      view = { w, h }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.position.z = h / 2 / Math.tan((camera.fov * Math.PI) / 360)
      camera.updateProjectionMatrix()
      const r = size.cardH * 0.75
      const c = key.shadow.camera
      c.left = c.bottom = -r
      c.right = c.top = r
      c.near = 1
      c.far = r * 6
      c.updateProjectionMatrix()
      build()
      if (copy) paint(copy)
    },
    render({ points, links, turn, pitch, dt, calm, still, touch }: Pose) {
      const P = points.map((p) => new Vector2(p.x - view.w / 2, view.h / 2 - p.y))
      const end = P[links]
      const hole = P[links + 1]
      const weight = P[links + 2]
      const hang = Math.atan2(hole.x - end.x, end.y - hole.y)
      const tilt = Math.atan2(weight.x - hole.x, hole.y - weight.y)

      card.position.set(hole.x, hole.y, 0)
      card.rotation.set(pitch, turn, tilt)
      clip.position.set(hole.x, hole.y, 0)
      clip.rotation.set(0, turn * 0.62, hang)

      // Centre line: through the chain, then straight on into the clip
      const dir = new Vector2().subVectors(hole, end).normalize()
      const all = [...P.slice(0, links + 1), end.clone().addScaledVector(dir, size.link)]
      const tuck = (size.clasp * TUCK) / size.link
      for (let i = 0; i < SAMPLES; i++) {
        const t = (i / (SAMPLES - 1)) * (links + tuck)
        const n = Math.min(links, Math.floor(t))
        const f = t - n
        const p1 = all[n]
        const p2 = all[n + 1]
        const p0 = all[Math.max(0, n - 1)]
        const p3 = all[Math.min(links + 1, n + 2)]
        const spline = (a: number, b: number, c: number, d: number) =>
          0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f)
        if (n === links) path[i].set(p1.x + (p2.x - p1.x) * f, p1.y + (p2.y - p1.y) * f, 0)
        else path[i].set(spline(p0.x, p1.x, p2.x, p3.x), spline(p0.y, p1.y, p2.y, p3.y), 0)
      }
      const twist = (t: number) => turn * 0.62 * t * t * (3 - 2 * t)
      band.bend(path, twist)

      // The wall is behind, the light above and to the left
      const drop = size.cardW * 0.07
      // its last stretch runs on to the card, so the two shadows meet
      const back = path.map((p, i) => {
        const k = Math.max(0, (i - SAMPLES + 9) / 8)
        return new Vector3(p.x + (hole.x - p.x) * k + drop, p.y + (hole.y - size.cardW * 0.12 - p.y) * k - drop * 1.3, -size.cardW * 0.3)
      })
      bandShade.bend(back, () => 0)
      const mid = new Vector2(0, size.cardH * (HOLE - 0.5)).rotateAround(new Vector2(), tilt)
      wall.position.set(hole.x + mid.x + drop, hole.y + mid.y - drop * 1.5, -size.cardW * 0.28)
      wall.rotation.z = tilt
      wall.scale.x = Math.cos(turn)

      key.target.position.set(hole.x, hole.y - size.cardH * 0.4, 0)
      key.position.set(hole.x - size.cardW * 0.9, hole.y + size.cardH * 0.7, size.cardH * 1.5)
      seasons.update({ dt, calm, path, hole, tilt, touch })
      seasons.tint(key.color)
      // while the card hangs still its shadow does too
      renderer.shadowMap.autoUpdate = !still
      renderer.render(scene, camera)
    },
    dispose() {
      seasons.dispose()
      el.removeEventListener("webglcontextrestored", relight)
      scene.environment?.dispose()
      built?.traverse((o) => o instanceof Mesh && o.geometry.dispose())
      renderer.dispose()
    },
  }
}

export type LanyardScene = ReturnType<typeof createScene>
