import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { format } from "date-fns"
import CountUp from "@/lib/count-up"
import { Users, Target, Wallet, CalendarDays, MapPin } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { franchises, managers, members, leads, events, payments } from "@/data"

export default function FranchisesListPage() {
  const { t } = useTranslation("franchises")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {franchises.map((fr) => {
          const frMembers = members.filter((m) => m.franchiseId === fr.id && m.status === "active").length
          const frLeads = leads.filter((l) => l.franchiseId === fr.id && l.stage !== "sale").length
          const frEvents = events.filter((e) => e.franchiseId === fr.id).length
          const frRevenue = payments
            .filter((p) => {
              const m = members.find((m) => m.id === p.memberId)
              return m?.franchiseId === fr.id
            })
            .reduce((s, p) => s + p.amount, 0)
          const headManager = managers.find((m) => m.id === fr.headManagerId)

          return (
            <Link key={fr.id} to={`/franchises/${fr.id}`}>
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                      <MapPin className="size-6" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{fr.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{fr.city}, {fr.country}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Users className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("card.members")}</p>
                        <p className="text-lg font-bold"><CountUp end={frMembers} duration={1} /></p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("card.leads")}</p>
                        <p className="text-lg font-bold"><CountUp end={frLeads} duration={1} /></p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wallet className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("card.revenue")}</p>
                        <p className="text-lg font-bold">€<CountUp end={frRevenue} duration={1} separator="," /></p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDays className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("card.events")}</p>
                        <p className="text-lg font-bold"><CountUp end={frEvents} duration={1} /></p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t">
                    <p className="text-xs text-muted-foreground">{t("card.headManager")}</p>
                    <p className="text-sm font-medium">{headManager?.name ?? "—"}</p>
                    <p className="text-xs text-muted-foreground mt-1">{t("card.created")}: {format(fr.createdAt, "dd.MM.yyyy")}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
