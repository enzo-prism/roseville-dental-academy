import courseScheduleData from "@/data/course-schedule.json";

export type CourseScheduleId =
  | "bls-cpr-1"
  | "coronal-polish"
  | "dental-assisting-program"
  | "dental-front-desk-program"
  | "infection-control"
  | "radiation-safety"
  | "sealants";

export type CourseScheduleStatus = "available" | "full";

export type CourseScheduleCourse = {
  id: CourseScheduleId;
  label: string;
  status?: CourseScheduleStatus;
};

export type CourseScheduleEntry = {
  courses: CourseScheduleCourse[];
  date: string;
  day: string;
  isoDate: string;
};

export type CourseScheduleMonth = {
  entries: CourseScheduleEntry[];
  month: string;
};

export const courseScheduleNote =
  "Dates are penciled in and may change; admissions will confirm current availability.";

// One reviewed cutoff for static HTML, metadata, and client hydration. It comes
// from the schedule data: the committed copy's review date, or the academy-local
// build date when production pulls from the dashboard. Do not use separate wall
// clocks in client/server modules. Elapsed dates are not evidence a class sold out.
export const COURSE_SCHEDULE_REVIEWED_ON = courseScheduleData.reviewedOn;

export const courseScheduleCourseDetails: Record<
  CourseScheduleId,
  {
    href: string;
    label: string;
    shortLabel: string;
  }
> = {
  "bls-cpr-1": {
    href: "/bls-cpr-1",
    label: "BLS / CPR",
    shortLabel: "BLS",
  },
  "coronal-polish": {
    href: "/coronal-polish",
    label: "Coronal Polish",
    shortLabel: "Coronal",
  },
  "dental-assisting-program": {
    href: "/dental-assisting-program",
    label: "Dental Assisting Training",
    shortLabel: "Dental Assisting",
  },
  "dental-front-desk-program": {
    href: "/dental-front-desk-program",
    label: "Dental Front Desk / Receptionist",
    shortLabel: "Front Desk",
  },
  "infection-control": {
    href: "/infection-control",
    label: "Infection Control",
    shortLabel: "Infection Control",
  },
  "radiation-safety": {
    href: "/radiation-safety",
    label: "X-rays / Radiation Safety",
    shortLabel: "X-rays",
  },
  sealants: {
    href: "/sealants",
    label: "Pit and Fissure Sealants",
    shortLabel: "Sealants",
  },
};

function course(id: CourseScheduleId, status?: CourseScheduleStatus): CourseScheduleCourse {
  return {
    id,
    label: courseScheduleCourseDetails[id].label,
    status,
  };
}

// Dates and open/full status live in data/course-schedule.json. Production
// builds refresh that file from the RDA dashboard's Class dates editor
// (scripts/pull-course-schedule.mjs). Unconfigured nonproduction builds use
// the committed copy; configured feed failures abort the build. Course order within a date follows this list.
const courseDisplayOrder: CourseScheduleId[] = [
  "bls-cpr-1",
  "radiation-safety",
  "coronal-polish",
  "sealants",
  "infection-control",
  "dental-assisting-program",
  "dental-front-desk-program",
];

export type CourseScheduleDataEntry = {
  courseId: string;
  isoDate: string;
  status: string;
};

export type CourseScheduleOfferingAvailability = "open" | "full" | "elapsed" | "missing";

export type CourseScheduleSnapshot = {
  entries: CourseScheduleDataEntry[];
  reviewedOn: string;
  /** "dashboard" for a pulled Class dates feed, "committed" for the bundled development fixture. */
  source: "committed" | "dashboard";
};

function isCourseScheduleId(value: string): value is CourseScheduleId {
  return (courseDisplayOrder as string[]).includes(value);
}

function isLiveCourseScheduleStatus(status: string): status is "open" | "full" {
  return status === "open" || status === "full";
}

function overrideScheduleSnapshot(): CourseScheduleSnapshot | undefined {
  const value = (globalThis as { __RDA_COURSE_SCHEDULE__?: unknown }).__RDA_COURSE_SCHEDULE__;
  if (!value || typeof value !== "object") return undefined;
  const snapshot = value as { entries?: unknown; reviewedOn?: unknown; source?: unknown };
  if (!Array.isArray(snapshot.entries) || typeof snapshot.reviewedOn !== "string") {
    return undefined;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(snapshot.reviewedOn)) return undefined;
  return {
    entries: snapshot.entries as CourseScheduleDataEntry[],
    reviewedOn: snapshot.reviewedOn,
    // Test overrides default to the dashboard feed unless they say "committed".
    source: snapshot.source === "committed" ? "committed" : "dashboard",
  };
}

export function activeScheduleSnapshot(): CourseScheduleSnapshot {
  return (
    overrideScheduleSnapshot() ?? {
      entries: courseScheduleData.entries,
      reviewedOn: COURSE_SCHEDULE_REVIEWED_ON,
      source: courseScheduleData.source === "dashboard" ? "dashboard" : "committed",
    }
  );
}

/** Published (courseId, isoDate) availability from the bundled Class dates feed. */
export function courseScheduleOfferingAvailability(
  courseId: string,
  isoDate: string,
  asOf?: string,
  entries?: readonly CourseScheduleDataEntry[],
): CourseScheduleOfferingAvailability {
  const snapshot = activeScheduleSnapshot();
  const cutoff = asOf ?? snapshot.reviewedOn;
  const rows = entries ?? snapshot.entries;
  if (!isCourseScheduleId(courseId) || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return "missing";
  }
  if (isoDate < cutoff) return "elapsed";
  const entry = rows.find(
    (item) =>
      item.courseId === courseId &&
      item.isoDate === isoDate &&
      isLiveCourseScheduleStatus(item.status),
  );
  if (!entry) return "missing";
  return entry.status === "full" ? "full" : "open";
}

export function isCourseScheduleOfferingSellable(
  courseId: string,
  isoDate: string,
  asOf?: string,
  entries?: readonly CourseScheduleDataEntry[],
) {
  return courseScheduleOfferingAvailability(courseId, isoDate, asOf, entries) === "open";
}

function isoDateParts(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatIsoDate(isoDate: string, options: Intl.DateTimeFormatOptions) {
  return isoDateParts(isoDate).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}

export function buildCourseScheduleMonths(
  entries: CourseScheduleDataEntry[],
  reviewedOn: string,
): CourseScheduleMonth[] {
  const byDate = new Map<string, CourseScheduleCourse[]>();

  for (const entry of entries) {
    if (!isCourseScheduleId(entry.courseId) || !/^\d{4}-\d{2}-\d{2}$/.test(entry.isoDate)) {
      continue;
    }
    if (!isLiveCourseScheduleStatus(entry.status)) {
      continue;
    }
    const courses = byDate.get(entry.isoDate) ?? [];
    courses.push(course(entry.courseId, entry.status === "full" ? "full" : undefined));
    byDate.set(entry.isoDate, courses);
  }

  const reviewedYear = reviewedOn.slice(0, 4);
  const months = new Map<string, CourseScheduleMonth>();

  for (const isoDate of [...byDate.keys()].sort()) {
    const monthKey = isoDate.slice(0, 7);
    const monthName = formatIsoDate(isoDate, { month: "long" });
    const month = months.get(monthKey) ?? {
      month: isoDate.startsWith(reviewedYear) ? monthName : `${monthName} ${isoDate.slice(0, 4)}`,
      entries: [],
    };
    const courses = (byDate.get(isoDate) ?? []).sort(
      (a, b) => courseDisplayOrder.indexOf(a.id) - courseDisplayOrder.indexOf(b.id),
    );

    month.entries.push({
      date: formatIsoDate(isoDate, { month: "long", day: "numeric", year: "numeric" }),
      day: formatIsoDate(isoDate, { month: "long", day: "numeric" }),
      isoDate,
      courses,
    });
    months.set(monthKey, month);
  }

  return [...months.values()];
}

export const courseScheduleMonths = buildCourseScheduleMonths(
  courseScheduleData.entries,
  COURSE_SCHEDULE_REVIEWED_ON,
);

export const courseScheduleEntries = courseScheduleMonths.flatMap((month) =>
  month.entries.map((entry) => ({
    ...entry,
    month: month.month,
  })),
);

export function getCourseSchedule(courseId: CourseScheduleId) {
  return courseScheduleEntries
    .filter((entry) => entry.courses.some((item) => item.id === courseId))
    .map((entry) => {
      const course = entry.courses.find((item) => item.id === courseId);

      return {
        ...entry,
        course,
        status: course?.status ?? "available",
      };
    });
}

/**
 * True when `isoDate` is a scheduled start in `schedule` and no later start (open or full)
 * is scheduled in the same calendar year. Backs "last class of 2026" copy with schedule data,
 * so the claim switches off on its own if the dashboard adds a later date that year.
 */
export function isLastScheduledStartOfYear(isoDate: string, schedule: readonly { isoDate: string }[]) {
  const year = isoDate.slice(0, 4);
  return (
    schedule.some((entry) => entry.isoDate === isoDate) &&
    !schedule.some((entry) => entry.isoDate.slice(0, 4) === year && entry.isoDate > isoDate)
  );
}

// A partial dashboard calendar cannot certify the end of a year. Only the
// explicitly confirmed campaign may use scarcity wording.
export const CONFIRMED_FINAL_DA_START = "2026-12-05";
export function getLastOfYearOpenStart(courseId: CourseScheduleId, asOf = COURSE_SCHEDULE_REVIEWED_ON) {
  const next = getUpcomingCourseSchedule(courseId, asOf).find((entry) => entry.status !== "full");
  if (courseId !== "dental-assisting-program" || next?.isoDate !== CONFIRMED_FINAL_DA_START ||
      !isLastScheduledStartOfYear(next.isoDate, getCourseSchedule(courseId))) {
    return undefined;
  }
  return { isoDate: next.isoDate, year: next.isoDate.slice(0, 4) };
}

export const SATURDAY_ACADEMY_START_DATE = "September 12, 2026";

export function formatCourseDateLabel(courseId: CourseScheduleId, date: string) {
  if (courseId === "dental-assisting-program" && date === SATURDAY_ACADEMY_START_DATE) {
    return `${date} (Saturday Academy)`;
  }

  return date;
}

export const HERO_START_DATE_LIMIT = 3;

/** "Fri, Nov 20" — weekday + short month for hero / lander start chips. Adds the year when it differs from `asOf`. */
export function formatWeekdayShortDate(isoDate: string, asOf = COURSE_SCHEDULE_REVIEWED_ON) {
  const options: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" };
  if (isoDate.slice(0, 4) !== asOf.slice(0, 4)) {
    options.year = "numeric";
  }
  return formatIsoDate(isoDate, options);
}

export type UpcomingStartDate = {
  date: string;
  isoDate: string;
  status: CourseScheduleStatus;
  weekdayShort: string;
};

export type UpcomingStartDateInput = {
  date?: string;
  isoDate: string;
  status: string;
};

export function toUpcomingStartDates(
  entries: readonly UpcomingStartDateInput[],
  asOf = COURSE_SCHEDULE_REVIEWED_ON,
  courseId?: CourseScheduleId,
): UpcomingStartDate[] {
  return entries
    .filter((entry) => isLiveCourseScheduleStatus(entry.status) && entry.isoDate >= asOf)
    .slice()
    .sort((left, right) => (left.isoDate < right.isoDate ? -1 : left.isoDate > right.isoDate ? 1 : 0))
    .map((entry) => {
      const date =
        entry.date ?? formatIsoDate(entry.isoDate, { month: "long", day: "numeric", year: "numeric" });
      return {
        date: courseId ? formatCourseDateLabel(courseId, date) : date,
        isoDate: entry.isoDate,
        status: entry.status === "full" ? "full" : "available",
        weekdayShort: formatWeekdayShortDate(entry.isoDate, asOf),
      };
    });
}

function selectOpenLeadingStartDates(
  dates: readonly UpcomingStartDate[],
  limit = HERO_START_DATE_LIMIT,
): UpcomingStartDate[] {
  if (!dates.some((entry) => entry.status === "available")) {
    return [];
  }

  const open = dates.filter((entry) => entry.status === "available");
  const full = dates.filter((entry) => entry.status === "full");
  return [...open, ...full].slice(0, limit);
}

/** Open dates first, then Full, both in date order, capped at `limit`. Hidden when none are open. */
export function selectHeroStartDates(
  dates: readonly UpcomingStartDate[],
  limit = HERO_START_DATE_LIMIT,
): UpcomingStartDate[] {
  return selectOpenLeadingStartDates(dates, limit);
}

export function selectSummaryStartDates(
  dates: readonly UpcomingStartDate[],
  limit = HERO_START_DATE_LIMIT,
): UpcomingStartDate[] {
  return selectOpenLeadingStartDates(dates, limit);
}

export function getUpcomingStartDates(
  courseId: CourseScheduleId,
  asOf = COURSE_SCHEDULE_REVIEWED_ON,
): UpcomingStartDate[] {
  return toUpcomingStartDates(
    getUpcomingCourseSchedule(courseId, asOf).map((entry) => ({
      date: entry.date,
      isoDate: entry.isoDate,
      status: entry.status === "full" ? "full" : "open",
    })),
    asOf,
    courseId,
  );
}

export function getHeroStartDates(
  courseId: CourseScheduleId,
  asOf = COURSE_SCHEDULE_REVIEWED_ON,
): UpcomingStartDate[] {
  return selectHeroStartDates(getUpcomingStartDates(courseId, asOf));
}

/** Compact line: "Fri, Nov 20 · Sat, Dec 5". Open dates lead; Full dates follow and append (Full). */
export function formatStartDatesSummary(dates: readonly UpcomingStartDate[]) {
  const selected = selectSummaryStartDates(dates);
  if (!selected.length) {
    return undefined;
  }

  return selected
    .map((entry) => (entry.status === "full" ? `${entry.weekdayShort} (Full)` : entry.weekdayShort))
    .join(" · ");
}

export function formatNextStartsSummary(
  courseId: CourseScheduleId,
  asOf = COURSE_SCHEDULE_REVIEWED_ON,
) {
  return formatStartDatesSummary(getUpcomingStartDates(courseId, asOf));
}

export function getUpcomingCourseSchedule(
  courseId: CourseScheduleId,
  asOf = COURSE_SCHEDULE_REVIEWED_ON,
) {
  return getCourseSchedule(courseId).filter((entry) => entry.isoDate >= asOf);
}

export function getUpcomingScheduleMonths(asOf = COURSE_SCHEDULE_REVIEWED_ON) {
  return courseScheduleMonths
    .map((month) => ({ ...month, entries: month.entries.filter((entry) => entry.isoDate >= asOf) }))
    .filter((month) => month.entries.length > 0);
}

export function getAvailableCourseDates(courseId: CourseScheduleId, asOf = COURSE_SCHEDULE_REVIEWED_ON) {
  return getUpcomingCourseSchedule(courseId, asOf)
    .filter((entry) => entry.status !== "full")
    .map((entry) => formatCourseDateLabel(courseId, entry.date));
}

export function getAvailableCourseDateList(courseId: CourseScheduleId) {
  return getAvailableCourseDates(courseId).join("; ") || "Ask admissions for current availability";
}

export function getNextCourseDateSentence(courseId: CourseScheduleId) {
  const date = getNextAvailableCourseDate(courseId);
  return date ? `Next available date: ${date}.` : "Ask admissions for upcoming dates.";
}

export function getNextAvailableCourseDate(courseId: CourseScheduleId, asOf = COURSE_SCHEDULE_REVIEWED_ON) {
  const date = getUpcomingCourseSchedule(courseId, asOf).find((entry) => entry.status !== "full")?.date;

  return date ? formatCourseDateLabel(courseId, date) : undefined;
}

export function getCourseScheduleDateList(courseId: CourseScheduleId) {
  return getUpcomingCourseSchedule(courseId)
    .map((entry) => {
      const labeledDate = formatCourseDateLabel(courseId, entry.date);

      return entry.status === "full" ? `${labeledDate} (Full)` : labeledDate;
    })
    .join("; ");
}
