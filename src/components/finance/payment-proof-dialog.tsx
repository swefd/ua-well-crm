import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { format } from "date-fns"
import { Upload, FileCheck, Euro, Calendar, Hash } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { isOpenMeetupInvoice } from "@/lib/invoice-helpers"
import { useInvoiceStore } from "@/stores/invoice-store"
import { useLeadMutationsStore } from "@/stores/lead-mutations-store"
import { useNotificationStore } from "@/stores/notification-store"
import { leads, members } from "@/data"
import type { Invoice, PaymentType } from "@/types"

type Method = "bank_transfer" | "card" | "cash"

interface Props {
  invoice: Invoice
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PaymentProofDialog({ invoice, open, onOpenChange }: Props) {
  const { t } = useTranslation("finance")
  const { t: tc } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)

  const [method, setMethod] = useState<Method>("bank_transfer")
  const [amount, setAmount] = useState<number>(invoice.amount)
  const [paidAt, setPaidAt] = useState<string>(format(new Date(), "yyyy-MM-dd"))
  const [reference, setReference] = useState<string>("")
  const [note, setNote] = useState<string>("")
  const [proofDataUrl, setProofDataUrl] = useState<string | undefined>()
  const [dragOver, setDragOver] = useState(false)

  const markPaid = useInvoiceStore((s) => s.markPaid)
  const pushNotification = useNotificationStore((s) => s.push)
  const setStage = useLeadMutationsStore((s) => s.setStage)

  useEffect(() => {
    if (!open) return
    setMethod("bank_transfer")
    setAmount(invoice.amount)
    setPaidAt(format(new Date(), "yyyy-MM-dd"))
    setReference(invoice.number)
    setNote("")
    setProofDataUrl(undefined)
  }, [open, invoice])

  const onFile = (file: File) => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error(t("proof.unsupportedFile"))
      return
    }
    const reader = new FileReader()
    reader.onload = () => setProofDataUrl(reader.result as string)
    reader.readAsDataURL(file)
  }

  const member = members.find((m) => m.id === invoice.memberId)
  const memberName = member ? `${member.firstName} ${member.lastName}` : "—"
  const isOpenMeetup = isOpenMeetupInvoice(invoice)
  const paymentType: PaymentType = isOpenMeetup
    ? "event"
    : invoice.description.toLowerCase().includes("mitgliedschaft")
      ? "membership"
      : "event"

  const handleSubmit = () => {
    const paidDate = new Date(paidAt)
    markPaid({
      invoiceId: invoice.id,
      amount,
      paidAt: paidDate,
      method,
      proofDataUrl,
      reference: reference.trim() || undefined,
      note: note.trim() || undefined,
    })

    // Chain of notifications to create the "WOW" effect
    pushNotification({
      kind: "invoice_paid",
      title: t("proof.invoicePaidTitle", { number: invoice.number }),
      description: t("proof.invoicePaidDesc", { amount, member: memberName }),
      href: `/finance/invoices/${invoice.id}`,
    })
    pushNotification({
      kind: "payment_received",
      title: t("proof.paymentReceived"),
      description: t("proof.paymentReceivedDesc", {
        amount,
        method: t(`proof.method.${method}`),
      }),
    })

    if (isOpenMeetup) {
      pushNotification({
        kind: "warm_up_sent",
        title: t("proof.warmUpSent"),
        description: t("proof.warmUpSentDesc", { member: memberName }),
      })
      // Auto-advance matching lead if found
      if (member) {
        const matchingLead = leads.find(
          (l) => l.email.toLowerCase() === member.email.toLowerCase(),
        )
        if (matchingLead) {
          setStage(matchingLead.id, "nurturing")
          pushNotification({
            kind: "lead_moved",
            title: t("proof.leadAdvanced"),
            description: t("proof.leadAdvancedDesc", { name: memberName }),
            href: `/leads/${matchingLead.id}`,
          })
        }
      }
    }

    toast.success(t("proof.successToast", { number: invoice.number }))
    onOpenChange(false)
    void paymentType
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileCheck className="size-4" />
            {t("proof.title")}
          </DialogTitle>
          <DialogDescription>
            {invoice.number} · {memberName} · €{invoice.amount}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div
            className={cn(
              "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-5 text-center transition-colors cursor-pointer",
              dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/30",
            )}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              const file = e.dataTransfer.files[0]
              if (file) onFile(file)
            }}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) onFile(f)
              }}
            />
            {proofDataUrl ? (
              proofDataUrl.startsWith("data:image") ? (
                <img
                  src={proofDataUrl}
                  alt="Payment proof"
                  className="max-h-48 rounded-md object-contain"
                />
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileCheck className="size-4" />
                  {t("proof.fileAttached")}
                </div>
              )
            ) : (
              <>
                <Upload className="size-6 text-muted-foreground" />
                <p className="text-sm font-medium">{t("proof.dropzone")}</p>
                <p className="text-xs text-muted-foreground">{t("proof.dropzoneHint")}</p>
              </>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="proof-method">{t("proof.method.label")}</Label>
              <Select
                value={method}
                onValueChange={(v) => typeof v === "string" && setMethod(v as Method)}
              >
                <SelectTrigger id="proof-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">{t("proof.method.bank_transfer")}</SelectItem>
                  <SelectItem value="card">{t("proof.method.card")}</SelectItem>
                  <SelectItem value="cash">{t("proof.method.cash")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="proof-amount">
                <Euro className="size-3" /> {t("proof.amount")}
              </Label>
              <Input
                id="proof-amount"
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="proof-paid-at">
                <Calendar className="size-3" /> {t("proof.paidAt")}
              </Label>
              <Input
                id="proof-paid-at"
                type="date"
                value={paidAt}
                onChange={(e) => setPaidAt(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="proof-reference">
                <Hash className="size-3" /> {t("proof.reference")}
              </Label>
              <Input
                id="proof-reference"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="proof-note">{tc("common.notes")}</Label>
            <Textarea
              id="proof-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("proof.notePlaceholder")}
            />
          </div>

          {isOpenMeetup && (
            <div className="rounded-md border border-emerald-300 bg-emerald-50 p-2 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-100">
              {t("proof.openMeetupAutoNotice")}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {tc("common.cancel")}
          </Button>
          <Button onClick={handleSubmit}>
            <FileCheck className="size-3.5" />
            {t("proof.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
