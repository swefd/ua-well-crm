import { format } from "date-fns"
import type { DashboardStats, Lead, Member, CrmEvent, Invoice, Payment, LeadStage, ActivityItem } from "@/types"

const STAGE_LABELS: Record<LeadStage, string> = {
  lead: "Lead",
  contact: "Контакт",
  qualification: "Кваліфікація",
  invitation: "Запрошення",
  payment: "Оплата",
  nurturing: "Прогрів",
  attendance: "Відвідування",
  proposal: "Пропозиція",
  sale: "Продаж",
}

const ALL_STAGES: LeadStage[] = [
  "lead", "contact", "qualification", "invitation", "payment",
  "nurturing", "attendance", "proposal", "sale",
]

export function computeDashboardStats(
  members: Member[],
  leads: Lead[],
  events: CrmEvent[],
  invoices: Invoice[],
  payments: Payment[],
): DashboardStats {
  const now = new Date("2026-04-24")
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const totalMembers = members.filter((m) => m.status === "active").length
  const activeLeads = leads.filter((l) => l.stage !== "sale").length
  const revenueMTD = payments
    .filter((p) => p.date >= startOfMonth && p.date <= now)
    .reduce((sum, p) => sum + p.amount, 0)
  const upcomingEvents = events.filter((e) => e.date > now).length
  const salesCount = leads.filter((l) => l.stage === "sale").length
  const conversionRate = leads.length > 0 ? (salesCount / leads.length) * 100 : 0
  const eventsWithCapacity = events.filter((e) => e.capacity > 0)
  const avgOccupancy = eventsWithCapacity.length > 0
    ? eventsWithCapacity.reduce((s, e) => s + (e.registeredCount / e.capacity) * 100, 0) / eventsWithCapacity.length
    : 0

  // Revenue by month (last 6 months)
  const revenueByMonth: DashboardStats["revenueByMonth"] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    const monthLabel = format(d, "MMM yyyy")
    const monthPayments = payments.filter((p) => p.date >= d && p.date <= monthEnd)
    const munich = monthPayments
      .filter((p) => {
        const inv = invoices.find((inv) => inv.id === p.invoiceId)
        return inv?.franchiseId === "fr-munich"
      })
      .reduce((s, p) => s + p.amount, 0)
    const augsburg = monthPayments
      .filter((p) => {
        const inv = invoices.find((inv) => inv.id === p.invoiceId)
        return inv?.franchiseId === "fr-augsburg"
      })
      .reduce((s, p) => s + p.amount, 0)
    revenueByMonth.push({ month: monthLabel, munich, augsburg })
  }

  // Sales funnel
  const salesFunnel = ALL_STAGES.map((stage) => ({
    stage,
    count: leads.filter((l) => l.stage === stage).length,
    label: STAGE_LABELS[stage],
  }))

  // Membership distribution
  const membershipDistribution = (["start", "standard", "business"] as const).map((tier) => ({
    tier,
    count: members.filter((m) => m.tier === tier && m.status === "active").length,
    label: tier.charAt(0).toUpperCase() + tier.slice(1),
  }))

  // Recent activity
  const recentActivity: ActivityItem[] = [
    ...members.slice(-5).map((m) => ({
      id: `act-mem-${m.id}`,
      type: "new_member" as const,
      description: `${m.firstName} ${m.lastName} приєднався як ${m.tier}`,
      timestamp: m.joinDate,
    })),
    ...leads.slice(-5).map((l) => ({
      id: `act-lead-${l.id}`,
      type: "new_lead" as const,
      description: `Новий лід: ${l.firstName} ${l.lastName} (${l.source})`,
      timestamp: l.createdAt,
    })),
    ...payments.slice(-5).map((p) => ({
      id: `act-pay-${p.id}`,
      type: "payment" as const,
      description: `Оплата €${p.amount} від учасника`,
      timestamp: p.date,
    })),
  ]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 10)

  // Upcoming events
  const upcomingEventsList = events
    .filter((e) => e.date > now)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 5)

  return {
    totalMembers,
    activeLeads,
    revenueMTD,
    upcomingEvents,
    conversionRate,
    avgOccupancy,
    revenueByMonth,
    salesFunnel,
    membershipDistribution,
    recentActivity,
    upcomingEventsList,
  }
}
