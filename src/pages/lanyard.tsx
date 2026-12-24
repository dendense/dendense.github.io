import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react"

import { CONTACT, SERVICES } from "@/config"
import { useLang } from "@/i18n"
import { JP } from "@/jp"
import type { Copy } from "@/lanyard/print"
import type { LanyardScene } from "@/lanyard/scene"
import type { Season } from "@/seasons"

/*
 * The object in the middle of the home page: a studio card on a lanyard.
 * Pull it and it follows the hand; let go and it swings back to rest.
 *
 * The strap is a chain of points (Verlet integration). Two more points carry the
 * card: `hole`, where it hangs, and `weight`, further down the card. The line
 * between them gives the card its angle. `@/lanyard/scene` draws all of it in 3D and
 * is loaded on its own, so the page's text never waits for it.
 */

type Point = { x: number; y: number; px: number; py: number }

const LINKS = 14
const STEP = 1 / 120
const GRAVITY = 3200
const MAX_SPEED = 34 // px per step, so a hard throw stays on screen
const RATIO = 1.42 // card height / width
const HOLE = 0.055 // hole centre, as a share of card height
/** The word printed above the handle, and the spot it covers, in shares of the card. */
const LINK = { text: "PROJECTS", hover: "See my Project", href: "/projects/", spot: { left: "4.5%", top: "70%", width: "53%", height: "14%" } }
const REST = -0.2 // the card rests a little side on, so its depth shows

/** Sizes for the current viewport. `top` is where the card hangs at rest. */
function measure(w: number, h: number) {
  const wide = w >= 1024
  const top = wide ? h * 0.23 : 212
  const cardH = wide ? Math.min(h * 0.53, w * 0.42) : Math.max(220, Math.min(w * 0.62 * RATIO, h - top - 308, 560))
  const cardW = cardH / RATIO
  const clasp = cardW * 0.27
  const anchor = { x: w / 2, y: -h * 0.28 }
  return { cardW, cardH, clasp, anchor, link: (top - anchor.y - clasp) / LINKS, arm: cardH * 0.55, strap: cardW * (wide ? 0.15 : 0.12) }
}

export function Lanyard({ season }: { season: Season }) {
  const { t } = useLang()
  const box = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const repaint = useRef<(copy: Copy) => void>(() => {})
  const copy: Copy = {
    name: "Denslab",
    kana: JP.name,
    tagline: t.tagline,
    services: SERVICES.map((s) => t.services[s.id].title),
    link: LINK.text,
    handle: CONTACT.instagramHandle,
    scan: t.scan,
  }
  const latest = useRef(copy)
  latest.current = copy
  /** the last press pulled the card, so it was not a click on the link */
  const pulled = useRef(false)
  const grab = useRef<(e: ReactPointerEvent) => void>(() => {})

  useEffect(() => {
    const el = box.current!
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    const damping = calm ? 0.94 : 0.9905
    let size = measure(el.clientWidth, el.clientHeight)
    let points: Point[] = []
    let stretch = 1
    let stretchSpeed = 0
    let scene: LanyardScene | null = null
    let turn = REST
    let turnSpeed = 0
    let pitch = 0
    let pitchSpeed = 0
    // where the pointer is, from -1 to 1: the card leans towards it a little
    let look = { x: 0, y: 0 }
    let held: { x: number; y: number; along: number; across: number } | null = null
    let from = { x: 0, y: 0 }
    let frame = 0
    let last = 0
    let owed = 0
    let still = 0

    /** Hang everything in a straight line; `lean` starts it off to one side. */
    const hang = (lean: number) => {
      const { anchor, link, clasp, arm } = size
      let d = 0
      points = Array.from({ length: LINKS + 3 }, (_, i) => {
        if (i > 0) d += i <= LINKS ? link : i === LINKS + 1 ? clasp : arm
        const x = anchor.x + Math.sin(lean) * d
        const y = anchor.y + Math.cos(lean) * d
        return { x, y, px: x, py: y }
      })
    }

    const join = (a: Point, b: Point, length: number, wa: number, wb: number) => {
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy) || 1e-6
      const k = (dist - length) / dist / (wa + wb)
      a.x += dx * k * wa
      a.y += dy * k * wa
      b.x -= dx * k * wb
      b.y -= dy * k * wb
    }

    /** Bring the held spot on the card under the hand. */
    const follow = (hole: Point, weight: Point) => {
      if (!held) return
      const ux = (weight.x - hole.x) / size.arm
      const uy = (weight.y - hole.y) / size.arm
      const dx = held.x - (hole.x + ux * held.along + uy * held.across)
      const dy = held.y - (hole.y + uy * held.along - ux * held.across)
      const b = Math.min(1, Math.max(0, held.along / size.arm))
      const a = 1 - b
      const k = 1 / (a * a + b * b)
      hole.x += dx * a * k
      hole.y += dy * a * k
      weight.x += dx * b * k
      weight.y += dy * b * k
    }

    const step = () => {
      const { anchor, link, clasp, arm } = size
      const hole = points[LINKS + 1]
      const weight = points[LINKS + 2]

      // The strap gives while it is pulled and springs back when it is let go.
      if (held) {
        const reach = Math.hypot(hole.x - anchor.x, hole.y - anchor.y)
        stretch = Math.max(1, reach / (link * LINKS + clasp))
        stretchSpeed = 0
      } else {
        stretchSpeed += (-(stretch - 1) * 260 - stretchSpeed * (calm ? 32 : 15)) * STEP
        stretch += stretchSpeed * STEP
      }

      for (const p of points.slice(1)) {
        let vx = (p.x - p.px) * damping
        let vy = (p.y - p.py) * damping + GRAVITY * STEP * STEP
        const speed = Math.hypot(vx, vy)
        if (speed > MAX_SPEED) {
          vx *= MAX_SPEED / speed
          vy *= MAX_SPEED / speed
        }
        p.px = p.x
        p.py = p.y
        p.x += vx
        p.y += vy
      }

      for (let n = 0; n < 28; n++) {
        for (let i = 0; i < LINKS; i++) join(points[i], points[i + 1], link * stretch, i === 0 ? 0 : 1, 1)
        // the card is heavier than the strap, so it leads
        join(points[LINKS], hole, clasp, 1, 0.35)
        join(hole, weight, arm, 0.35, 0.2)
        follow(hole, weight)
      }

      // The card turns its face into the direction it travels, and towards the pointer.
      const clamp = (v: number) => Math.max(-1, Math.min(1, v))
      const toTurn = REST + clamp((weight.x - weight.px) / 9) * 0.75 + look.x * 0.24
      const toPitch = clamp((weight.y - weight.py) / 9) * 0.4 + look.y * 0.14
      if (calm) return
      turnSpeed += ((toTurn - turn) * 70 - turnSpeed * 9) * STEP
      turn += turnSpeed * STEP
      pitchSpeed += ((toPitch - pitch) * 70 - pitchSpeed * 10) * STEP
      pitch += pitchSpeed * STEP
    }

    const draw = (dt = 0) => {
      const { cardW, cardH } = size
      const hole = points[LINKS + 1]
      const weight = points[LINKS + 2]
      // the invisible card that takes the pointer, over the drawn one
      const angle = (Math.atan2(hole.x - weight.x, weight.y - hole.y) * 180) / Math.PI
      card.current!.style.transform = `translate(${(hole.x - cardW / 2).toFixed(1)}px, ${(hole.y - cardH * HOLE).toFixed(1)}px) rotate(${angle.toFixed(2)}deg)`
      const touch = held && { u: held.across / cardW + 0.5, v: 1 - HOLE - held.along / cardH }
      scene?.render({ points, links: LINKS, turn, pitch, dt, calm, still: still > 30, touch })
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      // once the lanyard hangs still, only the season goes on
      if (still <= 30) {
        owed = Math.min(owed + dt, 0.05)
        while (owed >= STEP) {
          step()
          owed -= STEP
        }
      }
      draw(dt)
      const weight = points[LINKS + 2]
      const moving =
        held || Math.hypot(weight.x - weight.px, weight.y - weight.py) > 0.012 || Math.abs(turnSpeed) + Math.abs(pitchSpeed) > 0.002 || Math.abs(stretch - 1) > 0.0005
      still = moving ? 0 : still + 1
      // with nothing left to move, stop until the next pull
      frame = still > 30 && (calm || !scene?.busy) ? 0 : requestAnimationFrame(tick)
    }

    const wake = () => {
      still = 0
      if (frame || !points.length) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const move = (e: PointerEvent) => {
      if (!held) return
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6) pulled.current = true
      const r = el.getBoundingClientRect()
      held.x = e.clientX - r.left
      held.y = e.clientY - r.top
    }
    const release = () => {
      held = null
      delete el.dataset.held
      removeEventListener("pointermove", move)
      removeEventListener("pointerup", release)
      removeEventListener("pointercancel", release)
    }
    grab.current = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      pulled.current = false
      from = { x: e.clientX, y: e.clientY }
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      const hole = points[LINKS + 1]
      const weight = points[LINKS + 2]
      const ux = (weight.x - hole.x) / size.arm
      const uy = (weight.y - hole.y) / size.arm
      held = { x, y, along: (x - hole.x) * ux + (y - hole.y) * uy, across: (x - hole.x) * uy - (y - hole.y) * ux }
      el.dataset.held = ""
      addEventListener("pointermove", move)
      addEventListener("pointerup", release)
      addEventListener("pointercancel", release)
      wake()
    }

    const lookAt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calm) return
      look = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }
      wake()
    }

    let gone = false
    let first = true
    const fit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      size = measure(w, h)
      el.style.setProperty("--w", `${size.cardW}px`)
      scene?.resize(size, w, h)
      release()
      // a short swing on arrival, smaller where there is less room beside the card
      hang(first && !calm ? (w >= 1024 ? 0.42 : 0.14) : 0)
      first = false
      draw()
      wake()
    }
    const resize = new ResizeObserver(fit)

    Promise.all([import("@/lanyard/scene"), import("@/lanyard/print").then((m) => m.loadFonts(latest.current))])
      .then(([m]) => {
        if (gone) return
        scene = m.createScene(canvas.current!)
        repaint.current = (next) => {
          scene?.paint(next)
          wake()
        }
        scene.paint(latest.current)
        scene.wear(season)
        resize.observe(el)
        addEventListener("pointermove", lookAt)
        canvas.current!.addEventListener("webglcontextrestored", wake)
      })
      .catch(() => {
        // no WebGL: a still picture hangs there instead
        if (!gone) el.dataset.still = ""
      })

    return () => {
      gone = true
      resize.disconnect()
      release()
      removeEventListener("pointermove", lookAt)
      cancelAnimationFrame(frame)
      scene?.dispose()
    }
  }, [season])

  const print = JSON.stringify(copy)
  useEffect(() => repaint.current(JSON.parse(print) as Copy), [print])

  return (
    <div ref={box} className="group pointer-events-none absolute inset-0 z-30 select-none">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full group-data-still:hidden" />
      <img src="/lanyard.webp" alt="" loading="lazy" className="absolute left-1/2 top-0 hidden h-[490px] max-w-none -translate-x-1/2 lg:-top-[24%] lg:h-[109%] group-data-still:block" />
      <div
        ref={card}
        onPointerDown={(e) => grab.current(e)}
        className="pointer-events-auto absolute left-0 top-0 aspect-[1/1.42] w-(--w) origin-[50%_5.5%] cursor-grab touch-none group-data-held:cursor-grabbing"
      >
        {/* lies over the word printed on the card */}
        <a
          href={LINK.href}
          draggable={false}
          onClick={(e) => pulled.current && e.preventDefault()}
          style={LINK.spot}
          className="group/link absolute rounded-[4px] outline-sun! group-data-held:cursor-grabbing group-data-still:hidden"
        >
          <span className="sr-only">{LINK.text}</span>
          {/* a label that slides out over the printed word; sized by the card, away while the card is pulled */}
          <span
            aria-hidden
            className="absolute bottom-[5%] left-[2%] right-0 top-[31%] flex items-center overflow-hidden rounded-[4px] bg-sun pl-[8%] text-[length:calc(var(--w)*0.054)] font-semibold leading-none whitespace-nowrap text-ink transition-[clip-path] duration-[420ms] ease-out-expo [clip-path:inset(0_100%_0_0)] group-hover/link:[clip-path:inset(0)] group-focus-visible/link:[clip-path:inset(0)] group-data-held:[clip-path:inset(0_100%_0_0)]!"
          >
            <span className="-translate-x-[12%] transition-transform duration-[520ms] ease-out-expo group-hover/link:translate-x-0 group-focus-visible/link:translate-x-0">{LINK.hover}</span>
          </span>
        </a>
      </div>
    </div>
  )
}
