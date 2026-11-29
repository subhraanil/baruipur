import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-[#08393e] text-[#c6dad8] mt-14 pt-11 pb-7">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <a href="/" className="inline-block bg-white rounded-xl p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo-v3.png"
                alt="বারুইপুর অনলাইন"
                width={180}
                height={45}
                className="h-10 w-auto object-contain"
              />
            </a>
            <p className="text-[14.5px] leading-[1.6] text-[#c6dad8] max-w-[290px]">
              বারুইপুর মহকুমা ও পৌরসভার যাচাইকৃত নাগরিক তথ্যকোষ: স্বাস্থ্য, স্থান, সংগঠন, সরকারি নোটিস ও ই-টেন্ডার।
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-[16px] mb-3">নাগরিক ডিরেক্টরি</h4>
            <ul className="space-y-1.5 text-[14.5px] text-[#a9c9c6]">
              <li><a href="/health-directory" className="hover:text-white">স্বাস্থ্য ও ডাক্তার</a></li>
              <li><a href="/places" className="hover:text-white">দর্শনীয় স্থান</a></li>
              <li><a href="/organizations" className="hover:text-white">সংগঠন ও ক্লাব</a></li>
              <li><a href="/transport" className="hover:text-white">লোকাল ট্রেন</a></li>
              <li><a href="/articles" className="hover:text-white">আর্টিকেল ও ব্লগ</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-[16px] mb-3">সরকারি ও জরুরি</h4>
            <ul className="space-y-1.5 text-[14.5px] text-[#a9c9c6]">
              <li><a href="/notices" className="hover:text-white">সরকারি নোটিস</a></li>
              <li><a href="/tenders" className="hover:text-white">ই-টেন্ডার</a></li>
              <li><a href="/citizen-services" className="hover:text-white">নাগরিক পরিষেবা</a></li>
              <li><a href="/emergency-contacts" className="hover:text-white">জরুরি হেল্পলাইন</a></li>
              <li><a href="/property?category=bank_auction" className="hover:text-white">ব্যাংক নিলাম</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-[16px] mb-3">তথ্য ও নীতিমালা</h4>
            <ul className="space-y-1.5 text-[14.5px] text-[#a9c9c6]">
              <li><a href="/about" className="hover:text-white">আমাদের সম্পর্কে</a></li>
              <li><a href="/contact" className="hover:text-white">যোগাযোগ</a></li>
              <li><a href="/privacy-policy" className="hover:text-white">গোপনীয়তা নীতি</a></li>
              <li><a href="/disclaimer" className="hover:text-white">আইনি দাবিত্যাগ</a></li>
              <li><a href="/sitemap.xml" className="hover:text-white">সাইটম্যাপ</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/15 mt-7 pt-4 flex flex-wrap justify-between gap-3 text-[13.5px] text-[#8fb2ae]">
          <span>© ২০২৬ বারুইপুর অনলাইন। সর্বস্বত্ব সংরক্ষিত।</span>
          <span>বারুইপুর, দক্ষিণ ২৪ পরগনা, পশ্চিমবঙ্গ</span>
        </div>
      </div>
    </footer>
  );
}
