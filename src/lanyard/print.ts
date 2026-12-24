import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from "three"

/** What is printed on the lanyard, and the small textures its materials are made of. */

export type Copy = {
  name: string
  kana: string
  tagline: string
  /** one or two sentences about the owner */
  caption: string
  /** the printed link; the page lays a real one over it */
  link: string
  handle: string
  scan: string
}

const FONT = '"LINE Seed JP", "Hiragino Sans", sans-serif'

/** QR code for https://dendense.github.io/contact/, 29 modules a side */
const QR = "M0 0h7v1h-7zM9 0h1v1h-1zM15 0h2v1h-2zM18 0h3v1h-3zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h2v1h-2zM11 1h2v1h-2zM17 1h2v1h-2zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h3v1h-3zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h2v1h-2zM11 3h1v1h-1zM17 3h2v1h-2zM20 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM10 4h1v1h-1zM12 4h4v1h-4zM17 4h4v1h-4zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM13 5h5v1h-5zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM12 7h2v1h-2zM16 7h1v1h-1zM18 7h1v1h-1zM0 8h5v1h-5zM6 8h5v1h-5zM12 8h1v1h-1zM14 8h1v1h-1zM17 8h1v1h-1zM19 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM27 8h1v1h-1zM2 9h1v1h-1zM8 9h2v1h-2zM17 9h8v1h-8zM28 9h1v1h-1zM2 10h2v1h-2zM6 10h1v1h-1zM8 10h2v1h-2zM11 10h2v1h-2zM15 10h1v1h-1zM18 10h1v1h-1zM24 10h1v1h-1zM1 11h1v1h-1zM4 11h1v1h-1zM7 11h1v1h-1zM9 11h3v1h-3zM14 11h3v1h-3zM20 11h1v1h-1zM23 11h3v1h-3zM27 11h1v1h-1zM0 12h2v1h-2zM4 12h1v1h-1zM6 12h4v1h-4zM11 12h1v1h-1zM15 12h3v1h-3zM20 12h1v1h-1zM25 12h2v1h-2zM0 13h4v1h-4zM5 13h1v1h-1zM8 13h3v1h-3zM12 13h3v1h-3zM16 13h9v1h-9zM28 13h1v1h-1zM0 14h4v1h-4zM6 14h2v1h-2zM10 14h1v1h-1zM13 14h5v1h-5zM20 14h1v1h-1zM22 14h1v1h-1zM25 14h2v1h-2zM0 15h1v1h-1zM4 15h2v1h-2zM8 15h2v1h-2zM12 15h2v1h-2zM21 15h3v1h-3zM27 15h1v1h-1zM3 16h4v1h-4zM8 16h2v1h-2zM12 16h1v1h-1zM14 16h2v1h-2zM17 16h3v1h-3zM25 16h2v1h-2zM0 17h4v1h-4zM9 17h2v1h-2zM16 17h5v1h-5zM22 17h3v1h-3zM26 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM3 18h2v1h-2zM6 18h2v1h-2zM10 18h3v1h-3zM15 18h3v1h-3zM20 18h2v1h-2zM23 18h2v1h-2zM26 18h1v1h-1zM0 19h1v1h-1zM2 19h2v1h-2zM5 19h1v1h-1zM8 19h2v1h-2zM11 19h1v1h-1zM14 19h2v1h-2zM19 19h2v1h-2zM22 19h3v1h-3zM27 19h1v1h-1zM0 20h2v1h-2zM5 20h4v1h-4zM11 20h1v1h-1zM15 20h1v1h-1zM17 20h1v1h-1zM20 20h5v1h-5zM26 20h3v1h-3zM8 21h1v1h-1zM10 21h1v1h-1zM12 21h3v1h-3zM16 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h5v1h-5zM0 22h7v1h-7zM8 22h1v1h-1zM13 22h3v1h-3zM17 22h4v1h-4zM22 22h1v1h-1zM24 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h2v1h-2zM12 23h2v1h-2zM15 23h2v1h-2zM19 23h2v1h-2zM24 23h1v1h-1zM28 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h2v1h-2zM12 24h1v1h-1zM14 24h4v1h-4zM20 24h5v1h-5zM26 24h2v1h-2zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM10 25h1v1h-1zM16 25h3v1h-3zM20 25h1v1h-1zM25 25h4v1h-4zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h1v1h-1zM11 26h2v1h-2zM15 26h1v1h-1zM17 26h1v1h-1zM19 26h9v1h-9zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h4v1h-4zM14 27h1v1h-1zM16 27h1v1h-1zM20 27h1v1h-1zM24 27h2v1h-2zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM10 28h2v1h-2zM17 28h1v1h-1zM23 28h2v1h-2zM26 28h1v1h-1z"

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

function canvas(w: number, h: number) {
  const el = document.createElement("canvas")
  el.width = Math.round(w)
  el.height = Math.round(h)
  return { el, ctx: el.getContext("2d")! }
}

function texture(el: HTMLCanvasElement, color: boolean) {
  const t = new CanvasTexture(el)
  t.anisotropy = 16
  if (color) t.colorSpace = SRGBColorSpace
  return t
}

/** The canvas draws with whatever is loaded, so ask for the faces first. */
export const loadFonts = (copy: Copy) =>
  Promise.all([
    document.fonts.load(`700 40px ${FONT}`, copy.kana + copy.name),
    document.fonts.load(`400 40px ${FONT}`, copy.tagline),
  ]).catch(() => undefined)

/**
 * The card's front, drawn in em: 1em is a twentieth of its width, `tall` its height.
 * `color` is the print. `surface` tells the light how to treat it: red is height
 * (raised ink), green is roughness (spot gloss on the name and the mark).
 */
export function cardFace(copy: Copy, tall: number): { color: Texture; surface: Texture } {
  const EM = 76
  const paper = css("--paper")
  const ink = css("--ink")
  const sun = css("--sun")

  const draw = (pass: "color" | "surface") => {
    const { el, ctx } = canvas(20 * EM, tall * EM)
    ctx.scale(EM, EM)
    const flat = "rgb(90 150 0)"
    const gloss = "rgb(190 45 0)"
    const tone = (color: string, raised = false) => (pass === "color" ? color : raised ? gloss : flat)
    const text = (s: string, x: number, y: number, size: number, weight: number, color: string, align: CanvasTextAlign = "left") => {
      ctx.font = `${weight} ${size}px ${FONT}`
      ctx.textAlign = align
      ctx.fillStyle = color
      ctx.fillText(s, x, y)
    }
    const quiet = (a: number) => `color-mix(in srgb, ${paper} ${a}%, ${ink})`
    const rule = (y: number) => {
      ctx.fillStyle = tone(quiet(26))
      ctx.fillRect(1.6, y, 16.8, 0.05)
    }

    ctx.fillStyle = tone(ink)
    ctx.fillRect(0, 0, 20, tall)
    if (pass === "surface") {
      // the faint grain of moulded plastic
      const noise = canvas(128, 128)
      const data = noise.ctx.createImageData(128, 128)
      for (let i = 0; i < data.data.length; i += 4) {
        const n = Math.random()
        data.data.set([84 + n * 14, 140 + n * 24, 0, 255], i)
      }
      noise.ctx.putImageData(data, 0, 0)
      ctx.save()
      ctx.scale(1 / EM, 1 / EM)
      ctx.fillStyle = ctx.createPattern(noise.el, "repeat")!
      ctx.fillRect(0, 0, 20 * EM, tall * EM)
      ctx.restore()
    }

    text(copy.tagline, 1.6, 4.6, 0.82, 400, tone(paper))
    text(String(new Date().getFullYear()), 18.4, 4.6, 0.82, 400, tone(paper), "right")

    // the name runs the full measure
    const name = copy.name.toUpperCase()
    ctx.letterSpacing = "-3px"
    ctx.font = `700 100px ${FONT}`
    ctx.textAlign = "left"
    const m = ctx.measureText(name)
    const size = 1680 / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft)
    ctx.letterSpacing = `${-0.03 * size}px`
    text(name, 1.6 + (m.actualBoundingBoxLeft * size) / 100, 8.25, size, 700, tone(sun, true))
    ctx.letterSpacing = "0px"

    const kana = [...copy.kana]
    kana.forEach((c, i) => {
      const x = 1.6 + (16.8 * i) / (kana.length - 1)
      text(c, x, 10.15, 1.15, 700, tone(paper), i === 0 ? "left" : i === kana.length - 1 ? "right" : "center")
    })

    rule(11.3)
    // who the card belongs to, set beside the mark and centred between the two rules
    ctx.font = `400 1.2px ${FONT}`
    const lines = copy.caption.split("\n").flatMap((part) =>
      part.split(" ").reduce<string[]>((done, word) => {
        const longer = `${done.at(-1)} ${word}`
        return done.length && ctx.measureText(longer).width <= 10.4 ? [...done.slice(0, -1), longer] : [...done, word]
      }, [])
    )
    lines.forEach((l, i) => text(l, 1.6, 15.97 + (i - (lines.length - 1) / 2) * 1.6, 1.2, 400, tone(paper)))

    ctx.save()
    ctx.translate(18.4 - 5.9, 13.15)
    ctx.scale(5.9 / 108, 5.9 / 108)
    ctx.translate(-10, -6)
    ctx.fillStyle = tone(paper, true)
    ctx.fill(new Path2D("M10 6h42a44 44 0 0 1 0 88H10zM38 33v34h13a17 17 0 0 0 0-34z"), "evenodd")
    ctx.fillStyle = tone(sun, true)
    ctx.fill(new Path2D("M118 84a10 10 0 1 1-20 0a10 10 0 1 1 20 0z"))
    ctx.restore()

    rule(tall - 8.6)
    text(copy.link, 1.6, tall - 5.65, 1.5, 700, tone(sun))
    ctx.fillRect(1.6, tall - 5.35, ctx.measureText(copy.link).width, 0.13)
    text(copy.handle, 1.6, tall - 3.15, 1.5, 700, tone(paper))
    text(copy.scan, 1.6, tall - 1.7, 0.85, 400, tone(quiet(76)))

    ctx.save()
    ctx.translate(18.4 - 5.2, tall - 1.6 - 5.2)
    ctx.fillStyle = tone(paper)
    ctx.beginPath()
    ctx.roundRect(0, 0, 5.2, 5.2, 0.35)
    ctx.fill()
    ctx.scale(5.2 / 35, 5.2 / 35)
    ctx.translate(3, 3)
    ctx.fillStyle = tone(ink)
    ctx.fill(new Path2D(QR))
    ctx.restore()
    return el
  }
  return { color: texture(draw("color"), true), surface: texture(draw("surface"), false) }
}

/** Height of a plain weave: two threads each way per tile, one over the other. */
function weaveHeight(u: number, v: number) {
  const over = (Math.floor(u) + Math.floor(v)) % 2 === 0
  const a = (u % 1) - 0.5
  const b = (v % 1) - 0.5
  const round = (t: number) => Math.sqrt(Math.max(0, 1 - (t * 2.05) ** 2))
  return over ? round(b) * (0.55 + 0.45 * Math.cos(Math.PI * a)) : round(a) * (0.55 + 0.45 * Math.cos(Math.PI * b))
}

const WEAVE = 64

/** Normal map of the weave, repeated over the strap. */
export function weaveNormal(): Texture {
  const { el, ctx } = canvas(WEAVE, WEAVE)
  const img = ctx.createImageData(WEAVE, WEAVE)
  const at = (x: number, y: number) => weaveHeight((((x + WEAVE) % WEAVE) / WEAVE) * 2, (((y + WEAVE) % WEAVE) / WEAVE) * 2)
  for (let y = 0; y < WEAVE; y++)
    for (let x = 0; x < WEAVE; x++) {
      const nx = (at(x - 1, y) - at(x + 1, y)) * 3.2
      const ny = (at(x, y + 1) - at(x, y - 1)) * 3.2
      const l = Math.hypot(nx, ny, 1)
      img.data.set([(nx / l) * 127 + 128, (ny / l) * 127 + 128, (1 / l) * 127 + 128, 255], (y * WEAVE + x) * 4)
    }
  ctx.putImageData(img, 0, 0)
  const t = texture(el, false)
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

/**
 * The strap's print, `ratio` times as long as it is wide, read from the top down.
 * `threads` is how many threads cross its width, `tuck` the share hidden in the clip.
 */
export function strapPrint(copy: Copy, ratio: number, threads: number, tuck: number): Texture {
  const W = 320
  const H = Math.min(4096, W * ratio)
  const unit = H / ratio
  const ink = css("--ink")
  const { el, ctx } = canvas(W, H)
  ctx.fillStyle = css("--sun")
  ctx.fillRect(0, 0, W, H)

  // woven selvedge down both sides
  ctx.fillStyle = ink
  ctx.globalAlpha = 0.16
  for (const x of [0, W * 0.94]) ctx.fillRect(x, 0, W * 0.06, H)
  ctx.globalAlpha = 1

  const end = H * (1 - tuck)
  // bar tacks where the strap is sewn into the clip
  ctx.strokeStyle = ink
  ctx.lineWidth = 5
  ctx.lineCap = "round"
  for (const row of [0.2, 0.34]) {
    for (let x = W * 0.13; x < W * 0.86; x += 21) {
      ctx.beginPath()
      ctx.moveTo(x, end - unit * row)
      ctx.lineTo(x + 11, end - unit * row)
      ctx.stroke()
    }
  }

  ctx.save()
  ctx.translate(W / 2, end - unit * 0.62)
  ctx.scale(1, unit / W)
  ctx.rotate(Math.PI / 2)
  ctx.font = `700 ${W * 0.36}px ${FONT}`
  ctx.textBaseline = "middle"
  ctx.textAlign = "right"
  ctx.letterSpacing = `${W * 0.012}px`
  ctx.fillStyle = ink
  const gap = "\u2003/\u2003"
  ctx.fillText((`${copy.kana}${gap}${copy.tagline}${gap}${copy.name}${gap}`.repeat(4) + copy.kana).toUpperCase(), 0, W * 0.02)
  ctx.restore()

  // shade the gaps between threads, so the weave also shows in flat light
  const cell = canvas(WEAVE, WEAVE)
  const img = cell.ctx.createImageData(WEAVE, WEAVE)
  for (let y = 0; y < WEAVE; y++)
    for (let x = 0; x < WEAVE; x++) {
      const h = weaveHeight((x / WEAVE) * 2, (y / WEAVE) * 2)
      img.data.set([0, 0, 0, (1 - h) * 52], (y * WEAVE + x) * 4)
    }
  cell.ctx.putImageData(img, 0, 0)
  const s = ((W / threads) * 2) / WEAVE
  ctx.scale(s, s)
  ctx.fillStyle = ctx.createPattern(cell.el, "repeat")!
  ctx.fillRect(0, 0, W / s, H / s)
  return texture(el, true)
}

/** Fine horizontal scratches for brushed metal, used as roughness and bump. */
export function brushed(): Texture {
  const { el, ctx } = canvas(256, 256)
  ctx.fillStyle = "rgb(128 110 0)"
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 1400; i++) {
    const v = Math.random() * 110
    ctx.fillStyle = `rgb(${70 + v} ${60 + v} 0 / 0.35)`
    ctx.fillRect(Math.random() * 256 - 60, Math.random() * 256, 60 + Math.random() * 180, 1)
  }
  const t = texture(el, false)
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

/** Soft black shapes for the shadow on the wall behind. */
export function softCard(tall: number): Texture {
  const { el, ctx } = canvas(200, (200 * tall) / 20)
  const pad = 40
  // drawn off the canvas, so only its shadow lands on it
  ctx.shadowColor = "#000"
  ctx.shadowBlur = pad * 0.9
  ctx.shadowOffsetX = 1000
  ctx.beginPath()
  ctx.roundRect(pad - 1000, pad, el.width - pad * 2, el.height - pad * 2, 8)
  ctx.fill()
  return texture(el, false)
}
export function softStrap(): Texture {
  const { el, ctx } = canvas(64, 4)
  const g = ctx.createLinearGradient(0, 0, 64, 0)
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgb(0 0 0 / ${(Math.sin((Math.PI * i) / 8) ** 2).toFixed(3)})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 4)
  return texture(el, false)
}
