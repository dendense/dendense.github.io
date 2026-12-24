import { ArrowRight } from "lucide-react"

import { SERVICES } from "@/config"
import { useLang } from "@/i18n"
import { JP } from "@/jp"
import { Lanyard } from "@/pages/lanyard"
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

export function HomePage() {
  const { t } = useLang()
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <Lanyard />
      <div className="w-full">
        <Frame page="home">{null}</Frame>
      </div>
      <main className="relative z-20 mx-auto mt-auto w-full max-w-[1760px] px-5 pb-6 pt-[78vw] text-[13px] font-medium uppercase sm:px-8 sm:pb-8 sm:text-[14px] lg:flex lg:items-end lg:justify-between lg:gap-8 lg:px-10 lg:pt-0">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:w-[62%] lg:grid-cols-3 lg:gap-8">
          <Meta label={t.meta.base} jp={JP.meta.base} value={t.meta.baseValue} />
          <Meta
            label={t.meta.focus}
            jp={JP.meta.focus}
            value={SERVICES.map((s) => t.services[s.id].title).join(" / ")}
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
