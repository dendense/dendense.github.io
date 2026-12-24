import type { Lang } from "@/i18n"
import chillBg from "./chill-bg.webp"
import commission from "./commission.webp"
import densUiPro from "./dens-ui-pro.webp"
import densUi from "./dens-ui.webp"
import harness from "./denslab-harness.webp"
import photo from "./denslab-photo.webp"
import replay from "./denslab-replay.webp"
import ihsg from "./ihsg.webp"
import sakura from "./sakura.webp"

export type Project = { name: string; url: string; image: string; kind: Record<Lang, string>; note: Record<Lang, string> }

/** Shown on /projects/ in this order. Only public work that is ready to use belongs here: the live site, or the GitHub page of an app people run themselves. */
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
    name: "Denslab Harness",
    url: "https://github.com/dendense/denslab-harness",
    image: harness,
    kind: { en: "AI agent dashboard", id: "Dashboard agent AI" },
    note: {
      en: "A team of AI agents shares out your work in a pixel office on your own Mac.",
      id: "Tim agent AI membagi pekerjaanmu di kantor pixel, langsung di Mac sendiri.",
    },
  },
  {
    name: "Denslab Replay",
    url: "https://github.com/dendense/denslab-replay",
    image: replay,
    kind: { en: "Trading practice app", id: "Aplikasi latihan trading" },
    note: {
      en: "Play gold and Nasdaq charts back bar by bar and practise with simulated orders.",
      id: "Putar ulang chart emas dan Nasdaq per candle, lalu berlatih dengan order simulasi.",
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
