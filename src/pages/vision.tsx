import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowUpRight, Play } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CINEMICHI, CONTACT } from "@/config"
import { useLang } from "@/i18n"
import { JP } from "@/jp"
import { cn } from "@/lib/utils"
import { Closing, Frame, PageTitle } from "@/shell"
import { PHOTOS, REELS, type Photo, type Reel } from "@/vision/posts"

const INSTAGRAM = "https://www.instagram.com"

export function VisionPage() {
  const { t } = useLang()
  return (
    <>
      <Frame page="vision">
        <main className="min-w-0 pb-24 lg:col-start-1 lg:pb-36">
          <PageTitle
            title={t.vision.title}
            jp={JP.vision}
            intro={
              <>
                {t.vision.intro}{" "}
                <a
                  href={CINEMICHI.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-ink underline decoration-ink/35 decoration-2 underline-offset-[5px] transition-colors hover:decoration-ink"
                >
                  {CINEMICHI.name}
                </a>
              </>
            }
          />
          <Section id="photo" title={t.vision.photo} columns="sm:grid-cols-2 xl:grid-cols-3">
            {PHOTOS.map((p, i) => (
              <InstagramPost key={p.code} post={p} title={`${t.vision.post}: ${t.vision.photo} ${i + 1}`} />
            ))}
          </Section>
          <Section id="video" title={t.vision.video} columns="md:grid-cols-3">
            {REELS.map((r, i) => (
              <ReelCard key={r.code} reel={r} title={`${t.vision.watch}: ${t.vision.video} ${i + 1}`} />
            ))}
          </Section>
          <Button asChild size="lg">
            <a href={CONTACT.instagram} target="_blank" rel="noreferrer">
              {t.vision.more}
              <ArrowUpRight aria-hidden className="size-5" />
            </a>
          </Button>
        </main>
      </Frame>
      <Closing />
    </>
  )
}

function Section({ id, title, columns, children }: { id: string; title: string; columns: string; children: ReactNode[] }) {
  return (
    <section aria-labelledby={id} className="border-t border-line pb-16 pt-6 lg:pb-24">
      <h2 id={id} className="sign text-[28px] lg:text-[40px]">{title}</h2>
      <ul className={cn("mt-8 grid items-start gap-x-6 gap-y-10", columns)}>
        {children.map((child, i) => (
          <li key={i} className="mx-auto w-full max-w-[540px]">{child}</li>
        ))}
      </ul>
    </section>
  )
}

/** A reel at its own 9:16. It plays on Instagram, as it would from an embed. */
function ReelCard({ reel, title }: { reel: Reel; title: string }) {
  const { t } = useLang()
  return (
    <a
      href={`${INSTAGRAM}/reel/${reel.code}/`}
      target="_blank"
      rel="noreferrer"
      aria-label={title}
      className="group relative block aspect-[9/16] overflow-hidden rounded-[6px] bg-wash"
    >
      <img src={reel.cover} alt="" width={540} height={960} loading="lazy" className="size-full object-cover" />
      <span className="absolute bottom-3 left-3 flex h-11 items-center gap-2 whitespace-nowrap rounded-[6px] bg-ink px-4 text-[15px] font-semibold text-paper md:max-xl:h-10 md:max-xl:px-3 md:max-xl:text-[14px] transition-colors duration-200 group-hover:bg-sun group-hover:text-ink group-focus-visible:bg-sun group-focus-visible:text-ink">
        <Play aria-hidden className="size-4 fill-current" />
        {t.vision.watch}
      </span>
    </a>
  )
}

/**
 * Instagram's own embed, without its script. The post reports its height once
 * it is drawn; until then, or if a blocker stops it, a plain link stands there.
 */
function InstagramPost({ post, title }: { post: Photo; title: string }) {
  const { t } = useLang()
  const frame = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState<number | null>(null)

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== INSTAGRAM || e.source !== frame.current?.contentWindow) return
      try {
        const { type, details } = typeof e.data === "string" ? JSON.parse(e.data) : e.data
        if (type === "MEASURE" && details?.height > 0) setHeight(details.height)
      } catch {
        // not a message about size
      }
    }
    addEventListener("message", listen)
    return () => removeEventListener("message", listen)
  }, [])

  return (
    <div className="relative overflow-hidden rounded-[6px] border border-line" style={{ minHeight: height ?? undefined, boxSizing: "content-box" }}>
      {/* picture, plus the 208px Instagram puts around it; stays, because Instagram now and then reports a height without the picture */}
      <div className={cn(height === null && "bg-wash")} style={{ paddingBottom: `calc(${100 / post.shape}% + 208px)` }} />
      {height === null && (
        <a
          href={`${INSTAGRAM}/p/${post.code}/`}
          target="_blank"
          rel="noreferrer"
          className="absolute inset-0 grid place-items-center text-[15px] font-semibold underline underline-offset-4"
        >
          {t.vision.open}
        </a>
      )}
      <iframe
        ref={frame}
        src={`${INSTAGRAM}/p/${post.code}/embed/`}
        title={title}
        loading="lazy"
        allowFullScreen
        className={cn("absolute inset-0 size-full transition-opacity duration-300", height === null && "pointer-events-none opacity-0")}
      />
    </div>
  )
}
