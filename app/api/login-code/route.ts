/* POST /api/login-code
     { action: "send",   email }        → emails a 6-digit code (valid 10 minutes)
     { action: "verify", email, code }  → { token }, a Firebase custom token the browser signs in with

   Only people who already have an account can sign in this way; anyone else gets an
   email saying there is no account (the page itself answers the same either way, so it
   never reveals whether an email is registered). The code is stored only as an HMAC, and
   codes are single use, limited to 5 wrong tries and 5 emails an hour per address.
   Needs RESEND_API_KEY (+ EMAIL_FROM on a verified domain) and the Firebase service account. */

import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { adminConfigured, adminCustomToken, adminDelete, adminGet, adminMarkVerified, adminSecret, adminSet, adminUserByEmail } from "@/lib/server/firestore-admin";
import { mailConfigured, mailHtml, sendMails } from "@/lib/server/mail";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const TTL = 10 * 60_000;
const COOLDOWN = 30_000;
const HOUR = 60 * 60_000;
const MAX_SENDS = 5;
const MAX_TRIES = 5;

const hash = (v: string) => createHash("sha256").update(v).digest("hex").slice(0, 40);
const sign = (email: string, code: string) => createHmac("sha256", adminSecret() ?? "").update(`${email}:${code}`).digest("hex");
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://www.student-os.in").replace(/\/$/, "");

type Stored = { h?: string; exp?: number; tries?: number; last?: number; winStart?: number; sends?: number };

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const action = b.action;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase().slice(0, 120) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad("bad-email");
  if (!adminConfigured()) return bad("not-set-up", 503);
  const path = `loginCodes/${hash(email)}`;

  if (action === "send") {
    if (!mailConfigured()) return bad("not-set-up", 503);
    const now = Date.now();
    let cur: Stored = {};
    try {
      cur = ((await adminGet(path)) ?? {}) as Stored;
    } catch {
      return bad("failed", 502);
    }
    if (cur.last && now - cur.last < COOLDOWN) return bad("wait", 429);
    const fresh = cur.winStart && now - cur.winStart < HOUR;
    if (fresh && (cur.sends ?? 0) >= MAX_SENDS) return bad("too-many", 429);

    let user: { uid: string; name: string } | null;
    try {
      user = await adminUserByEmail(email);
    } catch {
      return bad("failed", 502);
    }

    if (user) {
      const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
      try {
        await adminSet(path, { h: sign(email, code), exp: now + TTL, tries: 0, last: now, winStart: fresh ? cur.winStart : now, sends: (fresh ? (cur.sends ?? 0) : 0) + 1 });
      } catch {
        return bad("failed", 502);
      }
      const sent = await sendMails([
        {
          to: email,
          subject: `${code} is your StudentOS login code`,
          text: `Your StudentOS login code is ${code}\n\nIt works for 10 minutes. If you didn't ask for it, ignore this email; nobody can log in without the code.`,
          html: mailHtml({
            brand: "StudentOS",
            heading: `Your login code: ${code}`,
            lines: ["Enter this code on the StudentOS login page. It works for 10 minutes and only once.", "If you didn't ask for it, you can ignore this email. Nobody can log in without the code."],
            button: "Open StudentOS",
            url: `${site()}/login`,
            foot: "StudentOS will never ask you to share this code with anyone.",
          }),
        },
      ]);
      if (!sent) return bad("failed", 502);
    } else {
      // no account: say so by email instead of on the page
      try {
        await adminSet(path, { last: now, winStart: fresh ? cur.winStart : now, sends: (fresh ? (cur.sends ?? 0) : 0) + 1, tries: 0 });
      } catch {}
      await sendMails([
        {
          to: email,
          subject: "StudentOS: no account for this email",
          text: `Someone asked for a StudentOS login code for this email, but there is no account with it.\n\nCreate one here: ${site()}/signup\n\nIf it wasn't you, ignore this email.`,
          html: mailHtml({
            brand: "StudentOS",
            heading: "There's no StudentOS account for this email",
            lines: ["Someone asked for a login code for this address, but no account uses it.", "If it was you, create your account. If not, ignore this email."],
            button: "Create account",
            url: `${site()}/signup`,
            foot: "No code was sent.",
          }),
        },
      ]);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === "verify") {
    const code = typeof b.code === "string" ? b.code.replace(/\D/g, "") : "";
    if (code.length !== 6) return bad("bad-code");
    let cur: Stored | null;
    try {
      cur = (await adminGet(path)) as Stored | null;
    } catch {
      return bad("failed", 502);
    }
    if (!cur?.h || !cur.exp) return bad("bad-code");
    if (Date.now() > cur.exp) {
      await adminDelete(path).catch(() => {});
      return bad("expired");
    }
    if ((cur.tries ?? 0) >= MAX_TRIES) return bad("too-many", 429);
    const a = Buffer.from(sign(email, code));
    const c = Buffer.from(cur.h);
    if (a.length !== c.length || !timingSafeEqual(a, c)) {
      await adminSet(path, { ...cur, tries: (cur.tries ?? 0) + 1 }).catch(() => {});
      return bad("bad-code");
    }
    // single use: remove the code before handing out the token
    await adminSet(path, { last: cur.last ?? 0, winStart: cur.winStart ?? 0, sends: cur.sends ?? 0, tries: 0 }).catch(() => {});
    try {
      const user = await adminUserByEmail(email);
      if (!user) return bad("bad-code");
      await adminMarkVerified(user.uid);
      return NextResponse.json({ token: adminCustomToken(user.uid) });
    } catch {
      return bad("failed", 502);
    }
  }

  return bad("bad-request");
}
