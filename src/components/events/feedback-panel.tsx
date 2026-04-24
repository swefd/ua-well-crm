import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { formatDistanceToNow } from "date-fns"
import {
  ThumbsUp,
  ThumbsDown,
  Star,
  MessageSquare,
  RefreshCw,
  Users2,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { useCurrentUser } from "@/lib/current-user"
import {
  aggregateFeedback,
  useFeedbackStore,
  type FeedbackEntry,
} from "@/stores/feedback-store"

const EMPTY_ENTRIES: readonly FeedbackEntry[] = []
import { useNotificationStore } from "@/stores/notification-store"
import {
  findUserRegistration,
  mergeEventRegistrations,
  useRegistrationStore,
} from "@/stores/registration-store"
import type { CrmEvent } from "@/types"

interface Props {
  event: CrmEvent
}

export function FeedbackPanel({ event }: Props) {
  const { t } = useTranslation("events")
  const user = useCurrentUser()
  const rawEntries = useFeedbackStore((s) => s.entries[event.id])
  const entries = useMemo(() => rawEntries ?? EMPTY_ENTRIES, [rawEntries])
  const submit = useFeedbackStore((s) => s.submit)
  const added = useRegistrationStore((s) => s.added)
  const statusOverrides = useRegistrationStore((s) => s.statusOverrides)
  const pushNotification = useNotificationStore((s) => s.push)

  const merged = useMemo(
    () => mergeEventRegistrations(event, added, statusOverrides),
    [event, added, statusOverrides],
  )
  const myReg = findUserRegistration(merged, user.id)
  const myFeedback = useMemo(
    () => entries.find((e) => e.memberId === user.id),
    [entries, user.id],
  )

  const isPast = event.date.getTime() < Date.now()
  const canSubmit =
    isPast &&
    myReg &&
    (myReg.status === "registered" || myReg.status === "attended") &&
    !myFeedback

  const [liked, setLiked] = useState<boolean | null>(null)
  const [wouldRepeat, setWouldRepeat] = useState<boolean | null>(null)
  const [rating, setRating] = useState<number>(5)
  const [comment, setComment] = useState<string>("")

  const agg = aggregateFeedback(entries)

  const handleSubmit = () => {
    if (liked === null || wouldRepeat === null) {
      toast.error(t("feedback.fillRequired"))
      return
    }
    submit({
      eventId: event.id,
      memberId: user.id,
      memberName: `${user.firstName} ${user.lastName}`,
      liked,
      wouldRepeat,
      rating,
      comment: comment.trim() || undefined,
    })
    pushNotification({
      kind: "feedback_received",
      title: t("feedback.submittedToast"),
      description: t("feedback.submittedDesc", { event: event.name }),
      href: `/events/${event.id}`,
    })
    toast.success(t("feedback.submittedToast"))
    setLiked(null)
    setWouldRepeat(null)
    setRating(5)
    setComment("")
  }

  if (!isPast && entries.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="size-4" />
          {t("feedback.title")}
          {entries.length > 0 && (
            <Badge variant="outline" className="ml-1">{entries.length}</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {entries.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border p-3">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="size-3 text-amber-500" />
                {t("feedback.avgRating")}
              </p>
              <p className="text-2xl font-bold">{agg.avgRating.toFixed(1)}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <ThumbsUp className="size-3 text-emerald-600" />
                {t("feedback.liked")}
              </p>
              <p className="text-2xl font-bold">{Math.round(agg.likedPct ?? 0)}%</p>
              <Progress value={agg.likedPct ?? 0} className="mt-1 h-1" />
            </div>
            <div className="rounded-lg border p-3">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <RefreshCw className="size-3 text-blue-600" />
                {t("feedback.wouldRepeat")}
              </p>
              <p className="text-2xl font-bold">
                {Math.round(agg.wouldRepeatPct ?? 0)}%
              </p>
              <Progress value={agg.wouldRepeatPct ?? 0} className="mt-1 h-1" />
            </div>
            <div className="rounded-lg border p-3">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users2 className="size-3 text-muted-foreground" />
                {t("feedback.responses")}
              </p>
              <p className="text-2xl font-bold">{agg.count}</p>
            </div>
          </div>
        )}

        {canSubmit && (
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
            <p className="text-sm font-medium">{t("feedback.promptTitle")}</p>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground mr-2">{t("feedback.liked")}?</span>
              <Button
                size="sm"
                variant={liked === true ? "default" : "outline"}
                onClick={() => setLiked(true)}
              >
                <ThumbsUp className="size-3.5" />
                {t("feedback.yes")}
              </Button>
              <Button
                size="sm"
                variant={liked === false ? "default" : "outline"}
                onClick={() => setLiked(false)}
              >
                <ThumbsDown className="size-3.5" />
                {t("feedback.no")}
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground mr-2">
                {t("feedback.wouldRepeat")}?
              </span>
              <Button
                size="sm"
                variant={wouldRepeat === true ? "default" : "outline"}
                onClick={() => setWouldRepeat(true)}
              >
                {t("feedback.yes")}
              </Button>
              <Button
                size="sm"
                variant={wouldRepeat === false ? "default" : "outline"}
                onClick={() => setWouldRepeat(false)}
              >
                {t("feedback.no")}
              </Button>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground mr-2">{t("feedback.rating")}</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-0.5"
                >
                  <Star
                    className={cn(
                      "size-6 transition-colors",
                      n <= rating
                        ? "fill-amber-500 text-amber-500"
                        : "text-muted-foreground/30",
                    )}
                  />
                </button>
              ))}
            </div>

            <Textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("feedback.commentPlaceholder")}
            />

            <Button size="sm" onClick={handleSubmit}>
              {t("feedback.submit")}
            </Button>
          </div>
        )}

        {myFeedback && (
          <div className="rounded-md border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-100">
            {t("feedback.alreadySubmitted")}
          </div>
        )}

        {entries.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              {t("feedback.recentComments")}
            </p>
            {entries.slice(0, 6).map((e) => (
              <div key={e.id} className="rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{e.memberName}</p>
                  <div className="flex items-center gap-1">
                    {e.liked ? (
                      <ThumbsUp className="size-3.5 text-emerald-600" />
                    ) : (
                      <ThumbsDown className="size-3.5 text-rose-600" />
                    )}
                    <span className="flex items-center gap-0.5 text-xs">
                      <Star className="size-3 fill-amber-500 text-amber-500" />
                      {e.rating}
                    </span>
                  </div>
                </div>
                {e.comment && <p className="mt-1 text-xs text-muted-foreground">{e.comment}</p>}
                <p className="mt-1 text-[10px] text-muted-foreground/70">
                  {formatDistanceToNow(e.submittedAt, { addSuffix: true })}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
