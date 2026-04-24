import {
  Handshake,
  GraduationCap,
  Star,
  Brain,
  Dumbbell,
  Monitor,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { EventType, EventFormat } from "@/types"

export interface EventTypeConfig {
  icon: LucideIcon
  color: string
  badgeClass: string
}

export const EVENT_TYPE_CONFIG: Record<EventType, EventTypeConfig> = {
  networking: { icon: Handshake, color: "#3b82f6", badgeClass: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200" },
  workshop: { icon: GraduationCap, color: "#8b5cf6", badgeClass: "bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200" },
  masterclass: { icon: Star, color: "#f59e0b", badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200" },
  mastermind: { icon: Brain, color: "#ec4899", badgeClass: "bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-200" },
  sports: { icon: Dumbbell, color: "#10b981", badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200" },
  online: { icon: Monitor, color: "#6366f1", badgeClass: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200" },
  meetup: { icon: Users, color: "#f97316", badgeClass: "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200" },
}

export const EVENT_FORMAT_CLASS: Record<EventFormat, string> = {
  online: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200",
  offline: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  hybrid: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-200",
}
