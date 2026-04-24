import { create } from "zustand"
import { persist } from "zustand/middleware"

import { members } from "@/data"
import type { Member } from "@/types"

function defaultMemberId(): string {
  const def =
    members.find((m) => m.tier === "business" && m.status === "active") ?? members[0]
  return def?.id ?? ""
}

interface CurrentUserStore {
  id: string
  setId: (id: string) => void
}

export const useCurrentUserStore = create<CurrentUserStore>()(
  persist(
    (set) => ({
      id: defaultMemberId(),
      setId: (id) => set({ id }),
    }),
    { name: "uawell-current-user" },
  ),
)

export function setCurrentUserId(id: string): void {
  useCurrentUserStore.getState().setId(id)
}

export function useCurrentUserId(): string {
  return useCurrentUserStore((s) => s.id)
}

export function useCurrentUser(): Member {
  const id = useCurrentUserStore((s) => s.id)
  return members.find((m) => m.id === id) ?? members[0]
}
