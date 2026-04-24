import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { Star, Users, CalendarCheck, MessageSquare, RefreshCw, RotateCcw } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { events, members } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"
import {
  DEFAULT_WEIGHTS,
  computeRating,
  normalizeWeights,
  useActivityWeightsStore,
  type ActivityWeights,
} from "@/stores/activity-weights-store"
import { cn } from "@/lib/utils"

const DIMS: Array<{
  key: keyof ActivityWeights
  icon: LucideIcon
  color: string
  labelKey: string
  descKey: string
}> = [
  {
    key: "eventsAttended",
    icon: CalendarCheck,
    color: "text-blue-600",
    labelKey: "activity.events",
    descKey: "activity.eventsDesc",
  },
  {
    key: "referrals",
    icon: Users,
    color: "text-emerald-600",
    labelKey: "activity.referrals",
    descKey: "activity.referralsDesc",
  },
  {
    key: "feedback",
    icon: MessageSquare,
    color: "text-violet-600",
    labelKey: "activity.feedback",
    descKey: "activity.feedbackDesc",
  },
  {
    key: "renewals",
    icon: RefreshCw,
    color: "text-amber-600",
    labelKey: "activity.renewals",
    descKey: "activity.renewalsDesc",
  },
]

export default function ActivityRatingSettingsPage() {
  const { t } = useTranslation("members")
  const { t: tc } = useTranslation()
  const weights = useActivityWeightsStore((s) => s.weights)
  const setWeight = useActivityWeightsStore((s) => s.setWeight)
  const reset = useActivityWeightsStore((s) => s.reset)

  const [sort, setSort] = useState<"new" | "old" | "delta">("new")

  const normalized = useMemo(() => normalizeWeights(weights), [weights])
  const defaultNormalized = useMemo(() => normalizeWeights(DEFAULT_WEIGHTS), [])

  const ranked = useMemo(() => {
    return members
      .map((m) => {
        const yearsActive = m.status === "active" ? 1 : 0
        const renewalsCount = yearsActive
        const metrics = {
          events: m.eventsAttended,
          referrals: members.filter((x) => x.referredById === m.id).length,
          feedbackAvg: m.activityRating, // as proxy for now; feedback store could override later
          renewals: renewalsCount,
        }
        const newRating = computeRating(metrics, weights)
        const oldRating = m.activityRating
        return { member: m, newRating, oldRating, delta: newRating - oldRating }
      })
      .sort((a, b) => {
        if (sort === "new") return b.newRating - a.newRating
        if (sort === "old") return b.oldRating - a.oldRating
        return Math.abs(b.delta) - Math.abs(a.delta)
      })
      .slice(0, 30)
  }, [weights, sort])
  void events

  const totalUnnormalized =
    weights.eventsAttended + weights.referrals + weights.feedback + weights.renewals

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("activity.title")}</h1>
          <p className="text-muted-foreground">{t("activity.subtitle")}</p>
        </div>
        <Button variant="outline" size="sm" onClick={reset}>
          <RotateCcw className="size-3.5" />
          {t("activity.resetDefaults")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Weight sliders */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="size-4 text-amber-500" />
              {t("activity.weightsTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {DIMS.map(({ key, icon: Icon, color, labelKey, descKey }) => {
              const raw = weights[key]
              const norm = normalized[key]
              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={cn("size-4", color)} />
                      <div>
                        <p className="text-sm font-medium">{t(labelKey)}</p>
                        <p className="text-xs text-muted-foreground">{t(descKey)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{Math.round(norm * 100)}%</p>
                      <p className="text-[10px] text-muted-foreground">
                        {t("activity.defaultPct", {
                          pct: Math.round(defaultNormalized[key] * 100),
                        })}
                      </p>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={raw}
                    onChange={(e) => setWeight(key, Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
              )
            })}
            {totalUnnormalized === 0 && (
              <p className="text-xs text-rose-600">{t("activity.totalZero")}</p>
            )}
            <div className="rounded-md border border-dashed p-2 text-xs text-muted-foreground">
              {t("activity.formulaHint")}
            </div>
          </CardContent>
        </Card>

        {/* Live preview */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("activity.previewTitle")}</CardTitle>
            <div className="flex gap-1">
              <Button
                size="xs"
                variant={sort === "new" ? "default" : "outline"}
                onClick={() => setSort("new")}
              >
                {t("activity.sortNew")}
              </Button>
              <Button
                size="xs"
                variant={sort === "old" ? "default" : "outline"}
                onClick={() => setSort("old")}
              >
                {t("activity.sortOld")}
              </Button>
              <Button
                size="xs"
                variant={sort === "delta" ? "default" : "outline"}
                onClick={() => setSort("delta")}
              >
                {t("activity.sortDelta")}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {ranked.map(({ member, newRating, oldRating, delta }) => (
                <Link
                  key={member.id}
                  to={`/members/${member.id}`}
                  className="flex items-center gap-3 rounded-md border p-2 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0">
                    {member.firstName[0]}
                    {member.lastName[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("activity.events")}: {member.eventsAttended}
                    </p>
                  </div>
                  <Badge className={TIER_CONFIG[member.tier].badgeClass}>
                    {tc(`tier.${member.tier}`)}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-xs text-muted-foreground">
                      {oldRating.toFixed(1)}
                    </div>
                    <span
                      className={cn(
                        "text-xs font-bold",
                        delta > 0.1
                          ? "text-emerald-600"
                          : delta < -0.1
                            ? "text-rose-600"
                            : "text-muted-foreground",
                      )}
                    >
                      →
                    </span>
                    <div className="flex items-center gap-0.5 text-sm font-bold">
                      <Star className="size-3.5 fill-amber-500 text-amber-500" />
                      {newRating.toFixed(1)}
                    </div>
                    {Math.abs(delta) > 0.1 && (
                      <span
                        className={cn(
                          "text-xs font-medium",
                          delta > 0 ? "text-emerald-600" : "text-rose-600",
                        )}
                      >
                        {delta > 0 ? "+" : ""}
                        {delta.toFixed(1)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
