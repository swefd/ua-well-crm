import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { InvoiceStatus } from "@/types"

export interface PaymentProof {
  invoiceId: string
  proofDataUrl?: string
  amount: number
  reference?: string
  paidAt: Date
  method: "bank_transfer" | "card" | "cash"
  note?: string
}

interface State {
  statusOverrides: Record<string, InvoiceStatus>
  paidAtOverrides: Record<string, Date>
  proofs: Record<string, PaymentProof>
}

interface Actions {
  markPaid: (proof: PaymentProof) => void
  setStatus: (invoiceId: string, status: InvoiceStatus) => void
  reset: () => void
}

export type InvoiceStore = State & Actions

export const useInvoiceStore = create<InvoiceStore>()(
  persist(
    (set) => ({
      statusOverrides: {},
      paidAtOverrides: {},
      proofs: {},

      markPaid: (proof) =>
        set((s) => ({
          statusOverrides: { ...s.statusOverrides, [proof.invoiceId]: "paid" },
          paidAtOverrides: { ...s.paidAtOverrides, [proof.invoiceId]: proof.paidAt },
          proofs: { ...s.proofs, [proof.invoiceId]: proof },
        })),

      setStatus: (invoiceId, status) =>
        set((s) => ({
          statusOverrides: { ...s.statusOverrides, [invoiceId]: status },
        })),

      reset: () => set({ statusOverrides: {}, paidAtOverrides: {}, proofs: {} }),
    }),
    {
      name: "uawell-invoices",
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        const paidAt: State["paidAtOverrides"] = {}
        for (const [k, v] of Object.entries(p.paidAtOverrides ?? {})) paidAt[k] = new Date(v)
        const proofs: State["proofs"] = {}
        for (const [k, v] of Object.entries(p.proofs ?? {})) {
          proofs[k] = { ...v, paidAt: new Date(v.paidAt) }
        }
        return {
          ...current,
          statusOverrides: p.statusOverrides ?? {},
          paidAtOverrides: paidAt,
          proofs,
        }
      },
    },
  ),
)
