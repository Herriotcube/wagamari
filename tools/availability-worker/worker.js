// Waga Mari availability helper (Cloudflare Worker).
// Answers GET /?date=YYYY-MM-DD with { date, available, slots } using the Calendly API,
// so the website can check a date without exposing the Calendly token.
// Secret: CALENDLY_TOKEN (Calendly personal access token).
// Optional vars: EVENT_DURATION (minutes, default 240), TZ_OFFSET (default +08:00).

const ALLOWED = [
  "https://herriotcube.github.io",
  "https://wagamari.com",
  "https://www.wagamari.com",
];
const API = "https://api.calendly.com";
let eventTypeUri = null; // cached per worker instance

function cors(origin) {
  const ok = ALLOWED.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED[0],
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Vary": "Origin",
  };
}

function json(body, origin, status = 200, maxAge = 300) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${maxAge}`, ...cors(origin) },
  });
}

async function cal(path, env) {
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${env.CALENDLY_TOKEN}` } });
  if (!r.ok) throw new Error(`Calendly ${r.status}`);
  return r.json();
}

async function findEventType(env) {
  if (eventTypeUri) return eventTypeUri;
  const want = Number(env.EVENT_DURATION || 240);
  const me = await cal("/users/me", env);
  const list = await cal(`/event_types?active=true&count=100&user=${encodeURIComponent(me.resource.uri)}`, env);
  const hit = list.collection.find((e) => e.duration === want) || list.collection[0];
  if (!hit) throw new Error("No active Calendly event types");
  eventTypeUri = hit.uri;
  return eventTypeUri;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (request.method === "OPTIONS") return new Response(null, { headers: cors(origin) });
    const url = new URL(request.url);
    const date = url.searchParams.get("date") || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "date must be YYYY-MM-DD" }, origin, 400, 0);

    const tz = env.TZ_OFFSET || "+08:00";
    const dayStart = new Date(`${date}T00:00:00${tz}`);
    const dayEnd = new Date(`${date}T23:59:00${tz}`);
    const now = new Date(Date.now() + 60_000);
    if (dayEnd <= now) return json({ date, available: null, reason: "past" }, origin);
    const start = dayStart > now ? dayStart : now;

    try {
      const et = await findEventType(env);
      const q = `event_type=${encodeURIComponent(et)}&start_time=${start.toISOString()}&end_time=${dayEnd.toISOString()}`;
      const data = await cal(`/event_type_available_times?${q}`, env);
      const slots = data.collection
        .filter((s) => s.status === "available")
        .map((s) => new Date(new Date(s.start_time).getTime() + 8 * 3600_000).toISOString().slice(11, 16));
      return json({ date, available: slots.length > 0, slots }, origin);
    } catch (err) {
      return json({ date, available: null, reason: "error" }, origin, 200, 0);
    }
  },
};
