import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"
import { format } from "date-fns"
import { ArrowLeft, FileCheck } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DataTablePagination } from "@/components/data-table/data-table-pagination"
import { invoices, members } from "@/data"
import {
  INVOICE_STATUS_CLASS,
  getEffectivePaidAt,
  getEffectiveStatus,
} from "@/lib/invoice-helpers"
import {
  matchesFranchise,
  useFranchiseViewStore,
} from "@/stores/franchise-view-store"
import { useInvoiceStore } from "@/stores/invoice-store"
import type { Invoice, InvoiceStatus } from "@/types"

const STATUSES: InvoiceStatus[] = ["draft", "sent", "paid", "overdue", "cancelled"]

export default function InvoicesListPage() {
  const { t } = useTranslation("finance")
  const { t: tc } = useTranslation()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const franchiseView = useFranchiseViewStore((s) => s.selected)
  const statusOverrides = useInvoiceStore((s) => s.statusOverrides)
  const paidAtOverrides = useInvoiceStore((s) => s.paidAtOverrides)

  const filtered = useMemo(() => {
    return invoices
      .map((inv) => ({
        ...inv,
        status: getEffectiveStatus(inv, statusOverrides),
        paidAt: getEffectivePaidAt(inv, paidAtOverrides),
      }))
      .filter((inv) => {
        if (statusFilter !== "all" && inv.status !== statusFilter) return false
        if (!matchesFranchise(inv, franchiseView)) return false
        return true
      })
  }, [statusFilter, franchiseView, statusOverrides, paidAtOverrides])

  const columns: ColumnDef<Invoice>[] = useMemo(
    () => [
      {
        accessorKey: "number",
        header: t("invoice.number"),
        cell: ({ row }) => (
          <Link
            to={`/finance/invoices/${row.original.id}`}
            className="font-mono text-sm hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {row.original.number}
          </Link>
        ),
      },
      {
        accessorKey: "memberId",
        header: t("invoice.member"),
        cell: ({ row }) => {
          const m = members.find((m) => m.id === row.original.memberId)
          return m ? (
            <Link
              to={`/members/${m.id}`}
              className="hover:underline font-medium"
              onClick={(e) => e.stopPropagation()}
            >
              {m.firstName} {m.lastName}
            </Link>
          ) : (
            "—"
          )
        },
      },
      {
        accessorKey: "amount",
        header: t("invoice.amount"),
        cell: ({ row }) => <span className="font-bold">€{row.original.amount}</span>,
      },
      {
        accessorKey: "status",
        header: t("invoice.status"),
        cell: ({ row }) => (
          <Badge className={INVOICE_STATUS_CLASS[row.original.status]}>
            {tc(`status.${row.original.status}`)}
          </Badge>
        ),
      },
      {
        accessorKey: "description",
        header: t("invoice.description"),
        cell: ({ row }) => (
          <span className="text-sm truncate max-w-48 block">{row.original.description}</span>
        ),
      },
      {
        accessorKey: "issuedAt",
        header: t("invoice.issued"),
        cell: ({ row }) => format(row.original.issuedAt, "dd.MM.yyyy"),
      },
      {
        accessorKey: "dueDate",
        header: t("invoice.due"),
        cell: ({ row }) => format(row.original.dueDate, "dd.MM.yyyy"),
      },
      {
        accessorKey: "paidAt",
        header: t("invoice.paid"),
        cell: ({ row }) =>
          row.original.paidAt ? format(row.original.paidAt, "dd.MM.yyyy") : "—",
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const s = row.original.status
          if (s === "paid" || s === "cancelled") return null
          return (
            <Button
              size="xs"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/finance/invoices/${row.original.id}`)
              }}
            >
              <FileCheck className="size-3" />
              {t("proof.markPaid")}
            </Button>
          )
        },
      },
    ],
    [t, tc, navigate],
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
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" render={<Link to="/finance" />}>
          <ArrowLeft className="mr-2 size-4" />
          {tc("common.back")}
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">{t("invoices")}</h1>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t("filter.status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tc("common.all")}</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {tc(`status.${s}`)}
              </SelectItem>
            ))}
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
                  <TableCell
                    colSpan={columns.length}
                    className="text-center py-8 text-muted-foreground"
                  >
                    {tc("common.noData")}
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/finance/invoices/${row.original.id}`)}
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
