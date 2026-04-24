import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { toast } from "sonner"
import { AlertTriangle, Clock, Info, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useCurrentUser } from "@/lib/current-user"
import { evaluateRegistration } from "@/lib/registration-rules"
import { TIER_CONFIG } from "@/lib/membership-tiers"
import {
  mergeEventRegistrations,
  useRegistrationStore,
} from "@/stores/registration-store"
import { useNotificationStore } from "@/stores/notification-store"
import type { CrmEvent } from "@/types"

interface Props {
  event: CrmEvent
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RegisterDialog({ event, open, onOpenChange }: Props) {
  const { t } = useTranslation("events")
  const { t: tc } = useTranslation()
  const user = useCurrentUser()
  const added = useRegistrationStore((s) => s.added)
  const statusOverrides = useRegistrationStore((s) => s.statusOverrides)
  const register = useRegistrationStore((s) => s.register)
  const pushNotification = useNotificationStore((s) => s.push)

  const merged = useMemo(
    () => mergeEventRegistrations(event, added, statusOverrides),
    [event, added, statusOverrides],
  )
  const evaluation = useMemo(
    () => evaluateRegistration(event, user, merged),
    [event, user, merged],
  )

  const [acknowledged, setAcknowledged] = useState(false)

  const isPaid = event.price > 0
  const canConfirm =
    evaluation.outcome !== "tier_blocked" &&
    evaluation.outcome !== "past_event" &&
    (!isPaid || acknowledged)

  const handleOpenChange = (next: boolean) => {
    if (!next) setAcknowledged(false)
    onOpenChange(next)
  }

  const handleConfirm = () => {
    const reg = register(event, user, evaluation.targetStatus)
    const toastKey =
      reg.status === "registered"
        ? "register.successRegistered"
        : reg.status === "waitlist"
          ? "register.successWaitlist"
          : "register.successPending"
    const kind =
      reg.status === "waitlist"
        ? "event_waitlist"
        : reg.status === "pending"
          ? "event_moderation"
          : "event_registration"
    pushNotification({
      kind,
      title: t(toastKey),
      description: event.name,
      href: `/events/${event.id}`,
    })
    toast.success(t(toastKey))
    setAcknowledged(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("register.confirmTitle")}</DialogTitle>
          <DialogDescription>{event.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="size-4" />
            <span>{format(event.date, "dd MMM yyyy, HH:mm")}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="size-4" />
            <span>
              {event.city}
              {event.address ? ` · ${event.address}` : ""}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-md border p-2">
            <span className="text-muted-foreground">{t("register.yourTier")}</span>
            <span className="font-medium">{tc(`tier.${user.tier}`)}</span>
          </div>
          <div className="flex items-center justify-between rounded-md border p-2">
            <span className="text-muted-foreground">{t("register.eventAccess")}</span>
            <span className="font-medium">
              {event.minTier ? tc(`tier.${event.minTier}`) + "+" : t("detail.openToAll")}
            </span>
          </div>

          {evaluation.outcome === "tier_blocked" && evaluation.reasonKey && (
            <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-2 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-100">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-medium">{t(evaluation.reasonKey)}</p>
                <p className="text-xs opacity-80">
                  {TIER_CONFIG[event.minTier ?? "start"].benefits.join(" · ")}
                </p>
              </div>
            </div>
          )}
          {evaluation.outcome === "past_event" && (
            <div className="flex items-start gap-2 rounded-md border border-muted-foreground/30 bg-muted p-2 text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" />
              <p>{t("register.pastEvent")}</p>
            </div>
          )}
          {evaluation.outcome === "moderation" && (
            <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-100">
              <Info className="mt-0.5 size-4 shrink-0" />
              <p>{t("register.moderationNotice")}</p>
            </div>
          )}
          {evaluation.outcome === "waitlist" && (
            <div className="flex items-start gap-2 rounded-md border border-violet-300 bg-violet-50 p-2 text-violet-900 dark:border-violet-900/60 dark:bg-violet-950/50 dark:text-violet-100">
              <Info className="mt-0.5 size-4 shrink-0" />
              <p>{t("register.waitlistNotice")}</p>
            </div>
          )}

          {isPaid && evaluation.outcome !== "tier_blocked" && evaluation.outcome !== "past_event" && (
            <div className="flex items-start gap-2 rounded-md border bg-muted/40 p-2">
              <Checkbox
                id="paid-ack"
                checked={acknowledged}
                onCheckedChange={(v) => setAcknowledged(v === true)}
              />
              <Label htmlFor="paid-ack" className="text-sm leading-5">
                {t("register.paidAcknowledge", { price: event.price })}
              </Label>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            {tc("common.cancel")}
          </Button>
          <Button disabled={!canConfirm} onClick={handleConfirm}>
            {evaluation.outcome === "waitlist"
              ? t("register.joinWaitlist")
              : t("register.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface CancelProps {
  event: CrmEvent
  registrationId: string | null
  onClose: () => void
}

export function CancelRegistrationDialog({ event, registrationId, onClose }: CancelProps) {
  const { t } = useTranslation("events")
  const { t: tc } = useTranslation()
  const cancel = useRegistrationStore((s) => s.cancel)

  const handleConfirm = () => {
    if (!registrationId) return
    const { promotedId } = cancel(event, registrationId)
    toast.success(t("register.cancelledToast"))
    if (promotedId) toast.info(t("register.promotedToast"))
    onClose()
  }

  return (
    <Dialog open={registrationId !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("register.cancelTitle")}</DialogTitle>
          <DialogDescription>{t("register.cancelDescription")}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("register.keep")}
          </Button>
          <Button variant="destructive" onClick={handleConfirm}>
            {tc("common.cancel")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
