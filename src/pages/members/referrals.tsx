import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { Users, Trophy, Gift, Star, Network } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ReferralGraph } from "@/components/members/referral-graph"
import { members } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"
import {
  matchesFranchise,
  useFranchiseViewStore,
} from "@/stores/franchise-view-store"
import { cn } from "@/lib/utils"

export default function ReferralsPage() {
  const { t } = useTranslation("members")
  const { t: tc } = useTranslation()
  const franchiseView = useFranchiseViewStore((s) => s.selected)

  const scoped = useMemo(
    () => members.filter((m) => matchesFranchise(m, franchiseView)),
    [franchiseView],
  )

  const byReferrals = useMemo(() => {
    return scoped
      .map((m) => ({
        member: m,
        referrals: members.filter((x) => x.referredById === m.id).length,
      }))
      .sort((a, b) => b.referrals - a.referrals)
  }, [scoped])

  const topReferrers = byReferrals.filter((x) => x.referrals > 0).slice(0, 20)
  const [selectedId, setSelectedId] = useState<string>(
    topReferrers[0]?.member.id ?? members[0]?.id ?? "",
  )

  const totalReferralRelationships = scoped.filter((m) => m.referredById).length
  const percentOrganic = scoped.length
    ? (totalReferralRelationships / scoped.length) * 100
    : 0

  const selectedMember = members.find((m) => m.id === selectedId)
  const selectedRefs = selectedMember
    ? members.filter((m) => m.referredById === selectedMember.id)
    : []
  const selectedReferralIncome = selectedRefs.length * 50
  const selectedBonusMonths = Math.floor(selectedRefs.length / 3)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("referrals.title")}</h1>
        <p className="text-muted-foreground">{t("referrals.subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("referrals.totalReferred")}
            </CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalReferralRelationships}</p>
            <p className="text-xs text-muted-foreground">
              {percentOrganic.toFixed(0)}% {t("referrals.ofMembers")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("referrals.activeReferrers")}
            </CardTitle>
            <Trophy className="size-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {byReferrals.filter((x) => x.referrals > 0).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("referrals.totalIncome")}
            </CardTitle>
            <Gift className="size-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">€{totalReferralRelationships * 50}</p>
            <p className="text-xs text-muted-foreground">{t("referrals.cashbackModel")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("referrals.freeMonthsAwarded")}
            </CardTitle>
            <Star className="size-4 text-violet-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {byReferrals.reduce((s, x) => s + Math.floor(x.referrals / 3), 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="size-4 text-amber-600" />
              {t("referrals.leaderboard")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="max-h-[480px]">
              <div className="space-y-1 p-3">
                {topReferrers.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">
                    {t("referrals.noneYet")}
                  </p>
                ) : (
                  topReferrers.map(({ member, referrals }, i) => {
                    const isSelected = member.id === selectedId
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => setSelectedId(member.id)}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-md border p-2 text-left transition-colors",
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "hover:bg-muted/50",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-6 items-center justify-center rounded-full text-[10px] font-bold",
                            i === 0
                              ? "bg-amber-500 text-white"
                              : i === 1
                                ? "bg-zinc-400 text-white"
                                : i === 2
                                  ? "bg-orange-700 text-white"
                                  : "bg-muted text-muted-foreground",
                          )}
                        >
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {member.firstName} {member.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {member.city}
                          </p>
                        </div>
                        <Badge className={TIER_CONFIG[member.tier].badgeClass}>
                          {referrals}
                        </Badge>
                      </button>
                    )
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Graph + details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="size-4" />
              {selectedMember
                ? t("referrals.networkOf", {
                    name: `${selectedMember.firstName} ${selectedMember.lastName}`,
                  })
                : t("referrals.title")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedMember && (
              <>
                <div className="grid gap-3 sm:grid-cols-4 mb-4">
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-xs text-muted-foreground">
                      {t("referrals.referralsCount")}
                    </p>
                    <p className="text-xl font-bold">{selectedRefs.length}</p>
                  </div>
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-xs text-muted-foreground">
                      {t("referrals.income")}
                    </p>
                    <p className="text-xl font-bold">€{selectedReferralIncome}</p>
                  </div>
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-xs text-muted-foreground">
                      {t("referrals.freeMonths")}
                    </p>
                    <p className="text-xl font-bold">{selectedBonusMonths}</p>
                  </div>
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-xs text-muted-foreground">{tc(`tier.${selectedMember.tier}`)}</p>
                    <Badge className={`mt-1 ${TIER_CONFIG[selectedMember.tier].badgeClass}`}>
                      {tc(`tier.${selectedMember.tier}`)}
                    </Badge>
                  </div>
                </div>
                <ReferralGraph rootId={selectedId} onSelect={setSelectedId} />
                <div className="mt-3 flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    render={<Link to={`/members/${selectedMember.id}`} />}
                  >
                    {t("referrals.openMember")}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
