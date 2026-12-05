import fs from 'fs';
import path from 'path';
import { categories, getAllCalculators } from './src/data/calculatorsData';
import {
  HOME_POPULAR_CALCULATOR_IDS,
  getCategoryPopularCalculators,
  getRelatedCalculators,
  getCompanionCalculator,
} from './src/data/internalLinks';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from './src/config/site';
import { getCalculatorSlug } from './src/utils/slugs';
import {
  buildCalculatorTitle,
  buildCalculatorMetaDescription,
  getCalculatorSeoContent,
} from './src/utils/seoBuilder';
import { safeCalculate } from './src/utils/safeCalculate';
import { formatCalculatorResult } from './src/utils/formatResult';
import { isPakistanSpecificCalculator, localizeCurrencyText } from './src/utils/currency';

const DIST_DIR = path.resolve(import.meta.dirname, 'dist');
const BASE_URL = SITE_URL.replace(/\/+$/, '');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeJsonLd(graphNodes) {
  const payload = {
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  };
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

function renderShell(mainHtml, totalCalculators) {
  const year = new Date().getFullYear();
  return `<div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
  <header class="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <a href="/" class="flex items-center gap-2.5 font-extrabold text-lg text-slate-900 dark:text-white">
        <span>${escapeHtml(SITE_NAME)}</span>
      </a>
      <nav aria-label="Primary links" class="flex items-center gap-4 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
        <a href="/about" class="hover:text-emerald-600">About</a>
        <a href="/contact" class="hover:text-emerald-600">Contact</a>
      </nav>
    </div>
  </header>
  <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
    ${mainHtml}
  </main>
  <footer class="bg-[#0F172A] border-t border-slate-800 pt-12 pb-24 sm:py-12 mt-14 text-center text-xs text-[#94A3B8]">
    <div class="max-w-7xl mx-auto px-4 sm:pr-16 flex flex-col gap-5">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-5">
        <a href="/" class="font-bold text-[#E2E8F0]">${escapeHtml(SITE_NAME)} · ${totalCalculators} Free Online Calculators Portal</a>
        <nav aria-label="Footer navigation" class="flex flex-wrap items-center justify-center gap-5 sm:gap-6 font-medium">
          <a href="/about" class="text-[#E2E8F0] hover:text-emerald-400">About Us</a>
          <a href="/contact" class="text-[#E2E8F0] hover:text-emerald-400">Contact Us</a>
          <a href="/privacy" class="text-[#E2E8F0] hover:text-emerald-400">Privacy Policy</a>
          <a href="/terms" class="text-[#E2E8F0] hover:text-emerald-400">Terms &amp; Conditions</a>
          <a href="/disclaimer" class="text-[#E2E8F0] hover:text-emerald-400">Disclaimer</a>
        </nav>
        <p class="text-[#94A3B8]">© ${year} ${escapeHtml(SITE_NAME)} · By Naseeb. All rights reserved.</p>
      </div>
      <div class="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#94A3B8]">
        <span>Contact:</span>
        <a href="mailto:${escapeAttr(SUPPORT_EMAIL)}" class="text-[#E2E8F0] hover:text-emerald-400 font-medium">${escapeHtml(SUPPORT_EMAIL)}</a>
      </div>
    </div>
  </footer>
</div>`;
}

function buildHtmlDocument(template, opts) {
  const { title, description, canonical, robots = 'index, follow', graphNodes, bodyHtml } = opts;

  let html = template;

  const replaceRequired = (pattern, replacement, label) => {
    if (!pattern.test(html)) {
      throw new Error(`Prerender template mismatch: missing ${label}`);
    }
    html = html.replace(pattern, replacement);
  };

  replaceRequired(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`, '<title>');
  replaceRequired(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(description)}" />`,
    'meta description'
  );
  replaceRequired(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${escapeAttr(robots)}" />`,
    'meta robots'
  );

  if (canonical) {
    replaceRequired(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
      'canonical link'
    );
    replaceRequired(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
      'og:url'
    );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, '');
    html = html.replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, '');
  }

  replaceRequired(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    'og:title'
  );
  replaceRequired(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    'og:description'
  );
  replaceRequired(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    'twitter:title'
  );
  replaceRequired(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    'twitter:description'
  );

  if (graphNodes && graphNodes.length > 0) {
    replaceRequired(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="calcnaseeb-json-ld" type="application/ld+json">\n      ${serializeJsonLd(graphNodes)}\n    </script>`,
      'JSON-LD script'
    );
  } else {
    html = html.replace(/\s*<!-- Structured Data \(JSON-LD\)[^>]*-->\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/, '');
    html = html.replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/, '');
  }

  // Remove fallback <noscript> block because real semantic content is already pre-rendered inside #root
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>\s*/, '');

  replaceRequired(/<div id="root"><\/div>/, `<div id="root">${bodyHtml}</div>`, '#root mount');

  return html;
}

function writeDistHtml(relativeFilePath, html) {
  const outPath = path.join(DIST_DIR, relativeFilePath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf-8');
}

function main() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html not found. Run `vite build` before prerender.');
  }

  const baseTemplate = fs.readFileSync(indexPath, 'utf-8');
  const allCalculators = getAllCalculators();
  const totalCalculators = allCalculators.length;
  const totalCategories = categories.length;

  let generatedCount = 0;

  // 1) Home page -> dist/index.html
  {
    const title = `${SITE_NAME} — ${totalCalculators} Free Online Calculators & Converters`;
    const description = `Use ${totalCalculators} free online calculators for math, finance, health, construction, real estate, and unit conversions. Instant, accurate results with ${SITE_NAME}.`;
    const canonical = `${BASE_URL}/`;
    const popularCalcs = HOME_POPULAR_CALCULATOR_IDS.map((id) =>
      allCalculators.find((c) => c.id === id)
    ).filter(Boolean);

    const categoryCards = categories
      .map(
        (cat) => `<a href="/category/${escapeAttr(cat.id)}" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
  <div>
    <h3 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(cat.name)}</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${escapeHtml(cat.description)}</p>
  </div>
  <span class="text-xs font-semibold text-emerald-600 mt-3">${cat.calculators.length} calculators</span>
</a>`
      )
      .join('\n');

    const popularCards = popularCalcs
      .map(
        (calc) => `<a href="${escapeAttr(getCalculatorSlug(calc))}" class="p-3 sm:p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-2">
  <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(calc.name)}</span>
</a>`
      )
      .join('\n');

    const mainHtml = `<div class="space-y-16 pb-4">
  <section class="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white px-6 py-12 text-center shadow-xl">
    <h1 class="text-3xl sm:text-5xl font-extrabold text-white">${totalCalculators} Free Online Calculators</h1>
    <p class="text-sm sm:text-lg text-emerald-100/90 max-w-2xl mx-auto mt-4">
      Instant, accurate calculators for finance, real estate, construction, health, education, and everyday math.
    </p>
  </section>
  <section id="browse-categories" class="space-y-5">
    <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Browse by Category</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      ${categoryCards}
    </div>
  </section>
  <section class="space-y-5">
    <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Popular Calculators</h2>
    <div class="grid grid-cols-2 lg:grid-cols-3 gap-3">
      ${popularCards}
    </div>
  </section>
</div>`;

    const graphNodes = [
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: `${BASE_URL}/`,
        name: SITE_NAME,
        description,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${BASE_URL}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'WebApplication',
        '@id': `${BASE_URL}/#webapp`,
        url: `${BASE_URL}/`,
        name: SITE_NAME,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript',
        description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ];

    writeDistHtml(
      'index.html',
      buildHtmlDocument(baseTemplate, {
        title,
        description,
        canonical,
        graphNodes,
        bodyHtml: renderShell(mainHtml, totalCalculators),
      })
    );
    generatedCount++;
  }

  // 2) 5 Static pages -> dist/<page>.html
  const staticPages = [
    {
      id: 'about',
      title: `About Us | ${SITE_NAME}`,
      description: `Learn about ${SITE_NAME}, our multi-category online calculator portal providing ${totalCalculators} fast, accurate tools across ${totalCategories} categories.`,
      h1: `About ${SITE_NAME}`,
      subtitle: 'The Multi-Category Online Calculator Portal',
      body: `<p>${escapeHtml(SITE_NAME)} is a comprehensive, fast online calculator portal built for students, engineers, financial planners, homeowners, business owners, and everyday users. Our platform provides ${totalCalculators} specialized calculators across ${totalCategories} categories including Math, Finance &amp; Money, Business &amp; Profit, Construction &amp; Civil, Health &amp; Fitness, Date &amp; Time, Electrical &amp; Physics, Education, Engineering, Real Estate, Automotive, Cooking, Statistics, and Internet &amp; Tech.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Our Mission</h2>
<p>We believe everyday and technical calculations should be fast, transparent, and accessible without paywalls, cluttered interfaces, or mandatory account signups. Every calculator includes structured step-by-step usage instructions, clear formulas, worked examples, and client-side calculation speed across desktop and mobile devices.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Editorial &amp; Accuracy Standards</h2>
<p>Each calculator on ${escapeHtml(SITE_NAME)} uses established mathematical, financial, engineering, and statistical formulas executed locally in your browser with automatic input sanitization to prevent broken calculations or division-by-zero errors.</p>`,
    },
    {
      id: 'contact',
      title: `Contact Us | ${SITE_NAME}`,
      description: `Get in touch with ${SITE_NAME} for calculator suggestions, feedback, bug reports, or general inquiries.`,
      h1: 'Contact Us',
      subtitle: 'Suggestions, bug reports, and support inquiries',
      body: `<p>Have a suggestion for a new calculator, feedback on a formula, a bug report, or a business inquiry? Reach out using our direct email address: <a href="mailto:${escapeAttr(SUPPORT_EMAIL)}">${escapeHtml(SUPPORT_EMAIL)}</a>.</p>
<p>We usually reply within 1-2 days.</p>`,
    },
    {
      id: 'privacy',
      title: `Privacy Policy | ${SITE_NAME}`,
      description: `Read the ${SITE_NAME} Privacy Policy explaining client-side calculation privacy, localStorage, and Google AdSense & DART cookie disclosures.`,
      h1: 'Privacy Policy',
      subtitle: 'Last updated: November 2026',
      body: `<p>At ${escapeHtml(SITE_NAME)}, we respect your privacy. All calculations across our ${totalCalculators} calculators—including financial, real estate, health, password, and mathematical inputs—execute entirely client-side inside your web browser. We do not collect, store, or transmit your calculator input values to external servers.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Browser Local Storage</h2>
<p>${escapeHtml(SITE_NAME)} uses your browser's localStorage solely to save your favorite calculators, theme preference (light/dark mode), and recent calculation history locally on your own device.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Google AdSense &amp; Third-Party Cookies (DART Cookie Disclosure)</h2>
<p>We use Google AdSense to display advertisements and keep all calculators free for everyone. Google, as a third-party vendor, uses cookies to serve ads on ${escapeHtml(SITE_NAME)} based on your prior visits to this website and other websites on the Internet.</p>`,
    },
    {
      id: 'terms',
      title: `Terms & Conditions | ${SITE_NAME}`,
      description: `Read the ${SITE_NAME} Terms & Conditions covering acceptable use, accuracy guidelines, and limitation of liability.`,
      h1: 'Terms & Conditions',
      subtitle: 'Last updated: November 2026',
      body: `<p>By accessing and using ${escapeHtml(SITE_NAME)}, you agree to be bound by these Terms &amp; Conditions and all applicable laws and regulations. If you do not agree with any part of these terms, please discontinue use of the website.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Permitted Use</h2>
<p>All calculators, guides, formulas, and converters on ${escapeHtml(SITE_NAME)} are provided free of charge for personal, educational, and general informational estimation.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Accuracy &amp; Availability</h2>
<p>While we carefully review and test our formulas across all ${totalCalculators} calculators, tools are provided on an "as is" and "as available" basis without warranties of any kind.</p>`,
    },
    {
      id: 'disclaimer',
      title: `Disclaimer | ${SITE_NAME}`,
      description: `Read the ${SITE_NAME} financial, health, mathematical, construction, and engineering disclaimer for all online calculators.`,
      h1: 'Disclaimer',
      subtitle: 'Important Notice Regarding All Calculator Estimates',
      body: `<p>All financial, health, and mathematical calculators, along with construction, electrical, real estate, engineering, and conversion tools on ${escapeHtml(SITE_NAME)}, are provided strictly for general informational, educational, and preliminary estimation purposes only. They do not constitute professional financial, tax, medical, legal, engineering, or academic certification advice.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Financial, Tax &amp; Investment Disclaimer</h2>
<p>Loan, mortgage, EMI, compound interest, ROI, salary, tax, and real estate calculators rely on standard mathematical formulas and user-supplied assumptions. Consult a qualified financial advisor, lender, or certified public accountant before making financial commitments.</p>
<h2 class="text-lg font-bold text-slate-900 dark:text-white mt-6">Health &amp; Wellness Disclaimer</h2>
<p>BMI, BMR, calorie, macro, body fat, hydration, heart-rate, and pregnancy calculators are designed for general fitness and educational awareness only and are not a substitute for professional medical diagnosis, advice, or treatment.</p>`,
    },
  ];

  for (const page of staticPages) {
    const canonical = `${BASE_URL}/${page.id}`;
    const mainHtml = `<div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl max-w-4xl mx-auto my-6 space-y-6">
  <a href="/" class="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600">Back to Home</a>
  <div>
    <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">${escapeHtml(page.h1)}</h1>
    <p class="text-sm text-slate-500 mt-1">${escapeHtml(page.subtitle)}</p>
  </div>
  <div class="text-sm text-slate-600 dark:text-slate-300 space-y-4">
    ${page.body}
  </div>
</div>`;

    const graphNodes = [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        name: page.title,
        description: page.description,
        url: canonical,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${BASE_URL}/`,
        },
      },
    ];

    writeDistHtml(
      `${page.id}.html`,
      buildHtmlDocument(baseTemplate, {
        title: page.title,
        description: page.description,
        canonical,
        graphNodes,
        bodyHtml: renderShell(mainHtml, totalCalculators),
      })
    );
    generatedCount++;
  }

  // 3) 14 Category pages -> dist/category/<id>.html
  for (const cat of categories) {
    const title = `Free ${cat.name} Calculators Online (${cat.calculators.length} Tools) – ${SITE_NAME}`;
    const description = `${cat.description} Browse ${cat.calculators.length} free online ${cat.name.toLowerCase()} calculators with formulas, examples, and instant results on ${SITE_NAME}.`;
    const canonical = `${BASE_URL}/category/${cat.id}`;
    const popular = getCategoryPopularCalculators(cat.id, allCalculators);

    const popularHtml =
      popular.length > 0
        ? `<section class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
  <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Popular Calculators</h2>
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-3">
    ${popular
      .map(
        (c) => `<a href="${escapeAttr(getCalculatorSlug(c))}" class="p-3 sm:p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-2">
      <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(c.name)}</span>
    </a>`
      )
      .join('\n')}
  </div>
</section>`
        : '';

    const cardsHtml = cat.calculators
      .map(
        (c) => `<div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
  <div>
    <h2 class="text-sm font-bold text-slate-900 dark:text-white mb-2">
      <a href="${escapeAttr(getCalculatorSlug(c))}" class="hover:underline">${escapeHtml(c.name)}</a>
    </h2>
    <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(c.description)}</p>
  </div>
</div>`
      )
      .join('\n');

    const sidebarLinks = categories
      .map(
        (c) =>
          `<li><a href="/category/${escapeAttr(c.id)}" class="block py-1.5 text-sm ${
            c.id === cat.id ? 'font-bold text-emerald-600' : 'text-slate-600 dark:text-slate-300'
          }">${escapeHtml(c.name)} (${c.calculators.length})</a></li>`
      )
      .join('\n');

    const datetimeExtra =
      cat.id === 'datetime'
        ? `<article class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
  <section class="space-y-2.5">
    <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">What Date &amp; Time Calculators Do</h2>
    <p class="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">Our Date &amp; Time calculators handle everyday calendar, scheduling, and elapsed-time math without manual counting or timezone mistakes.</p>
  </section>
</article>`
        : '';

    const mainHtml = `<div class="space-y-6">
  <a href="/" class="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600">Back to Home</a>
  <div class="flex flex-col lg:flex-row gap-8 items-start">
    <aside class="w-full lg:w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shrink-0">
      <h2 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Categories</h2>
      <ul class="space-y-1">${sidebarLinks}</ul>
    </aside>
    <div class="flex-1 w-full space-y-6">
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h1 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(cat.name)}</h1>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">${escapeHtml(cat.description)}</p>
      </div>
      ${popularHtml}
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">${cardsHtml}</div>
      ${datetimeExtra}
    </div>
  </div>
</div>`;

    const graphNodes = [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#collection`,
        name: `${cat.name} Calculators`,
        description,
        url: canonical,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${BASE_URL}/`,
        },
      },
      {
        '@type': 'WebApplication',
        name: `${cat.name} Calculators Suite`,
        url: canonical,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: cat.name, item: canonical },
        ],
      },
    ];

    writeDistHtml(
      `category/${cat.id}.html`,
      buildHtmlDocument(baseTemplate, {
        title,
        description,
        canonical,
        graphNodes,
        bodyHtml: renderShell(mainHtml, totalCalculators),
      })
    );
    generatedCount++;
  }

  // 4) 410 Calculator pages -> dist/calculator/<slug>.html
  for (const calc of allCalculators) {
    const cat = categories.find((c) => c.id === calc.categoryId);
    const catName = cat ? cat.name : 'General';
    const slug = getCalculatorSlug(calc); // "/calculator/<base-slug>"
    const canonical = `${BASE_URL}${slug}`;
    const title = buildCalculatorTitle(calc);
    const description = buildCalculatorMetaDescription(calc);
    const seoContent = getCalculatorSeoContent(calc, catName);
    const pageH1 = seoContent.h1 || calc.name;
    const related = getRelatedCalculators(calc, categories);
    const companion = getCompanionCalculator(calc.id, allCalculators);

    const isPk = isPakistanSpecificCalculator(calc.id);
    const activeCurrency = isPk ? 'PKR' : 'USD';
    const defaultInputs = {};
    calc.inputs.forEach((inp) => {
      defaultInputs[inp.id] = inp.defaultValue;
    });
    const calcResult = safeCalculate(calc, defaultInputs);
    const rawFormattedResult = calcResult.isInvalid
      ? String(calcResult.result)
      : formatCalculatorResult(calcResult.result, calc.id);
    const formattedResult = localizeCurrencyText(rawFormattedResult, activeCurrency, calc.id);
    const formattedFormula = calcResult.formula
      ? localizeCurrencyText(calcResult.formula, activeCurrency, calc.id)
      : undefined;

    const inputsPreviewHtml = calc.inputs
      .map((inp) => {
        const label = localizeCurrencyText(inp.label, activeCurrency, calc.id);
        const unit = inp.unit ? ` (${localizeCurrencyText(inp.unit, activeCurrency, calc.id)})` : '';
        return `<div class="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
  <span class="font-semibold">${escapeHtml(label)}${escapeHtml(unit)}:</span>
  <span class="font-mono">${escapeHtml(String(inp.defaultValue))}</span>
</div>`;
      })
      .join('\n');

    const introHtml = seoContent.intro
      ? `<section class="space-y-2.5">
  <p class="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(seoContent.intro)}</p>
</section>`
      : '';

    const stepsHtml = seoContent.howToUseSteps
      .map((step) => `<li class="pl-1">${escapeHtml(step)}</li>`)
      .join('\n');

    const faqsHtml = seoContent.faqs
      .map(
        (faq) => `<div class="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
  <h3 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-2">Q: ${escapeHtml(faq.q)}</h3>
  <p class="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">A: ${escapeHtml(faq.a)}</p>
</div>`
      )
      .join('\n');

    const relatedHtml =
      related.length > 0
        ? `<div class="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800">
  <h2 class="text-sm font-bold text-slate-900 dark:text-white mb-4">Related Calculators</h2>
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-3">
    ${related
      .map(
        (rel) => `<a href="${escapeAttr(getCalculatorSlug(rel))}" class="p-3 sm:p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-2">
      <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(rel.name)}</span>
    </a>`
      )
      .join('\n')}
  </div>
  <div class="mt-4 pt-2">
    <a href="/category/${escapeAttr(calc.categoryId)}" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-600">
      See all ${escapeHtml(catName)} calculators
    </a>
  </div>
</div>`
        : '';

    const mainHtml = `<div class="space-y-8">
  <nav aria-label="Breadcrumb" class="text-xs font-medium text-slate-500 dark:text-slate-400">
    <ol class="flex items-center gap-2 flex-wrap">
      <li><a href="/" class="hover:text-emerald-600">Home</a></li>
      <li>/</li>
      <li><a href="/category/${escapeAttr(calc.categoryId)}" class="hover:text-emerald-600">${escapeHtml(catName)}</a></li>
      <li>/</li>
      <li class="text-emerald-600 font-semibold" aria-current="page">${escapeHtml(calc.name)}</li>
    </ol>
  </nav>
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">${escapeHtml(pageH1)}</h1>
      <p class="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">${escapeHtml(calc.description)}</p>
      ${
        companion
          ? `<p class="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">Related calculator: <a href="${escapeAttr(getCalculatorSlug(companion))}" class="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-purple-600 underline underline-offset-2">${escapeHtml(companion.name)}</a></p>`
          : ''
      }
      ${isPk ? '<p class="inline-block mt-2 px-2.5 py-0.5 rounded-md bg-emerald-50 text-xs font-medium text-emerald-700">Pakistan-specific calculator</p>' : ''}
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div class="lg:col-span-7 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 class="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">Calculator Inputs</h2>
        ${inputsPreviewHtml}
      </div>
      <div class="lg:col-span-5 space-y-6">
        <div class="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white rounded-2xl p-6 shadow-xl">
          <span class="text-xs font-bold text-emerald-300 uppercase tracking-widest block mb-1">Calculated Result</span>
          <div class="text-3xl font-extrabold font-mono text-amber-300 break-all">${escapeHtml(formattedResult)}</div>
        </div>
        ${
          formattedFormula
            ? `<div class="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2">
          <h2 class="text-slate-900 dark:text-white font-semibold text-sm">Live Formula &amp; Steps</h2>
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs font-mono text-emerald-600">${escapeHtml(formattedFormula)}</div>
        </div>`
            : ''
        }
      </div>
    </div>
    ${calc.categoryId === 'health' ? '<p class="mt-4 text-xs text-slate-500">This is for general information only, not medical advice.</p>' : ''}
    <article class="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 space-y-7 text-left text-slate-700 dark:text-slate-300">
      ${introHtml}
      <section class="space-y-3">
        <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">How to Use This Calculator</h2>
        <ol class="space-y-2 text-xs sm:text-sm leading-relaxed pl-5 list-decimal text-slate-600 dark:text-slate-300">
          ${stepsHtml}
        </ol>
      </section>
      <section class="space-y-2.5">
        <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Formula &amp; Explanation</h2>
        <p class="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(seoContent.formulaExplanation)}</p>
      </section>
      <section class="space-y-2.5">
        <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Practical Example</h2>
        <div class="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <p class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">${escapeHtml(seoContent.practicalExample)}</p>
        </div>
      </section>
      <section class="space-y-3">
        <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
        <div class="flex flex-col gap-4">
          ${faqsHtml}
        </div>
      </section>
      ${
        seoContent.medicalDisclaimer
          ? `<div class="py-2.5 px-4 bg-amber-50/70 rounded-xl border border-amber-200 text-xs font-medium text-amber-800">${escapeHtml(seoContent.medicalDisclaimer)}</div>`
          : ''
      }
    </article>
    ${relatedHtml}
  </div>
</div>`;

    const graphNodes = [
      {
        '@type': 'WebApplication',
        '@id': `${canonical}#webapp`,
        name: calc.name,
        url: canonical,
        description,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript',
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${BASE_URL}/`,
        },
        about: catName,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          ...(cat
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: cat.name,
                  item: `${BASE_URL}/category/${cat.id}`,
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: calc.name,
                  item: canonical,
                },
              ]
            : [{ '@type': 'ListItem', position: 2, name: calc.name, item: canonical }]),
        ],
      },
    ];

    if (seoContent.faqs.length > 0) {
      graphNodes.push({
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: seoContent.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      });
    }

    const relativeOutPath = `${slug.replace(/^\//, '')}.html`;
    writeDistHtml(
      relativeOutPath,
      buildHtmlDocument(baseTemplate, {
        title,
        description,
        canonical,
        graphNodes,
        bodyHtml: renderShell(mainHtml, totalCalculators),
      })
    );
    generatedCount++;
  }

  // 5) Real 404 Error Page -> dist/404.html (served with HTTP 404 on Cloudflare Pages)
  {
    const title = `Page Not Found | ${SITE_NAME}`;
    const description = `The requested calculator or page could not be found. Browse ${totalCalculators} free online calculators across ${totalCategories} categories on ${SITE_NAME}.`;
    const categoryLinksHtml = categories
      .map(
        (cat) => `<a href="/category/${escapeAttr(cat.id)}" class="p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 rounded-xl flex items-center justify-between gap-2 transition-colors">
  <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(cat.name)}</span>
  <span class="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">${cat.calculators.length}</span>
</a>`
      )
      .join('\n');

    const mainHtml = `<div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-xl max-w-4xl mx-auto my-8 space-y-8">
  <div class="text-center space-y-4">
    <span class="inline-block text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">404 Error</span>
    <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Page Not Found</h1>
    <p class="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
      The calculator or page you requested could not be found. Return to the home page or choose one of our ${totalCategories} calculator categories below.
    </p>
    <div class="pt-2">
      <a href="/" class="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm">
        Back to Home
      </a>
    </div>
  </div>
  <section class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
    <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Browse All Calculator Categories</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      ${categoryLinksHtml}
    </div>
  </section>
</div>`;

    writeDistHtml(
      '404.html',
      buildHtmlDocument(baseTemplate, {
        title,
        description,
        canonical: '',
        robots: 'noindex, follow',
        graphNodes: [],
        bodyHtml: renderShell(mainHtml, totalCalculators),
      })
    );
  }

  console.log(`Prerendered ${generatedCount} static HTML pages + dist/404.html`);
}

main();
