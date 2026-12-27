import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Destination } from "@/data/destinations";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className="travel-card group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl border border-border-warm bg-ocean shadow-xs"
    >
      <Image
        src={destination.image}
        alt={destination.imageAlt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        className="object-cover transition duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      <div className="relative z-10 p-4 text-white">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200">
          {destination.region}
        </span>
        <div className="mt-1 flex items-center justify-between gap-2">
          <h3 className="font-display text-xl font-semibold leading-tight">
            {destination.name}
          </h3>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs transition group-hover:bg-cinnamon">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-xs text-white/85">{destination.tagline}</p>
      </div>
    </Link>
  );
}
