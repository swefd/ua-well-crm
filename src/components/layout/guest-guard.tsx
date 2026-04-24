import { useEffect } from "react"
import { useLocation, useNavigate } from "react-router"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"

import { GUEST_BLOCKED_PATHS, useGuestModeStore } from "@/stores/guest-mode-store"

export function GuestGuard() {
  const { t } = useTranslation()
  const expiresAt = useGuestModeStore((s) => s.expiresAt)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const isGuest = typeof expiresAt === "number" && expiresAt > Date.now()
    if (!isGuest) return
    const path = location.pathname
    const blocked = GUEST_BLOCKED_PATHS.some((p) => path === p || path.startsWith(p + "/"))
    if (blocked) {
      toast.warning(t("guest.blocked"))
      navigate("/members", { replace: true })
    }
  }, [expiresAt, location.pathname, navigate, t])

  return null
}
