import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DataTexture,
  LatheGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  PlaneGeometry,
  RGBAFormat,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
} from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"

/** Shapes and textures for the seasons, all drawn in code. */

const { sin, cos, PI, random, min, max, abs, hypot, exp } = Math
const smooth = (a: number, b: number, v: number) => {
  const t = min(1, max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function sheet(w: number, h: number) {
  const el = document.createElement("canvas")
  el.width = w
  el.height = h
  return { el, ctx: el.getContext("2d", { willReadFrequently: true })! }
}

function data(px: Uint8Array, w: number, h: number) {
  const t = new DataTexture(px, w, h, RGBAFormat)
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

/** Soft value noise, two octaves. */
function noise() {
  const n = 64
  const grid = Float32Array.from({ length: n * n }, () => random())
  const one = (x: number, y: number) => {
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = smooth(0, 1, x - x0)
    const fy = smooth(0, 1, y - y0)
    const at = (i: number, j: number) => grid[(((y0 + j) % n) + n) % n * n + ((((x0 + i) % n) + n) % n)]
    return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy
  }
  return (x: number, y: number) => one(x, y) * 0.65 + one(x * 2.7 + 9, y * 2.7 + 4) * 0.35
}

/**
 * Window frost for the card's face. Red is how thick the ice is, green the moment it arrives (0 first, 1 last).
 * It creeps in from the edges as ferns. The QR code stays clear, so it can still be scanned.
 */
export function frost(tall: number) {
  const W = 640
  const H = Math.round(W * tall)
  const ice = sheet(W, H)
  const when = sheet(W, H)
  ice.ctx.fillStyle = "#000"
  ice.ctx.fillRect(0, 0, W, H)
  when.ctx.fillStyle = "#fff"
  when.ctx.fillRect(0, 0, W, H)
  ice.ctx.globalCompositeOperation = "lighter"
  when.ctx.globalCompositeOperation = "darken"
  ice.ctx.lineCap = when.ctx.lineCap = "round"

  const line = (x0: number, y0: number, x1: number, y1: number, wide: number, light: number, t: number) => {
    const g = Math.round(min(1, t) * 235)
    ice.ctx.strokeStyle = `rgb(255 255 255 / ${light})`
    ice.ctx.lineWidth = wide
    ice.ctx.beginPath()
    ice.ctx.moveTo(x0, y0)
    ice.ctx.lineTo(x1, y1)
    ice.ctx.stroke()
    when.ctx.strokeStyle = `rgb(${g} ${g} ${g})`
    when.ctx.lineWidth = wide + 5
    when.ctx.beginPath()
    when.ctx.moveTo(x0, y0)
    when.ctx.lineTo(x1, y1)
    when.ctx.stroke()
  }
  const fern = (x: number, y: number, angle: number, length: number, wide: number, t: number, depth: number) => {
    const step = depth === 0 ? 9 : depth === 1 ? 6 : 5
    const bend = (random() - 0.5) * (depth === 0 ? 0.05 : 0.03)
    const count = Math.max(2, Math.round(length / step))
    for (let i = 0; i < count; i++) {
      const left = 1 - i / count
      const nx = x + cos(angle) * step
      const ny = y + sin(angle) * step
      const at = t + (i / count) * length * 0.0021
      line(x, y, nx, ny, wide * (0.35 + left * 0.65), 0.5 + left * 0.3, at)
      if (depth < 2 && i > 0) {
        const reach = length * (depth === 0 ? 0.34 : 0.36) * left * (0.65 + random() * 0.5)
        if (reach > 5) for (const s of [-1, 1]) fern(nx, ny, angle + s * (0.86 + random() * 0.16), reach, wide * 0.62, at + 0.01, depth + 1)
      }
      x = nx
      y = ny
      angle += bend
    }
  }
  // roots along the four edges, the longest in the corners
  const around = (W + H) * 2
  for (let d = random() * 30; d < around; d += 34 + random() * 40) {
    let x: number, y: number, a: number
    if (d < W) [x, y, a] = [d, 0, PI / 2]
    else if (d < W + H) [x, y, a] = [W, d - W, PI]
    else if (d < W * 2 + H) [x, y, a] = [d - W - H, H, -PI / 2]
    else [x, y, a] = [0, d - W * 2 - H, 0]
    const corner = 1 - smooth(0, W * 0.45, min(hypot(x, y), hypot(W - x, y), hypot(x, H - y), hypot(W - x, H - y)))
    fern(x, y, a + (random() - 0.5) * 1.1, 50 + random() * 70 + corner * 150, 2.4, random() * 0.22, 0)
  }

  const a = ice.ctx.getImageData(0, 0, W, H).data
  const b = when.ctx.getImageData(0, 0, W, H).data
  const cloud = noise()
  const px = new Uint8Array(W * H * 4)
  // the QR code in card widths, from the right and the bottom edge
  const qr = { x: 1 - 0.08 - 0.13, y: tall - 0.08 - 0.13, half: 0.13 }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      const u = x / W
      const v = y / W
      const edge = min(u, 1 - u, v, tall - v)
      const c = cloud(u * 9, v * 9)
      const near = 1 - smooth(0.0, 0.3, edge + (c - 0.5) * 0.12)
      const grain = cloud(u * 120, v * 120)
      const haze = near * near * (0.34 + 0.4 * c) * (0.62 + 0.76 * grain)
      const code = smooth(qr.half, qr.half + 0.07, max(abs(u - qr.x), abs(v - qr.y)))
      const fernIce = (a[i] / 255) * (0.3 + 0.7 * near)
      // thinner over the small line at the bottom left, so it can be read
      const small = smooth(0.42, 0.52, u) + smooth(0.2, 0.26, tall - v) + (1 - smooth(0.045, 0.07, tall - v)) + (1 - smooth(0.04, 0.075, u))
      const thick = min(1, max(fernIce, haze) + haze * fernIce * 0.3) * (0.05 + 0.95 * code) * (0.3 + 0.7 * min(1, small)) * 0.92
      const o = ((H - 1 - y) * W + x) * 4
      px[o] = thick * 255
      px[o + 1] = min(b[i] / 255, 0.08 + edge * 2.4 + c * 0.25) * 255
      px[o + 3] = 255
    }
  return data(px, W, H)
}

/** Beads of water for the card's face: red and green lean the light, blue is the drop, alpha the moment it forms. */
export function drops(tall: number) {
  const W = 768
  const H = Math.round(W * tall)
  const px = new Uint8Array(W * H * 4)
  for (let i = 0; i < px.length; i += 4) px.set([128, 128, 0, 255], i)
  const placed: [number, number, number][] = []
  const qr = { x: W * 0.79, y: H - W * 0.21, half: W * 0.15 }
  // the lines of small type, in card widths: left, top, right, bottom. Only a few fine drops land there.
  const type = [[0.06, 0.18, 0.94, 0.26], [0.06, 0.45, 0.94, 0.53], [0.06, 0.61, 0.5, 0.98], [0.06, tall - 0.24, 0.62, tall - 0.06]]
  const mark = [0.06, 0.28, 0.94, 0.43]
  for (let n = 0; n < 5200 && placed.length < 620; n++) {
    const r = n < 160 ? 9 + random() * 11 : n < 900 ? 4.5 + random() * 4.5 : 1.8 + random() * 2.4
    const x = random() * W
    const y = random() * H
    if (max(abs(x - qr.x), abs(y - qr.y)) < qr.half + r) continue
    const on = ([l, t, right, b]: number[]) => x + r > l * W && x - r < right * W && y + r > t * W && y - r < b * W
    if (type.some(on) && (r > 3.2 || random() < 0.7)) continue
    if (on(mark) && r > 6) continue
    if (placed.some(([a, b, c]) => hypot(a - x, b - y) < (c + r) * 1.12)) continue
    placed.push([x, y, r])
    const born = 20 + random() * 215
    const squash = 0.9 + random() * 0.2
    for (let j = Math.floor(y - r * 1.2); j <= y + r * 1.2; j++)
      for (let i = Math.floor(x - r * 1.2); i <= x + r * 1.2; i++) {
        if (i < 0 || j < 0 || i >= W || j >= H) continue
        const dx = (i - x) / r / squash
        const dy = ((j - y) / r) * squash
        const d = hypot(dx, dy)
        if (d > 1.1) continue
        const o = ((H - 1 - j) * W + i) * 4
        px[o] = 128 + max(-1, min(1, dx)) * 127
        px[o + 1] = 128 - max(-1, min(1, dy)) * 127
        px[o + 2] = (1 - smooth(1 - 1.2 / r, 1.02, d)) * 255
        px[o + 3] = born
      }
  }
  return data(px, W, H)
}

/** Shade of bamboo leaves, hanging in from the top right corner (x runs left, y down). */
export function bamboo() {
  const S = 512
  const { el, ctx } = sheet(S, S)
  ctx.fillStyle = "#000"
  ctx.fillRect(0, 0, S, S)
  ctx.fillStyle = ctx.strokeStyle = "#fff"
  const leaf = (x: number, y: number, a: number, l: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(l * 0.2, -l * 0.1, l * 0.6, -l * 0.08, l, 0)
    ctx.bezierCurveTo(l * 0.6, l * 0.07, l * 0.2, l * 0.1, 0, 0)
    ctx.fill()
    ctx.restore()
  }
  const twig = (x: number, y: number, a: number, l: number, size: number) => {
    const n = Math.round(l / 34)
    for (let i = 0; i < n; i++) {
      const nx = x + cos(a) * 34
      const ny = y + sin(a) * 34
      ctx.lineWidth = 2.6 * (1 - i / n) + 0.8
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(nx, ny)
      ctx.stroke()
      for (let k = 0; k < 3; k++) leaf(nx, ny, a + (k - 1) * 0.62 + (random() - 0.5) * 0.3, size * (0.7 + random() * 0.5))
      x = nx
      y = ny
      a += 0.05 + random() * 0.07
    }
  }
  twig(40, -20, 0.35, 440, 74)
  twig(-20, 30, 0.75, 480, 80)
  twig(-20, 150, 0.85, 330, 70)
  twig(190, -20, 0.5, 260, 62)
  return new CanvasTexture(el)
}

const painted = (g: BufferGeometry, color: (x: number, y: number, z: number) => Color) => {
  const p = g.attributes.position
  const c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) color(p.getX(i), p.getY(i), p.getZ(i)).toArray(c, i * 3)
  g.setAttribute("color", new BufferAttribute(c, 3))
  return g
}

/** One cherry petal: 1 tall, base at the origin, cupped, with the notch at its tip. */
export function petal() {
  const g = new PlaneGeometry(2, 1, 10, 10)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i)
    const v = p.getY(i) + 0.5
    const half = 0.44 * sin(PI * (v * 0.82 + 0.06)) ** 0.8
    const y = v - 0.15 * exp(-((u / 0.3) ** 2)) * smooth(0.55, 1, v) - 0.1 * u * u * v ** 5
    p.setXYZ(i, u * half, y, 0.2 * u * u * half * 2 + 0.1 * sin(v * PI))
  }
  g.computeVertexNormals()
  const deep = new Color("#ee7fa3")
  const pale = new Color("#fbc9d8")
  return painted(g, (x, y) => deep.clone().lerp(pale, smooth(-0.05, 0.55, y + abs(x) * 0.25)))
}

/** A whole blossom, about 1 in radius, facing the viewer. */
export function blossom() {
  const parts: BufferGeometry[] = []
  for (let k = 0; k < 5; k++) {
    const g = petal()
    g.scale(1.06, 1, 1)
    g.translate(0, 0.07, 0)
    g.rotateX(0.32)
    g.rotateZ((k / 5) * PI * 2)
    parts.push(g)
  }
  const rose = new Color("#d9527f")
  const gold = new Color("#ffcf3a")
  parts.push(painted(new SphereGeometry(0.1, 10, 8).scale(1, 1, 0.6).translate(0, 0, 0.08), () => rose))
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * PI * 2
    const l = 0.34 + (k % 3) * 0.07
    const stalk = new CylinderGeometry(0.011, 0.014, l, 5).translate(0, l / 2, 0)
    const tip = new SphereGeometry(0.042, 8, 6).translate(0, l, 0)
    for (const [g, c] of [[stalk, rose], [tip, gold]] as const) {
      g.rotateX(0.75).rotateZ(a).translate(0, 0, 0.1)
      parts.push(painted(g, () => c))
    }
  }
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))!
}

/** A leaf cut from a slightly curled sheet, 1 across. */
export function leafSheet() {
  const g = new PlaneGeometry(1, 1, 8, 8)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.42 * p.getX(i) ** 2 - 0.22 * (p.getY(i) + 0.1) ** 2)
  g.computeVertexNormals()
  return g
}

function leafTexture(draw: (ctx: CanvasRenderingContext2D, S: number) => void) {
  const { el, ctx } = sheet(256, 256)
  ctx.translate(128, 128)
  draw(ctx, 128)
  const t = new CanvasTexture(el)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Momiji: seven pointed lobes. */
export const maple = () =>
  leafTexture((ctx, S) => {
    const lobes = [[-2.35, 0.42], [-1.5, 0.72], [-0.74, 0.9], [0, 1], [0.74, 0.9], [1.5, 0.72], [2.35, 0.42]]
    const at = (a: number, r: number): [number, number] => [sin(a) * r * S * 0.93, -cos(a) * r * S * 0.93 + S * 0.12]
    ctx.beginPath()
    ctx.moveTo(...at(PI, 0.1))
    lobes.forEach(([a, r], i) => {
      ctx.quadraticCurveTo(...at(a - 0.27, r * 0.52), ...at(a - 0.2, r * 0.66))
      ctx.lineTo(...at(a - 0.115, r * 0.8))
      ctx.lineTo(...at(a, r))
      ctx.lineTo(...at(a + 0.115, r * 0.8))
      ctx.lineTo(...at(a + 0.2, r * 0.66))
      if (i < 6) ctx.quadraticCurveTo(...at(a + 0.27, r * 0.52), ...at((a + lobes[i + 1][0]) / 2, 0.36))
    })
    ctx.closePath()
    const g = ctx.createRadialGradient(0, S * 0.12, 0, 0, S * 0.12, S)
    g.addColorStop(0, "#f08a24")
    g.addColorStop(0.45, "#dd4a1f")
    g.addColorStop(1, "#b5251c")
    ctx.fillStyle = g
    ctx.fill()
    ctx.strokeStyle = "#ffb35c"
    ctx.lineCap = "round"
    for (const [a, r] of lobes) {
      ctx.lineWidth = 2.6
      ctx.beginPath()
      ctx.moveTo(...at(0, 0))
      ctx.lineTo(...at(a, r * 0.86))
      ctx.stroke()
    }
    ctx.strokeStyle = "#a3301c"
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(...at(0, 0))
    ctx.quadraticCurveTo(S * 0.03, S * 0.5, S * 0.14, S * 0.95)
    ctx.stroke()
  })

/** Ginkgo: a fan with a split, in the page's own yellow. */
export const ginkgo = () =>
  leafTexture((ctx, S) => {
    const root: [number, number] = [0, S * 0.42]
    const at = (a: number, r: number): [number, number] => [root[0] + sin(a) * r * S * 1.28, root[1] - cos(a) * r * S * 1.28]
    ctx.beginPath()
    ctx.moveTo(...root)
    ctx.quadraticCurveTo(...at(-0.95, 0.4), ...at(-1.02, 0.74))
    for (let i = 0; i <= 40; i++) {
      const a = -1.02 + (i / 40) * 2.04
      ctx.lineTo(...at(a, 0.93 + 0.022 * sin(i * 1.3) - 0.1 * abs(a) - 0.42 * exp(-((a / 0.055) ** 2))))
    }
    ctx.quadraticCurveTo(...at(0.95, 0.4), ...root)
    ctx.closePath()
    const g = ctx.createRadialGradient(...root, 0, ...root, S * 1.25)
    g.addColorStop(0, "#c9b23a")
    g.addColorStop(0.35, "#ffdd33")
    g.addColorStop(1, "#f5b81c")
    ctx.fillStyle = g
    ctx.fill()
    ctx.save()
    ctx.clip()
    ctx.strokeStyle = "rgb(178 120 10 / .38)"
    ctx.lineWidth = 1.2
    for (let i = -14; i <= 14; i++) {
      ctx.beginPath()
      ctx.moveTo(...root)
      ctx.lineTo(...at(i * 0.072, 1))
      ctx.stroke()
    }
    ctx.restore()
    ctx.strokeStyle = "#c79a1e"
    ctx.lineWidth = 5
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.moveTo(...root)
    ctx.quadraticCurveTo(S * 0.02, S * 0.7, S * -0.1, S * 0.96)
    ctx.stroke()
  })

/** A six-armed snow crystal, white, to be tinted. */
export const crystal = () =>
  leafTexture((ctx, S) => {
    ctx.strokeStyle = "#fff"
    ctx.lineCap = "round"
    for (let k = 0; k < 6; k++) {
      ctx.save()
      ctx.rotate((k * PI) / 3)
      const arm = (x0: number, y0: number, x1: number, y1: number, w: number) => {
        ctx.lineWidth = w
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.stroke()
      }
      arm(0, 0, 0, -S * 0.92, 11)
      for (const [y, l] of [[0.3, 0.2], [0.52, 0.28], [0.72, 0.17]])
        for (const s of [-1, 1]) arm(0, -S * y, s * S * l * 0.8, -S * (y + l * 0.62), 8)
      ctx.restore()
    }
  })

/** A soft round flake. */
export const speck = () =>
  leafTexture((ctx, S) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, S)
    g.addColorStop(0, "rgb(255 255 255 / 1)")
    g.addColorStop(0.62, "rgb(255 255 255 / .95)")
    g.addColorStop(1, "rgb(255 255 255 / 0)")
    ctx.fillStyle = g
    ctx.fillRect(-S, -S, S * 2, S * 2)
  })

/** An icicle, 1 long and about 1 wide at the root, pointing down from the origin. */
export function icicle() {
  const profile = Array.from({ length: 26 }, (_, i) => {
    const t = i / 25
    return new Vector2(max(0.004, 0.5 * (1 - t) ** 0.85 * (1 + 0.13 * sin(t * 17) * (1 - t))), -t)
  })
  return new LatheGeometry(profile.reverse(), 14)
}

/** Snow lying on an edge: `long` wide, `deep` front to back, 1 high before scaling. */
export function drift(long: number, deep: number, lumps: number) {
  const N = 48
  const M = 16
  const g = new PlaneGeometry(1, 1, N, M)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5
    const a = (p.getY(i) + 0.5) * PI * 1.24 - 0.12 * PI
    const end = min(1, sin(u * PI) * 2.6) ** 0.6
    const h = end * (0.74 + 0.17 * sin(u * 9 + lumps) + 0.1 * sin(u * 21 + lumps * 2.3))
    p.setXYZ(i, (u - 0.5) * long, sin(a) * h, cos(a) * deep * (0.35 + 0.65 * end))
  }
  g.computeVertexNormals()
  return g
}
