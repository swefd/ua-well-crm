import { useParams, Link } from "react-router"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { ArrowLeft, Star, Mail, Phone, MapPin, Building, Copy } from "lucide-react"
import CountUp from "@/lib/count-up"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MemberFinanceCard } from "@/components/members/member-finance-card"
import { members, invoices, payments, events } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"

export default function MemberDetailPage() {
  const { memberId } = useParams()
  const { t } = useTranslation("members")
  const { t: tc } = useTranslation()
  const member = members.find((m) => m.id === memberId)

  if (!member) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{tc("common.noData")}</p>
        <Button variant="outline" className="mt-4" render={<Link to="/members" />}>
          <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
        </Button>
      </div>
    )
  }

  const tierConfig = TIER_CONFIG[member.tier]
  const memberPayments = payments.filter((p) => p.memberId === member.id)
  const totalSpent = memberPayments.reduce((s, p) => s + p.amount, 0)
  const referrals = members.filter((m) => m.referredById === member.id)
  const referrer = member.referredById ? members.find((m) => m.id === member.referredById) : null
  const memberInvoices = invoices.filter((inv) => inv.memberId === member.id)
  const attendedEvents = events.filter((e) => e.registrations.some((r) => r.memberId === member.id && r.status === "attended"))

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link to="/members" />}>
        <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
      </Button>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
          {member.firstName[0]}{member.lastName[0]}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{member.firstName} {member.lastName}</h1>
          {member.company && (
            <p className="text-muted-foreground">{member.position} @ {member.company}</p>
          )}
          <div className="mt-2 flex gap-2">
            <Badge className={tierConfig.badgeClass}>{tc(`tier.${member.tier}`)}</Badge>
            <Badge variant={member.status === "active" ? "default" : "outline"}>
              {tc(`status.${member.status}`)}
            </Badge>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{t("detail.totalSpent")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">€<CountUp end={totalSpent} duration={1} separator="," /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{t("detail.eventsAttended")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={member.eventsAttended} duration={1} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{t("detail.referrals")}</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold"><CountUp end={referrals.length} duration={1} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{t("detail.rating")}</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-1">
              <Star className="size-5 fill-amber-500 text-amber-500" />
              <span className="text-2xl font-bold">{member.activityRating.toFixed(1)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Membership Info */}
        <Card>
          <CardHeader><CardTitle>{t("detail.membership")}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="size-4 text-muted-foreground" />
              <span>{member.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="size-4 text-muted-foreground" />
              <span>{member.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="size-4 text-muted-foreground" />
              <span>{member.city}</span>
            </div>
            {member.company && (
              <div className="flex items-center gap-3 text-sm">
                <Building className="size-4 text-muted-foreground" />
                <span>{member.company}</span>
              </div>
            )}
            <div className="mt-4 space-y-2 border-t pt-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t("detail.joinDate")}</span><span>{format(member.joinDate, "dd.MM.yyyy")}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t("detail.renewalDate")}</span><span>{format(member.renewalDate, "dd.MM.yyyy")}</span></div>
              <div className="flex justify-between text-sm items-center">
                <span className="text-muted-foreground">{t("detail.referralCode")}</span>
                <span className="flex items-center gap-1 font-mono text-xs bg-muted px-2 py-1 rounded">
                  {member.referralCode} <Copy className="size-3 text-muted-foreground" />
                </span>
              </div>
              {referrer && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("detail.referredBy")}</span>
                  <Link to={`/members/${referrer.id}`} className="hover:underline">{referrer.firstName} {referrer.lastName}</Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Payment History */}
        <Card>
          <CardHeader><CardTitle>{t("detail.paymentHistory")}</CardTitle></CardHeader>
          <CardContent>
            {memberInvoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">{tc("common.noData")}</p>
            ) : (
              <div className="space-y-3">
                {memberInvoices.slice(0, 10).map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="text-sm font-medium">{inv.description}</p>
                      <p className="text-xs text-muted-foreground">{inv.number} · {format(inv.issuedAt, "dd.MM.yyyy")}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">€{inv.amount}</p>
                      <Badge variant={inv.status === "paid" ? "default" : inv.status === "overdue" ? "destructive" : "outline"} className="text-[10px]">
                        {tc(`status.${inv.status}`)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Unified Finance Card */}
      <MemberFinanceCard member={member} />

      {/* Referral Stats */}
      {referrals.length > 0 && (
        <Card>
          <CardHeader><CardTitle>{t("detail.referralStats")}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {referrals.map((ref) => (
                <Link key={ref.id} to={`/members/${ref.id}`} className="block">
                  <div className="rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                    <p className="text-sm font-medium">{ref.firstName} {ref.lastName}</p>
                    <Badge className={`mt-1 ${TIER_CONFIG[ref.tier].badgeClass}`} >{tc(`tier.${ref.tier}`)}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Event History */}
      {attendedEvents.length > 0 && (
        <Card>
          <CardHeader><CardTitle>{t("detail.eventHistory")}</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {attendedEvents.slice(0, 8).map((evt) => (
                <Link key={evt.id} to={`/events/${evt.id}`} className="block">
                  <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{evt.name}</p>
                      <p className="text-xs text-muted-foreground">{format(evt.date, "dd MMM yyyy")} · {evt.city}</p>
                    </div>
                    <Badge variant="outline">{tc(`events:type.${evt.type}`)}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
