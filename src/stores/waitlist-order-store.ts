import { create } from "zustand"
import { persist } from "zustand/middleware"

interface State {
  /** Custom waitlist ordering per event: registrationId[] (first = highest priority). */
  orders: Record<string, string[]>
}

interface Actions {
  setOrder: (eventId: string, order: string[]) => void
  clearOrder: (eventId: string) => void
}

export type WaitlistOrderStore = State & Actions

export const useWaitlistOrderStore = create<WaitlistOrderStore>()(
  persist(
    (set) => ({
      orders: {},

      setOrder: (eventId, order) =>
        set((s) => ({ orders: { ...s.orders, [eventId]: order } })),

      clearOrder: (eventId) =>
        set((s) => {
          const next = { ...s.orders }
          delete next[eventId]
          return { orders: next }
        }),
    }),
    { name: "uawell-waitlist-order" },
  ),
)

/** Sorts waitlist registrations by custom order if present, else by registeredAt ASC. */
export function sortWaitlist<T extends { id: string; registeredAt: Date }>(
  eventId: string,
  items: readonly T[],
  orders: Record<string, string[]>,
): T[] {
  const custom = orders[eventId]
  if (!custom || custom.length === 0) {
    return [...items].sort((a, b) => a.registeredAt.getTime() - b.registeredAt.getTime())
  }
  const rank = new Map<string, number>()
  custom.forEach((id, i) => rank.set(id, i))
  return [...items].sort((a, b) => {
    const ra = rank.get(a.id) ?? Number.MAX_SAFE_INTEGER
    const rb = rank.get(b.id) ?? Number.MAX_SAFE_INTEGER
    if (ra !== rb) return ra - rb
    return a.registeredAt.getTime() - b.registeredAt.getTime()
  })
}
