"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, ScanLine, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

export function Verification() {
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
      <h1>Verify a certificate.</h1>
      <p>Scan the QR code on the certificate or paste its verification link below.</p>
      <form onSubmit={submit}>
        <label className="field"><span>Verification link or token</span><Input required value={value} type="password" maxLength={1024}
          autoComplete="off" spellCheck={false} placeholder="Paste the link or token" onChange={(event) => setValue(event.target.value)} /></label>
        <Button disabled={loading} type="submit"><ShieldCheck /> {loading ? "Checking…" : "Check certificate"}</Button>
      </form>
      <div role="status" aria-live="polite">
        {!loading && result?.status === "found" && <div className="verified"><BadgeCheck size={22} /><div><strong>Certificate ID registered</strong><p>{result.id}</p></div></div>}
        {!loading && result?.status === "missing" && <p className="error-message">No record matches this verification link.</p>}
        {!loading && result?.status === "invalid" && <p className="error-message">Enter a valid verification link from this site or a 64-character token.</p>}
        {!loading && result?.status === "offline" && <p className="error-message">Verification is temporarily unavailable. Try again shortly.</p>}
      </div>
      <p className="verify-privacy">For privacy, verification shows only the registered ID. Compare it with the ID printed on the certificate.</p>
    </div>
  </main>;
}
