import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { CallRecord, LeadStage } from "@/types"

interface State {
  stageOverrides: Record<string, LeadStage>
  stageChangedAt: Record<string, number>
  addedCalls: Record<string, CallRecord[]>
}

interface Actions {
  setStage: (leadId: string, stage: LeadStage) => void
  addCall: (leadId: string, call: CallRecord) => void
  reset: () => void
}

export type LeadMutationsStore = State & Actions

export const useLeadMutationsStore = create<LeadMutationsStore>()(
  persist(
    (set) => ({
      stageOverrides: {},
      stageChangedAt: {},
      addedCalls: {},

      setStage: (leadId, stage) =>
        set((s) => ({
          stageOverrides: { ...s.stageOverrides, [leadId]: stage },
          stageChangedAt: { ...s.stageChangedAt, [leadId]: Date.now() },
        })),

      addCall: (leadId, call) =>
        set((s) => ({
          addedCalls: {
            ...s.addedCalls,
            [leadId]: [call, ...(s.addedCalls[leadId] ?? [])],
          },
        })),

      reset: () => set({ stageOverrides: {}, stageChangedAt: {}, addedCalls: {} }),
    }),
    {
      name: "uawell-lead-mutations",
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        const addedCalls: State["addedCalls"] = {}
        for (const [leadId, calls] of Object.entries(p.addedCalls ?? {})) {
          addedCalls[leadId] = calls.map((c) => ({ ...c, date: new Date(c.date) }))
        }
        return {
          ...current,
          stageOverrides: p.stageOverrides ?? {},
          stageChangedAt: p.stageChangedAt ?? {},
          addedCalls,
        }
      },
    },
  ),
)
