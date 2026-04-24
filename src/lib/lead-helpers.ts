import type { CallRecord, Lead, LeadStage } from "@/types"

export function getEffectiveStage(
  lead: Lead,
  stageOverrides: Record<string, LeadStage>,
): LeadStage {
  return stageOverrides[lead.id] ?? lead.stage
}

export function getEffectiveCalls(
  lead: Lead,
  addedCalls: Record<string, CallRecord[]>,
): CallRecord[] {
  const extra = addedCalls[lead.id] ?? []
  return [...extra, ...lead.callHistory].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  )
}

export function getManagerProductivityToday(
  leads: readonly Lead[],
  addedCalls: Record<string, CallRecord[]>,
  stageChangedAt: Record<string, number>,
  stageOverrides: Record<string, LeadStage>,
  managerId: string,
  day: Date = new Date(),
) {
  const start = new Date(day)
  start.setHours(0, 0, 0, 0)
  const startMs = start.getTime()

  const managedLeads = leads.filter((l) => l.managerId === managerId)
  const managedIds = new Set(managedLeads.map((l) => l.id))

  let calls = 0
  let totalDuration = 0
  let answered = 0
  for (const leadId of Object.keys(addedCalls)) {
    if (!managedIds.has(leadId)) continue
    for (const c of addedCalls[leadId] ?? []) {
      if (c.date.getTime() < startMs) continue
      calls++
      totalDuration += c.duration
      if (c.outcome === "answered") answered++
    }
  }

  let invitesToday = 0
  let closesToday = 0
  for (const [leadId, ts] of Object.entries(stageChangedAt)) {
    if (!managedIds.has(leadId)) continue
    if (ts < startMs) continue
    const stage = stageOverrides[leadId]
    if (stage === "invitation") invitesToday++
    if (stage === "sale") closesToday++
  }

  return {
    calls,
    answered,
    avgDurationMin: calls > 0 ? totalDuration / calls : 0,
    invitesToday,
    closesToday,
  }
}
