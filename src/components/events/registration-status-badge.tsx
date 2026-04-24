import { useTranslation } from "react-i18next"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { RegistrationStatus } from "@/types"

const STATUS_CLASS: Record<RegistrationStatus, string> = {
  registered: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  attended: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  waitlist: "bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200",
  cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200",
}

interface Props {
  status: RegistrationStatus
  className?: string
}

export function RegistrationStatusBadge({ status, className }: Props) {
  const { t } = useTranslation("events")
  return <Badge className={cn(STATUS_CLASS[status], className)}>{t(`reg.${status}`)}</Badge>
}

export { STATUS_CLASS as REG_STATUS_CLASS }
