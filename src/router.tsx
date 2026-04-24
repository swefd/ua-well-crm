import { lazy, Suspense } from "react"
import { createHashRouter } from "react-router"

import { RootLayout } from "@/components/layout/root-layout"
import { Skeleton } from "@/components/ui/skeleton"

const DashboardPage = lazy(() => import("@/pages/dashboard"))
const LeadsListPage = lazy(() => import("@/pages/leads/list"))
const LeadsKanbanPage = lazy(() => import("@/pages/leads/kanban"))
const LeadDetailPage = lazy(() => import("@/pages/leads/detail"))
const MembersListPage = lazy(() => import("@/pages/members/list"))
const MemberDetailPage = lazy(() => import("@/pages/members/detail"))
const ReferralsPage = lazy(() => import("@/pages/members/referrals"))
const EventsListPage = lazy(() => import("@/pages/events/list"))
const EventDetailPage = lazy(() => import("@/pages/events/detail"))
const EventModerationPage = lazy(() => import("@/pages/events/moderation"))
const FinanceDashboardPage = lazy(() => import("@/pages/finance/index"))
const InvoicesListPage = lazy(() => import("@/pages/finance/invoices"))
const InvoiceDetailPage = lazy(() => import("@/pages/finance/invoice-detail"))
const RenewalsPage = lazy(() => import("@/pages/finance/renewals"))
const FranchisesListPage = lazy(() => import("@/pages/franchises/list"))
const FranchiseDetailPage = lazy(() => import("@/pages/franchises/detail"))
const ManagersListPage = lazy(() => import("@/pages/managers/list"))
const ManagerDetailPage = lazy(() => import("@/pages/managers/detail"))
const NotificationSettingsPage = lazy(() => import("@/pages/settings/notifications"))
const ActivityRatingSettingsPage = lazy(() => import("@/pages/settings/activity-rating"))

function PageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-72" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

const lazyWrap = (Component: React.LazyExoticComponent<React.ComponentType>) => (
  <Suspense fallback={<PageFallback />}>
    <Component />
  </Suspense>
)

export const router = createHashRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        element: lazyWrap(DashboardPage),
        handle: { titleKey: "nav.dashboard" },
      },
      {
        path: "leads",
        handle: { titleKey: "nav.leads" },
        children: [
          { index: true, element: lazyWrap(LeadsListPage) },
          {
            path: "kanban",
            element: lazyWrap(LeadsKanbanPage),
            handle: { titleKey: "leads.kanban" },
          },
          {
            path: ":leadId",
            element: lazyWrap(LeadDetailPage),
            handle: { titleKey: "nav.leads" },
          },
        ],
      },
      {
        path: "members",
        handle: { titleKey: "nav.members" },
        children: [
          { index: true, element: lazyWrap(MembersListPage) },
          {
            path: "referrals",
            element: lazyWrap(ReferralsPage),
            handle: { titleKey: "members.referrals.navTitle" },
          },
          {
            path: ":memberId",
            element: lazyWrap(MemberDetailPage),
            handle: { titleKey: "nav.members" },
          },
        ],
      },
      {
        path: "events",
        handle: { titleKey: "nav.events" },
        children: [
          { index: true, element: lazyWrap(EventsListPage) },
          {
            path: "moderation",
            element: lazyWrap(EventModerationPage),
            handle: { titleKey: "events.moderation.navTitle" },
          },
          {
            path: ":eventId",
            element: lazyWrap(EventDetailPage),
            handle: { titleKey: "nav.events" },
          },
        ],
      },
      {
        path: "finance",
        handle: { titleKey: "nav.finance" },
        children: [
          { index: true, element: lazyWrap(FinanceDashboardPage) },
          {
            path: "invoices",
            element: lazyWrap(InvoicesListPage),
            handle: { titleKey: "finance.invoices" },
          },
          {
            path: "invoices/:invoiceId",
            element: lazyWrap(InvoiceDetailPage),
            handle: { titleKey: "finance.invoices" },
          },
          {
            path: "renewals",
            element: lazyWrap(RenewalsPage),
            handle: { titleKey: "finance.renewals.navTitle" },
          },
        ],
      },
      {
        path: "franchises",
        handle: { titleKey: "nav.franchises" },
        children: [
          { index: true, element: lazyWrap(FranchisesListPage) },
          {
            path: ":franchiseId",
            element: lazyWrap(FranchiseDetailPage),
            handle: { titleKey: "nav.franchises" },
          },
        ],
      },
      {
        path: "managers",
        handle: { titleKey: "nav.managers" },
        children: [
          { index: true, element: lazyWrap(ManagersListPage) },
          {
            path: ":managerId",
            element: lazyWrap(ManagerDetailPage),
            handle: { titleKey: "nav.managers" },
          },
        ],
      },
      {
        path: "settings",
        handle: { titleKey: "nav.settings" },
        children: [
          {
            index: true,
            element: lazyWrap(NotificationSettingsPage),
            handle: { titleKey: "nav.settings.notifications" },
          },
          {
            path: "notifications",
            element: lazyWrap(NotificationSettingsPage),
            handle: { titleKey: "nav.settings.notifications" },
          },
          {
            path: "activity-rating",
            element: lazyWrap(ActivityRatingSettingsPage),
            handle: { titleKey: "nav.settings.activityRating" },
          },
        ],
      },
    ],
  },
])
