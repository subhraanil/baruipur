import React from 'react';

interface AdSlotProps {
  variant?: 'leaderboard' | 'rectangle';
  slotId?: string;
  className?: string;
}

/**
 * Fixed-height AdSense reservation container to prevent Cumulative Layout Shift (CLS).
 */
export default function AdSlot({ variant = 'leaderboard', slotId = 'auto', className = '' }: AdSlotProps) {
  const heightClass = variant === 'rectangle' ? 'min-h-[250px]' : 'min-h-[90px] sm:min-h-[100px]';

  return (
    <aside
      aria-label="বিজ্ঞাপন"
      data-ad-slot={slotId}
      className={`w-full max-w-[1180px] mx-auto my-4 rounded-xl border border-[#dde5e0] bg-white/70 flex items-center justify-center overflow-hidden ${heightClass} ${className}`}
    >
      <span className="text-[14px] text-[#5b6b72] font-medium select-none">
        বিজ্ঞাপন
      </span>
    </aside>
  );
}
