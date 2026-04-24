import type { CrmEvent, EventRegistration, Member, RegistrationEvaluation } from "@/types"
import { meetsTier } from "@/lib/membership-tiers"

/**
 * Counts registrations that occupy a confirmed seat.
 * Pending/waitlist/cancelled do not consume capacity.
 */
export function countActiveRegistrations(regs: readonly EventRegistration[]): number {
  return regs.filter((r) => r.status === "registered" || r.status === "attended").length
}

/**
 * Decides what happens if `user` clicks Register on `event`, given the current set of registrations.
 * Priority: past_event > tier_blocked > moderation > waitlist (capacity) > available.
 */
export function evaluateRegistration(
  event: CrmEvent,
  user: Member,
  regs: readonly EventRegistration[],
  now: Date = new Date(),
): RegistrationEvaluation {
  if (event.date.getTime() < now.getTime()) {
    return { outcome: "past_event", targetStatus: "cancelled", reasonKey: "register.pastEvent" }
  }

  if (!meetsTier(user.tier, event.minTier)) {
    const tier = event.minTier ?? "start"
    return {
      outcome: "tier_blocked",
      targetStatus: "cancelled",
      reasonKey: `register.tierRequired.${tier}`,
    }
  }

  if (event.requiresModeration) {
    return { outcome: "moderation", targetStatus: "pending", reasonKey: "register.moderationNotice" }
  }

  const active = countActiveRegistrations(regs)
  if (active >= event.capacity) {
    return { outcome: "waitlist", targetStatus: "waitlist", reasonKey: "register.waitlistNotice" }
  }

  return { outcome: "available", targetStatus: "registered" }
}

/**
 * When a confirmed registration is cancelled, find the first waitlist registration (FIFO by
 * registeredAt, then id for determinism) to auto-promote. Returns undefined when nothing to promote.
 */
export function findAutoPromotionCandidate(
  regs: readonly EventRegistration[],
): EventRegistration | undefined {
  const waitlist = regs
    .filter((r) => r.status === "waitlist")
    .sort((a, b) => {
      const diff = a.registeredAt.getTime() - b.registeredAt.getTime()
      if (diff !== 0) return diff
      return a.id.localeCompare(b.id)
    })
  return waitlist[0]
}
