import { faker, fakerDE, fakerUK } from "@faker-js/faker"
import type { Member, MembershipTier, MemberStatus } from "@/types"

const TIERS: MembershipTier[] = ["start", "standard", "business"]
const TIER_WEIGHTS = [0.4, 0.35, 0.25]

const COMPANIES = [
  "TechBridge GmbH", "Digital Solutions DE", "AutoParts München", "BioMarkt Bayern",
  "FinTech Hub", "Creative Studio", "Logistik Pro", "Solar Energy DE",
  "MedTech Innovations", "EduTech GmbH", "Green Building AG", "DataWave Systems",
  "CyberNet Solutions", "FoodTech Bayern", "CloudOps DE", "SmartHome Systems",
  "AI Consulting Group", "BauProjekt GmbH", "PharmaTech DE", "EventPro München",
]

const POSITIONS = [
  "CEO", "Geschäftsführer", "CTO", "COO", "Founder",
  "Managing Director", "Head of Sales", "Marketing Director",
  "Product Manager", "Senior Developer", "Business Development",
  "Operations Manager", "Finance Director", "HR Director",
]

function pickTier(): MembershipTier {
  const r = faker.number.float({ min: 0, max: 1 })
  if (r < TIER_WEIGHTS[0]) return TIERS[0]
  if (r < TIER_WEIGHTS[0] + TIER_WEIGHTS[1]) return TIERS[1]
  return TIERS[2]
}

export function generateMembers(): Member[] {
  const count = 80
  const members: Member[] = []

  for (let i = 0; i < count; i++) {
    const isUkrainian = faker.number.float({ min: 0, max: 1 }) > 0.3
    const f = isUkrainian ? fakerUK : fakerDE
    const firstName = f.person.firstName()
    const lastName = f.person.lastName()
    const isMunich = faker.number.float({ min: 0, max: 1 }) < 0.6
    const tier = pickTier()
    const joinDate = faker.date.between({
      from: new Date("2024-03-01"),
      to: new Date("2026-04-01"),
    })
    const renewalDate = new Date(joinDate)
    renewalDate.setFullYear(renewalDate.getFullYear() + 1)

    const statusRoll = faker.number.float({ min: 0, max: 1 })
    let status: MemberStatus = "active"
    if (statusRoll > 0.85) status = "expired"
    else if (statusRoll > 0.8) status = "paused"

    members.push({
      id: `mem-${i + 1}`,
      firstName,
      lastName,
      email: faker.internet.email({ firstName, lastName, provider: "gmail.com" }).toLowerCase(),
      phone: `+49 ${faker.string.numeric(3)} ${faker.string.numeric(7)}`,
      city: isMunich ? "München" : "Augsburg",
      company: faker.helpers.maybe(() => faker.helpers.arrayElement(COMPANIES), { probability: 0.8 }),
      position: faker.helpers.maybe(() => faker.helpers.arrayElement(POSITIONS), { probability: 0.7 }),
      tier,
      status,
      joinDate,
      renewalDate,
      franchiseId: isMunich ? "fr-munich" : "fr-augsburg",
      referralCode: `REF-${lastName.toUpperCase().slice(0, 4)}${faker.string.numeric(3)}`,
      referredById: i > 10 ? faker.helpers.maybe(() => `mem-${faker.number.int({ min: 1, max: Math.min(i, 10) })}`, { probability: 0.3 }) : undefined,
      eventsAttended: faker.number.int({ min: 0, max: tier === "business" ? 20 : tier === "standard" ? 12 : 5 }),
      activityRating: faker.number.float({ min: tier === "business" ? 3 : 1, max: 5, multipleOf: 0.1 }),
    })
  }

  return members
}
