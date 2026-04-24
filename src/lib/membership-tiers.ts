import type { MembershipTier } from "@/types"

export const TIER_RANK: Record<MembershipTier, number> = {
  start: 0,
  standard: 1,
  business: 2,
}

export function meetsTier(actual: MembershipTier, required?: MembershipTier): boolean {
  if (!required) return true
  return TIER_RANK[actual] >= TIER_RANK[required]
}

export interface TierConfig {
  price: number
  color: string
  badgeClass: string
  benefits: string[]
}

export const TIER_CONFIG: Record<MembershipTier, TierConfig> = {
  start: {
    price: 300,
    color: "#3b82f6",
    badgeClass: "bg-blue-200 text-blue-900 dark:bg-blue-900/60 dark:text-blue-100",
    benefits: [
      "Доступ до Open Meetups",
      "Каталог учасників",
      "Базові заходи",
    ],
  },
  standard: {
    price: 600,
    color: "#8b5cf6",
    badgeClass: "bg-violet-200 text-violet-900 dark:bg-violet-900/60 dark:text-violet-100",
    benefits: [
      "Все з Start",
      "Workshops та Masterclasses",
      "Mastermind групи",
      "Спортивні заходи",
    ],
  },
  business: {
    price: 1200,
    color: "#f59e0b",
    badgeClass: "bg-amber-200 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100",
    benefits: [
      "Все з Standard",
      "Ексклюзивні бізнес-заходи",
      "Пріоритетна реєстрація",
      "VIP нетворкінг",
      "Доступ до всіх міст",
    ],
  },
}
