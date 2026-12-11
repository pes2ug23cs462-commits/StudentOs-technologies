"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell, AuthTabs, InstitutionBadge, useAuthNext } from "@/components/auth/auth-shell";
import { OrDivider, PasswordInput, SocialButtons } from "@/components/auth/fields";
import { Button } from "@/components/ui/button";
import { Checkbox, FieldError, Input, Label, Notice } from "@/components/ui/primitives";
import { authErrorText, isValidEmail, logIn, logInWithCode, sendLoginCode, type AuthErrorCode } from "@/lib/auth";

export default function LogInPage() {
  const router = useRouter();
  const { next, org, keep } = useAuthNext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<AuthErrorCode | null>(null);
  const [loading, setLoading] = useState(false);
  /* "email code" mode: ask for the email, mail a 6-digit code, then check it */
  const [useCode, setUseCode] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");

  const sendCode = async () => {
    if (loading) return;
    setServerError(null);
    if (!isValidEmail(email)) return setErrors({ email: "Enter a valid email, like name@college.edu" });
    setErrors({});
    setLoading(true);
    const res = await sendLoginCode(email);
    setLoading(false);
    if (!res.ok) return setServerError(res.code);
    setSent(true);
    setCode("");
  };

  const onCode = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!sent) return sendCode();
    if (code.replace(/\D/g, "").length !== 6) return setErrors({ password: "Enter the 6-digit code from your email" });
    setErrors({});
    setServerError(null);
    setLoading(true);
    const res = await logInWithCode({ email, code, remember });
    if (!res.ok) {
      setServerError(res.code);
      setLoading(false);
      return;
    }
    router.push(next ?? "/dashboard");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const er: typeof errors = {};
    if (!isValidEmail(email)) er.email = "Enter a valid email, like name@college.edu";
    if (!password) er.password = "Enter your password";
    setErrors(er);
    setServerError(null);
    if (Object.keys(er).length) return;
    setLoading(true);
    const res = await logIn({ email: email.trim(), password, remember });
    if (!res.ok) {
      setServerError(res.code);
      setLoading(false);
      return;
    }
    router.push(next ?? "/dashboard");
  };

  const wrong = serverError === "invalid-credentials";

  return (
    <AuthShell org={org}>
      {org && <InstitutionBadge org={org} />}
      <AuthTabs active="login" keep={keep} />
      <h2 className="text-[26px] font-bold tracking-tight text-white">{org === "admin" ? "College admin log in" : org === "faculty" ? "Faculty log in" : org === "company" ? "Recruiter log in" : org === "team" ? "Team log in" : "Welcome back"}</h2>
      <p className="mt-1.5 text-[13px] text-white/55">{org === "company" ? "Log in to see your drives and applicants." : org === "team" ? "Log in to manage partner drives." : org ? "Log in to open your college dashboard." : "Log in to pick up your plan where you left it."}</p>

      {serverError && (
        <Notice tone="error" title={authErrorText[serverError].title} className="mt-4">
          {authErrorText[serverError].body}
        </Notice>
      )}

      {useCode ? (
        <form onSubmit={onCode} noValidate className="mt-5 space-y-3">
          <fieldset disabled={loading} className="space-y-3">
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors({});
                  setServerError(null);
                  setSent(false);
                }}
                autoComplete="email"
                invalid={!!errors.email}
              />
              <FieldError>{errors.email}</FieldError>
            </div>
            {sent && (
              <div>
                <Label htmlFor="code">6-digit code</Label>
                <Input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setErrors({});
                    setServerError(null);
                  }}
                  invalid={!!errors.password}
                  autoFocus
                />
                <FieldError>{errors.password}</FieldError>
                <p className="mt-1.5 text-[12px] text-white/50">
                  We emailed a code to {email.trim()} (check spam too). It works for 10 minutes.{" "}
                  <button type="button" onClick={sendCode} className="font-medium text-accent hover:underline">Send a new code</button>
                </p>
              </div>
            )}
            <Checkbox checked={remember} onChange={setRemember} label="Remember me" />
          </fieldset>
          <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
            {loading ? (sent ? "Logging in…" : "Sending…") : sent ? "Log in" : "Email me a code"}
          </Button>
          <button type="button" onClick={() => { setUseCode(false); setSent(false); setServerError(null); setErrors({}); }} className="block w-full text-center text-[12.5px] font-medium text-accent hover:underline">
            Use my password instead
          </button>
        </form>
      ) : (
      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-3">
        <fieldset disabled={loading} className="space-y-3">
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((x) => ({ ...x, email: undefined }));
                setServerError(null);
              }}
              autoComplete="email"
              invalid={!!errors.email || wrong}
            />
            <FieldError>{errors.email}</FieldError>
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              id="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((x) => ({ ...x, password: undefined }));
                setServerError(null);
              }}
              autoComplete="current-password"
              invalid={!!errors.password || wrong}
            />
            <FieldError>{errors.password}</FieldError>
          </div>
          <div className="flex items-center justify-between">
            <Checkbox checked={remember} onChange={setRemember} label="Remember me" />
            <Link href="/forgot-password" className="text-[12.5px] font-medium text-accent hover:underline">
              Forgot password?
            </Link>
          </div>
        </fieldset>
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
          {loading ? "Logging in…" : "Log in"}
        </Button>
        <button type="button" onClick={() => { setUseCode(true); setServerError(null); setErrors({}); }} className="block w-full text-center text-[12.5px] font-medium text-accent hover:underline">
          Log in with an email code instead
        </button>
      </form>
      )}

      <OrDivider>or</OrDivider>
      <SocialButtons layout="stack" disabled={loading} onError={setServerError} remember={remember} next={next} />

      <p className="mt-5 text-center text-[13px] text-white/60">
        {org ? "New here?" : "New to StudentOS?"}{" "}
        <Link href={keep("/signup")} className="font-semibold text-accent hover:underline">Create account</Link>
      </p>
      <p className="mt-3 text-center text-[11.5px] text-white/40">
        <Link href="/privacy" className="hover:text-white">Privacy Policy</Link> · <Link href="/terms" className="hover:text-white">Terms</Link>
      </p>
    </AuthShell>
  );
}
