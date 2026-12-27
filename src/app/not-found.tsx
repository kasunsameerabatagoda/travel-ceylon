import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ocean/10 text-ocean">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="mt-6 font-display text-4xl font-semibold text-ink">
        Page Not Found
      </h1>
      <p className="mt-3 text-base text-ink-muted">
        That trail seems to have moved. Let&apos;s guide you back to our Sri Lanka tours and custom trip planner.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-full bg-ocean px-6 text-sm font-semibold text-white hover:bg-ocean-dark"
        >
          Back to Home
        </Link>
        <Link
          href="/inquire"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border-warm bg-white px-6 text-sm font-semibold text-ink hover:bg-sand-deep"
        >
          Plan a Custom Trip
        </Link>
      </div>
    </section>
  );
}
