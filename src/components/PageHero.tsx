import React from 'react';
import { ChevronRight } from 'lucide-react';

interface PageHeroProps {
  breadcrumbLabel: string;
  badgeText: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

/**
 * Unified #0d5c63 Navy Hero component shared across all category/directory listing pages.
 */
export default function PageHero({
  breadcrumbLabel,
  badgeText,
  title,
  description,
  children,
}: PageHeroProps) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[14px] text-[#5b6b72] mb-5">
        <a href="/" className="hover:text-[#0d5c63] font-medium transition-colors">
          প্রচ্ছদ
        </a>
        <ChevronRight className="w-4 h-4 text-[#5b6b72] shrink-0" />
        <span className="text-[#0d5c63] font-bold truncate">{breadcrumbLabel}</span>
      </nav>

      <div className="bg-[#0d5c63] text-white rounded-2xl p-6 sm:p-10 mb-8 shadow-sm border border-[#08393e]/20">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-[#e3f0ee] text-[14px] font-semibold px-3 py-1 rounded-full mb-4">
            {badgeText}
          </span>
          <h1 className="text-[28px] sm:text-[40px] font-extrabold text-white mb-3.5 leading-[1.3]">
            {title}
          </h1>
          <p className="text-[17px] sm:text-[18px] text-[#cfe5e2] leading-[1.75]">
            {description}
          </p>
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </>
  );
}
