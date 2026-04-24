import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { format } from "date-fns"
import CountUp from "@/lib/count-up"
import { Wallet, AlertTriangle, CheckCircle2, Users, ArrowRight, TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { invoices, payments, members, stats } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"

export default function FinanceDashboardPage() {
  const { t } = useTranslation("finance")
  const { t: tc } = useTranslation()

  const now = new Date("2026-04-24")
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0)
  const outstanding = invoices.filter((i) => i.status === "sent" || i.status === "overdue").reduce((s, i) => s + i.amount, 0)
  const paidThisMonth = payments.filter((p) => p.date >= startOfMonth).reduce((s, p) => s + p.amount, 0)
  const membershipRevenue = payments.filter((p) => p.type === "membership").reduce((s, p) => s + p.amount, 0)

  // Renewals coming up (next 60 days)
  const upcomingRenewals = members
    .filter((m) => m.status === "active" && m.renewalDate > now && m.renewalDate < new Date(now.getTime() + 60 * 86400000))
    .sort((a, b) => a.renewalDate.getTime() - b.renewalDate.getTime())
    .slice(0, 10)

  const kpis = [
    { key: "totalRevenue", icon: Wallet, value: totalRevenue },
    { key: "outstanding", icon: AlertTriangle, value: outstanding },
    { key: "paidThisMonth", icon: CheckCircle2, value: paidThisMonth },
    { key: "membershipRevenue", icon: Users, value: membershipRevenue },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link to="/finance/renewals" />}>
            <TrendingUp className="size-4" />
            {t("renewals.navTitle")}
          </Button>
          <Button variant="outline" render={<Link to="/finance/invoices" />}>
            {t("invoices")} <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ key, icon: Icon, value }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t(`kpi.${key}`)}</CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">€<CountUp end={value} duration={1.5} separator="," /></p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader><CardTitle>{t("chart.revenue")}</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip />
              <Legend />
              <Bar dataKey="munich" name="München" fill="var(--chart-1)" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="augsburg" name="Augsburg" fill="var(--chart-2)" radius={[4, 4, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Renewals */}
      <Card>
        <CardHeader><CardTitle>{t("renewals.title")}</CardTitle></CardHeader>
        <CardContent>
          {upcomingRenewals.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tc("common.noData")}</p>
          ) : (
            <div className="space-y-2">
              {upcomingRenewals.map((m) => (
                <Link key={m.id} to={`/members/${m.id}`} className="block">
                  <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                        {m.firstName[0]}{m.lastName[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{m.firstName} {m.lastName}</p>
                        <p className="text-xs text-muted-foreground">{m.company ?? m.city}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={TIER_CONFIG[m.tier].badgeClass}>{tc(`tier.${m.tier}`)}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">{format(m.renewalDate, "dd.MM.yyyy")}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
