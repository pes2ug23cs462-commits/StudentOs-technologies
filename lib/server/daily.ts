import { createHash } from "node:crypto";

/* Live interviews on Daily (daily.co): a hosted video service that relays the call through its
   own servers, so it joins on mobile data and strict networks where a direct call can't.
   Used only when DAILY_API_KEY is set; otherwise the built-in peer-to-peer call runs. */

export const dailyOn = () => !!process.env.DAILY_API_KEY?.trim();

/** The room URL for one booked slot, made on first use. The name is a hash of the booking and a
    server secret, so it can't be guessed; the room deletes itself 30 minutes after the slot. */
const made = new Map<string, string>();

export async function dailyRoom(key: string, startMs: number, minutes: number): Promise<string | null> {
  const api = process.env.DAILY_API_KEY?.trim();
  if (!api) return null;
  const hit = made.get(key);
  if (hit) return hit;
  const url = await findOrMake(api, key, startMs, minutes);
  if (url) made.set(key, url);
  return url;
}

async function findOrMake(api: string, key: string, startMs: number, minutes: number): Promise<string | null> {
  const secret = process.env.FIREBASE_SERVICE_ACCOUNT ?? process.env.DAILY_API_KEY ?? "";
  const name = "sos-" + createHash("sha256").update(`${key}|${secret}`).digest("hex").slice(0, 24);
  const headers = { Authorization: `Bearer ${api}`, "Content-Type": "application/json" };
  try {
    const got = await fetch(`https://api.daily.co/v1/rooms/${name}`, { headers, cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (got.ok) return ((await got.json()) as { url?: string }).url ?? null;
    const exp = Math.floor((startMs + (minutes + 30) * 60_000) / 1000);
    const res = await fetch("https://api.daily.co/v1/rooms", {
      method: "POST",
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ name, privacy: "public", properties: { exp, max_participants: 4, enable_chat: false, enable_screenshare: true, enable_prejoin_ui: false, eject_at_room_exp: true } }),
    });
    if (res.ok) return ((await res.json()) as { url?: string }).url ?? null;
    // made at the same moment by the other side
    const again = await fetch(`https://api.daily.co/v1/rooms/${name}`, { headers, cache: "no-store" });
    return again.ok ? (((await again.json()) as { url?: string }).url ?? null) : null;
  } catch {
    return null;
  }
}
