import { useEffect, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CINEMICHI, CONTACT } from "@/config"
import { useLang } from "@/i18n"
import { JP } from "@/jp"
import { cn } from "@/lib/utils"
import { Closing, Frame, PageTitle } from "@/shell"
import { POSTS, type Post } from "@/vision/posts"

const INSTAGRAM = "https://www.instagram.com"
const KINDS: Post["kind"][] = ["photo", "video"]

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
          {KINDS.map((kind) => (
            <section key={kind} aria-labelledby={kind} className="border-t border-line pb-16 pt-6 lg:pb-24">
              <h2 id={kind} className="sign text-[28px] lg:text-[40px]">{t.vision[kind]}</h2>
              <ul className="mt-8 grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                {POSTS.filter((p) => p.kind === kind).map((p, i) => (
                  <li key={p.code} className="mx-auto w-full max-w-[540px]">
                    <InstagramPost post={p} title={`${t.vision.post}: ${t.vision[kind]} ${i + 1}`} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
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

/**
 * Instagram's own embed, without its script. The post reports its height once
 * it is drawn; until then, or if a blocker stops it, a plain link stands there.
 */
function InstagramPost({ post, title }: { post: Post; title: string }) {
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
          href={`${INSTAGRAM}/${post.kind === "video" ? "reel" : "p"}/${post.code}/`}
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
