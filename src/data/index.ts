import { faker, fakerDE, fakerUK } from "@faker-js/faker"

faker.seed(42)
fakerDE.seed(42)
fakerUK.seed(42)
const REF_DATE = new Date("2026-06-01")
faker.setDefaultRefDate(REF_DATE)
fakerDE.setDefaultRefDate(REF_DATE)
fakerUK.setDefaultRefDate(REF_DATE)

import { franchises } from "./franchises"
import { managers } from "./managers"
import { generateMembers } from "./members"
import { generateLeads } from "./leads"
import { generateEvents } from "./events"
import { generateInvoices } from "./invoices"
import { computeDashboardStats } from "./stats"

export const members = generateMembers()
export const leads = generateLeads(managers.filter((m) => m.role !== "owner").map((m) => m.id))
export const events = generateEvents(members)
const { invoices: generatedInvoices, payments: generatedPayments } = generateInvoices(members)
export const invoices = generatedInvoices
export const payments = generatedPayments
export const stats = computeDashboardStats(members, leads, events, invoices, payments)

export { franchises, managers }
