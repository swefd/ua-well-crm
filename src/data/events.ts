import { faker } from "@faker-js/faker"
import type { CrmEvent, EventType, EventFormat, EventRegistration, MembershipTier, RegistrationStatus } from "@/types"
import type { Member } from "@/types"

const MIN_TIER_BY_TYPE: Partial<Record<EventType, MembershipTier>> = {
  mastermind: "business",
  masterclass: "standard",
  workshop: "standard",
}

const MODERATION_BY_TYPE: Partial<Record<EventType, boolean>> = {
  mastermind: true,
}

const EVENT_TYPES: EventType[] = [
  "networking", "workshop", "masterclass", "mastermind", "sports", "online", "meetup",
]

const EVENT_NAMES: Record<EventType, string[]> = {
  networking: ["Business Networking Evening", "Entrepreneur Meetup", "Founders Night", "Business Breakfast"],
  workshop: ["Marketing Workshop", "Sales Techniques", "Financial Planning", "Leadership Skills"],
  masterclass: ["Growth Strategies Masterclass", "Digital Marketing Deep Dive", "Scaling Your Business"],
  mastermind: ["CEO Mastermind Group", "Startup Founders Circle", "Business Strategy Session"],
  sports: ["Business Run München", "Tennis Tournament", "Golf Day", "Padel Tournament"],
  online: ["Webinar: Tax in Germany", "Online Q&A Session", "Virtual Networking", "Digital Workshop"],
  meetup: ["Open Meetup München", "Open Meetup Augsburg", "Community Day", "Welcome Session"],
}

const ADDRESSES: Record<string, string[]> = {
  München: [
    "Maximilianstraße 35, 80539 München",
    "Leopoldstraße 28, 80802 München",
    "Prinzregentenstraße 1, 80538 München",
    "Nymphenburger Str. 86, 80636 München",
  ],
  Augsburg: [
    "Maximilianstraße 59, 86150 Augsburg",
    "Karlstraße 18, 86150 Augsburg",
    "Bürgermeister-Fischer-Str. 12, 86159 Augsburg",
  ],
}

function generateRegistrations(members: Member[], capacity: number): EventRegistration[] {
  const regCount = faker.number.int({ min: Math.floor(capacity * 0.4), max: capacity })
  const selected = faker.helpers.arrayElements(members, Math.min(regCount, members.length))
  const statuses: RegistrationStatus[] = ["registered", "attended", "cancelled", "pending", "waitlist"]
  const statusWeights = [0.4, 0.35, 0.1, 0.1, 0.05]

  return selected.map((m) => {
    const r = faker.number.float({ min: 0, max: 1 })
    let status: RegistrationStatus = "registered"
    let sum = 0
    for (let i = 0; i < statuses.length; i++) {
      sum += statusWeights[i]
      if (r < sum) { status = statuses[i]; break }
    }
    return {
      id: faker.string.uuid(),
      memberId: m.id,
      name: `${m.firstName} ${m.lastName}`,
      email: m.email,
      status,
      registeredAt: faker.date.recent({ days: 30 }),
    }
  })
}

export function generateEvents(members: Member[]): CrmEvent[] {
  const events: CrmEvent[] = []

  for (let i = 0; i < 30; i++) {
    const isPast = i < 15
    const type = faker.helpers.arrayElement(EVENT_TYPES)
    const isMunich = faker.number.float({ min: 0, max: 1 }) < 0.6
    const city = isMunich ? "München" : "Augsburg"
    const format: EventFormat = type === "online" ? "online" : faker.helpers.arrayElement(["offline", "hybrid"])
    const capacity = type === "sports" ? faker.number.int({ min: 16, max: 32 })
      : type === "mastermind" ? faker.number.int({ min: 8, max: 15 })
      : type === "meetup" ? faker.number.int({ min: 30, max: 80 })
      : faker.number.int({ min: 20, max: 50 })

    const date = isPast
      ? faker.date.between({ from: new Date("2025-10-01"), to: new Date("2026-04-20") })
      : faker.date.between({ from: new Date("2026-04-25"), to: new Date("2026-09-30") })
    const endDate = new Date(date)
    endDate.setHours(endDate.getHours() + faker.number.int({ min: 2, max: 4 }))

    const cityMembers = members.filter((m) => m.city === city || type === "online")
    const registrations = generateRegistrations(cityMembers, capacity)
    const isOpenMeetup = type === "meetup"

    events.push({
      id: `evt-${i + 1}`,
      name: faker.helpers.arrayElement(EVENT_NAMES[type]),
      type,
      format,
      date,
      endDate,
      city,
      address: format !== "online" ? faker.helpers.arrayElement(ADDRESSES[city]) : undefined,
      franchiseId: isMunich ? "fr-munich" : "fr-augsburg",
      capacity,
      registeredCount: registrations.filter((r) => r.status !== "cancelled").length,
      price: isOpenMeetup ? 40 : type === "masterclass" ? 120 : type === "workshop" ? 80 : 0,
      description: faker.lorem.paragraph(),
      registrations,
      minTier: MIN_TIER_BY_TYPE[type],
      requiresModeration: MODERATION_BY_TYPE[type] ?? false,
    })
  }

  return events.sort((a, b) => a.date.getTime() - b.date.getTime())
}
