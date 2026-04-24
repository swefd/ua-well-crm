import { useTranslation } from "react-i18next"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { stats } from "@/data"
import { TIER_CONFIG } from "@/lib/membership-tiers"

export function MembershipChart() {
  const { t } = useTranslation("dashboard")

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("chart.membership")}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={stats.membershipDistribution}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={4}
              dataKey="count"
              nameKey="label"
              label={({ name, value }) => `${name}: ${value}`}
            >
              {stats.membershipDistribution.map((entry) => (
                <Cell key={entry.tier} fill={TIER_CONFIG[entry.tier].color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
