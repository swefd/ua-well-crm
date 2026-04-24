import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { differenceInDays, format } from "date-fns"
import {
  Wallet,
  Gift,
  Users,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Euro,
  Ticket,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { invoices, payments, members } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"
import {
  getEffectivePaidAt,
  getEffectiveStatus,
} from "@/lib/invoice-helpers"
import { useInvoiceStore } from "@/stores/invoice-store"
import { cn } from "@/lib/utils"
import type { Member } from "@/types"

interface Props {
  member: Member
}

export function MemberFinanceCard({ member }: Props) {
  const { t } = useTranslation("members")
  const { t: tc } = useTranslation()
  const statusOverrides = useInvoiceStore((s) => s.statusOverrides)
  const paidAtOverrides = useInvoiceStore((s) => s.paidAtOverrides)

  const tierCfg = TIER_CONFIG[member.tier]
  const today = new Date()
  const daysToRenewal = differenceInDays(member.renewalDate, today)

  const memberInvoices = useMemo(() => {
    return invoices
      .filter((inv) => inv.memberId === member.id)
      .map((inv) => ({
        ...inv,
        status: getEffectiveStatus(inv, statusOverrides),
        paidAt: getEffectivePaidAt(inv, paidAtOverrides),
      }))
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
  }, [member.id, statusOverrides, paidAtOverrides])

  const schedule = useMemo(() => {
    return memberInvoices.map((inv) => {
      const isPast = inv.dueDate.getTime() < today.getTime()
      const dot: "paid" | "overdue" | "due" | "upcoming" =
        inv.status === "paid"
          ? "paid"
          : inv.status === "overdue" || (isPast && inv.status !== "cancelled")
            ? "overdue"
            : isPast
              ? "due"
              : "upcoming"
      return { inv, dot }
    })
  }, [memberInvoices, today])

  const totalPaid = useMemo(
    () =>
      payments
        .filter((p) => p.memberId === member.id)
        .reduce((s, p) => s + p.amount, 0),
    [member.id],
  )
  const outstanding = memberInvoices
    .filter((inv) => inv.status === "sent" || inv.status === "overdue")
    .reduce((s, inv) => s + inv.amount, 0)

  const referrals = members.filter((m) => m.referredById === member.id)
  const referralIncome = referrals.length * 50 // €50 cashback per referral (mock)
  const freeMonthsEarned = Math.floor(referrals.length / 3) // 3 referrals = 1 free month

  const extraPayments = payments.filter(
    (p) => p.memberId === member.id && p.type !== "membership",
  )
  const bonusMonthsTotal = freeMonthsEarned

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="size-4" />
          {t("finance.title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Tier summary + renewal clock */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">{t("finance.currentTier")}</p>
            <div className="mt-1 flex items-center gap-2">
              <Badge className={tierCfg.badgeClass}>{tc(`tier.${member.tier}`)}</Badge>
              <span className="text-lg font-bold">€{tierCfg.price}</span>
              <span className="text-xs text-muted-foreground">/ {t("finance.year")}</span>
            </div>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">{t("finance.memberSince")}</p>
            <p className="mt-1 text-sm font-medium">{format(member.joinDate, "dd MMM yyyy")}</p>
          </div>
          <div
            className={cn(
              "rounded-lg border p-3",
              daysToRenewal < 0
                ? "border-rose-300 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/50"
                : daysToRenewal < 30
                  ? "border-amber-300 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/50"
                  : "",
            )}
          >
            <p className="text-xs text-muted-foreground">{t("finance.renewsOn")}</p>
            <p className="mt-1 text-sm font-medium">
              {format(member.renewalDate, "dd MMM yyyy")}
            </p>
            <p className="text-xs text-muted-foreground">
              {daysToRenewal < 0
                ? t("finance.expiredAgo", { days: -daysToRenewal })
                : t("finance.renewsIn", { days: daysToRenewal })}
            </p>
          </div>
        </div>

        {/* Payment schedule timeline */}
        <div>
          <p className="mb-2 text-sm font-medium">{t("finance.schedule")}</p>
          {schedule.length === 0 ? (
            <p className="text-xs text-muted-foreground">{tc("common.noData")}</p>
          ) : (
            <div className="space-y-1.5">
              {schedule.map(({ inv, dot }) => (
                <Link
                  key={inv.id}
                  to={`/finance/invoices/${inv.id}`}
                  className="flex items-center gap-3 rounded-md border p-2 hover:bg-muted/50 transition-colors"
                >
                  <div
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full",
                      dot === "paid"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : dot === "overdue"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {dot === "paid" ? (
                      <CheckCircle2 className="size-3.5" />
                    ) : dot === "overdue" ? (
                      <AlertTriangle className="size-3.5" />
                    ) : (
                      <Calendar className="size-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{inv.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {inv.number} · {format(inv.dueDate, "dd.MM.yyyy")}
                      {inv.paidAt && ` · ${t("finance.paidOn")} ${format(inv.paidAt, "dd.MM.yyyy")}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">€{inv.amount}</p>
                    <Badge variant="outline" className="text-[10px]">
                      {tc(`status.${inv.status}`)}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Bonus months */}
          <div className="rounded-lg border p-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Gift className="size-4 text-violet-600" />
              {t("finance.bonusMonths")}
            </div>
            <p className="mt-2 text-2xl font-bold">{bonusMonthsTotal}</p>
            <p className="text-xs text-muted-foreground">
              {t("finance.bonusMonthsDesc")}
            </p>
            {bonusMonthsTotal === 0 && (
              <div className="mt-2">
                <div className="mb-1 flex justify-between text-[10px] text-muted-foreground">
                  <span>{t("finance.nextBonusAt")}</span>
                  <span>
                    {referrals.length % 3}/3
                  </span>
                </div>
                <Progress value={((referrals.length % 3) / 3) * 100} className="h-1" />
              </div>
            )}
          </div>

          {/* Referrals */}
          <div className="rounded-lg border p-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Users className="size-4 text-blue-600" />
              {t("finance.referralProgram")}
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div>
                <p className="text-2xl font-bold">{referrals.length}</p>
                <p className="text-xs text-muted-foreground">
                  {t("finance.referrals")}
                </p>
              </div>
              <div className="h-8 border-l border-border" />
              <div>
                <p className="text-2xl font-bold">€{referralIncome}</p>
                <p className="text-xs text-muted-foreground">
                  {t("finance.referralIncome")}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1 rounded bg-muted px-2 py-1 font-mono text-[10px]">
              <Ticket className="size-3" />
              {member.referralCode}
            </div>
          </div>
        </div>

        {/* Extra purchases */}
        {extraPayments.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">{t("finance.extraPurchases")}</p>
            <div className="space-y-1.5">
              {extraPayments.slice(0, 6).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-md border p-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Euro className="size-3.5 text-muted-foreground" />
                    <span>{t(`finance.paymentType.${p.type}`)}</span>
                    <span className="text-xs text-muted-foreground">
                      · {format(p.date, "dd.MM.yyyy")}
                    </span>
                  </div>
                  <span className="font-bold">€{p.amount}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Totals */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">{t("finance.lifetimeSpend")}</p>
            <p className="text-xl font-bold">€{totalPaid}</p>
          </div>
          <div
            className={cn(
              "rounded-lg p-3",
              outstanding > 0
                ? "bg-rose-50 dark:bg-rose-950/40"
                : "bg-emerald-50 dark:bg-emerald-950/40",
            )}
          >
            <p className="text-xs text-muted-foreground">{t("finance.outstanding")}</p>
            <p
              className={cn(
                "text-xl font-bold",
                outstanding > 0
                  ? "text-rose-700 dark:text-rose-300"
                  : "text-emerald-700 dark:text-emerald-300",
              )}
            >
              €{outstanding}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
