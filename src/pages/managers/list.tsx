import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { managers, leads, members, payments, franchises } from "@/data"

export default function ManagersListPage() {
  const { t } = useTranslation("managers")
  const navigate = useNavigate()

  const data = useMemo(() => {
    return managers.map((mgr) => {
      const mgrLeads = leads.filter((l) => l.managerId === mgr.id)
      const mgrMembers = members.filter((m) => m.franchiseId === mgr.franchiseId)
      const totalCalls = mgrLeads.reduce((s, l) => s + l.callHistory.length, 0)
      const conversions = mgrLeads.filter((l) => l.stage === "sale").length
      const franchise = franchises.find((f) => f.id === mgr.franchiseId)
      const revenue = payments
        .filter((p) => {
          const m = members.find((m) => m.id === p.memberId)
          return m?.franchiseId === mgr.franchiseId
        })
        .reduce((s, p) => s + p.amount, 0) / (managers.filter((m) => m.franchiseId === mgr.franchiseId).length || 1)

      return {
        ...mgr,
        leadsCount: mgrLeads.length,
        membersCount: mgr.role === "owner" ? members.length : mgrMembers.length,
        calls: totalCalls,
        conversions,
        conversionRate: mgrLeads.length > 0 ? ((conversions / mgrLeads.length) * 100).toFixed(1) : "0",
        revenue: Math.round(revenue),
        franchiseName: franchise?.city ?? "—",
      }
    })
  }, [])

  const columns: ColumnDef<(typeof data)[0]>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: t("table.name"),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {row.original.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <span className="font-medium">{row.original.name}</span>
          </div>
        ),
      },
      {
        accessorKey: "role",
        header: t("table.role"),
        cell: ({ row }) => <Badge variant="outline">{t(`role.${row.original.role}`)}</Badge>,
      },
      { accessorKey: "franchiseName", header: t("table.franchise") },
      { accessorKey: "leadsCount", header: t("table.leads") },
      { accessorKey: "calls", header: t("table.calls") },
      { accessorKey: "conversions", header: t("table.conversion") },
      {
        accessorKey: "conversionRate",
        header: "%",
        cell: ({ row }) => `${row.original.conversionRate}%`,
      },
      {
        accessorKey: "revenue",
        header: t("table.revenue"),
        cell: ({ row }) => `€${row.original.revenue.toLocaleString()}`,
      },
    ],
    [t],
  )

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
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
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="cursor-pointer" onClick={() => navigate(`/managers/${row.original.id}`)}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
