import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { CITY, type ServiceId } from "@/config"

export type Lang = "en" | "id"

type ServiceCopy = { title: string; pitch: string; alt: string }

type Dict = {
  nav: { home: string; projects: string; vision: string; services: string; contact: string; label: string }
  tagline: string
  /** about the owner, on the lanyard card; \n starts a new line */
  caption: string
  /** beside the QR code on the lanyard card */
  scan: string
  /** facts at the foot of the home page: a few words each, the full list is on Services */
  meta: { base: string; baseValue: string; focus: string; focusValue: string; status: string; statusValue: string }
  projects: { title: string; intro: string; open: string }
  /** intro is followed by the link to Cinemichi Production */
  vision: { title: string; intro: string; photo: string; video: string; post: string; open: string; watch: string; more: string }
  langLabel: string
  bookConsult: string
  hero: { l1: string; l2: string; l3: string; sub: string }
  servicesTitle: string
  services: Record<ServiceId, ServiceCopy>
  /** says plainly that the stage shows made-up businesses */
  stageNote: string
  process: {
    title: string
    intro: string
    youGet: string
    steps: { name: string; note: string; get: string }[]
  }
  faq: { title: string; items: { q: string; a: string }[] }
  booking: {
    title: string
    body: string
    bodyNoForm: string
    pick: string
    ask: string
    askNoForm: string
    askItems: string[]
    open: string
    opensIn: string
    emailBook: string
  }
  rights: string
}

/** FAQ answers that depend on the in-person city. */
const whereEn = (city: string) =>
  `Most of the work runs online, through email, chat and video calls, so you can be anywhere.${city ? ` In-person meetings are possible in ${city}.` : ""}`
const whereId = (city: string) =>
  `Sebagian besar pekerjaan berjalan online, lewat email, chat, dan video call, jadi kamu bisa di mana saja.${city ? ` Ketemu langsung bisa di ${city}.` : ""}`

const en: Dict = {
  nav: { home: "Home", projects: "Projects", vision: "Vision", services: "Services", contact: "Contact", label: "Main" },
  tagline: "Creative Developer",
  caption: "I turn ideas\ninto things you\ncan see, hear,\nand feel.",
  scan: "Scan to book",
  meta: { base: "Base", baseValue: "Bandung / Indonesia", focus: "Focus", focusValue: "Web / Design / Data / AI", status: "On-progress", statusValue: "Idle" },
  projects: {
    title: "Projects",
    intro: "Sites and tools built by Denslab. Each one opens the live site, or GitHub for apps you run on your own computer.",
    open: "opens in a new tab",
  },
  vision: {
    title: "Vision",
    intro: "Photography and videography by",
    photo: "Photography",
    video: "Videography",
    post: "Instagram post",
    open: "Open on Instagram",
    watch: "Watch on Instagram",
    more: "More on Instagram",
  },
  langLabel: "Language",
  bookConsult: "Book a consultation",
  hero: {
    l1: "Small business,",
    l2: "big presence,",
    l3: "starting today.",
    sub: "Denslab helps small businesses with websites, graphic and product design, tidier records, AI films and AI influencers.",
  },
  servicesTitle: "Services",
  services: {
    website: { title: "Business website", pitch: "A catalogue, company profile or online shop that works well on phones.", alt: "Example: a coffee shop's catalogue website on a laptop and a phone" },
    grafis: { title: "Graphic design", pitch: "Logos, Instagram feeds, promo posters, menus and banners.", alt: "Example: a promo poster, a sauce label, a logo and an Instagram feed" },
    produk: { title: "Product design", pitch: "Packaging, labels and a product look that is ready for the shelf.", alt: "Example: a chips pouch, a snack box and a sauce jar" },
    data: { title: "Data automation", pitch: "Stock, sales and customer notes move from paper to forms and reports that update themselves.", alt: "Example: a sales sheet with a weekly recap and a best-seller list" },
    film: { title: "AI filmmaker", pitch: "Short films, product ads and teasers made with AI, from the script to the final cut.", alt: "Example: a coffee shop's short film in a player, its storyboard and a page of the script" },
    influencer: { title: "AI influencer", pitch: "A virtual face for your brand, with photos and videos that always look like the same person.", alt: "Example: a virtual creator's portrait, her character sheet and her profile on a phone" },
  },
  stageNote: "These pieces were made for fictional businesses to show the kind of work you get. They will be replaced by real client work.",
  process: {
    title: "From the first chat to print-ready files.",
    intro: "Every design job, from a logo to a full website, runs through the same five steps. You always know what is being worked on and what comes next.",
    youGet: "You get",
    steps: [
      { name: "Brief", note: "Tell us about your business, your customers, examples you like and your deadline.", get: "A brief summary to confirm" },
      { name: "Concept", note: "We collect references and sketch a few directions for colour, type and layout.", get: "Moodboard and concept directions" },
      { name: "Design", note: "The direction you pick is designed in full: every page, post or side of the pack.", get: "A complete first draft" },
      { name: "Revision", note: "You mark what to change and we refine it. The number of revision rounds is agreed up front.", get: "The revised design" },
      { name: "Handover", note: "Final files in the formats you need, for print and for screen, with notes on how to use them.", get: "Final files and a usage guide" },
    ],
  },
  faq: {
    title: "Questions owners usually ask.",
    items: [
      { q: "Is the first consultation really free?", a: "Yes. The first consultation is free, and you decide afterwards whether to go ahead." },
      { q: "How much does it cost?", a: "It depends on what you need, so the price is discussed in the free consultation once your project is clear." },
      { q: "How long does a project take?", a: "That depends on the service and the size of the job. The timeline is agreed in the consultation, before work starts." },
      { q: "Do we need to meet in person?", a: whereEn(CITY) },
    ],
  },
  booking: {
    title: "Ready to start? Tell us about your business.",
    body: "Pick a service, then fill in a short form. Consult with us, for FREE!",
    bodyNoForm: "Pick a service, then email us. Consult with us, for FREE!",
    pick: "Which service?",
    ask: "The form asks for",
    askNoForm: "Tell us in your email",
    askItems: ["Your business name and what you sell", "The service you need", "Examples you like", "Your deadline"],
    open: "Open booking form",
    opensIn: "Opens Google Forms in a new tab",
    emailBook: "Book by email",
  },
  rights: "All rights reserved.",
}

const id: Dict = {
  nav: { home: "Beranda", projects: "Proyek", vision: "Vision", services: "Layanan", contact: "Kontak", label: "Utama" },
  tagline: "Creative Developer",
  caption: "Saya olah ide\nagar bisa dilihat,\ndidengar, dan\ndirasakan.",
  scan: "Pindai untuk booking",
  meta: { base: "Lokasi", baseValue: "Bandung / Indonesia", focus: "Fokus", focusValue: "Web / Design / Data / AI", status: "On-progress", statusValue: "Idle" },
  projects: {
    title: "Proyek",
    intro: "Situs dan alat yang dibuat Denslab. Masing-masing membuka situsnya, atau GitHub untuk aplikasi yang dijalankan di komputer sendiri.",
    open: "terbuka di tab baru",
  },
  vision: {
    title: "Vision",
    intro: "Fotografi dan videografi oleh",
    photo: "Fotografi",
    video: "Videografi",
    post: "Post Instagram",
    open: "Buka di Instagram",
    watch: "Tonton di Instagram",
    more: "Lainnya di Instagram",
  },
  langLabel: "Bahasa",
  bookConsult: "Booking konsultasi",
  hero: {
    l1: "Usaha kecil,",
    l2: "tampil besar,",
    l3: "mulai hari ini.",
    sub: "Denslab bantu UMKM bikin website, desain grafis dan produk, pendataan yang rapi, film AI, dan influencer AI.",
  },
  servicesTitle: "Layanan",
  services: {
    website: { title: "Website usaha", pitch: "Katalog, profil usaha, atau toko online yang enak dibuka di HP.", alt: "Contoh: website katalog kedai kopi di laptop dan HP" },
    grafis: { title: "Desain grafis", pitch: "Logo, feed Instagram, poster promo, sampai menu dan banner.", alt: "Contoh: poster promo, label sambal, logo, dan feed Instagram" },
    produk: { title: "Desain produk", pitch: "Kemasan, label, dan tampilan produk yang siap dipajang di rak.", alt: "Contoh: pouch keripik, kotak camilan, dan stoples sambal" },
    data: { title: "Otomasi pendataan", pitch: "Catatan stok, penjualan, dan pelanggan pindah dari buku ke form dan laporan otomatis.", alt: "Contoh: sheet penjualan dengan rekap mingguan dan daftar produk terlaris" },
    film: { title: "AI filmmaker", pitch: "Film pendek, iklan produk, dan teaser yang dibuat dengan AI, dari naskah sampai hasil akhir.", alt: "Contoh: film pendek kedai kopi di pemutar video, storyboard, dan selembar naskah" },
    influencer: { title: "AI influencer", pitch: "Wajah virtual untuk brand kamu, dengan foto dan video yang selalu terlihat sebagai orang yang sama.", alt: "Contoh: potret kreator virtual, lembar karakternya, dan profilnya di HP" },
  },
  stageNote: "Karya ini dibuat untuk usaha fiktif, sebagai gambaran hasil yang kamu dapat. Nantinya diganti dengan karya klien asli.",
  process: {
    title: "Dari obrolan pertama sampai file siap cetak.",
    intro: "Setiap pekerjaan desain, dari logo sampai website, lewat lima tahap yang sama. Kamu selalu tahu apa yang sedang dikerjakan dan apa yang datang berikutnya.",
    youGet: "Hasil",
    steps: [
      { name: "Brief", note: "Ceritakan usahamu, pelangganmu, contoh desain yang kamu suka, dan tenggat waktunya.", get: "Ringkasan brief untuk dikonfirmasi" },
      { name: "Konsep", note: "Kami kumpulkan referensi dan sketsa beberapa arah warna, huruf, dan tata letak.", get: "Moodboard dan arah konsep" },
      { name: "Desain", note: "Arah yang kamu pilih dikerjakan penuh: tiap halaman, postingan, atau sisi kemasan.", get: "Draf pertama yang lengkap" },
      { name: "Revisi", note: "Kamu tandai bagian yang mau diubah, kami rapikan. Jumlah putaran revisi disepakati di awal.", get: "Desain hasil revisi" },
      { name: "Serah terima", note: "File final dalam format yang kamu butuhkan, untuk cetak dan layar, plus catatan cara pakainya.", get: "File final dan panduan pakai" },
    ],
  },
  faq: {
    title: "Pertanyaan yang sering ditanyakan pemilik usaha.",
    items: [
      { q: "Konsultasi pertama beneran gratis?", a: "Ya. Konsultasi pertama gratis, dan kamu yang memutuskan mau lanjut atau tidak." },
      { q: "Berapa biayanya?", a: "Tergantung kebutuhanmu, jadi harga dibahas di konsultasi gratis setelah proyeknya jelas." },
      { q: "Berapa lama pengerjaannya?", a: "Tergantung layanan dan besarnya pekerjaan. Jadwal disepakati di konsultasi, sebelum pengerjaan dimulai." },
      { q: "Harus ketemu langsung?", a: whereId(CITY) },
    ],
  },
  booking: {
    title: "Siap mulai? Ceritakan usahamu.",
    body: "Pilih layanan, lalu isi form singkat. Konsultasikan bersama kami, GRATIS!",
    bodyNoForm: "Pilih layanan, lalu kirim email ke kami. Konsultasikan bersama kami, GRATIS!",
    pick: "Layanan apa?",
    ask: "Yang ditanyakan di form",
    askNoForm: "Ceritakan di email kamu",
    askItems: ["Nama usaha dan apa yang dijual", "Layanan yang dibutuhkan", "Contoh yang kamu suka", "Tenggat waktu"],
    open: "Buka form booking",
    opensIn: "Membuka Google Forms di tab baru",
    emailBook: "Booking lewat email",
  },
  rights: "Hak cipta dilindungi.",
}

const DICTS: Record<Lang, Dict> = { en, id }
const KEY = "denslab-lang"

function readLang(): Lang {
  try {
    const v = localStorage.getItem(KEY)
    if (v === "en" || v === "id") return v
  } catch {
    /* storage blocked: fall back to the default */
  }
  return "en"
}

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Dict }>({
  lang: "en",
  setLang: () => {},
  t: en,
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  return <LangContext.Provider value={{ lang, setLang, t: DICTS[lang] }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
