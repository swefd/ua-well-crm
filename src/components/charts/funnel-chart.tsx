import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { stats } from "@/data"
import { LEAD_STAGE_CLASS } from "@/lib/lead-status"

export function FunnelChart() {
  const { t } = useTranslation("dashboard")
  const maxCount = Math.max(...stats.salesFunnel.map((s) => s.count))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("chart.funnel")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {stats.salesFunnel.map((item) => {
          const pct = maxCount > 0 ? (item.count / maxCount) * 100 : 0
          return (
            <div key={item.stage} className="flex items-center gap-3">
              <span className="w-24 text-xs font-medium truncate">
                {t(`stage.${item.stage}` as never, { ns: "common" })}
              </span>
              <div className="flex-1 h-7 bg-muted rounded-md overflow-hidden">
                <div
                  className={`h-full rounded-md flex items-center px-2 text-xs font-medium transition-all ${LEAD_STAGE_CLASS[item.stage]}`}
                  style={{ width: `${Math.max(pct, 8)}%` }}
                >
                  {item.count}
                </div>
              </div>
              <span className="w-12 text-xs text-muted-foreground text-right">
                {((item.count / stats.salesFunnel.reduce((s, i) => s + i.count, 0)) * 100).toFixed(0)}%
              </span>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
