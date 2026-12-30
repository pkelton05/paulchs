// GET /api/grid-events – the next GRID Charleston events, read from the
// group's public Meetup calendar. No key, no account, nothing stored.
//
// Vercel keeps the answer for an hour and serves the last good one for up to a
// day while it checks again. If Meetup can't be read, this answers 502 and the
// pages keep the list they were built with (data/links.json).
import { parseCalendar, parsePlace } from "./_lib/meetup.js";

const CALENDAR = "https://www.meetup.com/grid-charleston/events/ical/";
const HOW_MANY = 6;

async function read(url, ms) {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; paulchs.com event list)" },
    signal: AbortSignal.timeout(ms),
  });
  if (!res.ok) throw new Error(`${res.status} from Meetup`);
  return res.text();
}

const json = (body, status, cache) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache },
  });

export async function GET() {
  try {
    const events = parseCalendar(await read(CALENDAR, 6000)).slice(0, HOW_MANY);
    // The calendar has no place in it, so look at the event pages for the three on /grid.
    await Promise.all(
      events.slice(0, 3).map(async (e) => {
        e.place = await read(e.url, 3000).then(parsePlace).catch(() => null);
      }),
    );
    return json({ events }, 200, "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  } catch (err) {
    console.error("grid-events: could not read Meetup", err instanceof Error ? err.message : err);
    return json({ events: null }, 502, "no-store");
  }
}
