import { useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { useLang } from "@/i18n"
import { JP } from "@/jp"
import { cn } from "@/lib/utils"
import { PROJECTS } from "@/projects"
import { Closing, Frame, PageTitle } from "@/shell"

export function ProjectsPage() {
  const { t, lang } = useLang()
  const [{ now, last }, setShown] = useState({ now: 0, last: 0 })
  const show = (i: number) => setShown((s) => (s.now === i ? s : { now: i, last: s.now }))

  return (
    <>
      <Frame page="projects">
        <main className="pb-24 lg:col-start-1 lg:pb-36">
          <PageTitle title={t.projects.title} intro={t.projects.intro} jp={JP.projects} />
          <div className="lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
            <ul className="border-b border-line">
              {PROJECTS.map((p, i) => (
                <li key={p.name} className="border-t border-line">
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    onPointerEnter={() => show(i)}
                    onFocus={() => show(i)}
                    className="group block py-6 lg:py-5"
                  >
                    <img src={p.image} alt="" width={1440} height={900} loading="lazy" className="mb-5 w-full rounded-[6px] lg:hidden" />
                    <span className="flex items-start justify-between gap-4">
                      <span className="sign text-[28px] lg:text-[32px]">{p.name}</span>
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-[6px] transition-colors duration-200",
                          i === now && "lg:bg-sun"
                        )}
                      >
                        <ArrowUpRight aria-hidden className="size-5" />
                      </span>
                    </span>
                    <span className="mt-2 block text-[14px] font-medium">{p.kind[lang]}</span>
                    <span className="mt-1 block max-w-[46ch] text-[15px] leading-relaxed text-ink-soft">{p.note[lang]}</span>
                    <span className="sr-only">({t.projects.open})</span>
                  </a>
                </li>
              ))}
            </ul>
            {/* the row in hand, shown large; the rows carry the text */}
            <div aria-hidden className="hidden lg:block">
              <div className="sticky top-7 aspect-[16/10] overflow-hidden rounded-[10px] bg-wash">
                <img src={PROJECTS[last].image} alt="" className="absolute inset-0 size-full object-cover" />
                <img key={now} src={PROJECTS[now].image} alt="" className="dl-wipe absolute inset-0 size-full object-cover" />
              </div>
            </div>
          </div>
        </main>
      </Frame>
      <Closing />
    </>
  )
}
