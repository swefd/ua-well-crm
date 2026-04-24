import { useParams, Link } from "react-router"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { ArrowLeft, Users, Target, Wallet, CalendarDays } from "lucide-react"
import CountUp from "@/lib/count-up"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { franchises, managers, members, leads, events, payments } from "@/data"

export default function FranchiseDetailPage() {
  const { franchiseId } = useParams()
  const { t } = useTranslation("franchises")
  const { t: tc } = useTranslation()
  const franchise = franchises.find((f) => f.id === franchiseId)

  if (!franchise) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{tc("common.noData")}</p>
        <Button variant="outline" className="mt-4" render={<Link to="/franchises" />}>
          <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
        </Button>
      </div>
    )
  }

  const frManagers = managers.filter((m) => m.franchiseId === franchise.id)
  const frMembers = members.filter((m) => m.franchiseId === franchise.id && m.status === "active")
  const frLeads = leads.filter((l) => l.franchiseId === franchise.id)
  const frEvents = events.filter((e) => e.franchiseId === franchise.id)
  const frRevenue = payments
    .filter((p) => {
      const m = members.find((m) => m.id === p.memberId)
      return m?.franchiseId === franchise.id
    })
    .reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link to="/franchises" />}>
        <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
      </Button>

      <div>
        <h1 className="text-2xl font-bold">{franchise.name}</h1>
        <p className="text-muted-foreground">{franchise.city}, {franchise.country}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Users className="size-4" />{t("card.members")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={frMembers.length} duration={1} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Target className="size-4" />{t("card.leads")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={frLeads.length} duration={1} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Wallet className="size-4" />{t("card.revenue")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">€<CountUp end={frRevenue} duration={1} separator="," /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><CalendarDays className="size-4" />{t("card.events")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={frEvents.length} duration={1} /></p></CardContent>
        </Card>
      </div>

      {/* Team */}
      <Card>
        <CardHeader><CardTitle>{t("detail.team")}</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {frManagers.map((mgr) => (
              <Link key={mgr.id} to={`/managers/${mgr.id}`}>
                <div className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                    {mgr.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="font-medium">{mgr.name}</p>
                    <Badge variant="outline" className="text-xs mt-0.5">
                      {tc(`managers:role.${mgr.role}`)}
                    </Badge>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader><CardTitle>{t("detail.activity")}</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {frEvents.slice(-5).reverse().map((evt) => (
              <Link key={evt.id} to={`/events/${evt.id}`} className="block">
                <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium">{evt.name}</p>
                    <p className="text-xs text-muted-foreground">{format(evt.date, "dd MMM yyyy")}</p>
                  </div>
                  <Badge variant="outline">{evt.registeredCount}/{evt.capacity}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
