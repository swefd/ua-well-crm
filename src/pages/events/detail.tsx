import { useMemo, useState } from "react"
import { useParams, Link } from "react-router"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import { ArrowLeft, MapPin, Clock, Users, Euro, ShieldCheck, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  RegisterDialog,
  CancelRegistrationDialog,
} from "@/components/events/register-dialog"
import {
  RegistrationStatusBadge,
  REG_STATUS_CLASS,
} from "@/components/events/registration-status-badge"
import { WaitlistPanel } from "@/components/events/waitlist-panel"
import { FeedbackPanel } from "@/components/events/feedback-panel"
import { events } from "@/data"
import { EVENT_TYPE_CONFIG, EVENT_FORMAT_CLASS } from "@/lib/event-types"
import { useCurrentUser } from "@/lib/current-user"
import {
  countActiveRegistrations,
  evaluateRegistration,
} from "@/lib/registration-rules"
import {
  findUserRegistration,
  mergeEventRegistrations,
  useRegistrationStore,
} from "@/stores/registration-store"

export default function EventDetailPage() {
  const { eventId } = useParams()
  const { t } = useTranslation("events")
  const { t: tc } = useTranslation()
  const event = events.find((e) => e.id === eventId)

  const user = useCurrentUser()
  const added = useRegistrationStore((s) => s.added)
  const statusOverrides = useRegistrationStore((s) => s.statusOverrides)

  const [registerOpen, setRegisterOpen] = useState(false)
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null)

  const merged = useMemo(
    () => (event ? mergeEventRegistrations(event, added, statusOverrides) : []),
    [event, added, statusOverrides],
  )
  const activeCount = useMemo(() => countActiveRegistrations(merged), [merged])
  const myRegistration = useMemo(
    () => (event ? findUserRegistration(merged, user.id) : undefined),
    [event, merged, user.id],
  )
  const evaluation = useMemo(
    () => (event ? evaluateRegistration(event, user, merged) : null),
    [event, user, merged],
  )

  if (!event) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{tc("common.noData")}</p>
        <Button variant="outline" className="mt-4" render={<Link to="/events" />}>
          <ArrowLeft className="mr-2 size-4" />
          {tc("common.back")}
        </Button>
      </div>
    )
  }

  const typeConfig = EVENT_TYPE_CONFIG[event.type]
  const TypeIcon = typeConfig.icon
  const occupancy = event.capacity > 0 ? (activeCount / event.capacity) * 100 : 0

  const primaryLabel =
    evaluation?.outcome === "waitlist" ? t("register.joinWaitlist") : t("register.cta")
  const primaryDisabled =
    evaluation?.outcome === "tier_blocked" || evaluation?.outcome === "past_event"
  const primaryTitle =
    evaluation?.outcome === "tier_blocked" && evaluation.reasonKey
      ? t(evaluation.reasonKey)
      : evaluation?.outcome === "past_event"
        ? t("register.pastEvent")
        : undefined

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link to="/events" />}>
        <ArrowLeft className="mr-2 size-4" />
        {tc("common.back")}
      </Button>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div
          className="flex size-14 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${typeConfig.color}20`, color: typeConfig.color }}
        >
          <TypeIcon className="size-7" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{event.name}</h1>
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge className={typeConfig.badgeClass}>{t(`type.${event.type}`)}</Badge>
            <Badge className={EVENT_FORMAT_CLASS[event.format]}>{t(`format.${event.format}`)}</Badge>
            {event.minTier && (
              <Badge variant="outline" className="gap-1">
                <ShieldCheck className="size-3" />
                {tc(`tier.${event.minTier}`)}+
              </Badge>
            )}
            {event.requiresModeration && (
              <Badge variant="outline">{t("register.moderationTag")}</Badge>
            )}
          </div>
        </div>

        {/* Primary action */}
        <div className="flex items-center gap-2">
          {myRegistration ? (
            <>
              <div className="flex flex-col items-end">
                <span className="text-xs text-muted-foreground">{t("register.myRegistration")}</span>
                <RegistrationStatusBadge status={myRegistration.status} />
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setCancelTargetId(myRegistration.id)}
              >
                <X className="size-3.5" />
                {t("register.cancel")}
              </Button>
            </>
          ) : (
            <Button
              disabled={primaryDisabled}
              title={primaryTitle}
              onClick={() => setRegisterOpen(true)}
            >
              {primaryLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Clock className="size-4" /> {tc("common.date")}
            </div>
            <p className="font-medium">{format(event.date, "dd MMM yyyy, HH:mm")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <MapPin className="size-4" /> {tc("common.city")}
            </div>
            <p className="font-medium">{event.city}</p>
            {event.address && <p className="text-xs text-muted-foreground mt-1">{event.address}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Users className="size-4" /> {t("detail.capacity")}
            </div>
            <p className="font-medium">
              {activeCount} / {event.capacity}
            </p>
            <Progress value={occupancy} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Euro className="size-4" /> {t("detail.price")}
            </div>
            <p className="text-xl font-bold">
              {event.price > 0 ? `€${event.price}` : t("detail.free")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Description */}
      {event.description && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm">{event.description}</p>
          </CardContent>
        </Card>
      )}

      {/* Registrations */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t("detail.registrations")} ({merged.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tc("common.search")}</TableHead>
                <TableHead>{tc("common.email")}</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>{tc("common.date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {merged.map((reg) => (
                <TableRow key={reg.id}>
                  <TableCell className="font-medium">
                    {reg.memberId ? (
                      <Link to={`/members/${reg.memberId}`} className="hover:underline">
                        {reg.name}
                      </Link>
                    ) : (
                      reg.name
                    )}
                    {reg.memberId === user.id && (
                      <Badge variant="outline" className="ml-2">
                        {t("register.myRegistration")}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{reg.email}</TableCell>
                  <TableCell>
                    <Badge className={REG_STATUS_CLASS[reg.status]}>{t(`reg.${reg.status}`)}</Badge>
                  </TableCell>
                  <TableCell>{format(reg.registeredAt, "dd.MM.yyyy")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <WaitlistPanel event={event} />
      <FeedbackPanel event={event} />

      <RegisterDialog event={event} open={registerOpen} onOpenChange={setRegisterOpen} />
      <CancelRegistrationDialog
        event={event}
        registrationId={cancelTargetId}
        onClose={() => setCancelTargetId(null)}
      />
    </div>
  )
}
