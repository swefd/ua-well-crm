import { useMemo, useState } from "react"
import { useParams, Link } from "react-router"
import { useTranslation } from "react-i18next"
import { format } from "date-fns"
import {
  ArrowLeft,
  Euro,
  Calendar,
  FileCheck,
  Hash,
  Building2,
  User,
  ShieldCheck,
  Mail,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PaymentProofDialog } from "@/components/finance/payment-proof-dialog"
import { franchises, invoices, members } from "@/data"
import {
  INVOICE_STATUS_CLASS,
  getEffectivePaidAt,
  getEffectiveStatus,
  isOpenMeetupInvoice,
} from "@/lib/invoice-helpers"
import { useInvoiceStore } from "@/stores/invoice-store"

export default function InvoiceDetailPage() {
  const { invoiceId } = useParams()
  const { t } = useTranslation("finance")
  const { t: tc } = useTranslation()
  const invoice = invoices.find((i) => i.id === invoiceId)

  const statusOverrides = useInvoiceStore((s) => s.statusOverrides)
  const paidAtOverrides = useInvoiceStore((s) => s.paidAtOverrides)
  const proofs = useInvoiceStore((s) => s.proofs)

  const [open, setOpen] = useState(false)

  const effectiveStatus = useMemo(
    () => (invoice ? getEffectiveStatus(invoice, statusOverrides) : undefined),
    [invoice, statusOverrides],
  )
  const effectivePaidAt = useMemo(
    () => (invoice ? getEffectivePaidAt(invoice, paidAtOverrides) : undefined),
    [invoice, paidAtOverrides],
  )

  if (!invoice || !effectiveStatus) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{tc("common.noData")}</p>
        <Button variant="outline" className="mt-4" render={<Link to="/finance/invoices" />}>
          <ArrowLeft className="mr-2 size-4" />
          {tc("common.back")}
        </Button>
      </div>
    )
  }

  const member = members.find((m) => m.id === invoice.memberId)
  const franchise = franchises.find((f) => f.id === invoice.franchiseId)
  const proof = proofs[invoice.id]
  const isOpen = isOpenMeetupInvoice(invoice)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" render={<Link to="/finance/invoices" />}>
          <ArrowLeft className="mr-2 size-4" />
          {tc("common.back")}
        </Button>
        {effectiveStatus !== "paid" && effectiveStatus !== "cancelled" && (
          <Button onClick={() => setOpen(true)}>
            <FileCheck className="size-3.5" />
            {t("proof.markPaid")}
          </Button>
        )}
      </div>

      <div className="flex items-start gap-4">
        <div className="flex size-14 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Hash className="size-6" />
        </div>
        <div className="flex-1">
          <h1 className="font-mono text-2xl font-bold">{invoice.number}</h1>
          <p className="text-sm text-muted-foreground">{invoice.description}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge className={INVOICE_STATUS_CLASS[effectiveStatus]}>
              {tc(`status.${effectiveStatus}`)}
            </Badge>
            {isOpen && (
              <Badge variant="outline" className="gap-1">
                <ShieldCheck className="size-3" />
                {t("invoice.openMeetupTag")}
              </Badge>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">{t("invoice.amount")}</p>
          <p className="text-3xl font-bold">€{invoice.amount}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="size-3" />
              {t("invoice.issued")}
            </div>
            <p className="text-sm font-medium">{format(invoice.issuedAt, "dd.MM.yyyy")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="size-3" />
              {t("invoice.due")}
            </div>
            <p className="text-sm font-medium">{format(invoice.dueDate, "dd.MM.yyyy")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <FileCheck className="size-3" />
              {t("invoice.paid")}
            </div>
            <p className="text-sm font-medium">
              {effectivePaidAt ? format(effectivePaidAt, "dd.MM.yyyy") : "—"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Building2 className="size-3" />
              {t("filter.franchise")}
            </div>
            <p className="text-sm font-medium">{franchise?.name ?? "—"}</p>
          </CardContent>
        </Card>
      </div>

      {member && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="size-4" />
              {t("invoice.member")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              to={`/members/${member.id}`}
              className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
                  {member.firstName[0]}
                  {member.lastName[0]}
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {member.firstName} {member.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {member.company ?? member.city}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail className="size-3" />
                {member.email}
              </div>
            </Link>
          </CardContent>
        </Card>
      )}

      {proof && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="size-4 text-emerald-600" />
              {t("proof.uploaded")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">{t("proof.method.label")}</p>
                <p className="text-sm font-medium">{t(`proof.method.${proof.method}`)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">
                  <Euro className="inline size-3" /> {t("proof.amount")}
                </p>
                <p className="text-sm font-medium">€{proof.amount}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">{t("proof.paidAt")}</p>
                <p className="text-sm font-medium">{format(proof.paidAt, "dd.MM.yyyy")}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">{t("proof.reference")}</p>
                <p className="text-sm font-medium font-mono">{proof.reference ?? "—"}</p>
              </div>
            </div>
            {proof.note && (
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">{tc("common.notes")}</p>
                <p className="text-sm">{proof.note}</p>
              </div>
            )}
            {proof.proofDataUrl && proof.proofDataUrl.startsWith("data:image") && (
              <img
                src={proof.proofDataUrl}
                alt="Payment proof"
                className="max-h-80 rounded-lg border"
              />
            )}
          </CardContent>
        </Card>
      )}

      <PaymentProofDialog invoice={invoice} open={open} onOpenChange={setOpen} />
    </div>
  )
}
