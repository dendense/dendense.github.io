import { useState } from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CONTACT, FORM_URL, SERVICES, bookingHref } from "@/config"
import { useLang } from "@/i18n"
import { JP } from "@/jp"
import { FooterRow, Frame, Tategaki } from "@/shell"

/** Buttons elsewhere link here with ?service=<id>. */
const fromUrl = () => {
  const id = new URLSearchParams(location.search).get("service")
  return SERVICES.find((s) => s.id === id) ?? SERVICES[0]
}

export function ContactPage() {
  const { t } = useLang()
  const b = t.booking
  const [service, setService] = useState(fromUrl)
  const hasForm = FORM_URL !== ""
  const href = hasForm
    ? bookingHref(service)
    : `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Booking Denslab · ${service.formValue}`)}`

  return (
    <div className="flex min-h-svh flex-col bg-ink text-paper">
      <div className="w-full">
        <Frame page="contact">
          <main className="grid gap-12 pb-16 pt-14 lg:col-start-1 lg:pb-24 lg:pt-24 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16">
            <div>
              <h1 className="sign text-[clamp(33px,4.3vw,72px)]">{b.title}</h1>
              <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-paper/75">{hasForm ? b.body : b.bodyNoForm}</p>
              <Tategaki lines={JP.contact} className="mt-10 hidden text-[clamp(20px,2vw,30px)] text-sun xl:block" />
            </div>
            <div>
              <fieldset>
                <legend className="text-[17px] font-semibold">{b.pick}</legend>
                <div className="mt-4 flex flex-wrap gap-2">
                  {SERVICES.map((s) => (
                    <label
                      key={s.id}
                      className="inline-flex h-12 cursor-pointer items-center rounded-[6px] border border-paper/35 px-4 text-[15px] font-semibold transition-colors hover:border-paper has-checked:border-sun has-checked:bg-sun has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-paper"
                    >
                      <input type="radio" name="service" className="sr-only" checked={s.id === service.id} onChange={() => setService(s)} />
                      {t.services[s.id].title}
                    </label>
                  ))}
                </div>
              </fieldset>

              <p className="mt-10 text-[17px] font-semibold">{hasForm ? b.ask : b.askNoForm}</p>
              <ul className="mt-4 grid gap-3">
                {b.askItems.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-[16px] leading-snug text-paper/85">
                    <Check aria-hidden className="mt-0.5 size-[18px] shrink-0 text-sun" strokeWidth={2.5} />
                    {it}
                  </li>
                ))}
              </ul>

              <Button asChild variant="sun" size="lg" className="mt-10 w-full sm:w-auto">
                <a href={href} {...(hasForm ? { target: "_blank", rel: "noreferrer" } : {})}>
                  {hasForm ? b.open : b.emailBook}
                </a>
              </Button>
              {hasForm && <p className="mt-3 text-[14px] text-paper/70">{b.opensIn}</p>}
            </div>
          </main>
        </Frame>
      </div>
      <div className="mx-auto mt-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-10">
        <FooterRow />
      </div>
    </div>
  )
}
