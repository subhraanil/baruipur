import React from 'react';
import { Phone, MapPin, ArrowUpRight, Star } from 'lucide-react';
import { cleanPlainExcerpt, formatPhoneForDisplay, formatPhoneForTel } from '@/lib/formatters';
import Tilt3DCard from '@/components/Tilt3DCard';

export interface DirectoryCardProps {
  title: string;
  href: string;
  imageUrl?: string;
  excerpt?: string;
  categoryLabel: string;
  areaLabel?: string;
  statusLabel?: string;
  phone?: string | null;
  mapUrl?: string | null;
  isFeatured?: boolean;
}

export default function DirectoryCard({
  title,
  href,
  imageUrl,
  excerpt,
  categoryLabel,
  areaLabel = 'বারুইপুর',
  statusLabel,
  phone,
  mapUrl,
  isFeatured = false,
}: DirectoryCardProps) {
  const safeTel = formatPhoneForTel(phone);
  const displayPhone = formatPhoneForDisplay(phone);
  const cleanExcerpt = cleanPlainExcerpt(excerpt, 120, 140, title);
  const safeImage = imageUrl && imageUrl.trim() ? imageUrl : '/images/places/baruipur-junction-railway-station.jpg';

  return (
    <Tilt3DCard className="h-full">
      <article className="bg-white rounded-[14px] border border-[#dde5e0] shadow-sm card-3d overflow-hidden flex flex-col h-full">
      {/* 16:9 Image */}
      <a href={href} className="relative block aspect-video w-full bg-[#e3f0ee] overflow-hidden shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeImage}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
        {isFeatured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#f2b134] text-[#14262e] font-bold text-[14px] leading-none px-2.5 py-1.5 rounded-lg shadow-sm">
            <Star className="w-3.5 h-3.5 fill-[#14262e]" />
            Featured
          </span>
        )}
      </a>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 gap-3">
        {/* 3 Chips: Category, Area, Status/Open */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#eef2ef] text-[#3e4f56] font-medium text-[14px] leading-[1.5]">
            {categoryLabel}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#e3f0ee] text-[#08393e] font-medium text-[14px] leading-[1.5]">
            {areaLabel}
          </span>
          {statusLabel && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#eef7ee] text-[#3b7a3d] font-medium text-[14px] leading-[1.5]">
              {statusLabel}
            </span>
          )}
        </div>

        {/* Title (max 2 lines) */}
        <h3 className="text-[19px] sm:text-[21px] font-bold text-[#14262e] leading-[1.4] line-clamp-2">
          <a href={href} className="hover:text-[#0d5c63] transition-colors">
            {title}
          </a>
        </h3>

        {/* 120-140 char plain-text excerpt */}
        {cleanExcerpt && (
          <p className="text-[#5b6b72] text-[15.5px] leading-[1.65] line-clamp-3 flex-1">
            {cleanExcerpt}
          </p>
        )}

        {/* Action Buttons (>= 44px tap targets) */}
        <div className="pt-2 mt-auto border-t border-[#dde5e0] flex flex-wrap items-center gap-2">
          {safeTel && displayPhone && (
            <a
              href={safeTel}
              title={`কল করুন: ${displayPhone}`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#0d5c63] text-[#0d5c63] hover:bg-[#e3f0ee] font-semibold text-[15px] leading-[1.3] transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>কল করুন</span>
            </a>
          )}
          {mapUrl && (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#dde5e0] hover:border-[#0d5c63] text-[#14262e] font-semibold text-[15px] leading-[1.3] transition-colors"
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <span>ম্যাপে দেখুন</span>
            </a>
          )}
          <a
            href={href}
            className="inline-flex items-center justify-center gap-1 min-h-[44px] px-4 py-2 rounded-lg bg-[#0d5c63] hover:bg-[#08393e] text-white font-semibold text-[15px] leading-[1.3] ml-auto transition-colors"
          >
            <span>বিস্তারিত</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </article>
    </Tilt3DCard>
  );
}
