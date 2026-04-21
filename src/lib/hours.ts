import type { SiteConfig, WeekdayHours } from "@/types";

/**
 * Open/closed logic.
 *
 * We do the timezone math by asking Intl.DateTimeFormat to render the current
 * moment in the shop's timezone, then parse the pieces back out. Avoids
 * pulling in a full date library for a feature this small.
 */

type ShopNow = {
  day: WeekdayHours["day"];
  /** minutes since midnight, 0-1439 */
  minutes: number;
};

const DAY_NAMES: WeekdayHours["day"][] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function getShopNow(timezone: string, now: Date = new Date()): ShopNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const wd = parts.find((p) => p.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

  const weekdayMap: Record<string, WeekdayHours["day"]> = {
    Sun: "Sunday",
    Mon: "Monday",
    Tue: "Tuesday",
    Wed: "Wednesday",
    Thu: "Thursday",
    Fri: "Friday",
    Sat: "Saturday",
  };

  return {
    day: weekdayMap[wd] ?? "Sunday",
    minutes: hour * 60 + minute,
  };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export type OpenStatus = {
  isOpen: boolean;
  /** Human label like "Open until 8pm" or "Closed — opens Tue at 10am". */
  label: string;
  /** Hours for today (even if closed). */
  today: WeekdayHours;
};

export function getOpenStatus(
  site: SiteConfig,
  now: Date = new Date(),
): OpenStatus {
  const { timezone, weekly } = site.hours;
  const shopNow = getShopNow(timezone, now);
  const today = weekly.find((w) => w.day === shopNow.day)!;

  const isOpen =
    !today.closed &&
    today.open !== null &&
    today.close !== null &&
    shopNow.minutes >= toMinutes(today.open) &&
    shopNow.minutes < toMinutes(today.close);

  if (isOpen && today.close) {
    return {
      isOpen: true,
      label: `Open until ${prettyTime(today.close)}`,
      today,
    };
  }

  const next = findNextOpenDay(weekly, shopNow.day);
  if (!next) {
    return { isOpen: false, label: "Closed", today };
  }

  if (next.day === shopNow.day && next.hours.open) {
    return {
      isOpen: false,
      label: `Closed — opens today at ${prettyTime(next.hours.open)}`,
      today,
    };
  }
  return {
    isOpen: false,
    label: `Closed — opens ${next.day} at ${prettyTime(next.hours.open!)}`,
    today,
  };
}

function findNextOpenDay(
  weekly: WeekdayHours[],
  currentDay: WeekdayHours["day"],
): { day: WeekdayHours["day"]; hours: WeekdayHours } | null {
  const startIdx = DAY_NAMES.indexOf(currentDay);
  for (let offset = 0; offset < 8; offset++) {
    const dayName = DAY_NAMES[(startIdx + offset) % 7];
    const hours = weekly.find((w) => w.day === dayName);
    if (hours && !hours.closed && hours.open) {
      return { day: dayName, hours };
    }
  }
  return null;
}

export function prettyTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  let h = Number(hStr);
  const m = Number(mStr);
  const suffix = h >= 12 ? "pm" : "am";
  h = h % 12;
  if (h === 0) h = 12;
  return m === 0 ? `${h}${suffix}` : `${h}:${mStr}${suffix}`;
}
