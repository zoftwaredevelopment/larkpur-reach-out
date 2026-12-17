"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WORDMARK_DATA_URI } from "@/lib/brand/logoAssets";
import { SignOutButton } from "@/components/SignOutButton";
import { TemplatesAccess } from "@/components/TemplatesAccess";

const NAV = [
  { href: "/leads", label: "Leads" },
  { href: "/follow-ups", label: "Follow-ups" },
  { href: "/activity", label: "Calendar" },
  { href: "/settings", label: "Settings" },
] as const;

/**
 * Global brand shell — logo + desktop links; hamburger drawer on mobile.
 */
export function BrandChrome() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "";

  // Close drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile menu is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(26,27,135,0.08)] bg-white/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center min-w-0 shrink-0" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={WORDMARK_DATA_URI}
            alt="Larkspur"
            height={28}
            className="h-7 w-auto max-w-[140px] sm:max-w-[160px] object-contain object-left"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-sm font-medium text-[#2d2f7f]">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-md transition-colors ${
                  active
                    ? "bg-[#f3f4ff] text-[#1a1b87]"
                    : "hover:bg-[#f3f4ff]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <TemplatesAccess variant="header" />
          <SignOutButton />
        </nav>

        {/* Mobile: hamburger */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#1a1b87] hover:bg-[#f3f4ff] transition-colors"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span className="relative block w-5 h-3.5">
            <span
              className={`absolute left-0 top-0 block h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ${
                open ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[6px] block h-0.5 w-5 rounded-full bg-current transition-opacity duration-200 ${
                open ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 top-[12px] block h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ${
                open ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <>
          <div
            className="md:hidden fixed inset-0 top-14 z-30 bg-black/30 backdrop-blur-[2px]"
            aria-hidden
            onClick={() => setOpen(false)}
          />
          <div className="md:hidden absolute left-0 right-0 top-14 z-40 border-b border-[rgba(26,27,135,0.1)] bg-white shadow-lg">
            <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
              {NAV.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#f3f4ff] text-[#1a1b87]"
                        : "text-[#2d2f7f] hover:bg-[#f3f4ff]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="px-1 py-1">
                <TemplatesAccess variant="button" />
              </div>
              <div className="border-t border-gray-100 mt-1 pt-2 px-1">
                <SignOutButton />
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
