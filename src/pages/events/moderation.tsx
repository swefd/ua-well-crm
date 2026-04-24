import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { format } from "date-fns"
import { CheckCircle2, XCircle, ListChecks, Shield, Star } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { REG_STATUS_CLASS } from "@/components/events/registration-status-badge"
import { events, members } from "@/data"
import {
  matchesFranchise,
  useFranchiseViewStore,
} from "@/stores/franchise-view-store"
import {
  mergeEventRegistrations,
  useRegistrationStore,
} from "@/stores/registration-store"
import { useNotificationStore } from "@/stores/notification-store"
import type { CrmEvent, EventRegistration, RegistrationStatus } from "@/types"

interface PendingRow {
  event: CrmEvent
  reg: EventRegistration
}

export default function EventModerationPage() {
  const { t } = useTranslation("events")
  const { t: tc } = useTranslation()
  const franchiseView = useFranchiseViewStore((s) => s.selected)
  const added = useRegistrationStore((s) => s.added)
  const statusOverrides = useRegistrationStore((s) => s.statusOverrides)
  const cancel = useRegistrationStore((s) => s.cancel)
  const pushNotification = useNotificationStore((s) => s.push)

  const [selected, setSelected] = useState<Set<string>>(new Set())

  const pending: PendingRow[] = useMemo(() => {
    const rows: PendingRow[] = []
    for (const event of events) {
      if (!matchesFranchise(event, franchiseView)) continue
      const merged = mergeEventRegistrations(event, added, statusOverrides)
      for (const reg of merged) {
        if (reg.status === "pending") rows.push({ event, reg })
      }
    }
    return rows.sort((a, b) => a.reg.registeredAt.getTime() - b.reg.registeredAt.getTime())
  }, [franchiseView, added, statusOverrides])

  const allIds = useMemo(() => pending.map((p) => p.reg.id), [pending])
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.has(id))

  const toggle = (id: string) => {
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setSelected((s) => {
      if (allIds.every((id) => s.has(id))) return new Set()
      return new Set(allIds)
    })
  }

  const applyStatus = (rows: PendingRow[], status: RegistrationStatus) => {
    useRegistrationStore.setState((s) => {
      const updates = { ...s.statusOverrides }
      for (const { reg } of rows) updates[reg.id] = status
      return { statusOverrides: updates }
    })
  }

  const approve = (rows: PendingRow[]) => {
    applyStatus(rows, "registered")
    for (const { event, reg } of rows) {
      pushNotification({
        kind: "event_moderation",
        title: t("moderation.approvedToast"),
        description: t("moderation.approvedDesc", { name: reg.name, event: event.name }),
        href: `/events/${event.id}`,
      })
    }
    setSelected(new Set())
    toast.success(t("moderation.approvedToast"))
  }

  const reject = (rows: PendingRow[]) => {
    for (const { event, reg } of rows) {
      cancel(event, reg.id)
      pushNotification({
        kind: "event_moderation",
        title: t("moderation.rejectedToast"),
        description: t("moderation.rejectedDesc", { name: reg.name, event: event.name }),
        href: `/events/${event.id}`,
      })
    }
    setSelected(new Set())
    toast.info(t("moderation.rejectedToast"))
  }

  const sendToWaitlist = (rows: PendingRow[]) => {
    applyStatus(rows, "waitlist")
    for (const { event, reg } of rows) {
      pushNotification({
        kind: "event_waitlist",
        title: t("moderation.waitlistedToast"),
        description: t("moderation.waitlistedDesc", { name: reg.name, event: event.name }),
        href: `/events/${event.id}`,
      })
    }
    setSelected(new Set())
    toast.info(t("moderation.waitlistedToast"))
  }

  const selectedRows = pending.filter((p) => selected.has(p.reg.id))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("moderation.title")}</h1>
        <p className="text-muted-foreground">{t("moderation.subtitle")}</p>
      </div>

      {selectedRows.length > 0 && (
        <Card>
          <CardContent className="flex items-center justify-between gap-2 p-3">
            <div className="flex items-center gap-2">
              <ListChecks className="size-4" />
              <span className="text-sm font-medium">
                {t("moderation.selectedCount", { count: selectedRows.length })}
              </span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => approve(selectedRows)}>
                <CheckCircle2 className="size-3.5" />
                {t("moderation.approve")}
              </Button>
              <Button size="sm" variant="outline" onClick={() => sendToWaitlist(selectedRows)}>
                {t("moderation.toWaitlist")}
              </Button>
              <Button size="sm" variant="destructive" onClick={() => reject(selectedRows)}>
                <XCircle className="size-3.5" />
                {t("moderation.reject")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-4" />
            {t("moderation.queue", { count: pending.length })}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={() => toggleAll()}
                  />
                </TableHead>
                <TableHead>{t("moderation.applicant")}</TableHead>
                <TableHead>{t("moderation.event")}</TableHead>
                <TableHead>{t("moderation.tierActivity")}</TableHead>
                <TableHead>{t("moderation.submittedAt")}</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">{tc("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pending.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-10 text-muted-foreground"
                  >
                    {t("moderation.emptyQueue")}
                  </TableCell>
                </TableRow>
              ) : (
                pending.map(({ event, reg }) => {
                  const member = reg.memberId
                    ? members.find((m) => m.id === reg.memberId)
                    : undefined
                  return (
                    <TableRow key={`${event.id}-${reg.id}`}>
                      <TableCell>
                        <Checkbox
                          checked={selected.has(reg.id)}
                          onCheckedChange={() => toggle(reg.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">{reg.name}</p>
                        <p className="text-xs text-muted-foreground">{reg.email}</p>
                      </TableCell>
                      <TableCell>
                        <Link
                          to={`/events/${event.id}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {event.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {format(event.date, "dd MMM yyyy")} · {event.city}
                        </p>
                      </TableCell>
                      <TableCell>
                        {member ? (
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{tc(`tier.${member.tier}`)}</Badge>
                            <span className="flex items-center gap-0.5 text-xs">
                              <Star className="size-3 fill-amber-500 text-amber-500" />
                              {member.activityRating.toFixed(1)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              · {member.eventsAttended}
                            </span>
                          </div>
                        ) : (
                          <Badge variant="outline">{t("moderation.guest")}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(reg.registeredAt, "dd.MM.yyyy, HH:mm")}
                      </TableCell>
                      <TableCell>
                        <Badge className={REG_STATUS_CLASS[reg.status]}>
                          {t(`reg.${reg.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="xs"
                            variant="default"
                            onClick={() => approve([{ event, reg }])}
                          >
                            <CheckCircle2 className="size-3" />
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => sendToWaitlist([{ event, reg }])}
                          >
                            {t("moderation.wl")}
                          </Button>
                          <Button
                            size="xs"
                            variant="destructive"
                            onClick={() => reject([{ event, reg }])}
                          >
                            <XCircle className="size-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
