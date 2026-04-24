import { useEffect, useMemo } from "react"
import { useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import {
  Target,
  Users,
  CalendarDays,
  Building2,
  UserRound,
  LayoutDashboard,
  Wallet,
  Hash,
  Kanban,
  Network,
  Shield,
  Settings,
  Bell,
  FileCheck,
  Star,
  ArrowRight,
} from "lucide-react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { usePaletteStore } from "@/stores/palette-store"
import { leads, members, events, managers, invoices, franchises } from "@/data"

export function CommandPalette() {
  const { t } = useTranslation()
  const open = usePaletteStore((s) => s.open)
  const setOpen = usePaletteStore((s) => s.setOpen)
  const navigate = useNavigate()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(!open)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, setOpen])

  function go(path: string) {
    navigate(path)
    setOpen(false)
  }

  const overdueInvoices = useMemo(
    () => invoices.filter((i) => i.status === "overdue").slice(0, 8),
    [],
  )

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder={t("palette.placeholder")} />
      <CommandList>
        <CommandEmpty>{t("palette.empty")}</CommandEmpty>

        <CommandGroup heading={t("palette.actionsHeading")}>
          <CommandItem
            value="dashboard home"
            onSelect={() => go("/")}
          >
            <LayoutDashboard className="mr-2 size-4" />
            {t("nav.dashboard")}
          </CommandItem>
          <CommandItem
            value="leads kanban funnel pipeline"
            onSelect={() => go("/leads/kanban")}
          >
            <Kanban className="mr-2 size-4" />
            {t("nav.leads")} — {t("palette.kanban")}
          </CommandItem>
          <CommandItem
            value="events moderation pending approve"
            onSelect={() => go("/events/moderation")}
          >
            <Shield className="mr-2 size-4" />
            {t("palette.moderation")}
          </CommandItem>
          <CommandItem
            value="finance invoices overdue paid"
            onSelect={() => go("/finance/invoices")}
          >
            <FileCheck className="mr-2 size-4" />
            {t("palette.invoices")}
          </CommandItem>
          <CommandItem
            value="finance renewals at risk forecast"
            onSelect={() => go("/finance/renewals")}
          >
            <Wallet className="mr-2 size-4" />
            {t("palette.renewals")}
          </CommandItem>
          <CommandItem
            value="referrals graph network members"
            onSelect={() => go("/members/referrals")}
          >
            <Network className="mr-2 size-4" />
            {t("palette.referralGraph")}
          </CommandItem>
          <CommandItem
            value="settings notifications channels"
            onSelect={() => go("/settings/notifications")}
          >
            <Bell className="mr-2 size-4" />
            {t("palette.notificationSettings")}
          </CommandItem>
          <CommandItem
            value="settings activity rating weights"
            onSelect={() => go("/settings/activity-rating")}
          >
            <Star className="mr-2 size-4" />
            {t("palette.activityRating")}
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={t("nav.leads")}>
          {leads.slice(0, 20).map((l) => (
            <CommandItem
              key={l.id}
              value={`${l.firstName} ${l.lastName} ${l.email} ${l.phone} ${l.city} ${l.source}`}
              onSelect={() => go(`/leads/${l.id}`)}
            >
              <Target className="mr-2 size-4" />
              {l.firstName} {l.lastName}
              <span className="ml-auto text-xs text-muted-foreground">{l.city}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading={t("nav.members")}>
          {members.slice(0, 30).map((m) => (
            <CommandItem
              key={m.id}
              value={`${m.firstName} ${m.lastName} ${m.email} ${m.company ?? ""} ${m.city} ${m.tier} ${m.referralCode}`}
              onSelect={() => go(`/members/${m.id}`)}
            >
              <Users className="mr-2 size-4" />
              {m.firstName} {m.lastName}
              <span className="ml-auto text-xs text-muted-foreground">
                {t(`tier.${m.tier}`)} · {m.city}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading={t("nav.events")}>
          {events.slice(0, 12).map((e) => (
            <CommandItem
              key={e.id}
              value={`${e.name} ${e.city} ${e.type} ${e.format}`}
              onSelect={() => go(`/events/${e.id}`)}
            >
              <CalendarDays className="mr-2 size-4" />
              {e.name}
              <span className="ml-auto text-xs text-muted-foreground">{e.city}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading={t("palette.invoices")}>
          {invoices.slice(0, 10).map((inv) => (
            <CommandItem
              key={inv.id}
              value={`${inv.number} ${inv.description} ${inv.amount} ${inv.status}`}
              onSelect={() => go(`/finance/invoices/${inv.id}`)}
            >
              <Hash className="mr-2 size-4" />
              {inv.number}
              <span className="ml-auto text-xs text-muted-foreground">
                €{inv.amount} · {t(`status.${inv.status}`)}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>

        {overdueInvoices.length > 0 && (
          <CommandGroup heading={t("palette.overdueHeading")}>
            {overdueInvoices.map((inv) => (
              <CommandItem
                key={`overdue-${inv.id}`}
                value={`overdue ${inv.number} ${inv.description}`}
                onSelect={() => go(`/finance/invoices/${inv.id}`)}
              >
                <ArrowRight className="mr-2 size-4 text-rose-600" />
                {inv.number} · €{inv.amount}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandGroup heading={t("nav.managers")}>
          {managers.map((m) => (
            <CommandItem
              key={m.id}
              value={`${m.name} ${m.email} ${m.role}`}
              onSelect={() => go(`/managers/${m.id}`)}
            >
              <UserRound className="mr-2 size-4" />
              {m.name}
              <span className="ml-auto text-xs text-muted-foreground">
                {t(`manager.role.${m.role}`, { defaultValue: m.role })}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading={t("nav.franchises")}>
          {franchises.map((f) => (
            <CommandItem
              key={f.id}
              value={`${f.name} ${f.city}`}
              onSelect={() => go(`/franchises/${f.id}`)}
            >
              <Building2 className="mr-2 size-4" />
              {f.name}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />
        <CommandGroup heading={t("palette.systemHeading")}>
          <CommandItem value="settings" onSelect={() => go("/settings/notifications")}>
            <Settings className="mr-2 size-4" />
            {t("palette.allSettings")}
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
