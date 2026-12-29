// Seasonal decoration layer (see DESIGN.md "Seasonal Layer").
//
// Pages are prerendered, so the season is decided in the browser by a tiny
// <head> script instead of at build time: decorations switch on and off on the
// academy's local calendar day without a redeploy. Decorations are purely
// additive (no copy, no layout) and only render inside public-shell routes.

export const SEASONAL_THEME_ATTRIBUTE = "data-rda-season";
export const SEASONAL_FLYBY_ATTRIBUTE = "data-rda-season-flyby";
export const SEASONAL_SCOPE_ATTRIBUTE = "data-rda-seasonal-scope";
// The time arc: which part of the season it is (advent, Christmas Eve/Day, the
// New Year week) and which part of the day (day, dusk around sunset, night) on
// the academy's local calendar and clock. CSS turns the lights up at dusk and
// night; eve and newyear swap in their own moments and greeting.
export const SEASONAL_PHASE_ATTRIBUTE = "data-rda-phase";
export const SEASONAL_DAYPART_ATTRIBUTE = "data-rda-daypart";
// "full" (loops run), "paused" (the visitor pressed "Pause holiday animations")
// or "still" (reduced motion or Save-Data: the finished, lit state, nothing moves).
export const SEASONAL_MOTION_ATTRIBUTE = "data-rda-season-motion";
// Set before first paint while this tab has not yet seen the garland's
// lights-on reveal, so the bulbs start dark instead of flashing lit, going
// dark and coming on again; the garland removes it once the reveal plays.
export const SEASONAL_REVEAL_ATTRIBUTE = "data-rda-season-reveal";

/** Every <html> attribute the season sets; QA and live captures strip them all. */
export const SEASONAL_HTML_ATTRIBUTES = [
  SEASONAL_THEME_ATTRIBUTE,
  SEASONAL_FLYBY_ATTRIBUTE,
  SEASONAL_PHASE_ATTRIBUTE,
  SEASONAL_DAYPART_ATTRIBUTE,
  SEASONAL_MOTION_ATTRIBUTE,
  SEASONAL_REVEAL_ATTRIBUTE,
] as const;

// Setting this localStorage key to "off" keeps decorations off for a browser.
// QA isolation uses it so parity baselines never depend on the calendar.
export const SEASONAL_OPT_OUT_STORAGE_KEY = "rda-seasonal-theme";
export const SEASONAL_OPT_OUT_VALUE = "off";
// sessionStorage: "?season=christmas" keeps previewing for the rest of the tab.
export const SEASONAL_PREVIEW_STORAGE_KEY = "rda-seasonal-preview";
// localStorage: "paused" keeps the holiday loops paused for a browser.
export const SEASONAL_MOTION_STORAGE_KEY = "rda-seasonal-motion";
export const SEASONAL_MOTION_PAUSED = "paused";
// Re-checks the phase and daypart while a tab stays open.
export const SEASONAL_CLOCK_INTERVAL_MS = 10 * 60_000;

export const SEASONAL_FLYBY_DURATION_MS = 9_000;
// The fly-by is only spent (once per session) on a page that shows it.
export const SEASONAL_FLYBY_TARGET = `[${SEASONAL_SCOPE_ATTRIBUTE}] .rda-promo-banner`;

export type SeasonalPhase = "advent" | "eve" | "newyear";
export type SeasonalDaypart = "day" | "dusk" | "night";

export const SEASONAL_PHASES: readonly SeasonalPhase[] = ["advent", "eve", "newyear"];
export const SEASONAL_DAYPARTS: readonly SeasonalDaypart[] = ["day", "dusk", "night"];

export type SeasonalTheme = {
  endsOn: string;
  /** First day of the "eve" phase (Christmas Eve and Christmas Day). */
  eveOn: string;
  /** Favicon swapped in while the season is on. */
  favicon: string;
  id: string;
  /** First day of the "newyear" phase (through endsOn). */
  newYearOn: string;
  startsOn: string;
  /** Local sunrise, minutes after midnight (night ends here). */
  sunrise: number;
  /** [first local date, sunset in minutes after midnight], ascending by week. */
  sunsets: ReadonlyArray<readonly [string, number]>;
  theme: "christmas";
  timeZone: string;
};

// Dusk runs from this long before local sunset to this long after it.
export const SEASONAL_DUSK_WINDOW_MINUTES = 30;

// From the day after Thanksgiving through New Year's Eve. Advent until Dec 23,
// "eve" on Christmas Eve and Christmas Day, then the New Year hand-off. Roseville
// sunsets, a constant per week (America/Los_Angeles, rounded to the minute).
export const christmas2026: SeasonalTheme = {
  id: "christmas-2026",
  theme: "christmas",
  startsOn: "2026-11-27",
  eveOn: "2026-12-24",
  newYearOn: "2026-12-26",
  endsOn: "2026-12-31",
  favicon: "/assets/seasonal/christmas-2026/favicon.svg",
  sunrise: 7 * 60 + 5,
  sunsets: [
    ["2026-11-27", 16 * 60 + 46],
    ["2026-12-01", 16 * 60 + 44],
    ["2026-12-08", 16 * 60 + 43],
    ["2026-12-15", 16 * 60 + 45],
    ["2026-12-22", 16 * 60 + 48],
    ["2026-12-29", 16 * 60 + 52],
  ],
  timeZone: "America/Los_Angeles",
};

/** YYYY-MM-DD for `now` on the theme's local calendar. */
export function getSeasonalLocalDate(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((entry) => entry.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** False once the season is over, so later builds ship no seasonal markup or script. */
export function isSeasonalThemeCurrent(theme: SeasonalTheme, now: Date) {
  return getSeasonalLocalDate(now, theme.timeZone) <= theme.endsOn;
}

// Evaluated when pages are built/rendered: the first deploy after the season
// drops the <head> script and the footer markup. Replace with next year's
// dates (and a new asset folder) to bring the layer back.
export const holidaySchedule: SeasonalTheme = { ...christmas2026, endsOn: "2026-12-25" };
export const activeSeasonalTheme: SeasonalTheme | null = isSeasonalThemeCurrent(holidaySchedule, new Date())
  ? holidaySchedule
  : null;

/** Local calendar date and minutes after local midnight for `now`. */
export function getSeasonalLocalClock(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    timeZone,
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((entry) => entry.type === type)?.value);

  return { date: getSeasonalLocalDate(now, timeZone), minutes: (part("hour") % 24) * 60 + part("minute") };
}

export function getSeasonalPhase(theme: SeasonalTheme, localDate: string): SeasonalPhase {
  if (localDate >= theme.newYearOn) return "newyear";
  if (localDate >= theme.eveOn) return "eve";
  return "advent";
}

/** Sunset (minutes after local midnight) for the week containing `localDate`. */
export function getSeasonalSunset(theme: SeasonalTheme, localDate: string) {
  let sunset = theme.sunsets[0]?.[1] ?? 17 * 60;
  for (const [from, minutes] of theme.sunsets) {
    if (localDate >= from) sunset = minutes;
  }
  return sunset;
}

export function getSeasonalDaypart(theme: SeasonalTheme, localDate: string, minutes: number): SeasonalDaypart {
  const sunset = getSeasonalSunset(theme, localDate);
  if (minutes >= sunset - SEASONAL_DUSK_WINDOW_MINUTES && minutes < sunset + SEASONAL_DUSK_WINDOW_MINUTES) return "dusk";
  if (minutes >= sunset + SEASONAL_DUSK_WINDOW_MINUTES || minutes < theme.sunrise) return "night";
  return "day";
}

export function isSeasonalThemeActive(theme: SeasonalTheme, now: Date) {
  const today = getSeasonalLocalDate(now, theme.timeZone);
  return today >= theme.startsOn && today <= theme.endsOn;
}

export function getSeasonalFlybyStorageKey(theme: SeasonalTheme) {
  return `rda-seasonal-flyby:${theme.id}`;
}

/** sessionStorage key for the footer mascot's once-per-session peek-and-wiggle intro. */
export function getSeasonalPeekStorageKey(theme: SeasonalTheme) {
  return `rda-seasonal-peek:${theme.id}`;
}

/** sessionStorage key for the hero garland's once-per-session lights-on reveal. */
export function getSeasonalRevealStorageKey(theme: SeasonalTheme) {
  return `rda-seasonal-reveal:${theme.id}`;
}

/** sessionStorage key for the once-per-session Christmas Eve/Day moment. */
export function getSeasonalEveStorageKey(theme: SeasonalTheme) {
  return `rda-seasonal-eve:${theme.id}`;
}

// Set on window by runSeasonalTheme so the client fallback knows the inline
// script already ran.
export const SEASONAL_SCRIPT_MARKER = "__rdaSeasonalTheme";

export type SeasonalThemeScriptConfig = {
  clockIntervalMs: number;
  daypartAttribute: string;
  dayparts: readonly string[];
  duskMinutes: number;
  endsOn: string;
  eveOn: string;
  favicon: string;
  flybyAttribute: string;
  flybyDurationMs: number;
  flybyKey: string;
  flybyTarget: string;
  id: string;
  marker: string;
  motionAttribute: string;
  motionKey: string;
  motionPaused: string;
  newYearOn: string;
  optOutKey: string;
  optOutValue: string;
  phaseAttribute: string;
  phases: readonly string[];
  previewKey: string;
  revealAttribute: string;
  revealKey: string;
  startsOn: string;
  sunrise: number;
  sunsets: ReadonlyArray<readonly [string, number]>;
  theme: string;
  themeAttribute: string;
  timeZone: string;
};

export function getSeasonalThemeScriptConfig(theme: SeasonalTheme): SeasonalThemeScriptConfig {
  return {
    clockIntervalMs: SEASONAL_CLOCK_INTERVAL_MS,
    daypartAttribute: SEASONAL_DAYPART_ATTRIBUTE,
    dayparts: SEASONAL_DAYPARTS,
    duskMinutes: SEASONAL_DUSK_WINDOW_MINUTES,
    endsOn: theme.endsOn,
    eveOn: theme.eveOn,
    favicon: theme.favicon,
    flybyAttribute: SEASONAL_FLYBY_ATTRIBUTE,
    flybyDurationMs: SEASONAL_FLYBY_DURATION_MS,
    flybyKey: getSeasonalFlybyStorageKey(theme),
    flybyTarget: SEASONAL_FLYBY_TARGET,
    id: theme.id,
    marker: SEASONAL_SCRIPT_MARKER,
    motionAttribute: SEASONAL_MOTION_ATTRIBUTE,
    motionKey: SEASONAL_MOTION_STORAGE_KEY,
    motionPaused: SEASONAL_MOTION_PAUSED,
    newYearOn: theme.newYearOn,
    optOutKey: SEASONAL_OPT_OUT_STORAGE_KEY,
    optOutValue: SEASONAL_OPT_OUT_VALUE,
    phaseAttribute: SEASONAL_PHASE_ATTRIBUTE,
    phases: SEASONAL_PHASES,
    previewKey: SEASONAL_PREVIEW_STORAGE_KEY,
    revealAttribute: SEASONAL_REVEAL_ATTRIBUTE,
    revealKey: getSeasonalRevealStorageKey(theme),
    startsOn: theme.startsOn,
    sunrise: theme.sunrise,
    sunsets: theme.sunsets,
    theme: theme.theme,
    themeAttribute: SEASONAL_THEME_ATTRIBUTE,
    timeZone: theme.timeZone,
  };
}

/**
 * Applies the season to <html>. Serialized into the inline <head> script via
 * toString(), so it must stay self-contained: only its argument and browser
 * globals (read through `window`, so a missing one only skips its feature), no
 * imports or module helpers. Fails closed (no attribute) on error.
 *
 * Preview params: `?season=christmas` previews (for the rest of the tab),
 * `?season=off` opts the browser out, `?season=auto` resets both. While the
 * season is on, `&phase=advent|eve|newyear` and `&daypart=day|dusk|night` pin
 * the time arc for review; they are ignored whenever the season is off.
 */
export function runSeasonalTheme(c: SeasonalThemeScriptConfig) {
  try {
    const w = window as unknown as Record<string, unknown> & Window;
    w[c.marker] = c.id;
    const root = document.documentElement;
    let params: URLSearchParams | null = null;
    try {
      params = new URLSearchParams(String((w.location && w.location.search) || ""));
    } catch {}
    const seasonParam = params ? params.get("season") : null;
    let preview = false;
    try {
      if (seasonParam === "off") {
        w.sessionStorage.removeItem(c.previewKey);
        w.localStorage.setItem(c.optOutKey, c.optOutValue);
      }
      if (seasonParam === "auto") {
        w.localStorage.removeItem(c.optOutKey);
        w.sessionStorage.removeItem(c.previewKey);
      }
      if (seasonParam === c.theme) {
        w.localStorage.removeItem(c.optOutKey);
        w.sessionStorage.setItem(c.previewKey, c.theme);
      }
    } catch {}
    if (seasonParam === "off") return;
    try {
      preview = seasonParam === c.theme || (seasonParam !== "auto" && w.sessionStorage.getItem(c.previewKey) === c.theme);
    } catch {
      preview = seasonParam === c.theme;
    }
    if (!preview) {
      try {
        if (w.localStorage.getItem(c.optOutKey) === c.optOutValue) return;
      } catch {}
    }
    const clock = function () {
      const parts = new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        hour: "2-digit",
        hourCycle: "h23",
        minute: "2-digit",
        month: "2-digit",
        timeZone: c.timeZone,
        year: "numeric",
      }).formatToParts(new Date());
      const value: Record<string, string> = {};
      for (const part of parts) value[part.type] = part.value;
      return {
        date: value.year + "-" + value.month + "-" + value.day,
        minutes: (Number(value.hour) % 24) * 60 + Number(value.minute),
      };
    };
    const inSeason = function (date: string) {
      return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= c.startsOn && date <= c.endsOn;
    };
    const now = clock();
    if (!(preview ? /^\d{4}-\d{2}-\d{2}$/.test(now.date) : inSeason(now.date))) return;
    root.setAttribute(c.themeAttribute, c.theme);

    // The time arc, re-checked every few minutes while the tab stays open.
    const pinnedPhase = params ? params.get("phase") : null;
    const pinnedDaypart = params ? params.get("daypart") : null;
    const arc = function () {
      const t = clock();
      if (!preview && !inSeason(t.date)) {
        root.removeAttribute(c.themeAttribute);
        root.removeAttribute(c.phaseAttribute);
        root.removeAttribute(c.daypartAttribute);
        return;
      }
      let sunset = c.sunsets.length ? c.sunsets[0][1] : 1020;
      for (const entry of c.sunsets) if (t.date >= entry[0]) sunset = entry[1];
      const daypart =
        t.minutes >= sunset - c.duskMinutes && t.minutes < sunset + c.duskMinutes
          ? "dusk"
          : t.minutes >= sunset + c.duskMinutes || t.minutes < c.sunrise
            ? "night"
            : "day";
      const phase = t.date >= c.newYearOn ? "newyear" : t.date >= c.eveOn ? "eve" : "advent";
      root.setAttribute(c.phaseAttribute, pinnedPhase && c.phases.indexOf(pinnedPhase) >= 0 ? pinnedPhase : phase);
      root.setAttribute(c.daypartAttribute, pinnedDaypart && c.dayparts.indexOf(pinnedDaypart) >= 0 ? pinnedDaypart : daypart);
    };
    arc();
    try {
      if (typeof w.setInterval === "function") w.setInterval(arc, c.clockIntervalMs);
    } catch {}

    // Motion: reduced motion and Save-Data stay still; a stored pause holds the loops.
    let still = false;
    try {
      still = Boolean(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch {}
    try {
      const connection = (w.navigator as unknown as { connection?: { saveData?: boolean } } | undefined)?.connection;
      if (connection && connection.saveData) still = true;
    } catch {}
    let paused = false;
    try {
      paused = w.localStorage.getItem(c.motionKey) === c.motionPaused;
    } catch {}
    root.setAttribute(c.motionAttribute, still ? "still" : paused ? "paused" : "full");
    if (!still) {
      try {
        if (w.sessionStorage.getItem(c.revealKey) !== "1") root.setAttribute(c.revealAttribute, "");
      } catch {}
    }

    const ready = function (callback: () => void) {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback, { once: true });
      } else {
        callback();
      }
    };

    // Seasonal favicon, added last so it wins over the default icon links.
    ready(function () {
      try {
        if (!document.head || document.getElementById("rda-seasonal-favicon")) return;
        const link = document.createElement("link");
        link.id = "rda-seasonal-favicon";
        link.rel = "icon";
        link.type = "image/svg+xml";
        link.href = c.favicon;
        document.head.appendChild(link);
      } catch {}
    });

    if (still) return;
    ready(function () {
      if (!document.querySelector(c.flybyTarget)) return;
      let seen = false;
      try {
        seen = w.sessionStorage.getItem(c.flybyKey) === "1";
        w.sessionStorage.setItem(c.flybyKey, "1");
      } catch {
        seen = true;
      }
      if (seen) return;
      root.setAttribute(c.flybyAttribute, "");
      w.setTimeout(function () {
        root.removeAttribute(c.flybyAttribute);
      }, c.flybyDurationMs);
    });
  } catch {}
}

/**
 * Inline script for <head>. It runs before first paint, so decorations never
 * flash in or shift layout.
 */
export function buildSeasonalThemeScript(theme: SeasonalTheme) {
  const config = JSON.stringify(getSeasonalThemeScriptConfig(theme)).replace(/</g, "\\u003c");

  return `(${runSeasonalTheme.toString()})(${config});`;
}
