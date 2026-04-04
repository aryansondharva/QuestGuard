'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Compass, Menu, X } from 'lucide-react';

const navLinks = [
  { href: '/', label: 'MatchOrbit' },
  { href: '/career-lab', label: 'Workbench' },
  { href: '/dashboard', label: 'Legacy Dashboard' },
  { href: '/submit', label: 'Legacy Tools' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-[rgba(73,54,30,0.08)] bg-[rgba(255,249,240,0.78)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#1f1b18,#48684d)] text-[#fff7ec] shadow-[0_12px_30px_rgba(31,27,24,0.18)]">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold text-[#1f1b18]">MatchOrbit</div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#9a6d16]">
              Inside View Careers
            </div>
          </div>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-[#60564c] transition hover:bg-white/70 hover:text-[#1f1b18]"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/career-lab"
            className="ml-2 rounded-full bg-[linear-gradient(135deg,#d85f3c,#c18b2d)] px-5 py-2.5 text-sm font-semibold text-[#fff7ec] transition hover:-translate-y-0.5"
          >
            Open MVP
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          className="rounded-xl p-2 text-[#60564c] transition hover:bg-white/70 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[rgba(73,54,30,0.08)] bg-[rgba(255,249,240,0.95)] px-4 py-3 shadow-xl md:hidden">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-2xl px-4 py-3 text-sm font-medium text-[#60564c] transition hover:bg-white/70 hover:text-[#1f1b18]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/career-lab"
              onClick={() => setMobileOpen(false)}
              className="mt-2 block rounded-2xl bg-[linear-gradient(135deg,#d85f3c,#c18b2d)] px-4 py-3 text-center text-sm font-semibold text-[#fff7ec]"
            >
              Open MVP
            </Link>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
