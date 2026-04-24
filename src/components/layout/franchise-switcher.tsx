import { useTranslation } from "react-i18next"
import { Building2 } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { franchises } from "@/data"
import { useFranchiseViewStore } from "@/stores/franchise-view-store"

export function FranchiseSwitcher() {
  const { t } = useTranslation()
  const selected = useFranchiseViewStore((s) => s.selected)
  const setSelected = useFranchiseViewStore((s) => s.setSelected)

  return (
    <Select value={selected} onValueChange={(v) => typeof v === "string" && setSelected(v)}>
      <SelectTrigger size="sm" className="h-8 gap-1.5">
        <Building2 className="size-3.5 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t("franchise.allFranchises")}</SelectItem>
        {franchises.map((f) => (
          <SelectItem key={f.id} value={f.id}>
            {f.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
