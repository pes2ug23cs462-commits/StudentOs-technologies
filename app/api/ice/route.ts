import { NextResponse } from "next/server";

/* The ICE servers for live interviews, read at request time so a change to the TURN
   settings on Vercel works without a rebuild.
   1. TURN_API_URL: the provider's credentials URL with its key (Metered's "Show API Key"),
      fetched here on the server so the key never reaches the browser.
   2. Otherwise TURN_URL / TURN_USERNAME / TURN_CREDENTIAL (or the NEXT_PUBLIC_ versions). */
export const dynamic = "force-dynamic";

const STUN: RTCIceServer = { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] };
const clean = (v?: string) => (v ?? "").trim().replace(/^["']|["'],?$/g, "").trim();
const env = (k: string) => clean(process.env[`TURN_${k}`] ?? process.env[`NEXT_PUBLIC_TURN_${k}`]);

let cached: { at: number; servers: RTCIceServer[] } | null = null;

async function fromApi(url: string): Promise<RTCIceServer[] | null> {
  if (cached && Date.now() - cached.at < 30 * 60_000) return cached.servers;
  try {
    const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const j = (await r.json()) as RTCIceServer[] | { iceServers?: RTCIceServer[] };
    const servers = Array.isArray(j) ? j : j.iceServers;
    if (!servers?.length) return null;
    cached = { at: Date.now(), servers };
    return servers;
  } catch {
    return null;
  }
}

export async function GET() {
  let servers: RTCIceServer[] | null = null;
  let source = "none";
  const api = env("API_URL");
  if (api) {
    servers = await fromApi(api);
    if (servers) source = "api";
  }
  if (!servers) {
    const urls = env("URL").split(",").map(clean).filter((u) => /^turns?:/.test(u));
    const username = env("USERNAME");
    const credential = env("CREDENTIAL");
    if (urls.length && username && credential) {
      servers = [{ urls, username, credential }];
      source = "env";
    }
  }
  const hasTurn = !!servers?.some((s) => [s.urls].flat().some((u) => /^turns?:/.test(String(u))));
  return NextResponse.json(
    { iceServers: [STUN, ...(servers ?? [])], turn: hasTurn, source },
    { headers: { "Cache-Control": "no-store" } },
  );
}
