import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { Footer } from "@/components/site/footer"
import { SetupSelect } from "@/components/site/setup"
import { Header } from "@/components/site/header"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider className="flex-col">
      <Header menu={<SidebarTrigger className="size-11" />} />
      <div className="flex flex-1">
        <DocsSidebar />
        <SidebarInset id="content" tabIndex={-1} className="min-w-0 outline-none">
          <SetupSelect className="flex items-center gap-3 border-b bg-code px-4 py-2 *:first:mb-0 *:first:shrink-0 *:last:flex-1 md:hidden" />
          {children}
          <Footer className="mx-4 mt-auto sm:mx-8" />
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
