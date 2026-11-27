"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, ScanLine, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { messages, type Locale } from "@/lib/locales";

type Result = { status: "found"; id: string } | { status: "invalid" | "missing" | "offline" };

function extractToken(value: string) {
  if (/^[0-9a-f]{64}$/.test(value)) return value;
  try {
    const url = new URL(value);
    return url.origin === location.origin && url.pathname === "/verify" && /^#[0-9a-f]{64}$/.test(url.hash)
      ? url.hash.slice(1) : "";
  } catch {
    return "";
  }
}

async function check(value: string, signal?: AbortSignal): Promise<Result> {
  const token = extractToken(value);
  if (!token) return { status: "invalid" };
  try {
    const response = await fetch("/api/verify", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }), signal,
    });
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "offline" };
    return { status: "found", id: (await response.json()).id };
  } catch {
    return { status: "offline" };
  }
}

export function Verification({ locale }: { locale: Locale }) {
  const text = messages[locale].verify;
  const [value, setValue] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let generation = 0;
    async function fromFragment() {
      const request = ++generation;
      const fragment = location.hash.slice(1);
      if (!fragment) {
        setLoading(false);
        setResult(null);
        return;
      }
      setLoading(true);
      const next = await check(fragment, controller.signal);
      if (!controller.signal.aborted && request === generation) {
        setResult(next);
        setLoading(false);
      }
    }
    window.addEventListener("hashchange", fromFragment);
    void fromFragment();
    return () => {
      controller.abort();
      window.removeEventListener("hashchange", fromFragment);
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(await check(value.trim()));
    setLoading(false);
  }

  return <main className="verify-page">
    <div className="verify-card">
      <span className="feature-icon"><ScanLine size={23} /></span>
      <h1>{text.title}</h1>
      <p>{text.instructions}</p>
      <form onSubmit={submit}>
        <label className="field"><span>{text.field}</span><Input required dir="ltr" value={value} type="password" maxLength={1024}
          autoComplete="off" spellCheck={false} placeholder={text.placeholder} onChange={(event) => setValue(event.target.value)} /></label>
        <Button disabled={loading} type="submit"><ShieldCheck /> {loading ? text.checking : text.submit}</Button>
      </form>
      <div role="status" aria-live="polite">
        {!loading && result?.status === "found" && <div className="verified"><BadgeCheck size={22} /><div><strong>{text.found}</strong><p><bdi dir="ltr">{result.id}</bdi></p></div></div>}
        {!loading && result?.status === "missing" && <p className="error-message">{text.missing}</p>}
        {!loading && result?.status === "invalid" && <p className="error-message">{text.invalid}</p>}
        {!loading && result?.status === "offline" && <p className="error-message">{text.offline}</p>}
      </div>
      <p className="verify-privacy">{text.privacy}</p>
    </div>
  </main>;
}
