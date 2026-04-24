import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"
import { List, Kanban, Phone, Clock, ChevronRight } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { leads, managers } from "@/data"
import { ALL_LEAD_STAGES, LEAD_STAGE_CLASS, LEAD_SOURCE_CLASS } from "@/lib/lead-status"
import { getEffectiveStage, getManagerProductivityToday } from "@/lib/lead-helpers"
import { cn } from "@/lib/utils"
import {
  matchesFranchise,
  useFranchiseViewStore,
} from "@/stores/franchise-view-store"
import { useLeadMutationsStore } from "@/stores/lead-mutations-store"
import { useNotificationStore } from "@/stores/notification-store"
import type { Lead, LeadStage } from "@/types"

export default function LeadsKanbanPage() {
  const { t } = useTranslation("leads")
  const { t: tc } = useTranslation()
  const navigate = useNavigate()

  const franchiseView = useFranchiseViewStore((s) => s.selected)
  const stageOverrides = useLeadMutationsStore((s) => s.stageOverrides)
  const stageChangedAt = useLeadMutationsStore((s) => s.stageChangedAt)
  const setStage = useLeadMutationsStore((s) => s.setStage)
  const addedCalls = useLeadMutationsStore((s) => s.addedCalls)
  const pushNotification = useNotificationStore((s) => s.push)

  const [managerFilter, setManagerFilter] = useState<string>("all")
  const [dragOverStage, setDragOverStage] = useState<LeadStage | null>(null)

  const visibleLeads = useMemo(
    () =>
      leads.filter(
        (l) =>
          matchesFranchise(l, franchiseView) &&
          (managerFilter === "all" || l.managerId === managerFilter),
      ),
    [franchiseView, managerFilter],
  )

  const grouped = useMemo(() => {
    const acc = {} as Record<LeadStage, Lead[]>
    for (const s of ALL_LEAD_STAGES) acc[s] = []
    for (const l of visibleLeads) {
      acc[getEffectiveStage(l, stageOverrides)].push(l)
    }
    return acc
  }, [visibleLeads, stageOverrides])

  const productivity = useMemo(() => {
    const mgrs = managerFilter === "all" ? managers : managers.filter((m) => m.id === managerFilter)
    return mgrs
      .filter((m) => m.role !== "owner")
      .map((m) => ({
        manager: m,
        stats: getManagerProductivityToday(
          leads,
          addedCalls,
          stageChangedAt,
          stageOverrides,
          m.id,
        ),
      }))
  }, [managerFilter, addedCalls, stageChangedAt, stageOverrides])

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData("text/plain", leadId)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent, stage: LeadStage) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDragOverStage(stage)
  }

  const handleDragLeave = () => setDragOverStage(null)

  const handleDrop = (e: React.DragEvent, stage: LeadStage) => {
    e.preventDefault()
    setDragOverStage(null)
    const leadId = e.dataTransfer.getData("text/plain")
    if (!leadId) return
    const lead = leads.find((l) => l.id === leadId)
    if (!lead) return
    const current = getEffectiveStage(lead, stageOverrides)
    if (current === stage) return
    setStage(leadId, stage)
    pushNotification({
      kind: "lead_moved",
      title: t("kanban.moved"),
      description: t("kanban.movedDesc", {
        name: `${lead.firstName} ${lead.lastName}`,
        from: tc(`stage.${current}`),
        to: tc(`stage.${stage}`),
      }),
      href: `/leads/${leadId}`,
    })
    toast.success(t("kanban.moved"))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Select
            value={managerFilter}
            onValueChange={(v) => typeof v === "string" && setManagerFilter(v)}
          >
            <SelectTrigger size="sm" className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tc("common.all")} — {t("kanban.allManagers")}</SelectItem>
              {managers
                .filter((m) => m.role !== "owner")
                .map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" render={<Link to="/leads" />}>
            <List className="size-4" /> {t("list")}
          </Button>
          <Button variant="default" size="sm">
            <Kanban className="size-4 mr-1" /> {t("kanban")}
          </Button>
        </div>
      </div>

      {/* Manager productivity HUD */}
      <Card>
        <CardContent className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="size-4 text-muted-foreground" />
            <p className="text-sm font-medium">{t("kanban.todayHud")}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {productivity.map(({ manager, stats }) => (
              <div
                key={manager.id}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <div>
                  <p className="text-sm font-medium truncate">{manager.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("kanban.hud", {
                      calls: stats.calls,
                      avg: stats.avgDurationMin.toFixed(1),
                      invites: stats.invitesToday,
                      closes: stats.closesToday,
                    })}
                  </p>
                </div>
                <Phone className="size-3.5 text-muted-foreground" />
              </div>
            ))}
            {productivity.length === 0 && (
              <p className="text-xs text-muted-foreground col-span-4">
                {tc("common.noData")}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <ScrollArea className="w-full">
        <div
          className="flex gap-4 pb-4"
          style={{ minWidth: `${ALL_LEAD_STAGES.length * 260}px` }}
        >
          {ALL_LEAD_STAGES.map((stage, idx) => {
            const bucket = grouped[stage]
            const isDragOver = dragOverStage === stage
            return (
              <div
                key={stage}
                className={cn(
                  "w-60 shrink-0 rounded-lg p-2 transition-colors",
                  isDragOver && "bg-primary/10 ring-2 ring-primary/30",
                )}
                onDragOver={(e) => handleDragOver(e, stage)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, stage)}
              >
                <div className="mb-3 flex items-center justify-between">
                  <Badge className={LEAD_STAGE_CLASS[stage]}>{tc(`stage.${stage}`)}</Badge>
                  <span className="text-xs text-muted-foreground font-medium">
                    {bucket.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {bucket.slice(0, 15).map((lead) => (
                    <Card
                      key={lead.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead.id)}
                      className="p-3 cursor-grab hover:shadow-md transition-shadow active:cursor-grabbing select-none"
                      onClick={() => navigate(`/leads/${lead.id}`)}
                    >
                      <p className="text-sm font-medium truncate">
                        {lead.firstName} {lead.lastName}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 ${LEAD_SOURCE_CLASS[lead.source]}`}
                        >
                          {tc(`source.${lead.source}`)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{lead.city}</span>
                      </div>
                      {(lead.callHistory.length > 0 || (addedCalls[lead.id]?.length ?? 0) > 0) && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {t("detail.calls")}:{" "}
                          {lead.callHistory.length + (addedCalls[lead.id]?.length ?? 0)}
                        </p>
                      )}
                    </Card>
                  ))}
                  {bucket.length > 15 && (
                    <p className="text-xs text-center text-muted-foreground py-2">
                      +{bucket.length - 15} more
                    </p>
                  )}
                  {bucket.length === 0 && (
                    <div className="rounded-md border border-dashed border-muted-foreground/30 p-4 text-center text-xs text-muted-foreground">
                      {t("kanban.dropHere")}
                    </div>
                  )}
                </div>
                {idx < ALL_LEAD_STAGES.length - 1 && (
                  <ChevronRight className="absolute -right-3 top-1/2 hidden size-4 text-muted-foreground/40" />
                )}
              </div>
            )
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  )
}
