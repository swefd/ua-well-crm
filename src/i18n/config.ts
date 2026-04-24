import i18n from "i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import { initReactI18next } from "react-i18next"

import commonUk from "./locales/uk/common.json"
import commonDe from "./locales/de/common.json"
import dashboardUk from "./locales/uk/dashboard.json"
import dashboardDe from "./locales/de/dashboard.json"
import leadsUk from "./locales/uk/leads.json"
import leadsDe from "./locales/de/leads.json"
import membersUk from "./locales/uk/members.json"
import membersDe from "./locales/de/members.json"
import eventsUk from "./locales/uk/events.json"
import eventsDe from "./locales/de/events.json"
import financeUk from "./locales/uk/finance.json"
import financeDe from "./locales/de/finance.json"
import managersUk from "./locales/uk/managers.json"
import managersDe from "./locales/de/managers.json"
import franchisesUk from "./locales/uk/franchises.json"
import franchisesDe from "./locales/de/franchises.json"

export const SUPPORTED_LANGUAGES = ["uk", "de"] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      uk: {
        common: commonUk,
        dashboard: dashboardUk,
        leads: leadsUk,
        members: membersUk,
        events: eventsUk,
        finance: financeUk,
        managers: managersUk,
        franchises: franchisesUk,
      },
      de: {
        common: commonDe,
        dashboard: dashboardDe,
        leads: leadsDe,
        members: membersDe,
        events: eventsDe,
        finance: financeDe,
        managers: managersDe,
        franchises: franchisesDe,
      },
    },
    fallbackLng: "uk",
    supportedLngs: SUPPORTED_LANGUAGES,
    defaultNS: "common",
    ns: [
      "common",
      "dashboard",
      "leads",
      "members",
      "events",
      "finance",
      "managers",
      "franchises",
    ],
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "uawell-lang",
    },
  })

export default i18n
