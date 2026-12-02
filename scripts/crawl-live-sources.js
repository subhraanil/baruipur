/**
 * Live Crawler for Baruipur Notices, E-Tenders & Property/Bank Auctions
 * Crawls official portals & RSS feeds, deduplicates, and updates:
 * - src/data/notices_data.json
 * - src/data/tenders_data.json
 * - src/data/properties_data.json
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'src', 'data');
const NOTICES_FILE = path.join(DATA_DIR, 'notices_data.json');
const TENDERS_FILE = path.join(DATA_DIR, 'tenders_data.json');
const PROPERTIES_FILE = path.join(DATA_DIR, 'properties_data.json');

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'bn-IN,bn;q=0.9,en-US;q=0.8,en;q=0.7',
};

async function safeFetchText(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: controller.signal, redirect: 'follow' });
    clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, status: res.status, text: '' };
    }
    const text = await res.text();
    return { ok: true, status: res.status, text };
  } catch (err) {
    clearTimeout(timer);
    return { ok: false, status: err.name || 'ERR', text: '' };
  }
}

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8217;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function toBengaliDigits(input) {
  const map = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
  return String(input).replace(/[0-9]/g, (d) => map[d] || d);
}

const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

function formatDateBn(isoDate) {
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return isoDate;
  return `${toBengaliDigits(d.getDate())} ${BN_MONTHS[d.getMonth()]} ${toBengaliDigits(d.getFullYear())}`;
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

async function crawlS24PgsNotices() {
  const urls = [
    { url: 'https://s24pgs.gov.in/notice_category/recruitment/', cat: 'নিয়োগ বিজ্ঞপ্তি' },
    { url: 'https://s24pgs.gov.in/notice_category/tenders/', cat: 'দরপত্র ও টেন্ডার' },
    { url: 'https://s24pgs.gov.in/notice_category/announcements/', cat: 'প্রশাসনিক ঘোষণা' },
  ];
  const foundNotices = [];
  const foundTenders = [];

  for (const src of urls) {
    const res = await safeFetchText(src.url);
    console.log(`[Crawl] ${src.url} -> ${res.status} (${res.text.length} bytes)`);
    if (!res.ok || !res.text) continue;

    // Parse WordPress S3WAAS table rows <tr>...</tr>
    const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    let m;
    while ((m = rowRegex.exec(res.text)) !== null) {
      const rowHtml = m[1];
      if (!rowHtml.includes('<td')) continue;
      const tds = [...rowHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((x) => x[1]);
      if (tds.length < 2) continue;

      const titleText = stripTags(tds[0]);
      if (!titleText || titleText.length < 12) continue;

      const linkMatch = rowHtml.match(/href=["'](https?:\/\/[^"']+\.pdf[^"']*)["']/i);
      const sourceUrl = linkMatch ? linkMatch[1] : src.url;

      // Try to extract a date (DD/MM/YYYY or DD-MM-YYYY)
      const dateMatch = stripTags(rowHtml).match(/(\d{2})[\/\-](\d{2})[\/\-](202\d)/);
      const isoDate = dateMatch
        ? `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`
        : new Date().toISOString().slice(0, 10);

      // Filter for Baruipur or district-wide notices (exclude other blocks like Canning/Gosaba/Basanti)
      const lower = titleText.toLowerCase();
      const isOtherBlock =
        lower.includes('canning') ||
        lower.includes('gosaba') ||
        lower.includes('basanti') ||
        lower.includes('kakdwip') ||
        lower.includes('sagar') ||
        lower.includes('patharpratima');
      const isRelevant =
        !isOtherBlock &&
        (lower.includes('baruipur') ||
          lower.includes('gangasagar') ||
          lower.includes('rti') ||
          lower.includes('cmoh') ||
          lower.includes('wbagr') ||
          lower.includes('zilla parishad') ||
          lower.includes('n.i.c'));

      if (!isRelevant) continue;

      const cleanTitle = titleText.replace(/&#038;/g, '&').replace(/&amp;/g, '&');

      if (src.cat === 'দরপত্র ও টেন্ডার') {
        foundTenders.push({
          id: `ten-s24p-${isoDate.replace(/-/g, '')}-${slugify(titleText)}`,
          nitNumber: `S24P/${isoDate.replace(/-/g, '')}`,
          authorityId: 's24p-district',
          authorityName: 'দক্ষিণ ২৪ পরগনা জেলা প্রশাসন (s24pgs.gov.in)',
          department: 'দক্ষিণ ২৪ পরগনা জেলা ও মহকুমা দপ্তর',
          title: titleText,
          titleEn: titleText,
          category: 'জেলা ও মহকুমা ই-টেন্ডার',
          location: 'বারুইপুর / দক্ষিণ ২৪ পরগনা',
          estimatedValue: 'অফিশিয়াল NIT দ্রষ্টব্য',
          emdAmount: 'দরপত্র নথি অনুযায়ী',
          publishDate: toBengaliDigits(isoDate),
          closingDate: toBengaliDigits('2026-12-20'),
          status: 'active',
          eligibility: 'সংশ্লিষ্ট সরকারি তালিকাভুক্ত ঠিকাদার ও সংস্থা।',
          sourceUrl,
        });
      } else {
        foundNotices.push({
          id: `not-s24p-${isoDate.replace(/-/g, '')}-${slugify(titleText)}`,
          memoNo: `s24pgs.gov.in (${isoDate})`,
          departmentId: 'district',
          departmentName: 'দক্ষিণ ২৪ পরগনা জেলা প্রশাসন (S24P)',
          title: titleText,
          titleEn: titleText,
          category: src.cat,
          publishedDate: isoDate,
          publishedDateFormatted: formatDateBn(isoDate),
          isUrgent: lower.includes('urgent') || lower.includes('asha') || lower.includes('baruipur'),
          summary: `${titleText} — অফিশিয়াল জেলা পোর্টাল s24pgs.gov.in থেকে সংগৃহীত বিজ্ঞপ্তি।`,
          content: `${titleText}। বিস্তারিত নির্দেশিকা ও অফিশিয়াল PDF দেখার জন্য মূল সূত্রের লিংক অনুসরণ করুন।`,
          signatory: 'জেলা প্রশাসন / সংশ্লিষ্ট দপ্তর, দক্ষিণ ২৪ পরগনা',
          sourceUrl,
          sourceName: 's24pgs.gov.in',
          status: 'active',
        });
      }
    }
  }

  return { foundNotices, foundTenders };
}

async function crawlBaruipurMunicipality() {
  const url = 'https://www.baruipurmunicipality.org.in/';
  const res = await safeFetchText(url);
  console.log(`[Crawl] ${url} -> ${res.status} (${res.text.length} bytes)`);
  const foundNotices = [];
  if (!res.ok || !res.text) return foundNotices;

  const linkRegex = /<a[^>]+href=["']([^"']*(?:notice|tender|pdf|circular)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  const today = new Date().toISOString().slice(0, 10);
  while ((m = linkRegex.exec(res.text)) !== null) {
    const href = m[1].startsWith('http') ? m[1] : `https://www.baruipurmunicipality.org.in/${m[1].replace(/^\//, '')}`;
    const titleText = stripTags(m[2]);
    if (!titleText || titleText.length < 40 || titleText.length > 220) continue;
    foundNotices.push({
      id: `not-bm-${today.replace(/-/g, '')}-${slugify(titleText)}`,
      memoNo: `BM-LIVE-${today}`,
      departmentId: 'municipality',
      departmentName: 'বারুইপুর পৌরসভা (Baruipur Municipality)',
      title: titleText,
      titleEn: titleText,
      category: 'পৌরসভা বিজ্ঞপ্তি',
      publishedDate: today,
      publishedDateFormatted: formatDateBn(today),
      isUrgent: false,
      summary: `${titleText} — বারুইপুর পৌরসভার অফিশিয়াল ওয়েবসাইট থেকে সংগৃহীত।`,
      content: `${titleText}। বিস্তারিত তথ্য ও নথি বারুইপুর পৌরসভার অফিশিয়াল পোর্টালে উপলব্ধ।`,
      signatory: 'বারুইপুর পৌরসভা',
      sourceUrl: href,
      sourceName: 'baruipurmunicipality.org.in',
      status: 'active',
    });
  }
  return foundNotices.slice(0, 5);
}

async function crawlBankAuctions() {
  const url = 'https://www.eauctionsindia.com/city/baruipur';
  const res = await safeFetchText(url);
  console.log(`[Crawl] ${url} -> ${res.status} (${res.text.length} bytes)`);
  const foundProps = [];
  if (!res.ok || !res.text) return foundProps;

  // Extract property cards or links mentioning Baruipur
  const cardRegex = /<a[^>]+href=["'](https?:\/\/www\.eauctionsindia\.com\/properties\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const todayBn = toBengaliDigits(new Date().toISOString().slice(0, 10));
  let m;
  const seenUrls = new Set();
  while ((m = cardRegex.exec(res.text)) !== null) {
    const href = m[1];
    if (seenUrls.has(href)) continue;
    const title = stripTags(m[2]);
    if (!title || title.length < 15) continue;
    seenUrls.add(href);

    foundProps.push({
      id: `prop-brp-auction-${slugify(href.split('/').pop() || title)}`,
      title: `ব্যাংক ই-নিলাম: ${title}`,
      titleEn: title,
      category: 'bank_auction',
      categoryNameBn: 'ব্যাংক নিলাম সম্পত্তি (Bank Auction)',
      location: 'বারুইপুর, দক্ষিণ ২৪ পরগনা - 700144',
      locationArea: 'Baruipur',
      price: 'অফিশিয়াল সেল নোটিস ও রিজার্ভ প্রাইজ দেখুন',
      priceNum: 1500000,
      priceUnit: 'total',
      configuration: 'SARFAESI Bank Auction Property',
      areaSqFt: 'অফিশিয়াল নোটিস অনুযায়ী',
      facing: 'সেল নোটিস দ্রষ্টব্য',
      floorInfo: 'ব্যাংক নিলাম সম্পত্তি',
      possessionStatus: 'SARFAESI Act 2002 অফিসিয়াল নিলাম',
      reraStatus: 'eAuctionsIndia / IBAPI ভেরিফায়েড',
      approvalStatus: 'ব্যাংক অথরাইজড অফিসার নোটিস',
      bankLoanApproved: '১০% EMD সহ অনলাইন বিডিং',
      amenities: [
        'সরাসরি ব্যাংক নিলাম সম্পত্তি (SARFAESI)',
        `সূত্র: ${href}`,
      ],
      description: `${title} — বারুইপুর এলাকায় ব্যাংক নিলাম (SARFAESI) সম্পত্তি। বিস্তারিত রিজার্ভ প্রাইজ, EMD ও নিলামের তারিখ দেখতে মূল লিংকে ক্লিক করুন।`,
      imageUrl: '/images/baruipur-property-resale-house.jpg',
      images: ['/images/baruipur-property-resale-house.jpg'],
      featured: false,
      contactPerson: 'Authorized Bank Officer (eAuctionsIndia)',
      contactPhone: '',
      contactWhatsapp: '',
      sourceUrl: href,
      publishedAt: todayBn,
    });
    if (foundProps.length >= 6) break;
  }
  return foundProps;
}

function mergeItems(existingList, newItems, keyFn) {
  const existingKeys = new Set(existingList.map(keyFn));
  const added = [];
  for (const item of newItems) {
    const k = keyFn(item);
    if (!existingKeys.has(k)) {
      existingKeys.add(k);
      added.push(item);
    }
  }
  return { merged: [...added, ...existingList], addedCount: added.length };
}

async function main() {
  console.log('=== BARUIPUR LIVE SOURCE CRAWLER ===');
  const [s24p, bmNotices, auctionProps] = await Promise.all([
    crawlS24PgsNotices(),
    crawlBaruipurMunicipality(),
    crawlBankAuctions(),
  ]);

  // 1. Notices
  const noticesData = JSON.parse(fs.readFileSync(NOTICES_FILE, 'utf8'));
  const noticesArr = noticesData.notices || [];
  const allNewNotices = [...s24p.foundNotices, ...bmNotices];
  const nRes = mergeItems(
    noticesArr,
    allNewNotices,
    (x) => (x.id || '').toLowerCase() + '|' + (x.title || '').slice(0, 40).toLowerCase()
  );
  if (nRes.addedCount > 0) {
    noticesData.notices = nRes.merged;
    noticesData.lastUpdated = new Date().toISOString();
    fs.writeFileSync(NOTICES_FILE, JSON.stringify(noticesData, null, 2), 'utf8');
  }
  console.log(`Notices added: ${nRes.addedCount} (Total: ${nRes.merged.length})`);

  // 2. Tenders
  const tendersData = JSON.parse(fs.readFileSync(TENDERS_FILE, 'utf8'));
  const tendersArr = tendersData.tenders || [];
  const tRes = mergeItems(
    tendersArr,
    s24p.foundTenders,
    (x) => (x.id || '').toLowerCase()
  );
  if (tRes.addedCount > 0) {
    tendersData.tenders = tRes.merged;
    tendersData.lastUpdated = new Date().toISOString();
    fs.writeFileSync(TENDERS_FILE, JSON.stringify(tendersData, null, 2), 'utf8');
  }
  console.log(`Tenders added: ${tRes.addedCount} (Total: ${tRes.merged.length})`);

  // 3. Properties
  const propsData = JSON.parse(fs.readFileSync(PROPERTIES_FILE, 'utf8'));
  const propsArr = propsData.properties || [];
  const pRes = mergeItems(
    propsArr,
    auctionProps,
    (x) => (x.id || '').toLowerCase()
  );
  if (pRes.addedCount > 0) {
    propsData.properties = pRes.merged;
    propsData.lastUpdated = new Date().toISOString();
    fs.writeFileSync(PROPERTIES_FILE, JSON.stringify(propsData, null, 2), 'utf8');
  }
  console.log(`Properties added: ${pRes.addedCount} (Total: ${pRes.merged.length})`);
}

main().catch((e) => {
  console.error('Crawler error:', e);
  process.exit(1);
});
