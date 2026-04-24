import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { format, differenceInDays } from "date-fns"
import { toast } from "sonner"
import {
  ArrowLeft,
  Calendar,
  FileCheck,
  Mail,
  TrendingUp,
  AlertTriangle,
  Clock,
} from "lucide-react"
import CountUp from "@/lib/count-up"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { events, members } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"
import {
  matchesFranchise,
  useFranchiseViewStore,
} from "@/stores/franchise-view-store"
import { useNotificationStore } from "@/stores/notification-store"

const BUCKETS = [30, 60, 90] as const
type BucketDays = (typeof BUCKETS)[number]

export default function RenewalsPage() {
  const { t } = useTranslation("finance")
  const { t: tc } = useTranslation()
  const now = new Date()
  const franchiseView = useFranchiseViewStore((s) => s.selected)
  const pushNotification = useNotificationStore((s) => s.push)

  const scoped = useMemo(
    () => members.filter((m) => matchesFranchise(m, franchiseView)),
    [franchiseView],
  )

  const buckets = useMemo(() => {
    const result: Record<BucketDays, typeof scoped> = { 30: [], 60: [], 90: [] }
    for (const m of scoped) {
      if (m.status !== "active") continue
      const days = differenceInDays(m.renewalDate, now)
      if (days < 0) continue
      if (days <= 30) result[30].push(m)
      else if (days <= 60) result[60].push(m)
      else if (days <= 90) result[90].push(m)
    }
    for (const k of BUCKETS) {
      result[k].sort((a, b) => a.renewalDate.getTime() - b.renewalDate.getTime())
    }
    return result
  }, [scoped, now])

  const atRisk = useMemo(() => {
    return scoped
      .filter((m) => m.status === "active" && m.activityRating < 2.5)
      .map((m) => {
        const daysSinceLastEvent = events
          .filter(
            (e) =>
              e.date < now &&
              e.registrations.some(
                (r) => r.memberId === m.id && r.status === "attended",
              ),
          )
          .map((e) => differenceInDays(now, e.date))
          .sort((a, b) => a - b)[0] ?? 999
        return { m, daysSinceLastEvent }
      })
      .sort((a, b) => b.daysSinceLastEvent - a.daysSinceLastEvent)
      .slice(0, 10)
  }, [scoped, now])

  const totalProjected = BUCKETS.reduce(
    (sum, b) =>
      sum + buckets[b].reduce((s, m) => s + TIER_CONFIG[m.tier].price, 0),
    0,
  )
  const atRiskValue = atRisk.reduce((s, { m }) => s + TIER_CONFIG[m.tier].price, 0)

  const sendReminder = (memberId: string, name: string) => {
    pushNotification({
      kind: "member_renewal",
      title: t("renewals.reminderSent"),
      description: t("renewals.reminderSentDesc", { name }),
      href: `/members/${memberId}`,
    })
    toast.success(t("renewals.reminderSent"))
  }

  const draftInvoice = (memberId: string, name: string) => {
    pushNotification({
      kind: "invoice_paid",
      title: t("renewals.draftCreated"),
      description: t("renewals.draftCreatedDesc", { name }),
      href: `/members/${memberId}`,
    })
    toast.info(t("renewals.draftCreated"))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" render={<Link to="/finance" />}>
          <ArrowLeft className="mr-2 size-4" />
          {tc("common.back")}
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">{t("renewals.title")}</h1>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("renewals.totalProjected")}
            </CardTitle>
            <TrendingUp className="size-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              €<CountUp end={totalProjected} duration={1} separator="," />
            </p>
            <p className="text-xs text-muted-foreground">{t("renewals.next90")}</p>
          </CardContent>
        </Card>
        {BUCKETS.map((b) => {
          const list = buckets[b]
          const amount = list.reduce((s, m) => s + TIER_CONFIG[m.tier].price, 0)
          return (
            <Card key={b}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("renewals.inDays", { days: b })}
                </CardTitle>
                <Calendar className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {list.length}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    · €{amount}
                  </span>
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Bucket details */}
      <div className="grid gap-6 lg:grid-cols-3">
        {BUCKETS.map((b) => {
          const list = buckets[b]
          return (
            <Card key={b}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="size-4" />
                  {t("renewals.inDays", { days: b })}
                  <Badge variant="outline">{list.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {list.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{tc("common.noData")}</p>
                ) : (
                  list.slice(0, 8).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-md border p-2"
                    >
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/members/${m.id}`}
                          className="truncate text-sm font-medium hover:underline"
                        >
                          {m.firstName} {m.lastName}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {format(m.renewalDate, "dd.MM.yyyy")} · €{TIER_CONFIG[m.tier].price}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="xs"
                          variant="outline"
                          title={t("renewals.sendReminder")}
                          onClick={() =>
                            sendReminder(m.id, `${m.firstName} ${m.lastName}`)
                          }
                        >
                          <Mail className="size-3" />
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          title={t("renewals.draftInvoice")}
                          onClick={() =>
                            draftInvoice(m.id, `${m.firstName} ${m.lastName}`)
                          }
                        >
                          <FileCheck className="size-3" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* At-risk */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-600" />
            {t("renewals.atRisk")}
            <Badge variant="outline">€{atRiskValue}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {atRisk.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("renewals.noRisk")}</p>
          ) : (
            <div className="space-y-2">
              {atRisk.map(({ m, daysSinceLastEvent }) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-md border border-amber-300 bg-amber-50 p-3 dark:border-amber-900/40 dark:bg-amber-950/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {m.firstName[0]}
                      {m.lastName[0]}
                    </div>
                    <div>
                      <Link
                        to={`/members/${m.id}`}
                        className="text-sm font-medium hover:underline"
                      >
                        {m.firstName} {m.lastName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {t("renewals.riskReason", {
                          rating: m.activityRating.toFixed(1),
                          days: daysSinceLastEvent,
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={TIER_CONFIG[m.tier].badgeClass}>
                      {tc(`tier.${m.tier}`)}
                    </Badge>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        sendReminder(m.id, `${m.firstName} ${m.lastName}`)
                      }
                    >
                      <Mail className="size-3" />
                      {t("renewals.sendReminder")}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
