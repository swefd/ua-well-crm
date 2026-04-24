import { useTranslation } from "react-i18next"
import { useMemo } from "react"
import { Ticket } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { members } from "@/data"
import { setCurrentUserId, useCurrentUser } from "@/lib/current-user"
import { useGuestModeStore } from "@/stores/guest-mode-store"
import { useNotificationStore } from "@/stores/notification-store"
import type { Member, MembershipTier } from "@/types"

const TIERS_ORDER: MembershipTier[] = ["business", "standard", "start"]
const GUEST_VALUE = "__enter_guest__"

function initials(m: Member) {
  return `${m.firstName[0] ?? ""}${m.lastName[0] ?? ""}`.toUpperCase()
}

export function UserSwitcher() {
  const { t } = useTranslation()
  const current = useCurrentUser()
  const enterGuest = useGuestModeStore((s) => s.enterGuest)
  const pushNotification = useNotificationStore((s) => s.push)

  const grouped = useMemo(() => {
    const map = new Map<MembershipTier, Member[]>()
    for (const tier of TIERS_ORDER) map.set(tier, [])
    for (const m of members) map.get(m.tier)?.push(m)
    for (const [tier, list] of map) {
      list.sort((a, b) => a.firstName.localeCompare(b.firstName))
      map.set(tier, list)
    }
    return map
  }, [])

  return (
    <Select
      value={current.id}
      onValueChange={(v) => {
        if (typeof v !== "string") return
        if (v === GUEST_VALUE) {
          enterGuest()
          pushNotification({
            kind: "guest_expires",
            title: t("guest.activated"),
            description: t("guest.activatedDesc"),
          })
          toast.success(t("guest.activated"))
          return
        }
        setCurrentUserId(v)
      }}
    >
      <SelectTrigger size="sm" className="h-8 gap-2 pl-1.5">
        <SelectValue aria-label={t("common.viewAs")}>
          <Avatar size="sm">
            {current.avatarUrl ? <AvatarImage src={current.avatarUrl} /> : null}
            <AvatarFallback>{initials(current)}</AvatarFallback>
          </Avatar>
          <span className="hidden sm:inline">
            {current.firstName} {current.lastName}
          </span>
          <span className="hidden text-xs text-muted-foreground md:inline">
            · {t(`tier.${current.tier}`)}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value={GUEST_VALUE}>
            <span className="flex items-center gap-2">
              <Ticket className="size-4 text-amber-600" />
              <span className="font-medium">{t("guest.enterAsGuest")}</span>
            </span>
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        {TIERS_ORDER.map((tier) => {
          const list = grouped.get(tier) ?? []
          if (list.length === 0) return null
          return (
            <SelectGroup key={tier}>
              <SelectLabel>
                {t(`tier.${tier}`)}{" "}
                <span className="text-muted-foreground/70">({list.length})</span>
              </SelectLabel>
              {list.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  <span className="flex items-center gap-2">
                    <Avatar size="sm">
                      {m.avatarUrl ? <AvatarImage src={m.avatarUrl} /> : null}
                      <AvatarFallback>{initials(m)}</AvatarFallback>
                    </Avatar>
                    <span>
                      {m.firstName} {m.lastName}
                    </span>
                    <span className="text-xs text-muted-foreground">· {m.city}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          )
        })}
      </SelectContent>
    </Select>
  )
}
