import React from 'react';
import { getAllPlaces } from '@/lib/places';
import { getAllOrganizations } from '@/lib/organizations';
import { getAllFacilities } from '@/lib/healthcare';
import { getActiveNotices } from '@/lib/notices';
import { getAllTenders } from '@/lib/tenders';
import { getAllProperties } from '@/lib/properties';
import { db } from '@/lib/db';
import AdSlot from '@/components/AdSlot';
import {
  CANONICAL_SPECIALTIES,
  cleanPlainExcerpt,
  formatPhoneForTel,
  getOrgCategoryBn,
  getPlaceCategoryBn,
  isClosingSoon,
  toBengaliDigits,
  toLatinDigits,
} from '@/lib/formatters';

const HOME_PLACE_CATEGORIES = new Set([
  'culture',
  'heritage',
  'landmark',
  'sports',
  'tourism',
  'park',
  'temple',
]);

const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

function formatNoticeDateBox(isoOrStr?: string): { day: string; month: string } {
  if (!isoOrStr) return { day: '—', month: 'নোটিস' };
  const parsed = new Date(toLatinDigits(isoOrStr).trim());
  if (!isNaN(parsed.getTime())) {
    return {
      day: toBengaliDigits(parsed.getDate()),
      month: BENGALI_MONTHS[parsed.getMonth()] || 'নোটিস',
    };
  }
  return { day: 'নতুন', month: 'বিজ্ঞপ্তি' };
}

function formatTenderClosingShort(isoOrStr?: string): string {
  if (!isoOrStr) return 'চলমান';
  const parsed = new Date(toLatinDigits(isoOrStr).trim());
  if (!isNaN(parsed.getTime())) {
    const day = toBengaliDigits(parsed.getDate());
    const month = BENGALI_MONTHS[parsed.getMonth()] || '';
    return `${day} ${month}`.trim();
  }
  return toBengaliDigits(isoOrStr);
}

export default function HomePage() {
  const places = getAllPlaces();
  const orgs = getAllOrganizations();
  const healthFacilities = getAllFacilities();
  const notices = getActiveNotices();
  const tenders = getAllTenders();
  const properties = getAllProperties();

  const bankAuctionsCount = properties.filter((p) => p.category === 'bank_auction').length;
  const curatedGuides = db
    .getArticles()
    .filter((a) => a.status === 'published')
    .slice(0, 4);

  const totalDoctors = healthFacilities.reduce(
    (sum, h) => sum + (Array.isArray(h.doctors) ? h.doctors.length : h.doctorsCount || 0),
    0
  );

  const now = new Date();
  const featuredNotices = notices.slice(0, 5);
  const activeTenders = tenders.filter((t) => {
    if (!t.closingDate) return true;
    const d = new Date(toLatinDigits(t.closingDate).trim());
    return isNaN(d.getTime()) || d >= now;
  });
  const featuredTenders = activeTenders.slice(0, 5);

  const seasonalEvent = {
    titleBn: 'বারুইপুর রাসমেলা ২০২৬',
    descBn:
      'মেলার সময়সূচি, স্টলের তালিকা, আর কুলপী রোড, কাছারি মোড় ও পদ্মপুকুর বাইপাসের একমুখী ট্রাফিক রুট।',
    startsAt: '2026-11-15T00:00:00+05:30',
    endsAt: '2026-12-05T23:59:59+05:30',
    guideHref: '/places/baruipur-rashmath',
    noticeHref: '/notices',
  };
  const showSeasonalStrip =
    now >= new Date(seasonalEvent.startsAt) && now <= new Date(seasonalEvent.endsAt);

  const latestNotice = featuredNotices[0];
  const todayLabel = latestNotice?.publishedDateFormatted
    ? `আপডেট: ${latestNotice.publishedDateFormatted}`
    : `আপডেট: ${toBengaliDigits(now.getDate())} ${BENGALI_MONTHS[now.getMonth()]} ${toBengaliDigits(now.getFullYear())}`;

  // One entity, one appearance per page
  const seenEntityIds = new Set<string>();

  // Health: 1 government hospital + 2 others (deterministic)
  const sdh = healthFacilities.find((h) => h.slug === 'baruipur-subdivisional-hospital');
  const pubali = healthFacilities.find((h) => h.slug === 'pubali-clinic-baruipur');
  const othersHealth = healthFacilities.filter(
    (h) => h.slug !== 'baruipur-subdivisional-hospital' && h.slug !== 'pubali-clinic-baruipur'
  );
  const featuredHealth = [sdh, pubali, othersHealth[0]].filter(Boolean).slice(0, 3);
  featuredHealth.forEach((h) => {
    if (h) seenEntityIds.add(h.slug);
  });

  // Heritage, Culture & Tourism Places ONLY (5-card Bento Grid)
  const featuredPlaces = places
    .filter(
      (p) => !seenEntityIds.has(p.slug) && HOME_PLACE_CATEGORIES.has((p.category || '').toLowerCase())
    )
    .slice(0, 5);
  featuredPlaces.forEach((p) => seenEntityIds.add(p.slug));

  // Organizations: max 2 per category, deduped
  const orgCatCounts: Record<string, number> = {};
  const featuredOrgs = orgs
    .filter((o) => {
      if (seenEntityIds.has(o.slug)) return false;
      const c = o.category || 'club';
      if ((orgCatCounts[c] || 0) >= 2) return false;
      orgCatCounts[c] = (orgCatCounts[c] || 0) + 1;
      return true;
    })
    .slice(0, 4);

  return (
    <div>
      {/* 1. Curved River Teal Hero + Live Civic Panel */}
      <section className="hero-river">
        <div className="max-w-[1180px] mx-auto px-5 pt-10 pb-24 md:pt-12 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-11 items-start relative z-[1]">
          <div className="lg:col-span-7">
            <h1 className="text-[30px] sm:text-[42px] lg:text-[48px] font-extrabold text-white leading-[1.28] max-w-[15em]">
              বারুইপুরের যা কিছু দরকার, এক জায়গায়
            </h1>
            <p className="text-[#cfe5e2] text-[16px] sm:text-[18px] max-w-[34em] mt-3.5 mb-6 leading-[1.7]">
              ডাক্তার ও হাসপাতাল, সরকারি নোটিস, ই-টেন্ডার, ট্রেনের সময়, ব্যাংক নিলাম আর স্থানীয়
              প্রতিষ্ঠান। সব তথ্য স্থানীয় দপ্তর ও সূত্র মিলিয়ে যাচাই করা।
            </p>

            {/* Finder Search Box */}
            <div
              className="bg-white text-[#14262e] rounded-[14px] p-2 shadow-[0_18px_40px_rgba(4,30,34,0.28)]"
              role="search"
            >
              <form action="/search" method="GET" className="flex flex-col sm:flex-row gap-2">
                <input
                  type="search"
                  name="q"
                  aria-label="কী খুঁজছেন"
                  placeholder="যেমন: শিশুরোগ বিশেষজ্ঞ, রাসমেলা, ট্রেনের সময়"
                  autoComplete="off"
                  className="flex-1 min-w-0 border-0 px-3.5 py-3 text-[17px] text-[#14262e] bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-[10px] px-6 py-3 font-semibold text-[15px] bg-[#0d5c63] hover:bg-[#08393e] text-white transition-colors shrink-0"
                >
                  খুঁজুন
                </button>
              </form>
            </div>

            {/* Quick Intent Chips */}
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-[#a9c9c6] text-[14px] py-1">সরাসরি যান:</span>
              <a
                href="/search?type=doctor"
                className="border border-white/35 rounded-full px-3.5 py-1 text-[14px] text-white bg-white/[0.07] hover:bg-white hover:text-[#0d5c63] transition-colors"
              >
                ডাক্তার
              </a>
              <a
                href="/health-directory"
                className="border border-white/35 rounded-full px-3.5 py-1 text-[14px] text-white bg-white/[0.07] hover:bg-white hover:text-[#0d5c63] transition-colors"
              >
                হাসপাতাল
              </a>
              <a
                href="/notices"
                className="border border-white/35 rounded-full px-3.5 py-1 text-[14px] text-white bg-white/[0.07] hover:bg-white hover:text-[#0d5c63] transition-colors"
              >
                সরকারি নোটিস
              </a>
              <a
                href="/tenders"
                className="border border-white/35 rounded-full px-3.5 py-1 text-[14px] text-white bg-white/[0.07] hover:bg-white hover:text-[#0d5c63] transition-colors"
              >
                ই-টেন্ডার
              </a>
              <a
                href="/transport"
                className="border border-white/35 rounded-full px-3.5 py-1 text-[14px] text-white bg-white/[0.07] hover:bg-white hover:text-[#0d5c63] transition-colors"
              >
                লোকাল ট্রেন
              </a>
              <a
                href="/property?category=bank_auction"
                className="border border-white/35 rounded-full px-3.5 py-1 text-[14px] text-white bg-white/[0.07] hover:bg-white hover:text-[#0d5c63] transition-colors"
              >
                ব্যাংক নিলাম
              </a>
            </div>
          </div>

          {/* Live "এই মুহূর্তে" Panel */}
          <aside
            className="lg:col-span-5 bg-white text-[#14262e] rounded-2xl overflow-hidden shadow-[0_18px_40px_rgba(4,30,34,0.28)]"
            aria-label="এই মুহূর্তে"
          >
            <div className="flex justify-between items-center px-4.5 py-3.5 bg-[#fdeaee] border-b border-[#f3cdd5] px-5">
              <span className="flex items-center gap-2 font-semibold text-[#a8243b] text-[14.5px]">
                <span className="live-dot" aria-hidden="true" />
                {showSeasonalStrip ? 'এখন চলছে' : 'সাম্প্রতিক আপডেট'}
              </span>
              <small className="text-[#5b6b72] text-[13px]">{todayLabel}</small>
            </div>

            <div className="p-5">
              {showSeasonalStrip ? (
                <>
                  <h2 className="text-[21px] font-bold text-[#14262e] mb-1.5">
                    {seasonalEvent.titleBn}
                  </h2>
                  <p className="text-[#5b6b72] text-[15px] leading-[1.6] mb-3.5">
                    {seasonalEvent.descBn}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={seasonalEvent.guideHref}
                      className="inline-flex items-center justify-center rounded-[10px] px-3.5 py-2 text-[14px] font-semibold bg-[#0d5c63] hover:bg-[#08393e] text-white transition-colors"
                    >
                      রাসমেলা গাইড
                    </a>
                    <a
                      href={seasonalEvent.noticeHref}
                      className="inline-flex items-center justify-center rounded-[10px] px-3.5 py-2 text-[14px] font-semibold bg-white text-[#0d5c63] border border-[#0d5c63] hover:bg-[#e3f0ee] transition-colors"
                    >
                      ট্রাফিক নোটিস
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-[20px] font-bold text-[#14262e] mb-1.5 line-clamp-2">
                    {latestNotice?.title || 'বারুইপুর নাগরিক ও দপ্তর বিজ্ঞপ্তি'}
                  </h2>
                  <p className="text-[#5b6b72] text-[14.5px] leading-[1.6] mb-3.5">
                    {latestNotice?.departmentName || 'বারুইপুর মহকুমা প্রশাসন ও পৌরসভা'}
                    {latestNotice?.memoNo ? ` · Memo ${latestNotice.memoNo}` : ''}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="/notices"
                      className="inline-flex items-center justify-center rounded-[10px] px-3.5 py-2 text-[14px] font-semibold bg-[#0d5c63] hover:bg-[#08393e] text-white transition-colors"
                    >
                      সব নোটিস দেখুন
                    </a>
                    <a
                      href="/tenders"
                      className="inline-flex items-center justify-center rounded-[10px] px-3.5 py-2 text-[14px] font-semibold bg-white text-[#0d5c63] border border-[#0d5c63] hover:bg-[#e3f0ee] transition-colors"
                    >
                      চলতি ই-টেন্ডার
                    </a>
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-3 border-t border-[#dde5e0]">
              <a
                href="/search?type=doctor"
                className="py-3.5 px-3 text-center border-r border-[#dde5e0] hover:bg-[#e3f0ee] transition-colors"
              >
                <b className="block font-extrabold text-[21px] text-[#0d5c63] leading-tight">
                  {toBengaliDigits(totalDoctors)}+
                </b>
                <small className="text-[#5b6b72] text-[13px] block mt-0.5">বিশেষজ্ঞ ডাক্তার</small>
              </a>
              <a
                href="/tenders"
                className="py-3.5 px-3 text-center border-r border-[#dde5e0] hover:bg-[#e3f0ee] transition-colors"
              >
                <b className="block font-extrabold text-[21px] text-[#0d5c63] leading-tight">
                  {toBengaliDigits(activeTenders.length)}
                </b>
                <small className="text-[#5b6b72] text-[13px] block mt-0.5">চলতি ই-টেন্ডার</small>
              </a>
              <a
                href="/places"
                className="py-3.5 px-3 text-center hover:bg-[#e3f0ee] transition-colors"
              >
                <b className="block font-extrabold text-[21px] text-[#0d5c63] leading-tight">
                  {toBengaliDigits(places.length)}
                </b>
                <small className="text-[#5b6b72] text-[13px] block mt-0.5">স্থান ও কেন্দ্র</small>
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* 2. Overlapping 6 Quick Tiles */}
      <div className="max-w-[1180px] mx-auto px-5 -mt-14 relative z-[2]">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          <a
            href="/emergency-contacts"
            className="bg-[#d6455d] border border-[#d6455d] hover:bg-[#b9344b] text-white rounded-[10px] p-4 flex flex-col gap-0.5 min-h-[112px] transition-colors shadow-sm"
          >
            <span className="text-[26px] leading-none mb-2" aria-hidden="true">
              🚑
            </span>
            <b className="font-semibold text-[15.5px]">জরুরি নম্বর</b>
            <small className="text-[#ffe3e8] text-[13px] leading-[1.35]">এক ক্লিকে কল</small>
          </a>
          <a
            href="/health-directory"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] hover:bg-[#e3f0ee] rounded-[10px] p-4 flex flex-col gap-0.5 min-h-[112px] transition-colors shadow-sm"
          >
            <span className="text-[26px] leading-none mb-2" aria-hidden="true">
              🩺
            </span>
            <b className="font-semibold text-[15.5px] text-[#14262e]">স্বাস্থ্য</b>
            <small className="text-[#5b6b72] text-[13px] leading-[1.35]">হাসপাতাল, ক্লিনিক, ডাক্তার</small>
          </a>
          <a
            href="/notices"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] hover:bg-[#e3f0ee] rounded-[10px] p-4 flex flex-col gap-0.5 min-h-[112px] transition-colors shadow-sm"
          >
            <span className="text-[26px] leading-none mb-2" aria-hidden="true">
              🏛️
            </span>
            <b className="font-semibold text-[15.5px] text-[#14262e]">সরকারি নোটিস</b>
            <small className="text-[#5b6b72] text-[13px] leading-[1.35]">বিজ্ঞপ্তি ও সার্কুলার</small>
          </a>
          <a
            href="/tenders"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] hover:bg-[#e3f0ee] rounded-[10px] p-4 flex flex-col gap-0.5 min-h-[112px] transition-colors shadow-sm"
          >
            <span className="text-[26px] leading-none mb-2" aria-hidden="true">
              📋
            </span>
            <b className="font-semibold text-[15.5px] text-[#14262e]">ই-টেন্ডার</b>
            <small className="text-[#5b6b72] text-[13px] leading-[1.35]">দরপত্র ও শেষ তারিখ</small>
          </a>
          <a
            href="/transport"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] hover:bg-[#e3f0ee] rounded-[10px] p-4 flex flex-col gap-0.5 min-h-[112px] transition-colors shadow-sm"
          >
            <span className="text-[26px] leading-none mb-2" aria-hidden="true">
              🚆
            </span>
            <b className="font-semibold text-[15.5px] text-[#14262e]">লোকাল ট্রেন</b>
            <small className="text-[#5b6b72] text-[13px] leading-[1.35]">শিয়ালদহ দক্ষিণ শাখা</small>
          </a>
          <a
            href="/property?category=bank_auction"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] hover:bg-[#e3f0ee] rounded-[10px] p-4 flex flex-col gap-0.5 min-h-[112px] transition-colors shadow-sm"
          >
            <span className="text-[26px] leading-none mb-2" aria-hidden="true">
              🏠
            </span>
            <b className="font-semibold text-[15.5px] text-[#14262e]">প্রপার্টি ও নিলাম</b>
            <small className="text-[#5b6b72] text-[13px] leading-[1.35]">ব্যাংক নিলাম সম্পত্তি</small>
          </a>
        </div>
      </div>

      {/* 3. Notices & E-Tenders Split */}
      <section className="max-w-[1180px] mx-auto px-5 pt-11 pb-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="text-[23px] sm:text-[27px] font-bold text-[#14262e]">
              সাম্প্রতিক নোটিস ও টেন্ডার
            </h2>
            <p className="text-[#5b6b72] text-[15.5px] mt-1">
              সরকারি দপ্তরের নতুন বিজ্ঞপ্তি, মূল সূত্রের লিংকসহ।
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Notices Column */}
          <div className="lg:col-span-7 bg-white border border-[#dde5e0] rounded-[14px] overflow-hidden">
            <div className="flex justify-between items-center px-5 py-4 border-b border-[#dde5e0]">
              <h3 className="text-[20px] font-bold text-[#14262e]">সরকারি নোটিস</h3>
              <a
                href="/notices"
                className="text-[#0d5c63] font-semibold text-[15px] border-b-2 border-[#e3f0ee] hover:border-[#0d5c63] transition-colors"
              >
                সব নোটিস
              </a>
            </div>
            <div>
              {featuredNotices.map((n) => {
                const dateBox = formatNoticeDateBox(n.publishedDate);
                return (
                  <a
                    key={n.id}
                    href={`/notices?id=${encodeURIComponent(n.id)}`}
                    className="grid grid-cols-[62px_1fr] sm:grid-cols-[78px_1fr] gap-3.5 px-4 sm:px-5 py-4 border-b border-[#edf1ee] last:border-b-0 hover:bg-[#fafcfb] transition-colors"
                  >
                    <div className="font-semibold text-center rounded-lg bg-[#e3f0ee] text-[#08393e] py-1.5 px-1 leading-tight self-start">
                      <span className="block font-extrabold text-[21px] leading-tight">
                        {dateBox.day}
                      </span>
                      <small className="text-[12px] block">{dateBox.month}</small>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[16.5px] font-semibold text-[#14262e] leading-[1.45] mb-1">
                        {n.title}
                      </h4>
                      <p className="text-[#5b6b72] text-[13.5px] leading-snug">
                        {n.category && (
                          <span className="inline-block text-[12px] font-semibold bg-[#eef2ef] rounded-[5px] px-2 py-0.5 mr-1.5 text-[#3e4f56]">
                            {n.category}
                          </span>
                        )}
                        {n.departmentName}
                        {n.memoNo ? `, Memo ${n.memoNo}` : ''}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Tenders Column */}
          <div className="lg:col-span-5 bg-white border border-[#dde5e0] rounded-[14px] overflow-hidden">
            <div className="flex justify-between items-center px-5 py-4 border-b border-[#dde5e0]">
              <h3 className="text-[20px] font-bold text-[#14262e]">পাবলিক ই-টেন্ডার</h3>
              <a
                href="/tenders"
                className="text-[#0d5c63] font-semibold text-[15px] border-b-2 border-[#e3f0ee] hover:border-[#0d5c63] transition-colors"
              >
                সব টেন্ডার
              </a>
            </div>
            <div>
              {featuredTenders.map((t) => {
                const closingSoon = isClosingSoon(t.closingDate);
                return (
                  <a
                    key={t.id}
                    href={`/tenders?id=${encodeURIComponent(t.id)}`}
                    className="block px-5 py-3.5 border-b border-[#edf1ee] last:border-b-0 hover:bg-[#fafcfb] transition-colors"
                  >
                    <h4 className="text-[15.5px] font-medium text-[#14262e] leading-[1.45] mb-1.5">
                      {t.title}
                    </h4>
                    <div className="flex justify-between items-center gap-2.5 text-[13px] text-[#5b6b72] flex-wrap">
                      <span className="truncate max-w-full">
                        {t.authorityName}
                        {t.nitNumber ? `, ${t.nitNumber}` : ''}
                      </span>
                      <span className="shrink-0">
                        <b className={closingSoon ? 'text-[#a8243b] font-semibold' : 'text-[#3b7a3d] font-semibold'}>
                          {closingSoon ? 'শেষ হচ্ছে' : 'সক্রিয়'}
                        </b>{' '}
                        শেষ: {formatTenderClosingShort(t.closingDate)}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1180px] mx-auto px-5 pt-4">
        <AdSlot />
      </div>

      {/* 4. Health & Medical Directory */}
      <section className="max-w-[1180px] mx-auto px-5 pt-11 pb-2" id="health">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="text-[23px] sm:text-[27px] font-bold text-[#14262e]">
              স্বাস্থ্য ও চিকিৎসা
            </h2>
            <p className="text-[#5b6b72] text-[15.5px] mt-1">
              হাসপাতাল, ক্লিনিক আর {toBengaliDigits(totalDoctors)}+ বিশেষজ্ঞের ওপিডি তালিকা।
            </p>
          </div>
          <a
            href="/health-directory"
            className="text-[#0d5c63] font-semibold text-[15px] whitespace-nowrap border-b-2 border-[#e3f0ee] hover:border-[#0d5c63] transition-colors self-start sm:self-auto"
          >
            সব স্বাস্থ্যকেন্দ্র
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] gap-4">
          {featuredHealth.map((h, idx) => {
            if (!h) return null;
            const telHref = formatPhoneForTel(h.phone);
            const cover =
              h.coverImage || '/images/places/baruipur-junction-railway-station.jpg';
            const tagLabel = [h.isOpen24Hours ? '২৪×৭ খোলা' : null, h.typeBn]
              .filter(Boolean)
              .join(', ');
            const descText =
              h.landmarkBn || cleanPlainExcerpt(h.overviewBn, 60, 105, h.nameBn) || h.taglineBn;

            return (
              <article
                key={h.slug}
                className={`card-3d bg-white border border-[#dde5e0] rounded-[14px] overflow-hidden flex flex-col ${
                  idx === 0 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div
                  className="aspect-video bg-[#e3f0ee] bg-cover bg-center"
                  style={{ backgroundImage: `url(${cover})` }}
                  role="img"
                  aria-label={h.nameBn}
                />
                <div className="p-4.5 p-5 flex flex-col gap-1.5 flex-1">
                  {tagLabel && (
                    <span className="text-[13px] font-semibold text-[#3b7a3d]">{tagLabel}</span>
                  )}
                  <h3 className="text-[19px] font-bold text-[#14262e] leading-snug">{h.nameBn}</h3>
                  <p className="text-[#5b6b72] text-[14.5px] leading-relaxed">{descText}</p>
                  <div className="flex gap-2 mt-auto pt-3">
                    {telHref && (
                      <a
                        href={telHref}
                        className="flex-1 text-center py-2 px-3 rounded-lg font-semibold text-[14px] bg-[#0d5c63] hover:bg-[#08393e] text-white transition-colors"
                      >
                        কল করুন
                      </a>
                    )}
                    <a
                      href={`/health-directory/${h.slug}`}
                      className="flex-1 text-center py-2 px-3 rounded-lg font-semibold text-[14px] border border-[#0d5c63] text-[#0d5c63] hover:bg-[#e3f0ee] transition-colors"
                    >
                      বিস্তারিত
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Specialty Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-4.5 pt-4">
          <span className="font-semibold text-[15px] text-[#14262e] mr-1">
            বিভাগ অনুযায়ী ডাক্তার:
          </span>
          {CANONICAL_SPECIALTIES.slice(0, 8).map((spec) => (
            <a
              key={spec.key}
              href={`/search?type=doctor&q=${encodeURIComponent(spec.bn)}`}
              className="bg-white border border-[#dde5e0] rounded-full px-3.5 py-1 text-[14.5px] text-[#14262e] hover:border-[#0d5c63] hover:bg-[#e3f0ee] transition-colors"
            >
              {spec.bn}
            </a>
          ))}
        </div>
      </section>

      {/* 5. Heritage, Culture & Tourism Places Bento Grid */}
      <section className="max-w-[1180px] mx-auto px-5 pt-11 pb-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="text-[23px] sm:text-[27px] font-bold text-[#14262e]">
              ঐতিহ্য, ঘোরাঘুরি ও উৎসব
            </h2>
            <p className="text-[#5b6b72] text-[15.5px] mt-1">
              রাজবাড়ি থেকে আদি গঙ্গার ঘাট, মন্দির, পার্ক ও রাসমাঠ।
            </p>
          </div>
          <a
            href="/places"
            className="text-[#0d5c63] font-semibold text-[15px] whitespace-nowrap border-b-2 border-[#e3f0ee] hover:border-[#0d5c63] transition-colors self-start sm:self-auto"
          >
            সব স্থান
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr] md:grid-rows-[230px_230px] gap-3.5">
          {featuredPlaces.map((p, idx) => {
            const bg = p.coverImage || '/images/places/baruipur-rajbari-facade.jpg';
            return (
              <a
                key={p.slug}
                href={`/places/${p.slug}`}
                className={`group relative rounded-[14px] overflow-hidden bg-[#08393e] bg-cover bg-center text-white flex items-end ${
                  idx === 0 ? 'md:row-span-2 min-h-[230px]' : 'min-h-[190px]'
                }`}
                style={{ backgroundImage: `url(${bg})` }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(6,30,34,0.88), rgba(6,30,34,0.05) 62%)',
                  }}
                />
                <div className="relative p-4.5 p-5">
                  <small className="text-[#cfe5e2] text-[13px] block">
                    {p.categoryBn || getPlaceCategoryBn(p.category)}
                  </small>
                  <h3
                    className={`font-bold mt-0.5 text-white group-hover:underline underline-offset-4 ${
                      idx === 0 ? 'text-[23px] sm:text-[26px]' : 'text-[19px]'
                    }`}
                  >
                    {p.nameBn}
                  </h3>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 6. Organizations + Articles 2-Column Lists */}
      <section className="max-w-[1180px] mx-auto px-5 pt-11 pb-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-end gap-4 mb-4">
              <h2 className="text-[23px] sm:text-[26px] font-bold text-[#14262e]">
                প্রতিষ্ঠান ও সংগঠন
              </h2>
              <a
                href="/organizations"
                className="text-[#0d5c63] font-semibold text-[15px] whitespace-nowrap border-b-2 border-[#e3f0ee] hover:border-[#0d5c63] transition-colors"
              >
                সব দেখুন
              </a>
            </div>
            <div className="bg-white border border-[#dde5e0] rounded-[14px] overflow-hidden">
              {featuredOrgs.map((o) => (
                <a
                  key={o.slug}
                  href={`/organizations/${o.slug}`}
                  className="block px-5 py-3.5 border-b border-[#edf1ee] last:border-b-0 hover:bg-[#fafcfb] transition-colors"
                >
                  <b className="block font-semibold text-[#14262e] leading-[1.45]">{o.nameBn}</b>
                  <small className="text-[#5b6b72] text-[13.5px]">
                    {o.categoryBn || getOrgCategoryBn(o.category)}
                    {o.landmark ? `, ${o.landmark}` : ''}
                  </small>
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-end gap-4 mb-4">
              <h2 className="text-[23px] sm:text-[26px] font-bold text-[#14262e]">
                আর্টিকেল ও গাইড
              </h2>
              <a
                href="/articles"
                className="text-[#0d5c63] font-semibold text-[15px] whitespace-nowrap border-b-2 border-[#e3f0ee] hover:border-[#0d5c63] transition-colors"
              >
                সব আর্টিকেল
              </a>
            </div>
            <div className="bg-white border border-[#dde5e0] rounded-[14px] overflow-hidden">
              {curatedGuides.map((a) => (
                <a
                  key={a.id}
                  href={`/${a.slug}`}
                  className="block px-5 py-3.5 border-b border-[#edf1ee] last:border-b-0 hover:bg-[#fafcfb] transition-colors"
                >
                  <b className="block font-semibold text-[#14262e] leading-[1.45]">{a.title}</b>
                  <small className="text-[#5b6b72] text-[13.5px]">
                    {a.categoryNameBn || 'বারুইপুর গাইড'}
                  </small>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Bottom 3-Card Civic Strip + Fix/Report Banner */}
      <section className="max-w-[1180px] mx-auto px-5 pt-11 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <a
            href="/transport"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] rounded-[14px] p-5 flex gap-4 items-start transition-colors"
          >
            <span className="text-[30px] leading-none shrink-0" aria-hidden="true">
              🚆
            </span>
            <div>
              <h3 className="text-[18px] font-bold text-[#14262e] mb-0.5">লোকাল ট্রেনের সময়সূচি</h3>
              <p className="text-[#5b6b72] text-[14px] leading-snug">
                শিয়ালদহ দক্ষিণ শাখা, বারুইপুর ও সংলগ্ন স্টেশন ও যাতায়াত।
              </p>
            </div>
          </a>

          <a
            href="/citizen-services"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] rounded-[14px] p-5 flex gap-4 items-start transition-colors"
          >
            <span className="text-[30px] leading-none shrink-0" aria-hidden="true">
              🧾
            </span>
            <div>
              <h3 className="text-[18px] font-bold text-[#14262e] mb-0.5">পৌর ও নাগরিক পরিষেবা</h3>
              <p className="text-[#5b6b72] text-[14px] leading-snug">
                পৌরসভার কাজ, কর ও সার্টিফিকেটের তথ্য এক জায়গায়।
              </p>
            </div>
          </a>

          <a
            href="/property?category=bank_auction"
            className="bg-white border border-[#dde5e0] hover:border-[#0d5c63] rounded-[14px] p-5 flex gap-4 items-start transition-colors"
          >
            <span className="text-[30px] leading-none shrink-0" aria-hidden="true">
              🏠
            </span>
            <div>
              <h3 className="text-[18px] font-bold text-[#14262e] mb-0.5">ব্যাংক নিলাম প্রপার্টি</h3>
              <p className="text-[#5b6b72] text-[14px] leading-snug">
                এখন {toBengaliDigits(bankAuctionsCount)}টি ব্যাংক নিলামের তালিকা।
              </p>
            </div>
          </a>
        </div>

        {/* Correction / Feedback Banner */}
        <div className="mt-11 bg-[#e3f0ee] rounded-2xl p-6 md:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h2 className="text-[22px] sm:text-[23px] font-bold text-[#14262e]">
              কোনো তথ্য ভুল বা পুরনো?
            </h2>
            <p className="text-[#40585d] text-[15px] mt-1">
              জানালে আমরা মূল সূত্রের সঙ্গে মিলিয়ে ঠিক করব। নতুন স্থানীয় পরিষেবা যোগ করতেও বলতে
              পারেন।
            </p>
          </div>
          <a
            href="/contact?report=true"
            className="inline-flex items-center justify-center rounded-[10px] px-5 py-3 font-semibold text-[15px] bg-[#0d5c63] hover:bg-[#08393e] text-white transition-colors shrink-0"
          >
            তথ্য সংশোধন করুন
          </a>
        </div>
      </section>
    </div>
  );
}
