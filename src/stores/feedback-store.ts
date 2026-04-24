import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface FeedbackEntry {
  id: string
  eventId: string
  memberId: string
  memberName: string
  liked: boolean
  wouldRepeat: boolean
  rating: number // 1-5
  comment?: string
  submittedAt: Date
}

interface State {
  entries: Record<string, FeedbackEntry[]> // eventId -> entries
}

interface Actions {
  submit: (entry: Omit<FeedbackEntry, "id" | "submittedAt">) => FeedbackEntry
  myFeedback: (eventId: string, memberId: string) => FeedbackEntry | undefined
  reset: () => void
}

export type FeedbackStore = State & Actions

export const useFeedbackStore = create<FeedbackStore>()(
  persist(
    (set, get) => ({
      entries: {},

      submit: (entry) => {
        const saved: FeedbackEntry = {
          ...entry,
          id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          submittedAt: new Date(),
        }
        set((s) => {
          const existing = s.entries[entry.eventId] ?? []
          const dedup = existing.filter((e) => e.memberId !== entry.memberId)
          return {
            entries: { ...s.entries, [entry.eventId]: [saved, ...dedup] },
          }
        })
        return saved
      },

      myFeedback: (eventId, memberId) =>
        (get().entries[eventId] ?? []).find((e) => e.memberId === memberId),

      reset: () => set({ entries: {} }),
    }),
    {
      name: "uawell-event-feedback",
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        const entries: State["entries"] = {}
        for (const [eventId, list] of Object.entries(p.entries ?? {})) {
          entries[eventId] = list.map((e) => ({ ...e, submittedAt: new Date(e.submittedAt) }))
        }
        return { ...current, entries }
      },
    },
  ),
)

export function aggregateFeedback(list: readonly FeedbackEntry[]) {
  if (list.length === 0) return { count: 0, liked: 0, wouldRepeat: 0, avgRating: 0 }
  const liked = list.filter((e) => e.liked).length
  const wouldRepeat = list.filter((e) => e.wouldRepeat).length
  const avgRating = list.reduce((s, e) => s + e.rating, 0) / list.length
  return {
    count: list.length,
    liked,
    wouldRepeat,
    avgRating,
    likedPct: (liked / list.length) * 100,
    wouldRepeatPct: (wouldRepeat / list.length) * 100,
  }
}
