import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Ticket, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useGuestModeStore } from "@/stores/guest-mode-store"

export function GuestBanner() {
  const { t } = useTranslation()
  const expiresAt = useGuestModeStore((s) => s.expiresAt)
  const exit = useGuestModeStore((s) => s.exitGuest)
  const [, force] = useState(0)

  useEffect(() => {
    const handle = setInterval(() => force((n) => n + 1), 60_000)
    return () => clearInterval(handle)
  }, [])

  const now = Date.now()
  const isGuest = typeof expiresAt === "number" && expiresAt > now
  if (!isGuest) return null

  const daysRemaining = Math.max(
    0,
    Math.ceil((expiresAt - now) / (24 * 60 * 60 * 1000)),
  )

  return (
    <div className="flex items-center gap-2 border-b bg-amber-50 px-4 py-1.5 text-sm text-amber-900 dark:bg-amber-950/50 dark:text-amber-100">
      <Ticket className="size-4" />
      <span>{t("guest.banner", { days: daysRemaining })}</span>
      <Button
        size="xs"
        variant="ghost"
        className="ml-auto text-amber-900 hover:bg-amber-100 dark:text-amber-100 dark:hover:bg-amber-900/40"
        onClick={exit}
      >
        <X className="size-3" />
        {t("guest.exit")}
      </Button>
    </div>
  )
}
