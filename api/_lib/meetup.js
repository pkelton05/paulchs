// Reads GRID Charleston's public Meetup calendar (iCal) and event pages.
// Pure functions, no packages. Used by api/grid-events.js.
const TZ = "America/New_York";

// "20270108T090000" on a New York clock → a Date.
function fromNewYork(y, mo, d, h, mi) {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
  }).formatToParts(new Date(guess));
  const p = Object.fromEntries(parts.map((x) => [x.type, Number(x.value)]));
  return new Date(guess - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess));
}

function toDate(value) {
  const m = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(?:\d\d)?(Z?)$/.exec(value ?? "");
  if (!m) return null;
  const n = m.slice(1, 6).map(Number);
  return m[6] ? new Date(Date.UTC(n[0], n[1] - 1, n[2], n[3], n[4])) : fromNewYork(...n);
}

const unescapeText = (s) => s.replace(/\\([\\,;nN])/g, (_, c) => (c === "n" || c === "N" ? "\n" : c));

const plainTitle = (s) =>
  s.replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]/gu, "").replace(/\s+/g, " ").trim();

// First sentences of the description, without Markdown, links, or the footer
// GRID adds under a line of dashes.
function summary(description, max = 260) {
  let text = description.split(/[━─_=-]{5,}/)[0];
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "").replace(/[*_#]+/g, "");
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  // Some exports open with the group name and the date. The page shows both already.
  while (lines.length && (/^GRID Charleston$/i.test(lines[0]) || /^\w+day, \w+ \d+/.test(lines[0]))) lines.shift();
  text = plainTitle(lines.filter((l) => !/^[-•]/.test(l)).join(" "));
  if (text.length <= max) return text || null;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > 60 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

const fmt = (o) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o });
const clock = (d) => fmt({ hour: "numeric", minute: "2-digit" }).format(d).replace(/\u202f/g, " ");

function timeRange(start, end) {
  const [a, b] = [clock(start), clock(end)];
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)} to ${b}` : `${a} to ${b}`;
}

/** Upcoming events from the calendar text, soonest first. */
export function parseCalendar(ics, now = new Date()) {
  if (!/BEGIN:VCALENDAR/.test(ics)) throw new Error("not a calendar");
  const lines = ics.replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const events = [];
  let e = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") e = {};
    else if (line === "END:VEVENT") {
      if (e) events.push(e);
      e = null;
    } else if (e) {
      const m = /^([A-Z-]+)(?:;[^:]*)?:(.*)$/.exec(line);
      if (m && !(m[1] in e)) e[m[1]] = m[2];
    }
  }
  return events
    .map((v) => {
      const start = toDate(v.DTSTART);
      const end = toDate(v.DTEND) ?? (start && new Date(start.getTime() + 2 * 3600e3));
      const url = /^https:\/\/www\.meetup\.com\/grid-charleston\/events\/\d+\/?/.exec(v.URL ?? "")?.[0];
      const name = plainTitle(unescapeText(v.SUMMARY ?? ""));
      if (!start || !end || !url || !name || /^CANCELL?ED$/.test(v.STATUS ?? "") || end <= now) return null;
      const day = fmt({ weekday: "short", month: "short", day: "numeric" }).format(start);
      return {
        name,
        day,
        time: timeRange(start, end),
        starts: start.toISOString(),
        ends: end.toISOString(),
        url: url.replace(/\/?$/, "/"),
        about: v.DESCRIPTION ? summary(unescapeText(v.DESCRIPTION)) : null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.starts.localeCompare(b.starts));
}

/** The place from an event page's structured data, or null. */
export function parsePlace(html) {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch {
      continue;
    }
    for (const item of [data].flat()) {
      const loc = [item?.location].flat().find((l) => l?.["@type"] === "Place");
      if (!loc) continue;
      const a = typeof loc.address === "object" && loc.address ? loc.address : {};
      const street = typeof a.streetAddress === "string" ? a.streetAddress.split(",").filter((x, i) => !i || /^\s*(suite|ste|unit|floor|#)/i.test(x)).join(",").trim() : "";
      const city = typeof a.addressLocality === "string" ? a.addressLocality.trim() : "";
      const text = [street, city].filter(Boolean).join(", ");
      if (text) return text.slice(0, 120);
    }
  }
  return null;
}
