"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LockKey } from "@phosphor-icons/react";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Invalid credentials.");
      }

      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Invalid credentials.");
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <div className="absolute inset-0 editorial-grid-lines opacity-30 pointer-events-none" />

      <form
        onSubmit={submit}
        className="relative w-full max-w-sm space-y-6 rounded-[19px] border border-border-surface bg-surface p-8"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-accent">
            <LockKey size={12} weight="bold" aria-hidden="true" />
            Private access
          </div>
          <h1 className="font-fraunces text-2xl font-semibold text-ink">
            Content studio
          </h1>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="admin-email" className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
            Admin email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-[8px] border border-border-surface bg-bg px-3 py-2.5 font-inter text-sm text-ink outline-none focus:border-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-[8px] border border-border-surface bg-bg px-3 py-2.5 font-inter text-sm text-ink outline-none focus:border-accent"
          />
        </div>

        {error && (
          <p className="font-inter text-xs text-accent" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full">
          <span>{busy ? "CHECKING…" : "ENTER"}</span>
        </button>
      </form>
    </div>
  );
}
