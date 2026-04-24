import { create } from "zustand"
import { persist } from "zustand/middleware"

export type NotificationKind =
  | "event_registration"
  | "event_moderation"
  | "event_waitlist"
  | "event_reminder"
  | "payment_received"
  | "payment_overdue"
  | "invoice_paid"
  | "warm_up_sent"
  | "lead_moved"
  | "lead_idle"
  | "member_renewal"
  | "member_at_risk"
  | "feedback_received"
  | "guest_expires"
  | "system"

export type NotificationChannel = "portal" | "email" | "telegram" | "whatsapp"

export interface NotificationItem {
  id: string
  kind: NotificationKind
  title: string
  description?: string
  href?: string
  createdAt: Date
  read: boolean
}

export type ChannelPrefs = Record<NotificationChannel, boolean>

interface State {
  items: NotificationItem[]
  channelPrefs: Record<string, ChannelPrefs>
  reminderSchedule: { dayOfWeek: number; hour: number }
  dayBeforeHour: number
  weekBeforeDayOfWeek: number
  weekBeforeHour: number
}

interface Actions {
  push: (n: Omit<NotificationItem, "id" | "createdAt" | "read">) => NotificationItem
  markRead: (id: string) => void
  markAllRead: () => void
  clear: () => void
  setChannelPrefs: (memberId: string, prefs: Partial<ChannelPrefs>) => void
  setReminderSchedule: (s: Partial<State["reminderSchedule"]>) => void
  setDayBeforeHour: (hour: number) => void
  setWeekBefore: (dayOfWeek: number, hour: number) => void
}

export type NotificationStore = State & Actions

const DEFAULT_PREFS: ChannelPrefs = {
  portal: true,
  email: true,
  telegram: true,
  whatsapp: false,
}

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set) => ({
      items: [],
      channelPrefs: {},
      reminderSchedule: { dayOfWeek: 1, hour: 9 }, // Monday 9am weekly digest
      dayBeforeHour: 18,
      weekBeforeDayOfWeek: 6, // Saturday
      weekBeforeHour: 10,

      push: (n) => {
        const item: NotificationItem = {
          ...n,
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: new Date(),
          read: false,
        }
        set((s) => ({ items: [item, ...s.items].slice(0, 100) }))
        return item
      },

      markRead: (id) =>
        set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)) })),

      markAllRead: () =>
        set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),

      clear: () => set({ items: [] }),

      setChannelPrefs: (memberId, prefs) =>
        set((s) => ({
          channelPrefs: {
            ...s.channelPrefs,
            [memberId]: { ...(s.channelPrefs[memberId] ?? DEFAULT_PREFS), ...prefs },
          },
        })),

      setReminderSchedule: (r) =>
        set((s) => ({ reminderSchedule: { ...s.reminderSchedule, ...r } })),

      setDayBeforeHour: (hour) => set({ dayBeforeHour: hour }),

      setWeekBefore: (dayOfWeek, hour) =>
        set({ weekBeforeDayOfWeek: dayOfWeek, weekBeforeHour: hour }),
    }),
    {
      name: "uawell-notifications",
      partialize: (s) => ({
        items: s.items,
        channelPrefs: s.channelPrefs,
        reminderSchedule: s.reminderSchedule,
        dayBeforeHour: s.dayBeforeHour,
        weekBeforeDayOfWeek: s.weekBeforeDayOfWeek,
        weekBeforeHour: s.weekBeforeHour,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        return {
          ...current,
          ...p,
          items: (p.items ?? []).map((i) => ({ ...i, createdAt: new Date(i.createdAt) })),
        }
      },
    },
  ),
)

export function getMemberPrefs(memberId: string, all: Record<string, ChannelPrefs>): ChannelPrefs {
  return all[memberId] ?? DEFAULT_PREFS
}
