// Native Asia/Dhaka (BST, UTC+6) DSE session, holiday & T+2 settlement clock.
// Working days: Sunday to Thursday (Friday & Saturday weekend freeze).
// Continuous Trading: 10:00 - 14:20 BST | Closing/Post-Close VWAP: 14:20 - 14:30 BST.

export type DseSessionState =
  | "CONTINUOUS_TRADING"
  | "POST_CLOSE_VWAP"
  | "PRE_OPEN"
  | "AFTER_HOURS"
  | "WEEKEND_FREEZE"
  | "HOLIDAY";

export interface DseHoliday {
  date: string;
  name: string;
  moonDependent?: boolean;
}

export const DSE_HOLIDAYS_2026_2027: DseHoliday[] = [
  { date: "2026-02-21", name: "Shaheed Day & International Mother Language Day" },
  { date: "2026-03-17", name: "Shab-e-Qadar", moonDependent: true },
  { date: "2026-03-20", name: "Eid-ul-Fitr Holiday", moonDependent: true },
  { date: "2026-03-26", name: "Independence Day" },
  { date: "2026-04-14", name: "Pahela Boishakh (Bengali New Year)" },
  { date: "2026-05-01", name: "May Day" },
  { date: "2026-05-27", name: "Eid-ul-Azha Holiday", moonDependent: true },
  { date: "2026-08-15", name: "National Holiday" },
  { date: "2026-12-16", name: "Victory Day" },
  { date: "2026-12-25", name: "Christmas Day" },
  { date: "2026-12-31", name: "Bank Holiday (Year-End Closing)" },
  { date: "2027-02-21", name: "Shaheed Day & International Mother Language Day" },
  { date: "2027-03-26", name: "Independence Day" },
  { date: "2027-04-14", name: "Pahela Boishakh" },
];

export interface DseClockSnapshot {
  state: DseSessionState;
  label: string;
  labelBn: string;
  dhakaTimeText: string;
  dhakaDateIso: string;
  dayName: string;
  isMarketOpen: boolean;
  nextEventText: string;
  holidayName?: string;
}

export function getDhakaParts(now: Date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(now).map((p) => [p.type, p.value])
  ) as Record<string, string>;

  const hour = Number(parts.hour === "24" ? "0" : parts.hour);
  const minute = Number(parts.minute);
  const dateIso = `${parts.year}-${parts.month}-${parts.day}`;

  return {
    dateIso,
    dayName: parts.weekday,
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
    timeText: `${String(hour).padStart(2, "0")}:${parts.minute} BST`,
  };
}

export function getDseSessionStatus(now: Date = new Date()): DseClockSnapshot {
  const dhaka = getDhakaParts(now);
  const holiday = DSE_HOLIDAYS_2026_2027.find((h) => h.date === dhaka.dateIso);

  if (holiday) {
    return {
      state: "HOLIDAY",
      label: "Market Holiday",
      labelBn: "বাজার বন্ধ (ছুটি)",
      dhakaTimeText: dhaka.timeText,
      dhakaDateIso: dhaka.dateIso,
      dayName: dhaka.dayName,
      isMarketOpen: false,
      holidayName: holiday.name,
      nextEventText: `${holiday.name} · Resumes next Sun–Thu 10:00 BST`,
    };
  }

  if (dhaka.dayName === "Fri" || dhaka.dayName === "Sat") {
    return {
      state: "WEEKEND_FREEZE",
      label: "Weekend Freeze",
      labelBn: "সাপ্তাহিক বন্ধ",
      dhakaTimeText: dhaka.timeText,
      dhakaDateIso: dhaka.dateIso,
      dayName: dhaka.dayName,
      isMarketOpen: false,
      nextEventText: "Opens Sunday 10:00 BST (quotes reflect Thursday close)",
    };
  }

  if (dhaka.minutesOfDay >= 600 && dhaka.minutesOfDay < 860) {
    const minsLeft = 860 - dhaka.minutesOfDay;
    return {
      state: "CONTINUOUS_TRADING",
      label: "Continuous Trading",
      labelBn: "লেনদেন চলছে",
      dhakaTimeText: dhaka.timeText,
      dhakaDateIso: dhaka.dateIso,
      dayName: dhaka.dayName,
      isMarketOpen: true,
      nextEventText: `Closing session in ${Math.floor(minsLeft / 60)}h ${minsLeft % 60}m`,
    };
  }

  if (dhaka.minutesOfDay >= 860 && dhaka.minutesOfDay < 870) {
    return {
      state: "POST_CLOSE_VWAP",
      label: "Post-Close VWAP",
      labelBn: "পোস্ট-ক্লোজিং সেশন",
      dhakaTimeText: dhaka.timeText,
      dhakaDateIso: dhaka.dateIso,
      dayName: dhaka.dayName,
      isMarketOpen: true,
      nextEventText: "Trade at Close Price ends 14:30 BST",
    };
  }

  if (dhaka.minutesOfDay < 600) {
    const minsUntil = 600 - dhaka.minutesOfDay;
    return {
      state: "PRE_OPEN",
      label: "Pre-Open",
      labelBn: "খোলার অপেক্ষায়",
      dhakaTimeText: dhaka.timeText,
      dhakaDateIso: dhaka.dateIso,
      dayName: dhaka.dayName,
      isMarketOpen: false,
      nextEventText: `Opens in ${Math.floor(minsUntil / 60)}h ${minsUntil % 60}m (10:00 BST)`,
    };
  }

  return {
    state: "AFTER_HOURS",
    label: "Market Closed",
    labelBn: "বাজার বন্ধ",
    dhakaTimeText: dhaka.timeText,
    dhakaDateIso: dhaka.dateIso,
    dayName: dhaka.dayName,
    isMarketOpen: false,
    nextEventText: dhaka.dayName === "Thu" ? "Opens Sunday 10:00 BST" : "Opens tomorrow 10:00 BST",
  };
}

export function getSettlementDate(tradeDateIso: string, spotMarket = false): string {
  const date = new Date(`${tradeDateIso}T12:00:00+06:00`);
  if (Number.isNaN(date.getTime())) return tradeDateIso;
  if (spotMarket) return tradeDateIso;

  let added = 0;
  const holidaySet = new Set(DSE_HOLIDAYS_2026_2027.map((h) => h.date));
  while (added < 2) {
    date.setUTCDate(date.getUTCDate() + 1);
    const parts = getDhakaParts(date);
    if (parts.dayName !== "Fri" && parts.dayName !== "Sat" && !holidaySet.has(parts.dateIso)) {
      added += 1;
    }
  }
  return getDhakaParts(date).dateIso;
}
