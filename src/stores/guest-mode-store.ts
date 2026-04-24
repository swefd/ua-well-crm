import { create } from "zustand"
import { persist } from "zustand/middleware"

const GUEST_DURATION_MS = 7 * 24 * 60 * 60 * 1000

interface State {
  activatedAt?: number
  expiresAt?: number
}

interface Actions {
  enterGuest: () => void
  exitGuest: () => void
  isGuest: () => boolean
  daysRemaining: () => number
}

export type GuestModeStore = State & Actions

export const useGuestModeStore = create<GuestModeStore>()(
  persist(
    (set, get) => ({
      activatedAt: undefined,
      expiresAt: undefined,

      enterGuest: () => {
        const now = Date.now()
        set({ activatedAt: now, expiresAt: now + GUEST_DURATION_MS })
      },

      exitGuest: () => set({ activatedAt: undefined, expiresAt: undefined }),

      isGuest: () => {
        const { expiresAt } = get()
        return typeof expiresAt === "number" && expiresAt > Date.now()
      },

      daysRemaining: () => {
        const { expiresAt } = get()
        if (typeof expiresAt !== "number") return 0
        return Math.max(0, Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000)))
      },
    }),
    { name: "uawell-guest-mode" },
  ),
)

// Routes a guest is NOT allowed to view (admin/finance-only).
export const GUEST_BLOCKED_PATHS: ReadonlyArray<string> = [
  "/finance",
  "/finance/invoices",
  "/finance/renewals",
  "/leads",
  "/leads/kanban",
  "/events/moderation",
  "/franchises",
  "/managers",
  "/settings/activity-rating",
]
