import { useTranslation } from "react-i18next"
import { MapPin, Clock, Users } from "lucide-react"
import { format } from "date-fns"
import { Link } from "react-router"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { CrmEvent } from "@/types"
import { EVENT_TYPE_CONFIG, EVENT_FORMAT_CLASS } from "@/lib/event-types"

interface EventCardProps {
  event: CrmEvent
  compact?: boolean
}

export function EventCard({ event, compact }: EventCardProps) {
  const { t } = useTranslation("events")
  const typeConfig = EVENT_TYPE_CONFIG[event.type]
  const TypeIcon = typeConfig.icon
  const occupancy = event.capacity > 0 ? (event.registeredCount / event.capacity) * 100 : 0

  if (compact) {
    return (
      <Link to={`/events/${event.id}`} className="block">
        <div className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
          <div className="flex size-9 items-center justify-center rounded-md" style={{ backgroundColor: `${typeConfig.color}20`, color: typeConfig.color }}>
            <TypeIcon className="size-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{event.name}</p>
            <p className="text-xs text-muted-foreground">
              {format(event.date, "dd MMM, HH:mm")} · {event.city}
            </p>
          </div>
          <Badge variant="outline" className="text-xs shrink-0">
            {event.registeredCount}/{event.capacity}
          </Badge>
        </div>
      </Link>
    )
  }

  return (
    <Link to={`/events/${event.id}`}>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-md" style={{ backgroundColor: `${typeConfig.color}20`, color: typeConfig.color }}>
                <TypeIcon className="size-4" />
              </div>
              <div>
                <CardTitle className="text-base">{event.name}</CardTitle>
                <p className="text-xs text-muted-foreground">{t(`type.${event.type}`)}</p>
              </div>
            </div>
            <Badge className={EVENT_FORMAT_CLASS[event.format]}>
              {t(`format.${event.format}`)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" />
              {format(event.date, "dd MMM yyyy, HH:mm")}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" />
              {event.city}
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1">
                <Users className="size-3" />
                {event.registeredCount} / {event.capacity}
              </span>
              <span className="font-medium">
                {event.price > 0 ? `€${event.price}` : t("detail.free")}
              </span>
            </div>
            <Progress value={occupancy} className="h-1.5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
