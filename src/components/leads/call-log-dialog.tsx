import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { Phone, PhoneCall, PhoneOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useLeadMutationsStore } from "@/stores/lead-mutations-store"
import { useNotificationStore } from "@/stores/notification-store"
import type { CallRecord, Lead } from "@/types"

type Outcome = CallRecord["outcome"]
const OUTCOMES: Outcome[] = ["answered", "no_answer", "callback", "not_interested"]

interface Props {
  lead: Lead
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CallLogDialog({ lead, open, onOpenChange }: Props) {
  const { t } = useTranslation("leads")
  const { t: tc } = useTranslation()
  const [stage, setStage] = useState<"ringing" | "form">("ringing")
  const [outcome, setOutcome] = useState<Outcome>("answered")
  const [duration, setDuration] = useState<number>(5)
  const [notes, setNotes] = useState<string>("")

  const addCall = useLeadMutationsStore((s) => s.addCall)
  const pushNotification = useNotificationStore((s) => s.push)

  useEffect(() => {
    if (!open) return
    setStage("ringing")
    setOutcome("answered")
    setDuration(5)
    setNotes("")
    const handle = setTimeout(() => setStage("form"), 2000)
    return () => clearTimeout(handle)
  }, [open])

  const save = () => {
    const call: CallRecord = {
      id: `call-local-${lead.id}-${Date.now()}`,
      date: new Date(),
      duration,
      outcome,
      notes: notes.trim() || undefined,
    }
    addCall(lead.id, call)
    pushNotification({
      kind: "lead_idle",
      title: t("callLog.logged"),
      description: t("callLog.loggedDesc", {
        name: `${lead.firstName} ${lead.lastName}`,
        outcome: t(`call.${outcome === "no_answer" ? "noAnswer" : outcome === "not_interested" ? "notInterested" : outcome}`),
      }),
      href: `/leads/${lead.id}`,
    })
    toast.success(t("callLog.logged"))
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="size-4" />
            {t("callLog.title")}
          </DialogTitle>
          <DialogDescription>
            {lead.firstName} {lead.lastName} · {lead.phone}
          </DialogDescription>
        </DialogHeader>

        {stage === "ringing" ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="relative">
              <div className="absolute inset-0 animate-ping rounded-full bg-primary/30" />
              <div className="relative flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <PhoneCall className="size-7 animate-pulse" />
              </div>
            </div>
            <p className="text-sm font-medium">{t("callLog.ringing")}</p>
            <p className="text-xs text-muted-foreground">{t("callLog.viaRingostat")}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid gap-2">
              <Label htmlFor="call-outcome">{t("callLog.outcome")}</Label>
              <Select
                value={outcome}
                onValueChange={(v) => typeof v === "string" && setOutcome(v as Outcome)}
              >
                <SelectTrigger id="call-outcome">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OUTCOMES.map((o) => (
                    <SelectItem key={o} value={o}>
                      {t(`call.${o === "no_answer" ? "noAnswer" : o === "not_interested" ? "notInterested" : o}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="call-duration">{t("callLog.durationMin")}</Label>
              <Input
                id="call-duration"
                type="number"
                min={0}
                max={120}
                value={duration}
                onChange={(e) => setDuration(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="call-notes">{tc("common.notes")}</Label>
              <Textarea
                id="call-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("callLog.notesPlaceholder")}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <PhoneOff className="size-3.5" />
            {tc("common.cancel")}
          </Button>
          {stage === "form" && <Button onClick={save}>{tc("common.save")}</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
