import { Outlet } from "react-router"

import { CommandPalette } from "@/components/command-palette"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"

import { AppSidebar } from "./app-sidebar"
import { SiteHeader } from "./site-header"
import { GuestBanner } from "./guest-banner"
import { GuestGuard } from "./guest-guard"

export function RootLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <GuestBanner />
          <SiteHeader />
          <GuestGuard />
          <main className="flex-1 p-4 lg:p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
      <CommandPalette />
      <Toaster richColors position="top-right" />
    </TooltipProvider>
  )
}
