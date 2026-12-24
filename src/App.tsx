import { LangProvider } from "@/i18n"
import { ContactPage } from "@/pages/contact"
import { HomePage } from "@/pages/home"
import { ProjectsPage } from "@/pages/projects"
import { ServicesPage } from "@/pages/services"
import { VisionPage } from "@/pages/vision"
import type { PageId } from "@/shell"

const PAGES: Record<PageId, () => React.ReactNode> = {
  home: HomePage,
  projects: ProjectsPage,
  vision: VisionPage,
  services: ServicesPage,
  contact: ContactPage,
}

/** Each HTML file names its page in <body data-page="...">. */
export default function App() {
  const Page = PAGES[(document.body.dataset.page as PageId) ?? "home"]
  return (
    <LangProvider>
      <Page />
    </LangProvider>
  )
}
