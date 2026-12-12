"use client";

import { ArrowUpRight, CalendarDays, ListFilter } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { courseScheduleCourseDetails, type CourseScheduleMonth } from "@/lib/course-schedule";

export function ScheduleGrid({ months }: { months: CourseScheduleMonth[] }) {
  const [selected, setSelected] = useState("");
  const courses = new Map(months.flatMap(month => month.entries.flatMap(entry =>
    entry.courses.map(course => [course.id, course.label] as const))));
  const visible = selected ? months.map(month => ({
    ...month,
    entries: month.entries.map(entry => ({
      ...entry,
      courses: entry.courses.filter(course => course.id === selected),
    })).filter(entry => entry.courses.length),
  })).filter(month => month.entries.length) : months;
  const count = visible.reduce((total, month) => total + month.entries.length, 0);

  return (
    <div className="ac-schedule">
      <div className="ac-calendar-tools">
        <label>
          <ListFilter aria-hidden="true" />
          <select aria-label="Filter dates by course" value={selected} onChange={event => setSelected(event.target.value)}>
            <option value="">All courses</option>
            {Array.from(courses, ([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <span role="status">{count} {count === 1 ? "date" : "dates"}</span>
      </div>
      {visible.map((month, monthIndex) => (
        <article
          className="ac-schedule-month ac-card"
          data-reveal=""
          key={month.month}
          style={{ "--reveal-delay": monthIndex } as CSSProperties}
        >
          <h3 className="ac-schedule-month-title">
            <CalendarDays aria-hidden="true" />
            {month.month}
          </h3>
          <ul>
            {month.entries.map((entry) => {
              const [, , day] = entry.isoDate.split("-");

              return (
                <li className="ac-schedule-row rda-home-schedule-date-row" key={entry.isoDate}>
                  <time className="ac-schedule-date" dateTime={entry.isoDate}>
                    <span>{entry.day.slice(0, 3)}</span>
                    <strong>{Number(day)}</strong>
                  </time>
                  <span className="ac-schedule-courses">
                    {entry.courses.map((course) => (
                      <span
                        className="ac-schedule-course rda-home-schedule-course-wrap"
                        data-status={course.status === "full" ? "full" : "available"}
                        key={course.id}
                      >
                        <Link href={courseScheduleCourseDetails[course.id].href}>{course.label}<ArrowUpRight aria-hidden="true" /></Link>
                        {course.status === "full" ? <span className="ac-full-flag">Full</span> : null}
                      </span>
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        </article>
      ))}
    </div>
  );
}
