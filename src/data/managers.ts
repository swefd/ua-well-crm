import type { Manager } from "@/types"

export const managers: Manager[] = [
  {
    id: "mgr-1",
    name: "Олександр Петренко",
    email: "oleksandr@uawell.de",
    phone: "+49 170 1234567",
    role: "owner",
    franchiseId: "fr-munich",
  },
  {
    id: "mgr-2",
    name: "Ірина Ковальчук",
    email: "iryna@uawell.de",
    phone: "+49 171 2345678",
    role: "head_manager",
    franchiseId: "fr-munich",
  },
  {
    id: "mgr-3",
    name: "Марія Шевченко",
    email: "maria@uawell.de",
    phone: "+49 172 3456789",
    role: "sales_manager",
    franchiseId: "fr-munich",
  },
  {
    id: "mgr-4",
    name: "Андрій Бондаренко",
    email: "andriy@uawell.de",
    phone: "+49 173 4567890",
    role: "head_manager",
    franchiseId: "fr-augsburg",
  },
  {
    id: "mgr-5",
    name: "Наталія Мельник",
    email: "natalia@uawell.de",
    phone: "+49 174 5678901",
    role: "sales_manager",
    franchiseId: "fr-augsburg",
  },
]
