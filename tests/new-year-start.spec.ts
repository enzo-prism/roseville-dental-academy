
import { expect, test } from "@playwright/test";
import { getNewYearStart } from "@/lib/new-year-campaign";

type Entry = { courseId: string; isoDate: string; status: "open" | "full" };
const scheduleGlobal = globalThis as typeof globalThis & {
  __RDA_COURSE_SCHEDULE__?: { entries: Entry[]; reviewedOn: string };
};
let previous: typeof scheduleGlobal.__RDA_COURSE_SCHEDULE__;

test.beforeEach(() => {
  previous = scheduleGlobal.__RDA_COURSE_SCHEDULE__;
});
test.afterEach(() => {
  if (previous === undefined) delete scheduleGlobal.__RDA_COURSE_SCHEDULE__;
  else scheduleGlobal.__RDA_COURSE_SCHEDULE__ = previous;
});

const FO = "dental-front-desk-program" as const;
const other: Entry = { courseId: "bls-cpr-1", isoDate: "2027-01-09", status: "open" };

test("front office start comes from the next open published date", () => {
  scheduleGlobal.__RDA_COURSE_SCHEDULE__ = {
    reviewedOn: "2026-12-16",
    entries: [other, { courseId: FO, isoDate: "2027-01-09", status: "open" }],
  };
  expect(getNewYearStart(FO)).toEqual({ hasDate: true, label: "January 9, 2027" });
});

test("front office start falls back to the published first class day only when the schedule never lists it", () => {
  scheduleGlobal.__RDA_COURSE_SCHEDULE__ = { reviewedOn: "2026-10-14", entries: [other] };
  expect(getNewYearStart(FO)).toEqual({ hasDate: true, label: "Saturday, January 9, 2027" });
});

test("front office start asks admissions once every listed front office date has elapsed", () => {
  scheduleGlobal.__RDA_COURSE_SCHEDULE__ = {
    reviewedOn: "2027-01-10",
    entries: [{ courseId: FO, isoDate: "2027-01-09", status: "open" }],
  };
  expect(getNewYearStart(FO)).toEqual({ hasDate: false, label: "Ask admissions for the next start date" });
});

test("front office start asks admissions when the upcoming front office date is full", () => {
  scheduleGlobal.__RDA_COURSE_SCHEDULE__ = {
    reviewedOn: "2026-12-16",
    entries: [{ courseId: FO, isoDate: "2027-01-09", status: "full" }],
  };
  expect(getNewYearStart(FO).hasDate).toBe(false);
});

test("front office start uses a later open date when January 9 is full", () => {
  scheduleGlobal.__RDA_COURSE_SCHEDULE__ = {
    reviewedOn: "2026-12-16",
    entries: [
      { courseId: FO, isoDate: "2027-01-09", status: "full" },
      { courseId: FO, isoDate: "2027-03-06", status: "open" },
    ],
  };
  expect(getNewYearStart(FO)).toEqual({ hasDate: true, label: "March 6, 2027" });
});
