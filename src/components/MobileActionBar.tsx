"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { business } from "@/data/business";

/**
 * A persistent pair of actions on small screens only.
 *
 * Restrained on purpose: it is a thin bar at the bottom edge, it never covers
 * content (the body reserves space for it), it does not animate in, and it
 * removes itself on the appointment page where it would compete with the form
 * the visitor is already filling in.
 */
export default function MobileActionBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/request-appointment")) return null;

  return (
    <div className="no-print lg:hidden">
      {/* Reserves the space the fixed bar occupies, so nothing is hidden behind it. */}
      <div aria-hidden className="h-[4.25rem]" />
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-rule bg-paper-warm">
        <a
          href={business.phone.href}
          className="flex min-h-[3.75rem] items-center justify-center border-r border-rule px-3 text-center text-sm font-semibold leading-tight text-ink"
        >
          Call the office
        </a>
        <Link
          href="/request-appointment"
          className="flex min-h-[3.75rem] items-center justify-center bg-clay-deep px-3 text-center text-sm font-semibold leading-tight text-paper-warm"
        >
          Request appointment
        </Link>
      </div>
    </div>
  );
}
