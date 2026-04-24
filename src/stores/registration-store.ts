import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { CrmEvent, EventRegistration, Member, RegistrationStatus } from "@/types"
import { findAutoPromotionCandidate } from "@/lib/registration-rules"

interface State {
  /** Registrations added client-side, keyed by eventId. */
  added: Record<string, EventRegistration[]>
  /** Status changes applied on top of seeded or added registrations, keyed by registrationId. */
  statusOverrides: Record<string, RegistrationStatus>
}

interface Actions {
  register: (event: CrmEvent, user: Member, status: RegistrationStatus) => EventRegistration
  cancel: (event: CrmEvent, registrationId: string) => { promotedId?: string }
  resetForEvent: (eventId: string) => void
}

export type RegistrationStore = State & Actions

export const useRegistrationStore = create<RegistrationStore>()(
  persist(
    (set, get) => ({
      added: {},
      statusOverrides: {},

      register: (event, user, status) => {
        const reg: EventRegistration = {
          id: `reg-local-${event.id}-${user.id}-${Date.now()}`,
          memberId: user.id,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          status,
          registeredAt: new Date(),
        }
        set((s) => ({
          added: {
            ...s.added,
            [event.id]: [...(s.added[event.id] ?? []), reg],
          },
        }))
        return reg
      },

      cancel: (event, registrationId) => {
        const merged = mergeEventRegistrations(event, get().added, get().statusOverrides)
        const current = merged.find((r) => r.id === registrationId)
        if (!current) return {}

        set((s) => ({
          statusOverrides: { ...s.statusOverrides, [registrationId]: "cancelled" },
        }))

        if (current.status !== "registered" && current.status !== "attended") return {}

        const after = mergeEventRegistrations(event, get().added, get().statusOverrides)
        const promote = findAutoPromotionCandidate(after)
        if (!promote) return {}

        set((s) => ({
          statusOverrides: { ...s.statusOverrides, [promote.id]: "registered" },
        }))
        return { promotedId: promote.id }
      },

      resetForEvent: (eventId) => {
        set((s) => {
          const nextAdded = { ...s.added }
          delete nextAdded[eventId]
          return { added: nextAdded }
        })
      },
    }),
    {
      name: "uawell-event-registrations",
      partialize: (s) => ({ added: s.added, statusOverrides: s.statusOverrides }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        const addedRevived: State["added"] = {}
        for (const [eventId, regs] of Object.entries(p.added ?? {})) {
          addedRevived[eventId] = regs.map((r) => ({
            ...r,
            registeredAt: new Date(r.registeredAt),
          }))
        }
        return {
          ...current,
          added: addedRevived,
          statusOverrides: p.statusOverrides ?? {},
        }
      },
    },
  ),
)

export function mergeEventRegistrations(
  event: CrmEvent,
  added: Record<string, EventRegistration[]>,
  statusOverrides: Record<string, RegistrationStatus>,
): EventRegistration[] {
  const extra = added[event.id] ?? []
  return [...event.registrations, ...extra].map((r) =>
    statusOverrides[r.id] ? { ...r, status: statusOverrides[r.id] } : r,
  )
}

export function findUserRegistration(
  merged: EventRegistration[],
  userId: string,
): EventRegistration | undefined {
  return merged.find((r) => r.memberId === userId && r.status !== "cancelled")
}
