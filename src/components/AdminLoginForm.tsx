"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";

export function AdminLoginForm({ showDevHint }: { showDevHint: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState(showDevHint ? "kasunsameera39@gmail.com" : "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-border-warm bg-white p-7 shadow-md sm:p-8"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ocean text-white">
        <Lock className="h-5 w-5" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-2xl font-semibold text-ink sm:text-3xl">
        Admin Sign In
      </h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        Check traveler inquiries, view contact details, and send responses.
      </p>

      {showDevHint && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <strong>Local dev default:</strong> <code>kasunsameera39@gmail.com</code> /{" "}
          <code>SerendibAdmin!2026</code> (override via <code>.env.local</code> in production)
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="admin-email" className="block text-sm font-medium text-ink">
            Admin Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full min-h-[46px] rounded-xl border border-border-warm bg-white px-3.5 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="block text-sm font-medium text-ink">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 w-full min-h-[46px] rounded-xl border border-border-warm bg-white px-3.5 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-ocean px-6 text-sm font-semibold text-white transition hover:bg-ocean-dark disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            "Sign In to Dashboard"
          )}
        </button>
      </div>
    </form>
  );
}
