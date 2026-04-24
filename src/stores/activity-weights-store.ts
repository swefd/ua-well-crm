import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface ActivityWeights {
  eventsAttended: number
  referrals: number
  feedback: number
  renewals: number
}

interface State {
  weights: ActivityWeights
}

interface Actions {
  setWeight: (key: keyof ActivityWeights, value: number) => void
  reset: () => void
}

export type ActivityWeightsStore = State & Actions

export const DEFAULT_WEIGHTS: ActivityWeights = {
  eventsAttended: 0.4,
  referrals: 0.2,
  feedback: 0.25,
  renewals: 0.15,
}

export const useActivityWeightsStore = create<ActivityWeightsStore>()(
  persist(
    (set) => ({
      weights: DEFAULT_WEIGHTS,
      setWeight: (key, value) =>
        set((s) => ({ weights: { ...s.weights, [key]: value } })),
      reset: () => set({ weights: DEFAULT_WEIGHTS }),
    }),
    { name: "uawell-activity-weights" },
  ),
)

export function normalizeWeights(w: ActivityWeights): ActivityWeights {
  const sum = w.eventsAttended + w.referrals + w.feedback + w.renewals
  if (sum <= 0) return DEFAULT_WEIGHTS
  return {
    eventsAttended: w.eventsAttended / sum,
    referrals: w.referrals / sum,
    feedback: w.feedback / sum,
    renewals: w.renewals / sum,
  }
}

/** Computes an activity score on a 1–5 scale from the component metrics. */
export function computeRating(
  metrics: { events: number; referrals: number; feedbackAvg: number; renewals: number },
  weights: ActivityWeights,
): number {
  const n = normalizeWeights(weights)
  // Normalize each metric to [0, 1]
  const eventsScore = Math.min(1, metrics.events / 20)
  const referralsScore = Math.min(1, metrics.referrals / 5)
  const feedbackScore = Math.min(1, Math.max(0, (metrics.feedbackAvg - 1) / 4))
  const renewalsScore = Math.min(1, metrics.renewals / 3)

  const combined =
    eventsScore * n.eventsAttended +
    referralsScore * n.referrals +
    feedbackScore * n.feedback +
    renewalsScore * n.renewals

  return 1 + combined * 4 // map [0,1] -> [1,5]
}
