'use client';

import React, { useState, useEffect } from 'react';
import { Menu, X, Search } from 'lucide-react';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [weatherStr, setWeatherStr] = useState('বারুইপুর ২৪°C, পরিষ্কার আবহাওয়া');

  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=22.3654&longitude=88.4325&current=temperature_2m'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.current?.temperature_2m !== undefined) {
          const temp = Math.round(data.current.temperature_2m);
          const bnDigits = String(temp).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
          setWeatherStr(`বারুইপুর ${bnDigits}°C, পরিষ্কার আবহাওয়া`);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Top Emergency Bar (.sos) */}
      <div className="bg-[#08393e] text-[#e7f2f0] text-[14px]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-5 min-h-[42px] py-1.5 flex items-center gap-x-4 gap-y-1.5 flex-wrap">
          <b className="text-white font-semibold w-full sm:w-auto">জরুরি সাহায্য</b>
          <a
            href="tel:112"
            className="bg-white/10 hover:bg-[#d6455d] hover:text-white rounded-full px-3 py-0.5 font-semibold whitespace-nowrap transition-colors"
          >
            পুলিশ 112
          </a>
          <a
            href="tel:102"
            className="bg-white/10 hover:bg-[#d6455d] hover:text-white rounded-full px-3 py-0.5 font-semibold whitespace-nowrap transition-colors"
          >
            অ্যাম্বুল্যান্স 102
          </a>
          <a
            href="tel:03324332555"
            className="bg-white/10 hover:bg-[#d6455d] hover:text-white rounded-full px-3 py-0.5 font-semibold whitespace-nowrap transition-colors"
          >
            দমকল 101
          </a>
          <a
            href="tel:03324335303"
            className="bg-white/10 hover:bg-[#d6455d] hover:text-white rounded-full px-3 py-0.5 font-semibold whitespace-nowrap transition-colors"
          >
            মহকুমা হাসপাতাল 033-2433-5303
          </a>
          <span className="hidden md:inline ml-auto text-[#a9c9c6] text-[13px]">
            {weatherStr}
          </span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#dde5e0]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-5 min-h-[68px] flex items-center gap-4">
          <a href="/" className="flex items-center gap-3 mr-auto shrink-0" aria-label="বারুইপুর অনলাইন হোম">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-v3.png"
              alt="বারুইপুর অনলাইন"
              width={200}
              height={50}
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="প্রধান মেনু">
            <a href="/health-directory" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              স্বাস্থ্য
            </a>
            <a href="/places" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              স্থান
            </a>
            <a href="/notices" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              সরকারি নোটিস
            </a>
            <a href="/tenders" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              ই-টেন্ডার
            </a>
            <a href="/organizations" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              সংগঠন
            </a>
            <a href="/transport" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              যাতায়াত
            </a>
            <a href="/property" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              প্রপার্টি ও নিলাম
            </a>
            <a href="/articles" className="px-3 py-2 rounded-lg font-medium text-[15px] text-[#33454d] hover:bg-[#e3f0ee] hover:text-[#0d5c63] transition-colors">
              আর্টিকেল
            </a>
            <a
              href="/search"
              className="ml-2 inline-flex items-center justify-center gap-1.5 rounded-[10px] px-4 py-2.5 font-semibold text-[15px] bg-[#0d5c63] hover:bg-[#08393e] text-white transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>খুঁজুন</span>
            </a>
          </nav>

          {/* Mobile Buttons */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href="/search"
              aria-label="খুঁজুন"
              className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-lg bg-[#e3f0ee] text-[#0d5c63]"
            >
              <Search className="w-5 h-5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="মেনু খুলুন"
              aria-expanded={mobileMenuOpen}
              className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-lg bg-[#e3f0ee] text-[#0d5c63]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="মোবাইল মেনু"
            className="lg:hidden bg-white border-t border-[#dde5e0] px-5 py-3 flex flex-col gap-1 shadow-lg"
          >
            <a href="/health-directory" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">স্বাস্থ্য</a>
            <a href="/places" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">স্থান</a>
            <a href="/notices" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">সরকারি নোটিস</a>
            <a href="/tenders" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">ই-টেন্ডার</a>
            <a href="/organizations" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">সংগঠন</a>
            <a href="/transport" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">যাতায়াত</a>
            <a href="/property" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">প্রপার্টি ও নিলাম</a>
            <a href="/articles" className="py-2.5 px-3 rounded-lg font-medium text-[#14262e] hover:bg-[#e3f0ee]">আর্টিকেল ও ব্লগ</a>
            <a href="/search" className="mt-2 py-2.5 px-4 rounded-[10px] bg-[#0d5c63] text-white font-semibold text-center">
              অনুসন্ধান করুন
            </a>
          </nav>
        )}
      </header>
    </>
  );
}
