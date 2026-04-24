import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { TIER_CONFIG } from "@/lib/membership-tiers"
import { members } from "@/data"
import type { Member } from "@/types"

interface Node {
  member: Member
  x: number
  y: number
  r: number
  ring: "root" | "parent" | "child" | "grandchild"
}

interface Edge {
  from: string
  to: string
  color: string
}

const WIDTH = 640
const HEIGHT = 440
const CENTER_X = WIDTH / 2
const CENTER_Y = HEIGHT / 2

interface Props {
  rootId: string
  onSelect?: (memberId: string) => void
}

export function ReferralGraph({ rootId, onSelect }: Props) {
  const { t } = useTranslation("members")

  const { nodes, edges } = useMemo(() => {
    const root = members.find((m) => m.id === rootId)
    if (!root) return { nodes: [] as Node[], edges: [] as Edge[] }

    const parent = root.referredById
      ? members.find((m) => m.id === root.referredById)
      : undefined
    const children = members.filter((m) => m.referredById === root.id)
    const grandchildren: Array<{ parent: Member; child: Member }> = []
    for (const c of children) {
      for (const gc of members.filter((m) => m.referredById === c.id)) {
        grandchildren.push({ parent: c, child: gc })
      }
    }

    const nodes: Node[] = [
      { member: root, x: CENTER_X, y: CENTER_Y, r: 24, ring: "root" },
    ]
    const edges: Edge[] = []

    if (parent) {
      nodes.push({
        member: parent,
        x: CENTER_X,
        y: 70,
        r: 18,
        ring: "parent",
      })
      edges.push({ from: parent.id, to: root.id, color: TIER_CONFIG[parent.tier].color })
    }

    const childRadius = 150
    const childAngleStart = Math.PI * 0.25
    const childAngleEnd = Math.PI * 0.75
    children.forEach((c, i) => {
      const angle =
        children.length === 1
          ? Math.PI / 2
          : childAngleStart +
            ((childAngleEnd - childAngleStart) * i) / Math.max(1, children.length - 1)
      const x = CENTER_X + childRadius * Math.cos(angle)
      const y = CENTER_Y + childRadius * Math.sin(angle)
      nodes.push({ member: c, x, y, r: 16, ring: "child" })
      edges.push({ from: root.id, to: c.id, color: TIER_CONFIG[c.tier].color })
    })

    const gcRadius = 210
    grandchildren.forEach(({ parent: gpParent, child: gc }, i) => {
      const parentNode = nodes.find((n) => n.member.id === gpParent.id)
      if (!parentNode) return
      const angle =
        childAngleStart +
        ((childAngleEnd - childAngleStart) * (i + 0.5)) /
          Math.max(1, grandchildren.length)
      const x = CENTER_X + gcRadius * Math.cos(angle)
      const y = CENTER_Y + gcRadius * Math.sin(angle)
      nodes.push({ member: gc, x, y, r: 11, ring: "grandchild" })
      edges.push({ from: gpParent.id, to: gc.id, color: TIER_CONFIG[gc.tier].color })
    })

    return { nodes, edges }
  }, [rootId])

  if (nodes.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
        {t("referrals.noneYet")}
      </div>
    )
  }

  const nodeMap = new Map(nodes.map((n) => [n.member.id, n]))

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full h-auto"
      role="img"
      aria-label="Referral network"
    >
      <defs>
        <radialGradient id="rootGlow">
          <stop offset="0%" stopColor="rgb(245 158 11 / 0.3)" />
          <stop offset="100%" stopColor="rgb(245 158 11 / 0)" />
        </radialGradient>
      </defs>
      <circle cx={CENTER_X} cy={CENTER_Y} r={60} fill="url(#rootGlow)" />
      {edges.map((edge, i) => {
        const from = nodeMap.get(edge.from)
        const to = nodeMap.get(edge.to)
        if (!from || !to) return null
        return (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={edge.color}
            strokeWidth={1.5}
            strokeOpacity={0.5}
          />
        )
      })}
      {nodes.map((n) => {
        const color = TIER_CONFIG[n.member.tier].color
        const initials = `${n.member.firstName[0] ?? ""}${n.member.lastName[0] ?? ""}`
        return (
          <g
            key={n.member.id}
            className="cursor-pointer transition-opacity hover:opacity-80"
            onClick={() => onSelect?.(n.member.id)}
          >
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={color}
              stroke={n.ring === "root" ? "#fff" : "rgba(255,255,255,0.5)"}
              strokeWidth={n.ring === "root" ? 3 : 1.5}
            />
            <text
              x={n.x}
              y={n.y + n.r / 3}
              textAnchor="middle"
              fontSize={n.r < 14 ? 9 : n.r < 18 ? 10 : 12}
              fontWeight={700}
              fill="#fff"
              style={{ pointerEvents: "none", userSelect: "none" }}
            >
              {initials}
            </text>
            <text
              x={n.x}
              y={n.y + n.r + 12}
              textAnchor="middle"
              fontSize={n.ring === "grandchild" ? 8 : 10}
              fill="currentColor"
              style={{ pointerEvents: "none", userSelect: "none" }}
              className="fill-foreground"
            >
              {n.member.firstName} {n.member.lastName[0]}.
            </text>
          </g>
        )
      })}
    </svg>
  )
}
