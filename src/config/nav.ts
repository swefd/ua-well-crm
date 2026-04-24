import {
  LayoutDashboard,
  Target,
  Users,
  CalendarDays,
  Wallet,
  Building2,
  UserRound,
  Settings,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export interface NavItem {
  titleKey: string
  path: string
  icon: LucideIcon
}

export const navItems: NavItem[] = [
  { titleKey: "nav.dashboard", path: "/", icon: LayoutDashboard },
  { titleKey: "nav.leads", path: "/leads", icon: Target },
  { titleKey: "nav.members", path: "/members", icon: Users },
  { titleKey: "nav.events", path: "/events", icon: CalendarDays },
  { titleKey: "nav.finance", path: "/finance", icon: Wallet },
  { titleKey: "nav.franchises", path: "/franchises", icon: Building2 },
  { titleKey: "nav.managers", path: "/managers", icon: UserRound },
  { titleKey: "nav.settings", path: "/settings", icon: Settings },
]
