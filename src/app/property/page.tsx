import React from 'react';
import type { Metadata } from 'next';
import { getAllProperties, getPropertyCategories, getPropertyLocations } from '@/lib/properties';
import PropertyClient from './PropertyClient';
import { Home, ShieldCheck, MapPin } from 'lucide-react';

export const metadata: Metadata = {
  title: 'বারুইপুর ব্যাংক নিলাম প্রপার্টি ২০২৬ (SARFAESI) | Bank Auction Properties Baruipur',
  description: 'বারুইপুরে SBI, PNB, Bank of Baroda, Indian Bank ও Canara Bank-এর যাচাইকৃত SARFAESI ব্যাংক নিলাম সম্পত্তি (জমি, ফ্ল্যাট ও বাণিজ্যিক ভবন)। অফিশিয়াল IBAPI ও রিজার্ভ প্রাইস তথ্য।',
  alternates: {
    canonical: 'https://baruipur.online/property',
  },
  openGraph: {
    title: 'বারুইপুর ব্যাংক নিলাম প্রপার্টি ডিরেক্টরি (SARFAESI) | Baruipur Online',
    description: 'বারুইপুরে শুধুমাত্র যাচাইকৃত ব্যাংক নিলাম প্রপার্টি (SARFAESI Bank Auction)—রিজার্ভ প্রাইস, EMD ও অফিশিয়াল IBAPI সূত্র।',
    url: 'https://baruipur.online/property',
    siteName: 'বারুইপুর অনলাইন',
    locale: 'bn_IN',
    type: 'website',
  }
};

export default function PropertyPage() {
  const properties = getAllProperties().filter((p) => p.category === 'bank_auction');
  const categories = getPropertyCategories().filter((c) => c.id === 'bank_auction');
  const locations = getPropertyLocations();

  return (
    <div className="min-h-screen bg-[#f6f8f5] py-8 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Page Hero Header */}
        <div className="bg-[#0d5c63] text-white rounded-2xl p-6 sm:p-10 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#f2b134] text-slate-950 px-3.5 py-1 rounded-md text-[14px] font-bold">
            <Home className="w-4 h-4" />
            <span>বারুইপুর ব্যাংক নিলাম ডিরেক্টরি ২০২৬</span>
          </div>

          <h1 className="text-[30px] sm:text-[42px] font-bold leading-[1.3]">
            বারুইপুর ব্যাংক নিলাম সম্পত্তি (SARFAESI E-Auction)
          </h1>

          <p className="text-[18px] sm:text-[19px] text-slate-200 leading-[1.85] max-w-3xl">
            বারুইপুর পৌরসভা ও ব্লক এলাকার শুধুমাত্র সরকারি ও রাষ্ট্রায়ত্ত ব্যাংকের (SBI, PNB, Bank of Baroda, Indian Bank, Canara Bank) যাচাইকৃত SARFAESI ই-নিলাম প্রপার্টির তালিকা।
          </p>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-3 text-[14px] text-slate-300 border-t border-[#08393e]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>যাচাইকৃত খতিয়ান ও লিগ্যাল সার্চিং</span>
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-300" />
              <span>বারুইপুর পৌরসভা ও ব্লক এলাকা</span>
            </span>
            <span className="text-amber-300 font-semibold">
              সর্বশেষ আপডেট: {properties[0]?.publishedAt || '২০২৬-১২-০১'}
            </span>
          </div>
        </div>

        {/* Official SARFAESI Bank Auction Guide Banner */}
        <div className="bg-white rounded-2xl border border-[#dde5e0] p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="text-[20px] sm:text-[24px] font-bold text-[#0d5c63]">
              ব্যাংক নিলাম প্রপার্টি (SARFAESI E-Auction) কেনার আগে জরুরি তথ্য
            </h2>
            <p className="text-[16px] text-[#5b6b72] leading-[1.65]">
              SBI, PNB, Bank of Baroda ও Canara Bank-এর বারুইপুর নিলাম সম্পত্তিতে অংশ নিতে <strong>১. Sale Notice</strong> যাচাই করুন, <strong>২. Physical vs Symbolic Possession</strong> দেখুন, এবং <strong>১০% EMD</strong> জমা দিন অফিশিয়াল পোর্টালে।
            </p>
          </div>
          <a
            href="https://ibapi.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0d5c63] hover:bg-[#0d5c63] text-white font-bold text-[16px] shrink-0 transition-colors"
          >
            অফিশিয়াল IBAPI পোর্টাল
          </a>
        </div>

        {/* Client Interactive Component */}
        <PropertyClient 
          initialProperties={properties} 
          categories={categories} 
          locations={locations} 
        />
      </div>
    </div>
  );
}
