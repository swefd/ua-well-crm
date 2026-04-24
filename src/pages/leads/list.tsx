import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate, Link } from "react-router"
import { format } from "date-fns"
import { Kanban, List } from "lucide-react"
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
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DataTablePagination } from "@/components/data-table/data-table-pagination"
import { leads, managers } from "@/data"
import { LEAD_STAGE_CLASS, LEAD_SOURCE_CLASS, ALL_LEAD_STAGES } from "@/lib/lead-status"
import type { Lead, LeadSource } from "@/types"

const SOURCES: LeadSource[] = ["facebook", "instagram", "referral", "organic", "website", "event"]

export default function LeadsListPage() {
  const { t } = useTranslation("leads")
  const { t: tc } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [stageFilter, setStageFilter] = useState<string>("all")
  const [sourceFilter, setSourceFilter] = useState<string>("all")
  const [cityFilter, setCityFilter] = useState<string>("all")

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (search && !`${l.firstName} ${l.lastName} ${l.email}`.toLowerCase().includes(search.toLowerCase())) return false
      if (stageFilter !== "all" && l.stage !== stageFilter) return false
      if (sourceFilter !== "all" && l.source !== sourceFilter) return false
      if (cityFilter !== "all" && l.city !== cityFilter) return false
      return true
    })
  }, [search, stageFilter, sourceFilter, cityFilter])

  const columns: ColumnDef<Lead>[] = useMemo(
    () => [
      {
        accessorFn: (r) => `${r.firstName} ${r.lastName}`,
        id: "name",
        header: t("table.name"),
        cell: ({ row }) => (
          <span className="font-medium">{row.original.firstName} {row.original.lastName}</span>
        ),
      },
      { accessorKey: "city", header: t("table.city") },
      {
        accessorKey: "source",
        header: t("table.source"),
        cell: ({ row }) => (
          <Badge className={LEAD_SOURCE_CLASS[row.original.source]}>
            {tc(`source.${row.original.source}`)}
          </Badge>
        ),
      },
      {
        accessorKey: "stage",
        header: t("table.stage"),
        cell: ({ row }) => (
          <Badge className={LEAD_STAGE_CLASS[row.original.stage]}>
            {tc(`stage.${row.original.stage}`)}
          </Badge>
        ),
      },
      {
        accessorKey: "managerId",
        header: t("table.manager"),
        cell: ({ row }) => {
          const mgr = managers.find((m) => m.id === row.original.managerId)
          return mgr?.name ?? "—"
        },
      },
      {
        accessorKey: "createdAt",
        header: t("table.created"),
        cell: ({ row }) => format(row.original.createdAt, "dd.MM.yyyy"),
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
        <div className="flex gap-2">
          <Button variant="default" size="sm" className="flex items-center gap-1">
            <List className="size-4" /> {t("list")}
          </Button>
          <Button variant="outline" size="sm" render={<Link to="/leads/kanban" />}>
            <Kanban className="size-4" /> {t("kanban")}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Input
          placeholder={tc("common.search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        <Select value={stageFilter} onValueChange={(v) => v && setStageFilter(v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder={t("filter.stage")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            {ALL_LEAD_STAGES.map((s) => (
              <SelectItem key={s} value={s}>{tc(`stage.${s}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={(v) => v && setSourceFilter(v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder={t("filter.source")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            {SOURCES.map((s) => (
              <SelectItem key={s} value={s}>{tc(`source.${s}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={cityFilter} onValueChange={(v) => v && setCityFilter(v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder={t("filter.city")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            <SelectItem value="München">München</SelectItem>
            <SelectItem value="Augsburg">Augsburg</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Source stats */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SOURCES.map((s) => {
          const count = leads.filter((l) => l.source === s).length
          return (
            <Card key={s} className="p-3">
              <div className="flex items-center justify-between">
                <Badge className={LEAD_SOURCE_CLASS[s]}>{tc(`source.${s}`)}</Badge>
                <span className="text-lg font-bold">{count}</span>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((h) => (
                    <TableHead key={h.id}>
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">
                    {tc("common.noData")}
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/leads/${row.original.id}`)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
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
