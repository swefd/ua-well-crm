import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { CalendarDays, LayoutGrid, Shield } from "lucide-react"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay } from "date-fns"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EventCard } from "@/components/events/event-card"
import { events } from "@/data"
import { EVENT_TYPE_CONFIG } from "@/lib/event-types"
import {
  matchesFranchise,
  useFranchiseViewStore,
} from "@/stores/franchise-view-store"
import {
  mergeEventRegistrations,
  useRegistrationStore,
} from "@/stores/registration-store"
import type { EventType } from "@/types"

const EVENT_TYPES: EventType[] = ["networking", "workshop", "masterclass", "mastermind", "sports", "online", "meetup"]

export default function EventsListPage() {
  const { t } = useTranslation("events")
  const { t: tc } = useTranslation()
  const [view, setView] = useState<"list" | "calendar">("list")
  const [timeFilter, setTimeFilter] = useState<"upcoming" | "past">("upcoming")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [cityFilter, setCityFilter] = useState<string>("all")
  const [calMonth, setCalMonth] = useState(new Date("2026-05-01"))

  const now = new Date("2026-04-24")
  const franchiseView = useFranchiseViewStore((s) => s.selected)
  const added = useRegistrationStore((s) => s.added)
  const statusOverrides = useRegistrationStore((s) => s.statusOverrides)

  const pendingCount = useMemo(() => {
    let count = 0
    for (const ev of events) {
      if (!matchesFranchise(ev, franchiseView)) continue
      const merged = mergeEventRegistrations(ev, added, statusOverrides)
      count += merged.filter((r) => r.status === "pending").length
    }
    return count
  }, [franchiseView, added, statusOverrides])

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (!matchesFranchise(e, franchiseView)) return false
      if (timeFilter === "upcoming" && e.date <= now) return false
      if (timeFilter === "past" && e.date > now) return false
      if (typeFilter !== "all" && e.type !== typeFilter) return false
      if (cityFilter !== "all" && e.city !== cityFilter) return false
      return true
    })
  }, [timeFilter, typeFilter, cityFilter, franchiseView, now])

  // Calendar helpers
  const monthStart = startOfMonth(calMonth)
  const monthEnd = endOfMonth(calMonth)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPad = getDay(monthStart) === 0 ? 6 : getDay(monthStart) - 1

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" render={<Link to="/events/moderation" />}>
            <Shield className="size-4" />
            {t("moderation.navTitle")}
            {pendingCount > 0 && (
              <span className="ml-1 rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </Button>
          <Button variant={view === "list" ? "default" : "outline"} size="sm" onClick={() => setView("list")}>
            <LayoutGrid className="size-4 mr-1" /> {t("list")}
          </Button>
          <Button variant={view === "calendar" ? "default" : "outline"} size="sm" onClick={() => setView("calendar")}>
            <CalendarDays className="size-4 mr-1" /> {t("calendar")}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-1">
          <Button variant={timeFilter === "upcoming" ? "default" : "outline"} size="sm" onClick={() => setTimeFilter("upcoming")}>{t("upcoming")}</Button>
          <Button variant={timeFilter === "past" ? "default" : "outline"} size="sm" onClick={() => setTimeFilter("past")}>{t("past")}</Button>
        </div>
        <Select value={typeFilter} onValueChange={(v) => v && setTypeFilter(v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder={t("filter.type")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            {EVENT_TYPES.map((tp) => (
              <SelectItem key={tp} value={tp}>{t(`type.${tp}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={cityFilter} onValueChange={(v) => v && setCityFilter(v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder={t("filter.city")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            <SelectItem value="München">München</SelectItem>
            <SelectItem value="Augsburg">Augsburg</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {view === "list" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <p className="col-span-full text-center py-12 text-muted-foreground">{tc("common.noData")}</p>
          ) : (
            filtered.map((event) => <EventCard key={event.id} event={event} />)
          )}
        </div>
      ) : (
        <Card className="p-4">
          <div className="mb-4 flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1))}>
              ←
            </Button>
            <h2 className="text-lg font-semibold">{format(calMonth, "MMMM yyyy")}</h2>
            <Button variant="outline" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1))}>
              →
            </Button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
            ))}
            {Array.from({ length: startPad }).map((_, i) => (
              <div key={`pad-${i}`} />
            ))}
            {daysInMonth.map((day) => {
              const dayEvents = events.filter((e) => isSameDay(e.date, day))
              return (
                <div key={day.toISOString()} className="min-h-20 rounded-md border p-1">
                  <p className="text-xs font-medium">{format(day, "d")}</p>
                  <div className="mt-1 space-y-0.5">
                    {dayEvents.slice(0, 2).map((e) => {
                      const cfg = EVENT_TYPE_CONFIG[e.type]
                      return (
                        <div key={e.id} className="flex items-center gap-1 rounded px-1 py-0.5 text-[10px] truncate" style={{ backgroundColor: `${cfg.color}20`, color: cfg.color }}>
                          {e.name}
                        </div>
                      )
                    })}
                    {dayEvents.length > 2 && (
                      <p className="text-[10px] text-muted-foreground">+{dayEvents.length - 2}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
