import type { ReactNode } from "react"
import { Mail } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CONTACT, bookingLink, mailtoHref, type Service } from "@/config"
import { useLang, type Lang } from "@/i18n"
import { JP } from "@/jp"
import { cn } from "@/lib/utils"

export type PageId = "home" | "projects" | "vision" | "services" | "contact"

const NAV: { id: PageId; href: string }[] = [
  { id: "home", href: "/" },
  { id: "projects", href: "/projects/" },
  { id: "vision", href: "/vision/" },
  { id: "services", href: "/services/" },
  { id: "contact", href: "/contact/" },
]

/** Name top left, page list top right: the same frame on every page. */
export function Frame({ page, className, children }: { page: PageId; className?: string; children: ReactNode }) {
  const { t, lang, setLang } = useLang()
  const langs: Lang[] = ["en", "id"]
  const Name = page === "home" ? "h1" : "p"
  const quiet = "text-current/65 hover:text-current"
  return (
    <div
      className={cn(
        "mx-auto max-w-[1760px] px-5 pt-5 sm:px-8 sm:pt-7 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-14 lg:px-10",
        className
      )}
    >
      <header className="relative z-20 flex items-start justify-between gap-6 lg:contents">
        <div className="vt-brand lg:col-start-1 lg:row-start-1">
          <a href="/" className="block w-fit">
            <span className="block max-w-[19ch] text-[12px] font-medium uppercase leading-[1.35] text-current/65 sm:max-w-none sm:text-[14px]">
              {t.tagline}
            </span>
            {/* pulled left by the blank edge of the D, so it lines up with the small lines */}
            <Name className="sign -ml-[0.068em] mt-1.5 text-[26px] sm:text-[42px]"><span className="font-normal">Dens</span><span className="font-extrabold">lab</span></Name>
            <span aria-hidden lang="ja" className="jp mt-1 block text-[12px] sm:text-[15px]">{JP.name}</span>
          </a>
        </div>
        <div className="vt-nav flex flex-col items-end text-right text-[14px] font-medium uppercase lg:sticky lg:top-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:text-[15px]">
          <nav aria-label={t.nav.label} className="flex flex-col items-end">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={n.href}
                aria-current={n.id === page ? "page" : undefined}
                className={cn("flex items-center gap-2 py-[7px] leading-[1.2] transition-colors first:pt-0", n.id !== page && quiet)}
              >
                <span aria-hidden lang="ja" className="jp text-[0.8em]">{JP.nav[n.id]}</span>
                {t.nav[n.id]}
              </a>
            ))}
          </nav>
          <div role="group" aria-label={t.langLabel} className="-mr-2 mt-3 flex">
            {langs.map((l) => (
              <button
                key={l}
                aria-pressed={l === lang}
                onClick={() => setLang(l)}
                className={cn("min-h-8 px-2 uppercase transition-colors", l !== lang && quiet)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </header>
      {children}
    </div>
  )
}

/** Page title and one line of context, under the frame. */
export function PageTitle({ title, intro, jp }: { title: ReactNode; intro: ReactNode; jp: string[] }) {
  return (
    <div className="flex items-start justify-between gap-6 pb-10 pt-14 lg:pb-14 lg:pt-24">
      <div>
        <h1 className="sign text-[clamp(33px,6.2vw,88px)]">{title}</h1>
        <Tategaki lines={jp} className="mt-6 text-[17px] [writing-mode:horizontal-tb] sm:hidden" />
        <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-ink-soft">{intro}</p>
      </div>
      <Tategaki lines={jp} className="hidden text-[clamp(20px,2vw,30px)] sm:block" />
    </div>
  )
}

/** A short Japanese line, one column per entry. */
export function Tategaki({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <p aria-hidden lang="ja" className={cn("tategaki", className)}>
      {lines.map((l) => (
        <span key={l} className="block">{l}</span>
      ))}
    </p>
  )
}

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-[18px]">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  )
}

/** Contact row, always on ink. */
export function FooterRow() {
  const { t } = useLang()
  const link = "inline-flex min-h-11 items-center gap-2 font-semibold decoration-sun decoration-2 underline-offset-[5px] hover:underline"
  return (
    <footer className="flex flex-col gap-x-8 gap-y-1 border-t border-paper/20 py-6 text-[15px] md:flex-row md:items-center">
      <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className={link}>
        <InstagramGlyph />
        {CONTACT.instagramHandle}
      </a>
      <a href={mailtoHref()} className={link}>
        <Mail aria-hidden className="size-[18px]" />
        {CONTACT.email}
      </a>
      <p className="py-2.5 text-paper/70 md:ml-auto">
        © {new Date().getFullYear()}{" "}
        <a href={CONTACT.site} target="_blank" rel="noreferrer" className="font-semibold text-paper decoration-sun decoration-2 underline-offset-[5px] hover:underline">
          Denslab
        </a>
        . {t.rights}
      </p>
    </footer>
  )
}

/** Ends the inner pages: one step to the contact page. */
export function Closing({ service }: { service?: Service }) {
  const { t } = useLang()
  return (
    <div className="bg-ink text-paper">
      <div className="mx-auto max-w-[1760px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col items-start gap-8 py-16 lg:flex-row lg:items-end lg:justify-between lg:py-24">
          <p className="sign max-w-[18ch] text-[clamp(30px,4.2vw,62px)]">{t.booking.title}</p>
          <Button asChild variant="sun" size="lg">
            <a {...bookingLink(service)}>{t.bookConsult}</a>
          </Button>
        </div>
        <FooterRow />
      </div>
    </div>
  )
}
