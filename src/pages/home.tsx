import { ArrowRight } from "lucide-react"

import { SERVICES } from "@/config"
import { useLang } from "@/i18n"
import { JP } from "@/jp"
import { Lanyard } from "@/pages/lanyard"
import { seasonOf } from "@/seasons"
import { Frame } from "@/shell"

function Meta({ label, jp, value, className }: { label: string; jp: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <dt className="flex items-center gap-2 border-t border-line pt-3.5 text-ink-soft">
        <span aria-hidden lang="ja" className="jp text-[0.85em]">{jp}</span>
        {label}
      </dt>
      <dd className="mt-1.5 leading-[1.3]">{value}</dd>
    </div>
  )
}

/**
 * The wall behind the lanyard: one word from margin to margin. The viewBox is the ink of the word at 1000 units, so
 * the letters touch both margins at any width. Wide screens hang the card in front of it; on a phone the card would
 * hide it, so it stands just below.
 */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[279px] sm:bottom-[262px] mx-auto max-w-[1760px] select-none px-5 sm:px-8 lg:bottom-auto lg:top-[46.6svh] lg:-translate-y-1/2 lg:px-10">
      <svg viewBox="79 -788 7536 846" className="block w-full fill-ink opacity-10">
        <text fontSize="1000" letterSpacing="-35" className="font-extrabold">
          PRODUCTION
        </text>
      </svg>
    </div>
  )
}

export function HomePage() {
  const { t } = useLang()
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <Backdrop />
      <Lanyard season={seasonOf(new Date())} />
      <div className="w-full">
        <Frame page="home">{null}</Frame>
      </div>
      <main className="relative z-20 mx-auto mt-auto w-full max-w-[1760px] px-5 pb-6 pt-[78vw] text-[13px] font-medium uppercase sm:px-8 sm:pb-8 sm:text-[14px] lg:flex lg:items-end lg:justify-between lg:gap-8 lg:px-10 lg:pt-0">
        <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-5 sm:grid-cols-2 sm:gap-x-6 lg:w-[68%] lg:grid-cols-[minmax(max-content,1fr)_minmax(0,2fr)_minmax(max-content,1fr)] lg:gap-8">
          <Meta label={t.meta.base} jp={JP.meta.base} value={t.meta.baseValue} />
          <Meta
            label={t.meta.focus}
            jp={JP.meta.focus}
            value={SERVICES.map((s) => t.services[s.id].title.replaceAll(" ", "\u00a0")).join(" / ")}
            className="order-last col-span-2 lg:order-none lg:col-span-1"
          />
          <Meta label={t.meta.status} jp={JP.meta.status} value={t.meta.statusValue} />
        </dl>
        <a
          href="/contact/"
          className="mt-6 inline-flex h-12 items-center gap-3 rounded-[6px] bg-ink px-5 font-semibold text-paper transition-colors hover:bg-sun hover:text-ink lg:mt-0 lg:shrink-0"
        >
          {t.bookConsult}
          <ArrowRight aria-hidden className="size-[18px]" />
        </a>
      </main>
    </div>
  )
}
