export type Locale = "uk" | "de"

// --- Franchise ---
export interface Franchise {
  id: string
  name: string
  city: string
  country: string
  headManagerId: string
  createdAt: Date
}

// --- Manager ---
export type ManagerRole = "owner" | "head_manager" | "sales_manager"

export interface Manager {
  id: string
  name: string
  email: string
  phone: string
  role: ManagerRole
  franchiseId: string
  avatarUrl?: string
}

// --- Lead ---
export type LeadStage =
  | "lead"
  | "contact"
  | "qualification"
  | "invitation"
  | "payment"
  | "nurturing"
  | "attendance"
  | "proposal"
  | "sale"

export type LeadSource = "facebook" | "instagram" | "referral" | "organic" | "website" | "event"

export interface CallRecord {
  id: string
  date: Date
  duration: number
  outcome: "answered" | "no_answer" | "callback" | "not_interested"
  notes?: string
}

export interface Lead {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  source: LeadSource
  stage: LeadStage
  managerId: string
  franchiseId: string
  notes?: string
  createdAt: Date
  updatedAt: Date
  callHistory: CallRecord[]
}

// --- Member ---
export type MembershipTier = "start" | "standard" | "business"
export type MemberStatus = "active" | "expired" | "paused"

export interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  company?: string
  position?: string
  tier: MembershipTier
  status: MemberStatus
  joinDate: Date
  renewalDate: Date
  franchiseId: string
  referralCode: string
  referredById?: string
  eventsAttended: number
  activityRating: number
  avatarUrl?: string
}

// --- Event ---
export type EventType =
  | "networking"
  | "workshop"
  | "masterclass"
  | "mastermind"
  | "sports"
  | "online"
  | "meetup"

export type EventFormat = "online" | "offline" | "hybrid"

export type RegistrationStatus = "registered" | "pending" | "waitlist" | "cancelled" | "attended"

export interface EventRegistration {
  id: string
  memberId?: string
  leadId?: string
  name: string
  email: string
  status: RegistrationStatus
  registeredAt: Date
}

export interface CrmEvent {
  id: string
  name: string
  type: EventType
  format: EventFormat
  date: Date
  endDate: Date
  city: string
  address?: string
  franchiseId: string
  capacity: number
  registeredCount: number
  price: number
  description?: string
  registrations: EventRegistration[]
  /** Lowest membership tier allowed to register. Undefined = open to all. */
  minTier?: MembershipTier
  /** When true, direct registration is not possible — requires admin approval. */
  requiresModeration?: boolean
}

// --- Registration flow evaluation ---
export type RegistrationOutcome = "available" | "waitlist" | "moderation" | "tier_blocked" | "past_event"

export interface RegistrationEvaluation {
  outcome: RegistrationOutcome
  /** Target status the registration will land in if the user confirms. */
  targetStatus: RegistrationStatus
  /** Human-readable reason (i18n key or free text) for blocked/informational outcomes. */
  reasonKey?: string
}

// --- Finance ---
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled"

export interface Invoice {
  id: string
  number: string
  memberId: string
  franchiseId: string
  amount: number
  status: InvoiceStatus
  description: string
  issuedAt: Date
  dueDate: Date
  paidAt?: Date
}

export type PaymentType = "membership" | "event" | "upgrade"

export interface Payment {
  id: string
  invoiceId?: string
  memberId: string
  amount: number
  type: PaymentType
  date: Date
  method: "bank_transfer" | "card" | "cash"
}

// --- Dashboard ---
export interface DashboardStats {
  totalMembers: number
  activeLeads: number
  revenueMTD: number
  upcomingEvents: number
  conversionRate: number
  avgOccupancy: number
  revenueByMonth: Array<{ month: string; munich: number; augsburg: number }>
  salesFunnel: Array<{ stage: LeadStage; count: number; label: string }>
  membershipDistribution: Array<{ tier: MembershipTier; count: number; label: string }>
  recentActivity: ActivityItem[]
  upcomingEventsList: CrmEvent[]
}

export interface ActivityItem {
  id: string
  type: "new_member" | "new_lead" | "payment" | "event_registration" | "tier_upgrade"
  description: string
  timestamp: Date
}
