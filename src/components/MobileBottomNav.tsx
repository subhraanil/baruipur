'use client';

import React from 'react';
import { Home, Search, HeartPulse, PhoneCall } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const isActive = (p: string) => (p === '/' ? pathname === '/' : pathname?.startsWith(p));

  return (
    <nav
      aria-label="দ্রুত মেনু"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#dde5e0] grid grid-cols-4 pb-[env(safe-area-inset-bottom)]"
    >
      <a
        href="/"
        className={`flex flex-col items-center justify-center py-2 text-[14px] leading-tight ${
          isActive('/') ? 'text-[#0d5c63] font-bold' : 'text-[#14262e]'
        }`}
      >
        <Home className="w-5 h-5 mb-0.5" />
        <span>হোম</span>
      </a>
      <a
        href="/search"
        className={`flex flex-col items-center justify-center py-2 text-[14px] leading-tight ${
          isActive('/search') ? 'text-[#0d5c63] font-bold' : 'text-[#14262e]'
        }`}
      >
        <Search className="w-5 h-5 mb-0.5" />
        <span>খুঁজুন</span>
      </a>
      <a
        href="/health-directory"
        className={`flex flex-col items-center justify-center py-2 text-[14px] leading-tight ${
          isActive('/health-directory') ? 'text-[#0d5c63] font-bold' : 'text-[#14262e]'
        }`}
      >
        <HeartPulse className="w-5 h-5 mb-0.5" />
        <span>স্বাস্থ্য</span>
      </a>
      <a
        href="/emergency-contacts"
        className="flex flex-col items-center justify-center py-2 text-[14px] leading-tight text-[#d6455d] font-semibold"
      >
        <PhoneCall className="w-5 h-5 mb-0.5" />
        <span>জরুরি</span>
      </a>
    </nav>
  );
}
