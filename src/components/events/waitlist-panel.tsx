import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { GripVertical, ChevronUp } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  mergeEventRegistrations,
  useRegistrationStore,
} from "@/stores/registration-store"
import {
  sortWaitlist,
  useWaitlistOrderStore,
} from "@/stores/waitlist-order-store"
import { useNotificationStore } from "@/stores/notification-store"
import { countActiveRegistrations } from "@/lib/registration-rules"
import type { CrmEvent } from "@/types"

interface Props {
  event: CrmEvent
}

export function WaitlistPanel({ event }: Props) {
  const { t } = useTranslation("events")
  const added = useRegistrationStore((s) => s.added)
  const statusOverrides = useRegistrationStore((s) => s.statusOverrides)
  const orders = useWaitlistOrderStore((s) => s.orders)
  const setOrder = useWaitlistOrderStore((s) => s.setOrder)
  const pushNotification = useNotificationStore((s) => s.push)

  const [dragOverId, setDragOverId] = useState<string | null>(null)

  const merged = useMemo(
    () => mergeEventRegistrations(event, added, statusOverrides),
    [event, added, statusOverrides],
  )
  const waitlist = useMemo(
    () => sortWaitlist(event.id, merged.filter((r) => r.status === "waitlist"), orders),
    [event.id, merged, orders],
  )

  const hasSpace = countActiveRegistrations(merged) < event.capacity

  if (waitlist.length === 0) return null

  const reorder = (fromId: string, toId: string) => {
    const ids = waitlist.map((r) => r.id)
    const fromIdx = ids.indexOf(fromId)
    const toIdx = ids.indexOf(toId)
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return
    const next = [...ids]
    next.splice(fromIdx, 1)
    next.splice(toIdx, 0, fromId)
    setOrder(event.id, next)
  }

  const promote = (regId: string) => {
    const reg = waitlist.find((r) => r.id === regId)
    if (!reg) return
    useRegistrationStore.setState((s) => ({
      statusOverrides: { ...s.statusOverrides, [regId]: "registered" },
    }))
    pushNotification({
      kind: "event_waitlist",
      title: t("waitlist.promotedToast"),
      description: t("waitlist.promotedDesc", { name: reg.name, event: event.name }),
      href: `/events/${event.id}`,
    })
    toast.success(t("waitlist.promotedToast"))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{t("waitlist.title", { count: waitlist.length })}</span>
          {!hasSpace && (
            <Badge variant="outline" className="text-xs">
              {t("waitlist.eventFull")}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-3 text-xs text-muted-foreground">{t("waitlist.dragHint")}</p>
        <div className="space-y-2">
          {waitlist.map((reg, idx) => (
            <div
              key={reg.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", reg.id)
                e.dataTransfer.effectAllowed = "move"
              }}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = "move"
                setDragOverId(reg.id)
              }}
              onDragLeave={() => setDragOverId(null)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOverId(null)
                const fromId = e.dataTransfer.getData("text/plain")
                if (fromId && fromId !== reg.id) reorder(fromId, reg.id)
              }}
              className={cn(
                "flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors cursor-grab active:cursor-grabbing",
                dragOverId === reg.id && "border-primary bg-primary/5",
              )}
            >
              <GripVertical className="size-4 text-muted-foreground" />
              <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-bold">
                {idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{reg.name}</p>
                <p className="text-xs text-muted-foreground">{reg.email}</p>
              </div>
              <Button
                size="xs"
                variant="outline"
                onClick={() => promote(reg.id)}
                disabled={!hasSpace}
                title={hasSpace ? undefined : t("waitlist.eventFull")}
              >
                <ChevronUp className="size-3" />
                {t("waitlist.promote")}
              </Button>
            </div>
          ))}
        </div>
        {!hasSpace && waitlist.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            {t("waitlist.autoPromoteNotice")}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
