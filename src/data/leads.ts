import { faker, fakerDE, fakerUK } from "@faker-js/faker"
import type { Lead, LeadStage, LeadSource, CallRecord } from "@/types"

const STAGES: LeadStage[] = [
  "lead", "contact", "qualification", "invitation", "payment",
  "nurturing", "attendance", "proposal", "sale",
]

const STAGE_WEIGHTS = [0.25, 0.18, 0.15, 0.12, 0.08, 0.07, 0.06, 0.05, 0.04]

const SOURCES: LeadSource[] = ["facebook", "instagram", "referral", "organic", "website", "event"]
const SOURCE_WEIGHTS = [0.35, 0.25, 0.15, 0.1, 0.08, 0.07]

function pickWeighted<T>(items: T[], weights: number[]): T {
  const r = faker.number.float({ min: 0, max: 1 })
  let sum = 0
  for (let i = 0; i < items.length; i++) {
    sum += weights[i]
    if (r < sum) return items[i]
  }
  return items[items.length - 1]
}

function generateCallHistory(): CallRecord[] {
  const count = faker.number.int({ min: 0, max: 5 })
  const records: CallRecord[] = []
  for (let i = 0; i < count; i++) {
    const outcomes = ["answered", "no_answer", "callback", "not_interested"] as const
    records.push({
      id: faker.string.uuid(),
      date: faker.date.recent({ days: 60 }),
      duration: faker.number.int({ min: 1, max: 25 }),
      outcome: faker.helpers.arrayElement(outcomes),
      notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.4 }),
    })
  }
  return records.sort((a, b) => b.date.getTime() - a.date.getTime())
}

export function generateLeads(managerIds: string[]): Lead[] {
  const count = 200
  const leads: Lead[] = []

  for (let i = 0; i < count; i++) {
    const isUkrainian = faker.number.float({ min: 0, max: 1 }) > 0.3
    const f = isUkrainian ? fakerUK : fakerDE
    const firstName = f.person.firstName()
    const lastName = f.person.lastName()
    const isMunich = faker.number.float({ min: 0, max: 1 }) < 0.6
    const createdAt = faker.date.between({
      from: new Date("2025-09-01"),
      to: new Date("2026-04-20"),
    })

    leads.push({
      id: `lead-${i + 1}`,
      firstName,
      lastName,
      email: faker.internet.email({ firstName, lastName, provider: "gmail.com" }).toLowerCase(),
      phone: `+49 ${faker.string.numeric(3)} ${faker.string.numeric(7)}`,
      city: isMunich ? "München" : "Augsburg",
      source: pickWeighted(SOURCES, SOURCE_WEIGHTS),
      stage: pickWeighted(STAGES, STAGE_WEIGHTS),
      managerId: faker.helpers.arrayElement(managerIds),
      franchiseId: isMunich ? "fr-munich" : "fr-augsburg",
      notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.3 }),
      createdAt,
      updatedAt: faker.date.between({ from: createdAt, to: new Date("2026-04-24") }),
      callHistory: generateCallHistory(),
    })
  }

  return leads
}
