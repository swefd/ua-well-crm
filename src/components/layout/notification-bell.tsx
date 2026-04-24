import { useMemo } from "react"
import { useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import { formatDistanceToNow } from "date-fns"
import {
  Bell,
  BellDot,
  CalendarCheck,
  CheckCircle2,
  ClockAlert,
  Euro,
  FileCheck,
  MailCheck,
  MessageSquare,
  Settings,
  Ticket,
  TriangleAlert,
  UserRoundCheck,
  UserRoundX,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  useNotificationStore,
  type NotificationKind,
} from "@/stores/notification-store"
import { cn } from "@/lib/utils"

const ICONS: Record<NotificationKind, LucideIcon> = {
  event_registration: UserRoundCheck,
  event_moderation: CheckCircle2,
  event_waitlist: Ticket,
  event_reminder: CalendarCheck,
  payment_received: Euro,
  payment_overdue: TriangleAlert,
  invoice_paid: FileCheck,
  warm_up_sent: MailCheck,
  lead_moved: UserRoundCheck,
  lead_idle: ClockAlert,
  member_renewal: Users,
  member_at_risk: UserRoundX,
  feedback_received: MessageSquare,
  guest_expires: Ticket,
  system: Bell,
}

const COLORS: Record<NotificationKind, string> = {
  event_registration: "text-blue-600",
  event_moderation: "text-amber-600",
  event_waitlist: "text-violet-600",
  event_reminder: "text-indigo-600",
  payment_received: "text-emerald-600",
  payment_overdue: "text-rose-600",
  invoice_paid: "text-emerald-600",
  warm_up_sent: "text-sky-600",
  lead_moved: "text-cyan-600",
  lead_idle: "text-amber-600",
  member_renewal: "text-blue-600",
  member_at_risk: "text-rose-600",
  feedback_received: "text-violet-600",
  guest_expires: "text-amber-600",
  system: "text-muted-foreground",
}

export function NotificationBell() {
  const { t, i18n } = useTranslation()
  const items = useNotificationStore((s) => s.items)
  const markRead = useNotificationStore((s) => s.markRead)
  const markAllRead = useNotificationStore((s) => s.markAllRead)
  const navigate = useNavigate()

  const unreadCount = useMemo(() => items.filter((i) => !i.read).length, [items])

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" size="icon-sm" className="relative h-8 w-8">
            {unreadCount > 0 ? <BellDot className="size-4" /> : <Bell className="size-4" />}
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Button>
        }
      />
      <PopoverContent align="end" className="w-96 p-0" sideOffset={8}>
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-2">
            <Bell className="size-4" />
            <p className="text-sm font-medium">{t("notifications.title")}</p>
            {unreadCount > 0 && (
              <span className="rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex gap-1">
            {unreadCount > 0 && (
              <Button size="xs" variant="ghost" onClick={markAllRead}>
                {t("notifications.markAllRead")}
              </Button>
            )}
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={() => navigate("/settings/notifications")}
              title={t("notifications.settings")}
            >
              <Settings className="size-3" />
            </Button>
          </div>
        </div>
        <Separator />
        <ScrollArea className="max-h-96">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Bell className="size-8 text-muted-foreground/40" />
              <p className="mt-2 text-sm text-muted-foreground">
                {t("notifications.empty")}
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {items.slice(0, 40).map((item) => {
                const Icon = ICONS[item.kind] ?? Bell
                const color = COLORS[item.kind]
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={cn(
                      "flex w-full gap-3 p-3 text-left transition-colors hover:bg-muted/50",
                      !item.read && "bg-primary/5",
                    )}
                    onClick={() => {
                      markRead(item.id)
                      if (item.href) navigate(item.href)
                    }}
                  >
                    <Icon className={cn("mt-0.5 size-4 shrink-0", color)} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-tight">{item.title}</p>
                      {item.description && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      )}
                      <p className="mt-1 text-[10px] text-muted-foreground/70">
                        {formatDistanceToNow(item.createdAt, {
                          addSuffix: true,
                          locale: i18n.resolvedLanguage === "de" ? undefined : undefined,
                        })}
                      </p>
                    </div>
                    {!item.read && (
                      <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
