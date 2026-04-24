import type { LeadStage, LeadSource } from "@/types"

export const ALL_LEAD_STAGES: LeadStage[] = [
  "lead", "contact", "qualification", "invitation", "payment",
  "nurturing", "attendance", "proposal", "sale",
]

export const LEAD_STAGE_CLASS: Record<LeadStage, string> = {
  lead: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  contact: "bg-blue-200 text-blue-900 dark:bg-blue-900/60 dark:text-blue-100",
  qualification: "bg-violet-200 text-violet-900 dark:bg-violet-900/60 dark:text-violet-100",
  invitation: "bg-amber-200 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100",
  payment: "bg-orange-200 text-orange-900 dark:bg-orange-900/60 dark:text-orange-100",
  nurturing: "bg-cyan-200 text-cyan-900 dark:bg-cyan-900/60 dark:text-cyan-100",
  attendance: "bg-teal-200 text-teal-900 dark:bg-teal-900/60 dark:text-teal-100",
  proposal: "bg-indigo-200 text-indigo-900 dark:bg-indigo-900/60 dark:text-indigo-100",
  sale: "bg-emerald-200 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-100",
}

export const LEAD_SOURCE_CLASS: Record<LeadSource, string> = {
  facebook: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  instagram: "bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-200",
  referral: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200",
  organic: "bg-gray-100 text-gray-800 dark:bg-gray-900/50 dark:text-gray-200",
  website: "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200",
  event: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200",
}

export function leadStageVariant(
  s: LeadStage,
): "default" | "secondary" | "outline" | "destructive" {
  switch (s) {
    case "sale":
      return "default"
    case "proposal":
    case "attendance":
      return "secondary"
    default:
      return "outline"
  }
}
