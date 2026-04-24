import { faker } from "@faker-js/faker"
import type { Invoice, InvoiceStatus, Payment, PaymentType, Member } from "@/types"

const TIER_PRICES: Record<string, number> = {
  start: 300,
  standard: 600,
  business: 1200,
}

export function generateInvoices(members: Member[]): { invoices: Invoice[]; payments: Payment[] } {
  const invoices: Invoice[] = []
  const payments: Payment[] = []
  let invoiceCounter = 1

  for (const member of members) {
    if (member.status === "expired" && faker.number.float({ min: 0, max: 1 }) > 0.5) continue

    const amount = TIER_PRICES[member.tier]
    const issuedAt = new Date(member.joinDate)
    issuedAt.setDate(issuedAt.getDate() - faker.number.int({ min: 1, max: 14 }))
    const dueDate = new Date(issuedAt)
    dueDate.setDate(dueDate.getDate() + 14)

    const statusRoll = faker.number.float({ min: 0, max: 1 })
    let status: InvoiceStatus = "paid"
    if (statusRoll > 0.85) status = "overdue"
    else if (statusRoll > 0.75) status = "sent"
    else if (statusRoll > 0.7) status = "draft"

    const paidAt = status === "paid"
      ? faker.date.between({ from: issuedAt, to: dueDate })
      : undefined

    const invNumber = `UW-${member.franchiseId === "fr-munich" ? "M" : "A"}-${String(invoiceCounter).padStart(4, "0")}`
    invoiceCounter++

    invoices.push({
      id: `inv-${invoices.length + 1}`,
      number: invNumber,
      memberId: member.id,
      franchiseId: member.franchiseId,
      amount,
      status,
      description: `Mitgliedschaft ${member.tier.charAt(0).toUpperCase() + member.tier.slice(1)} — Jahresbeitrag`,
      issuedAt,
      dueDate,
      paidAt,
    })

    if (status === "paid" && paidAt) {
      payments.push({
        id: `pay-${payments.length + 1}`,
        invoiceId: `inv-${invoices.length}`,
        memberId: member.id,
        amount,
        type: "membership" as PaymentType,
        date: paidAt,
        method: faker.helpers.arrayElement(["bank_transfer", "card", "cash"]),
      })
    }

    // Some members have event payment invoices
    if (faker.number.float({ min: 0, max: 1 }) < 0.4) {
      const evtAmount = faker.helpers.arrayElement([40, 80, 120])
      const evtIssued = faker.date.between({ from: member.joinDate, to: new Date("2026-04-20") })
      const evtDue = new Date(evtIssued)
      evtDue.setDate(evtDue.getDate() + 7)
      const evtStatus: InvoiceStatus = faker.helpers.arrayElement(["paid", "paid", "paid", "sent"])
      const evtPaid = evtStatus === "paid" ? faker.date.between({ from: evtIssued, to: evtDue }) : undefined

      const evtInvNumber = `UW-${member.franchiseId === "fr-munich" ? "M" : "A"}-${String(invoiceCounter).padStart(4, "0")}`
      invoiceCounter++

      invoices.push({
        id: `inv-${invoices.length + 1}`,
        number: evtInvNumber,
        memberId: member.id,
        franchiseId: member.franchiseId,
        amount: evtAmount,
        status: evtStatus,
        description: evtAmount === 40 ? "Open Meetup Teilnahme" : evtAmount === 80 ? "Workshop Teilnahme" : "Masterclass Teilnahme",
        issuedAt: evtIssued,
        dueDate: evtDue,
        paidAt: evtPaid,
      })

      if (evtPaid) {
        payments.push({
          id: `pay-${payments.length + 1}`,
          invoiceId: `inv-${invoices.length}`,
          memberId: member.id,
          amount: evtAmount,
          type: "event" as PaymentType,
          date: evtPaid,
          method: faker.helpers.arrayElement(["bank_transfer", "card", "cash"]),
        })
      }
    }
  }

  return { invoices, payments }
}
