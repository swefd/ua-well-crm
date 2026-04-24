import type { Invoice, InvoiceStatus } from "@/types"

export function getEffectiveStatus(
  invoice: Invoice,
  overrides: Record<string, InvoiceStatus>,
): InvoiceStatus {
  return overrides[invoice.id] ?? invoice.status
}

export function getEffectivePaidAt(
  invoice: Invoice,
  paidAtOverrides: Record<string, Date>,
): Date | undefined {
  return paidAtOverrides[invoice.id] ?? invoice.paidAt
}

export function isOpenMeetupInvoice(invoice: Invoice): boolean {
  if (invoice.amount !== 40) return false
  const d = invoice.description.toLowerCase()
  return d.includes("open meetup") || d.includes("open meetup teilnahme")
}

export const INVOICE_STATUS_CLASS: Record<InvoiceStatus, string> = {
  draft: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  sent: "bg-blue-200 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  paid: "bg-emerald-200 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  overdue: "bg-rose-200 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200",
  cancelled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
}
