import { create } from "zustand"
import { persist } from "zustand/middleware"

interface LeadNotesStore {
  notes: Record<string, string>
  setNote: (leadId: string, note: string) => void
}

export const useLeadNotesStore = create<LeadNotesStore>()(
  persist(
    (set) => ({
      notes: {},
      setNote: (leadId, note) =>
        set((s) => ({ notes: { ...s.notes, [leadId]: note } })),
    }),
    { name: "uawell-lead-notes" },
  ),
)
