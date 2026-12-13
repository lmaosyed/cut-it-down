"use client";
import { useEffect, useState } from "react";

type Stats = { urls: number; visits: number };
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export default function StatusPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/stats`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error("Status is temporarily unavailable."); return response.json() as Promise<Stats>; })
      .then(setStats)
      .catch((err: unknown) => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load status."); });
    return () => controller.abort();
  }, []);
  return <main className="mx-auto max-w-4xl space-y-6">
    <section className="surface rounded-2xl p-6">
      <h1 className="text-3xl font-bold">Instance status</h1>
      <p className="text-muted mt-2">Public aggregate link and visit counts. Manage your own links from your account.</p>
    </section>
    {error ? <p role="alert">{error}</p> : stats ? <section className="grid gap-4 md:grid-cols-2">
      <div className="surface rounded-2xl p-6"><h2>Total URLs</h2><p className="text-3xl">{stats.urls.toLocaleString()}</p></div>
      <div className="surface rounded-2xl p-6"><h2>Total visits</h2><p className="text-3xl">{stats.visits.toLocaleString()}</p></div>
    </section> : <p role="status">Loading status…</p>}
  </main>;
}
