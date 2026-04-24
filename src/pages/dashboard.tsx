import { useTranslation } from "react-i18next"
import { Users, Target, Wallet, CalendarDays, TrendingUp, Percent } from "lucide-react"
import CountUp from "@/lib/count-up"
import { format } from "date-fns"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RevenueChart } from "@/components/charts/revenue-chart"
import { FunnelChart } from "@/components/charts/funnel-chart"
import { MembershipChart } from "@/components/charts/membership-chart"
import { EventCard } from "@/components/events/event-card"
import { stats } from "@/data"

const KPI_CARDS = [
  { key: "totalMembers", icon: Users, value: stats.totalMembers, prefix: "", suffix: "" },
  { key: "activeLeads", icon: Target, value: stats.activeLeads, prefix: "", suffix: "" },
  { key: "revenueMTD", icon: Wallet, value: stats.revenueMTD, prefix: "€", suffix: "" },
  { key: "upcomingEvents", icon: CalendarDays, value: stats.upcomingEvents, prefix: "", suffix: "" },
  { key: "conversionRate", icon: TrendingUp, value: stats.conversionRate, prefix: "", suffix: "%" },
  { key: "avgOccupancy", icon: Percent, value: stats.avgOccupancy, prefix: "", suffix: "%" },
] as const

export default function DashboardPage() {
  const { t } = useTranslation("dashboard")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {KPI_CARDS.map(({ key, icon: Icon, value, prefix, suffix }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t(`kpi.${key}`)}
              </CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {prefix}
                <CountUp end={value} duration={1.5} decimals={suffix === "%" ? 1 : 0} separator="," />
                {suffix}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChart />
        <MembershipChart />
      </div>

      {/* Funnel */}
      <FunnelChart />

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>{t("activity.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentActivity.map((item) => (
                <div key={item.id} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 size-2 rounded-full bg-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate">{item.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(item.timestamp, "dd MMM yyyy, HH:mm")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle>{t("upcoming.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats.upcomingEventsList.map((event) => (
              <EventCard key={event.id} event={event} compact />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
