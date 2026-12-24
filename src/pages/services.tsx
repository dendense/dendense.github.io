import { useState } from "react"
import { Plus } from "lucide-react"
import { Tabs } from "radix-ui"

import { SERVICES, type ServiceId } from "@/config"
import { useLang } from "@/i18n"
import { JP } from "@/jp"
import { ServiceMockup } from "@/sections/mockups"
import { Closing, Frame, PageTitle } from "@/shell"

const H2 = "sign text-[clamp(29px,3.8vw,54px)]"

/** The services, their pitch and their example work, in one place. */
function Stage({ active, onPick }: { active: ServiceId; onPick: (id: ServiceId) => void }) {
  const { t } = useLang()
  return (
    <section aria-label={t.servicesTitle}>
      <Tabs.Root
        value={active}
        onValueChange={(v) => onPick(v as ServiceId)}
        orientation="vertical"
        className="grid grid-cols-1 overflow-hidden rounded-[10px] bg-sun xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]"
      >
        <Tabs.List aria-label={t.servicesTitle} className="flex flex-col gap-1 p-3 sm:p-5 xl:justify-center xl:p-7 xl:pr-0">
          {SERVICES.map((s) => (
            <Tabs.Trigger
              key={s.id}
              value={s.id}
              className="group rounded-[6px] px-5 py-3.5 text-left transition-colors duration-200 hover:bg-ink/8 data-[state=active]:bg-ink data-[state=active]:py-5 data-[state=active]:text-paper"
            >
              <span className="block text-[21px] font-semibold leading-tight tracking-[-0.02em] xl:text-[23px]">{t.services[s.id].title}</span>
              <span className="mt-2 hidden text-[15px] leading-relaxed text-paper/80 group-data-[state=active]:block">
                {t.services[s.id].pitch}
              </span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {SERVICES.map((s) => (
          <Tabs.Content key={s.id} value={s.id} tabIndex={-1} className="overflow-hidden">
            <ServiceMockup id={s.id} label={t.services[s.id].alt} />
          </Tabs.Content>
        ))}
      </Tabs.Root>
      <p className="mt-4 max-w-[75ch] text-[14px] leading-relaxed text-ink-soft">{t.stageNote}</p>
    </section>
  )
}

function Process() {
  const { t } = useLang()
  const p = t.process
  return (
    <section aria-labelledby="process-title" className="pt-24 lg:pt-36">
      <h2 id="process-title" className={H2}>{p.title}</h2>
      <p className="mt-5 max-w-[60ch] text-[17px] leading-relaxed text-ink-soft">{p.intro}</p>
      <ol className="mt-10 lg:mt-14">
        {p.steps.map((s, i) => (
          <li
            key={s.name}
            className="grid grid-cols-[36px_minmax(0,1fr)] gap-x-4 gap-y-3 border-t border-line py-6 lg:grid-cols-[56px_minmax(0,0.6fr)_minmax(0,1.3fr)_minmax(0,0.9fr)] lg:gap-x-8 lg:py-7"
          >
            <span aria-hidden lang="ja" className="jp text-[21px] leading-tight lg:text-[23px]">{JP.numerals[i]}</span>
            <h3 className="text-[21px] font-semibold leading-tight tracking-[-0.02em] lg:text-[23px]">{s.name}</h3>
            <p className="col-start-2 max-w-[52ch] text-[16px] leading-relaxed text-ink-soft lg:col-start-3">{s.note}</p>
            <p className="col-start-2 text-[16px] leading-relaxed lg:col-start-4">
              <span className="text-ink-soft">{p.youGet}: </span>
              <span className="font-semibold">{s.get}</span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Faq() {
  const { t } = useLang()
  return (
    <section aria-labelledby="faq-title" className="grid gap-8 py-24 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] xl:gap-12 lg:py-36">
      <h2 id="faq-title" className={H2}>{t.faq.title}</h2>
      <div className="border-b border-line">
        {t.faq.items.map((item, i) => (
          <details key={item.q} open={i === 0} className="group border-t border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[19px] font-semibold tracking-[-0.01em] [&::-webkit-details-marker]:hidden">
              {item.q}
              <span className="grid size-8 shrink-0 place-items-center rounded-[6px] transition-colors duration-200 group-open:bg-sun">
                <Plus aria-hidden className="size-5 transition-transform duration-300 ease-out-expo group-open:rotate-45" />
              </span>
            </summary>
            <p className="max-w-[62ch] pb-6 pr-12 text-[16px] leading-relaxed text-ink-soft">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function ServicesPage() {
  const { t } = useLang()
  const [active, setActive] = useState<ServiceId>("website")
  return (
    <>
      <Frame page="services">
        <main className="lg:col-start-1">
          <PageTitle
            title={[t.hero.l1, t.hero.l2, t.hero.l3].map((l) => <span key={l} className="block">{l} </span>)}
            intro={t.hero.sub}
            jp={JP.slogan}
          />
          <Stage active={active} onPick={setActive} />
          <Process />
          <Faq />
        </main>
      </Frame>
      <Closing service={SERVICES.find((s) => s.id === active)} />
    </>
  )
}
