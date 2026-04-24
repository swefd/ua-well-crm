import { useParams, Link } from "react-router"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { ArrowLeft, Target, TrendingUp, Wallet, Phone } from "lucide-react"
import CountUp from "@/lib/count-up"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { managers, leads, franchises, payments, members } from "@/data"
import { LEAD_STAGE_CLASS } from "@/lib/lead-status"

export default function ManagerDetailPage() {
  const { managerId } = useParams()
  const { t } = useTranslation("managers")
  const { t: tc } = useTranslation()
  const manager = managers.find((m) => m.id === managerId)

  if (!manager) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{tc("common.noData")}</p>
        <Button variant="outline" className="mt-4" render={<Link to="/managers" />}>
          <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
        </Button>
      </div>
    )
  }

  const franchise = franchises.find((f) => f.id === manager.franchiseId)
  const mgrLeads = leads.filter((l) => l.managerId === manager.id)
  const conversions = mgrLeads.filter((l) => l.stage === "sale").length
  const totalCalls = mgrLeads.reduce((s, l) => s + l.callHistory.length, 0)
  const revenue = payments
    .filter((p) => {
      const m = members.find((m) => m.id === p.memberId)
      return m?.franchiseId === manager.franchiseId
    })
    .reduce((s, p) => s + p.amount, 0) / (managers.filter((m) => m.franchiseId === manager.franchiseId).length || 1)

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link to="/managers" />}>
        <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
      </Button>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
          {manager.name.split(" ").map((n) => n[0]).join("")}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{manager.name}</h1>
          <div className="mt-1 flex gap-2">
            <Badge variant="outline">{t(`role.${manager.role}`)}</Badge>
            {franchise && (
              <Link to={`/franchises/${franchise.id}`}>
                <Badge variant="secondary">{franchise.city}</Badge>
              </Link>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{manager.email} · {manager.phone}</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Target className="size-4" />{t("detail.leadsManaged")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={mgrLeads.length} duration={1} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><TrendingUp className="size-4" />{t("detail.conversions")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={conversions} duration={1} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Phone className="size-4" />{t("table.calls")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={totalCalls} duration={1} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Wallet className="size-4" />{t("detail.revenue")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">€<CountUp end={Math.round(revenue)} duration={1} separator="," /></p></CardContent>
        </Card>
      </div>

      {/* Leads */}
      <Card>
        <CardHeader><CardTitle>{t("detail.leadsList")} ({mgrLeads.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {mgrLeads.slice(0, 15).map((lead) => (
              <Link key={lead.id} to={`/leads/${lead.id}`} className="block">
                <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium">{lead.firstName} {lead.lastName}</p>
                    <p className="text-xs text-muted-foreground">{lead.city} · {format(lead.createdAt, "dd.MM.yyyy")}</p>
                  </div>
                  <Badge className={LEAD_STAGE_CLASS[lead.stage]}>{tc(`stage.${lead.stage}`)}</Badge>
                </div>
              </Link>
            ))}
            {mgrLeads.length > 15 && (
              <p className="text-sm text-center text-muted-foreground py-2">
                +{mgrLeads.length - 15} more leads
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
