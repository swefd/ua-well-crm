import { useTranslation } from "react-i18next"
import { Mail, MessageSquare, Phone, Bell, CalendarClock, Clock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useCurrentUser } from "@/lib/current-user"
import {
  getMemberPrefs,
  useNotificationStore,
  type NotificationChannel,
} from "@/stores/notification-store"

const CHANNELS: Array<{
  key: NotificationChannel
  icon: typeof Mail
  labelKey: string
}> = [
  { key: "portal", icon: Bell, labelKey: "notifications.channel.portal" },
  { key: "email", icon: Mail, labelKey: "notifications.channel.email" },
  { key: "telegram", icon: MessageSquare, labelKey: "notifications.channel.telegram" },
  { key: "whatsapp", icon: Phone, labelKey: "notifications.channel.whatsapp" },
]

const DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6] as const
const DAY_KEYS = [
  "notifications.day.sun",
  "notifications.day.mon",
  "notifications.day.tue",
  "notifications.day.wed",
  "notifications.day.thu",
  "notifications.day.fri",
  "notifications.day.sat",
]

export default function NotificationSettingsPage() {
  const { t } = useTranslation()
  const user = useCurrentUser()
  const channelPrefs = useNotificationStore((s) => s.channelPrefs)
  const setChannelPrefs = useNotificationStore((s) => s.setChannelPrefs)
  const reminderSchedule = useNotificationStore((s) => s.reminderSchedule)
  const setReminderSchedule = useNotificationStore((s) => s.setReminderSchedule)
  const dayBeforeHour = useNotificationStore((s) => s.dayBeforeHour)
  const setDayBeforeHour = useNotificationStore((s) => s.setDayBeforeHour)
  const weekBeforeDayOfWeek = useNotificationStore((s) => s.weekBeforeDayOfWeek)
  const weekBeforeHour = useNotificationStore((s) => s.weekBeforeHour)
  const setWeekBefore = useNotificationStore((s) => s.setWeekBefore)
  const clear = useNotificationStore((s) => s.clear)

  const prefs = getMemberPrefs(user.id, channelPrefs)

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("notifications.settingsTitle")}</h1>
        <p className="text-muted-foreground">
          {t("notifications.settingsFor", { name: `${user.firstName} ${user.lastName}` })}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="size-4" />
            {t("notifications.channelsTitle")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {CHANNELS.map(({ key, icon: Icon, labelKey }) => (
            <div key={key} className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <Icon className="size-4 text-muted-foreground" />
                <div>
                  <Label htmlFor={`ch-${key}`} className="text-sm font-medium">
                    {t(labelKey)}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {t(`notifications.channel.${key}.desc`)}
                  </p>
                </div>
              </div>
              <Switch
                id={`ch-${key}`}
                checked={prefs[key]}
                onCheckedChange={(v) => setChannelPrefs(user.id, { [key]: v === true })}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="size-4" />
            {t("notifications.schedulesTitle")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("notifications.weeklyDigest")}</p>
                <p className="text-xs text-muted-foreground">{t("notifications.weeklyDigestDesc")}</p>
              </div>
              <div className="flex gap-2">
                <Select
                  value={String(reminderSchedule.dayOfWeek)}
                  onValueChange={(v) =>
                    typeof v === "string" && setReminderSchedule({ dayOfWeek: Number(v) })
                  }
                >
                  <SelectTrigger size="sm" className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS_OF_WEEK.map((d) => (
                      <SelectItem key={d} value={String(d)}>
                        {t(DAY_KEYS[d])}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={String(reminderSchedule.hour)}
                  onValueChange={(v) =>
                    typeof v === "string" && setReminderSchedule({ hour: Number(v) })
                  }
                >
                  <SelectTrigger size="sm" className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, h) => (
                      <SelectItem key={h} value={String(h)}>
                        {String(h).padStart(2, "0")}:00
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("notifications.weekBefore")}</p>
                <p className="text-xs text-muted-foreground">{t("notifications.weekBeforeDesc")}</p>
              </div>
              <div className="flex gap-2">
                <Select
                  value={String(weekBeforeDayOfWeek)}
                  onValueChange={(v) =>
                    typeof v === "string" && setWeekBefore(Number(v), weekBeforeHour)
                  }
                >
                  <SelectTrigger size="sm" className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS_OF_WEEK.map((d) => (
                      <SelectItem key={d} value={String(d)}>
                        {t(DAY_KEYS[d])}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={String(weekBeforeHour)}
                  onValueChange={(v) =>
                    typeof v === "string" && setWeekBefore(weekBeforeDayOfWeek, Number(v))
                  }
                >
                  <SelectTrigger size="sm" className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, h) => (
                      <SelectItem key={h} value={String(h)}>
                        {String(h).padStart(2, "0")}:00
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("notifications.dayBefore")}</p>
                <p className="text-xs text-muted-foreground">{t("notifications.dayBeforeDesc")}</p>
              </div>
              <Select
                value={String(dayBeforeHour)}
                onValueChange={(v) => typeof v === "string" && setDayBeforeHour(Number(v))}
              >
                <SelectTrigger size="sm" className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, h) => (
                    <SelectItem key={h} value={String(h)}>
                      {String(h).padStart(2, "0")}:00
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
            <Clock className="size-4 shrink-0" />
            <span>
              {t("notifications.schedulePreview", {
                day: t(DAY_KEYS[weekBeforeDayOfWeek]),
                hour: String(weekBeforeHour).padStart(2, "0"),
                dayBefore: String(dayBeforeHour).padStart(2, "0"),
              })}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("notifications.advanced")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={clear}>
            {t("notifications.clearAll")}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
