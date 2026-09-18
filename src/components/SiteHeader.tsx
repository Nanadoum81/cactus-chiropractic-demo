"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { business, CTA, nav } from "@/data/business";

/**
 * The header carries the practice name, the navigation, and the one action
 * that matters. On small screens the menu is a full-height panel rather than a
 * dropdown, so every target is comfortably tappable.
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the panel when navigation happens. Adjusting state during render
  // rather than in an effect avoids a second render pass on every route change.
  const [panelPath, setPanelPath] = useState(pathname);
  if (pathname !== panelPath) {
    setPanelPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      // Keep focus inside the open panel.
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <Link href="/" className="group shrink-0" aria-label={`${business.name}, home`}>
          <span className="block font-display text-[1.375rem] leading-none tracking-tight text-ink sm:text-2xl">
            Cactus Chiropractic
          </span>
          <span className="mt-1 block text-[0.6875rem] uppercase tracking-[0.2em] text-ink-faint">
            Peoria, Arizona
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className={`border-b py-1 text-sm transition-colors ${
                isCurrent(item.href)
                  ? "border-clay-deep text-ink"
                  : "border-transparent text-ink-soft hover:border-rule hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a href={business.phone.href} className="text-sm text-ink-soft hover:text-clay-deep">
            {business.phone.display}
          </a>
          <Link href={CTA.primary.href} className="btn btn-primary">
            Request an appointment
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="-mr-2 flex h-12 w-12 items-center justify-center lg:hidden"
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden className="relative block h-3.5 w-6">
            <span
              className={`absolute left-0 block h-px w-6 bg-ink transition-transform duration-200 ${
                open ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-1.5 block h-px w-6 bg-ink transition-opacity duration-200 ${
                open ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 block h-px w-6 bg-ink transition-transform duration-200 ${
                open ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          ref={panelRef}
          className="border-t border-rule bg-paper lg:hidden"
        >
          <nav aria-label="Primary" className="mx-auto max-w-6xl px-4 pb-8 pt-2 sm:px-6">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                className="block border-b border-rule py-4 font-display text-2xl text-ink"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-6 flex flex-col gap-3">
              <Link href={CTA.primary.href} className="btn btn-primary w-full">
                Request an appointment
              </Link>
              <a href={business.phone.href} className="btn btn-secondary w-full">
                Call {business.phone.display}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
