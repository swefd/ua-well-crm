import { useMemo, useState } from "react"
import { useParams, Link } from "react-router"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { ArrowLeft, Phone, Mail, MapPin, Clock, PhoneCall } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { CallLogDialog } from "@/components/leads/call-log-dialog"
import { leads, managers } from "@/data"
import { LEAD_STAGE_CLASS, LEAD_SOURCE_CLASS, ALL_LEAD_STAGES } from "@/lib/lead-status"
import { getEffectiveCalls, getEffectiveStage } from "@/lib/lead-helpers"
import { useLeadMutationsStore } from "@/stores/lead-mutations-store"
import { useLeadNotesStore } from "@/stores/lead-store"
import { useNotificationStore } from "@/stores/notification-store"
import type { LeadStage } from "@/types"

const CALL_ICONS: Record<string, string> = {
  answered: "bg-emerald-500",
  no_answer: "bg-rose-500",
  callback: "bg-amber-500",
  not_interested: "bg-zinc-500",
}

export default function LeadDetailPage() {
  const { leadId } = useParams()
  const { t } = useTranslation("leads")
  const { t: tc } = useTranslation()
  const lead = leads.find((l) => l.id === leadId)
  const notes = useLeadNotesStore((s) => s.notes[leadId ?? ""] ?? "")
  const setNote = useLeadNotesStore((s) => s.setNote)
  const stageOverrides = useLeadMutationsStore((s) => s.stageOverrides)
  const setStage = useLeadMutationsStore((s) => s.setStage)
  const addedCalls = useLeadMutationsStore((s) => s.addedCalls)
  const pushNotification = useNotificationStore((s) => s.push)

  const [callOpen, setCallOpen] = useState(false)

  const effectiveStage = useMemo<LeadStage | undefined>(
    () => (lead ? getEffectiveStage(lead, stageOverrides) : undefined),
    [lead, stageOverrides],
  )
  const effectiveCalls = useMemo(
    () => (lead ? getEffectiveCalls(lead, addedCalls) : []),
    [lead, addedCalls],
  )

  if (!lead || !effectiveStage) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{tc("common.noData")}</p>
        <Button variant="outline" className="mt-4" render={<Link to="/leads" />}>
          <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
        </Button>
      </div>
    )
  }

  const manager = managers.find((m) => m.id === lead.managerId)
  const stageIndex = ALL_LEAD_STAGES.indexOf(effectiveStage)
  const daysInFunnel = Math.floor((lead.updatedAt.getTime() - lead.createdAt.getTime()) / 86400000)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" render={<Link to="/leads" />}>
          <ArrowLeft className="mr-2 size-4" />{tc("common.back")}
        </Button>
        <Button onClick={() => setCallOpen(true)}>
          <PhoneCall className="size-3.5" />
          {t("callLog.cta")}
        </Button>
      </div>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
          {lead.firstName[0]}{lead.lastName[0]}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{lead.firstName} {lead.lastName}</h1>
          <div className="mt-1 flex gap-2 items-center">
            <Badge className={LEAD_SOURCE_CLASS[lead.source]}>{tc(`source.${lead.source}`)}</Badge>
            <Select
              value={effectiveStage}
              onValueChange={(v) => {
                if (typeof v !== "string") return
                const next = v as LeadStage
                if (next === effectiveStage) return
                setStage(lead.id, next)
                pushNotification({
                  kind: "lead_moved",
                  title: t("kanban.moved"),
                  description: t("kanban.movedDesc", {
                    name: `${lead.firstName} ${lead.lastName}`,
                    from: tc(`stage.${effectiveStage}`),
                    to: tc(`stage.${next}`),
                  }),
                  href: `/leads/${lead.id}`,
                })
              }}
            >
              <SelectTrigger size="sm" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ALL_LEAD_STAGES.map((s) => (
                  <SelectItem key={s} value={s}>
                    <Badge className={LEAD_STAGE_CLASS[s]}>{tc(`stage.${s}`)}</Badge>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t("detail.calls")}</CardTitle>
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">{effectiveCalls.length}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t("detail.daysInFunnel")}</CardTitle>
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">{daysInFunnel}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t("detail.lastContact")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {effectiveCalls.length > 0 ? format(effectiveCalls[0].date, "dd.MM") : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Stage Progress */}
      <Card>
        <CardHeader><CardTitle>{t("detail.stageProgress")}</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-1">
            {ALL_LEAD_STAGES.map((s, i) => (
              <div key={s} className="flex-1">
                <div className={`h-2 rounded-full ${i <= stageIndex ? "bg-primary" : "bg-muted"}`} />
                <p className={`mt-1 text-[10px] text-center ${i <= stageIndex ? "font-medium" : "text-muted-foreground"}`}>
                  {tc(`stage.${s}`)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Contact Info */}
        <Card>
          <CardHeader><CardTitle>{t("detail.contactInfo")}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="size-4 text-muted-foreground" />
              <span>{lead.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="size-4 text-muted-foreground" />
              <span>{lead.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="size-4 text-muted-foreground" />
              <span>{lead.city}</span>
            </div>
            {manager && (
              <div className="mt-4 pt-3 border-t">
                <p className="text-xs text-muted-foreground">{t("table.manager")}</p>
                <Link to={`/managers/${manager.id}`} className="text-sm font-medium hover:underline">
                  {manager.name}
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Call History */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("detail.callHistory")}</CardTitle>
            <Button size="sm" variant="outline" onClick={() => setCallOpen(true)}>
              <PhoneCall className="size-3.5" />
              {t("callLog.cta")}
            </Button>
          </CardHeader>
          <CardContent>
            {effectiveCalls.length === 0 ? (
              <p className="text-sm text-muted-foreground">{tc("common.noData")}</p>
            ) : (
              <div className="space-y-3">
                {effectiveCalls.map((call) => (
                  <div key={call.id} className="flex items-start gap-3">
                    <div className={`mt-1 size-2.5 rounded-full shrink-0 ${CALL_ICONS[call.outcome]}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {t(`call.${call.outcome === "no_answer" ? "noAnswer" : call.outcome === "not_interested" ? "notInterested" : call.outcome}`)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3" />
                          {t("call.duration", { min: call.duration })}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(call.date, "dd MMM yyyy, HH:mm")}
                      </p>
                      {call.notes && <p className="mt-1 text-xs">{call.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Notes */}
      <Card>
        <CardHeader><CardTitle>{t("detail.notes")}</CardTitle></CardHeader>
        <CardContent>
          <Textarea
            value={notes}
            onChange={(e) => setNote(lead.id, e.target.value)}
            placeholder={tc("common.notes")}
            rows={4}
          />
        </CardContent>
      </Card>

      <CallLogDialog lead={lead} open={callOpen} onOpenChange={setCallOpen} />
    </div>
  )
}
