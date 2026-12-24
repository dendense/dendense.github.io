import type { Lang } from "@/i18n"
import chillBg from "./chill-bg.webp"
import commission from "./commission.webp"
import densUiPro from "./dens-ui-pro.webp"
import densUi from "./dens-ui.webp"
import photo from "./denslab-photo.webp"
import ihsg from "./ihsg.webp"
import sakura from "./sakura.webp"

export type Project = { name: string; url: string; image: string; kind: Record<Lang, string>; note: Record<Lang, string> }

/** Shown on /projects/ in this order. Only work that is live and public belongs here. */
export const PROJECTS: Project[] = [
  {
    name: "Commission",
    url: "https://cinemichi.vercel.app/",
    image: commission,
    kind: { en: "Website", id: "Website" },
    note: {
      en: "Showcase of photo and video commissions for Cinemichi Production.",
      id: "Etalase komisi foto dan video untuk Cinemichi Production.",
    },
  },
  {
    name: "Dens-UI",
    url: "https://dendense.github.io/dens-ui/",
    image: densUi,
    kind: { en: "Component library", id: "Pustaka komponen" },
    note: {
      en: "React components and a theme you copy into your own project.",
      id: "Komponen React dan tema yang bisa disalin ke proyek sendiri.",
    },
  },
  {
    name: "Dens-UI Pro",
    url: "https://dendense.github.io/dens-ui/?pro",
    image: densUiPro,
    kind: { en: "App templates and component kits", id: "Template aplikasi dan kit komponen" },
    note: {
      en: "The paid edition of Dens-UI: whole apps and component kits on the same theme.",
      id: "Edisi berbayar Dens-UI: aplikasi utuh dan kit komponen dengan tema yang sama.",
    },
  },
  {
    name: "IHSG Signal",
    url: "https://dendense.github.io/ihsg/",
    image: ihsg,
    kind: { en: "Data dashboard", id: "Dashboard data" },
    note: {
      en: "The Indonesian stock market by the minute, with a page for each stock.",
      id: "Pasar saham Indonesia per menit, dengan halaman untuk tiap saham.",
    },
  },
  {
    name: "Denslab Photo",
    url: "https://dendense.github.io/denslab-photo/",
    image: photo,
    kind: { en: "Portfolio site", id: "Situs portofolio" },
    note: {
      en: "A photographer's portfolio hung like a gallery, with plenty of white.",
      id: "Portofolio fotografer yang ditata seperti galeri, dengan banyak ruang putih.",
    },
  },
  {
    name: "chill-bg",
    url: "https://dendense.github.io/chill-bg/",
    image: chillBg,
    kind: { en: "Desktop background", id: "Latar desktop" },
    note: {
      en: "A large clock and the lyric of the song that is playing.",
      id: "Jam besar dan lirik lagu yang sedang diputar.",
    },
  },
  {
    name: "Sakura",
    url: "https://dendense.github.io/sakura/",
    image: sakura,
    kind: { en: "Web experiment", id: "Eksperimen web" },
    note: {
      en: "A day countdown over cherry trees drawn in text characters.",
      id: "Hitung mundur hari di atas pohon sakura dari karakter teks.",
    },
  },
]
