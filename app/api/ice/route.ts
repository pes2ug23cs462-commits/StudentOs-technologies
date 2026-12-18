import { NextResponse } from "next/server";

/* The ICE servers for live interviews, read at request time so a change to the TURN
   settings on Vercel works without a rebuild. TURN_* (server-only) wins over NEXT_PUBLIC_TURN_*. */
export const dynamic = "force-dynamic";

const STUN: RTCIceServer = { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] };

export async function GET() {
  const env = (k: string) => (process.env[`TURN_${k}`] ?? process.env[`NEXT_PUBLIC_TURN_${k}`] ?? "").trim();
  const urls = env("URL").split(",").map((u) => u.trim()).filter((u) => /^turns?:/.test(u));
  const username = env("USERNAME");
  const credential = env("CREDENTIAL");
  const turn = urls.length && username && credential;
  return NextResponse.json(
    { iceServers: turn ? [STUN, { urls, username, credential }] : [STUN], turn: !!turn },
    { headers: { "Cache-Control": "no-store" } },
  );
}
