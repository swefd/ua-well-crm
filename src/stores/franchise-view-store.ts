import { create } from "zustand"
import { persist } from "zustand/middleware"

export type FranchiseView = "all" | string

interface FranchiseViewStore {
  selected: FranchiseView
  setSelected: (v: FranchiseView) => void
}

export const useFranchiseViewStore = create<FranchiseViewStore>()(
  persist(
    (set) => ({
      selected: "all",
      setSelected: (selected) => set({ selected }),
    }),
    { name: "uawell-franchise-view" },
  ),
)

export function matchesFranchise<T extends { franchiseId?: string }>(
  item: T,
  selected: FranchiseView,
): boolean {
  if (selected === "all") return true
  return item.franchiseId === selected
}
