import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"
import { format } from "date-fns"
import { Star, Network } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DataTablePagination } from "@/components/data-table/data-table-pagination"
import { members } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"
import {
  matchesFranchise,
  useFranchiseViewStore,
} from "@/stores/franchise-view-store"
import type { Member } from "@/types"

export default function MembersListPage() {
  const { t } = useTranslation("members")
  const { t: tc } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [tierFilter, setTierFilter] = useState<string>("all")
  const [cityFilter, setCityFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const franchiseView = useFranchiseViewStore((s) => s.selected)

  const filtered = useMemo(() => {
    return members.filter((m) => {
      if (!matchesFranchise(m, franchiseView)) return false
      if (search && !`${m.firstName} ${m.lastName} ${m.company ?? ""} ${m.email}`.toLowerCase().includes(search.toLowerCase())) return false
      if (tierFilter !== "all" && m.tier !== tierFilter) return false
      if (cityFilter !== "all" && m.city !== cityFilter) return false
      if (statusFilter !== "all" && m.status !== statusFilter) return false
      return true
    })
  }, [search, tierFilter, cityFilter, statusFilter, franchiseView])

  const columns: ColumnDef<Member>[] = useMemo(
    () => [
      {
        accessorFn: (r) => `${r.firstName} ${r.lastName}`,
        id: "name",
        header: t("table.name"),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
              {row.original.firstName[0]}{row.original.lastName[0]}
            </div>
            <div>
              <p className="font-medium">{row.original.firstName} {row.original.lastName}</p>
              <p className="text-xs text-muted-foreground">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "company",
        header: t("table.company"),
        cell: ({ row }) => row.original.company ?? "—",
      },
      {
        accessorKey: "tier",
        header: t("table.tier"),
        cell: ({ row }) => (
          <Badge className={TIER_CONFIG[row.original.tier].badgeClass}>
            {tc(`tier.${row.original.tier}`)}
          </Badge>
        ),
      },
      { accessorKey: "city", header: t("table.city") },
      {
        accessorKey: "status",
        header: t("table.status"),
        cell: ({ row }) => (
          <Badge variant={row.original.status === "active" ? "default" : row.original.status === "paused" ? "secondary" : "outline"}>
            {tc(`status.${row.original.status}`)}
          </Badge>
        ),
      },
      {
        accessorKey: "eventsAttended",
        header: t("table.events"),
        cell: ({ row }) => row.original.eventsAttended,
      },
      {
        accessorKey: "activityRating",
        header: t("table.rating"),
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Star className="size-3.5 fill-amber-500 text-amber-500" />
            <span className="text-sm">{row.original.activityRating.toFixed(1)}</span>
          </div>
        ),
      },
      {
        accessorKey: "joinDate",
        header: t("table.joined"),
        cell: ({ row }) => format(row.original.joinDate, "dd.MM.yyyy"),
      },
    ],
    [t, tc],
  )

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button variant="outline" render={<Link to="/members/referrals" />}>
          <Network className="size-4" />
          {t("referrals.navTitle")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input placeholder={tc("common.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="w-64" />
        <Select value={tierFilter} onValueChange={(v) => v && setTierFilter(v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder={t("filter.tier")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            <SelectItem value="start">{tc("tier.start")}</SelectItem>
            <SelectItem value="standard">{tc("tier.standard")}</SelectItem>
            <SelectItem value="business">{tc("tier.business")}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={cityFilter} onValueChange={(v) => v && setCityFilter(v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder={t("filter.city")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            <SelectItem value="München">München</SelectItem>
            <SelectItem value="Augsburg">Augsburg</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder={t("filter.status")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            <SelectItem value="active">{tc("status.active")}</SelectItem>
            <SelectItem value="expired">{tc("status.expired")}</SelectItem>
            <SelectItem value="paused">{tc("status.paused")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((h) => (
                    <TableHead key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow><TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">{tc("common.noData")}</TableCell></TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="cursor-pointer" onClick={() => navigate(`/members/${row.original.id}`)}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DataTablePagination table={table} />
    </div>
  )
}
