/**
 * Google Form for booking and questions.
 * Paste the form's share link (https://docs.google.com/forms/d/e/.../viewform)
 * here. Optional: SERVICE_FIELD_ID is the "entry.123456" id of a question
 * "Layanan apa?" so each button opens the form with the service pre-filled.
 * While FORM_URL is empty, booking buttons open the contact page, which sends
 * an email instead.
 */
export const FORM_URL = ""
export const SERVICE_FIELD_ID = ""

/** City where in-person meetings are possible. Empty: the FAQ mentions online only. */
export const CITY = ""

/** The production house behind the work on /vision/. */
export const CINEMICHI = { name: "Cinemichi Production", href: "https://cinemichi.vercel.app/" }

/** Contact links shown in the footer */
export const CONTACT = {
  site: "https://dendense.vercel.app/",
  instagram: "https://www.instagram.com/deny_desu/",
  instagramHandle: "@deny_desu",
  email: "denyfarras@gmail.com",
  emailSubject: "QnA Denslab",
}

export const mailtoHref = () =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.emailSubject)}`

export type ServiceId = "website" | "grafis" | "produk" | "data" | "film" | "influencer"

export type Service = {
  id: ServiceId
  /** value sent to the form */
  formValue: string
}

export const SERVICES: Service[] = [
  { id: "website", formValue: "Pembuatan Website" },
  { id: "grafis", formValue: "Desain Grafis" },
  { id: "produk", formValue: "Desain Produk" },
  { id: "data", formValue: "Otomasi Pendataan UMKM" },
  { id: "film", formValue: "AI Filmmaker" },
  { id: "influencer", formValue: "AI Influencer" },
]

export function bookingHref(service?: Service): string {
  if (!FORM_URL) return service ? `/contact/?service=${service.id}` : "/contact/"
  if (!service || !SERVICE_FIELD_ID) return FORM_URL
  const url = new URL(FORM_URL)
  url.searchParams.set("usp", "pp_url")
  url.searchParams.set(SERVICE_FIELD_ID, service.formValue)
  return url.toString()
}

export const isExternalForm = () => FORM_URL !== ""

/** Spread onto any link that starts a booking. */
export function bookingLink(service?: Service) {
  const href = bookingHref(service)
  return isExternalForm() ? { href, target: "_blank", rel: "noreferrer" } : { href }
}
