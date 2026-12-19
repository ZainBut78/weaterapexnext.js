// ─────────────────────────────────────────────────────────────
//  BLOG POST  →  URL: /blog/<slug>
//
//  Purana src/pages/BlogPost.jsx — wahi design.
//  FARQ:
//   • Post SERVER par aati hai — poora article HTML mein Google tak.
//   • Title/description `generateMetadata` se (purana Helmet).
//   • Post na mile → notFound() = asli HTTP 404 (pehle 200 ke sath
//     "Post not found" dikhta tha).
//   • SEO recovery (Dec 2026): page wapas ISR par (revalidate 1 ghanta).
//     force-dynamic (Oct 2026) har Googlebot hit par backend tak jata tha —
//     backend dheema/band = 5XX. Ab HTML cache se; backend fail ho to Next
//     purana achha page hi deta hai (proxy.js outage gate: cache na ho to
//     503 + Retry-After). Save/publish/delete par Django /api/revalidate
//     `blog:<slug>` tag + path saaf karta hai → foran naya. Oct 2026 wali
//     soft-404 fikr: tab SWR 1 saal tha; ab expireTime 30 din aur revalidate
//     1 ghanta → scheduled post ka pehle se cache hua 404 zyada se zyada
//     ~1 ghanta (+ ek request) rehta hai.
// ─────────────────────────────────────────────────────────────
import Link from '@/components/LocaleLink';
import { getT } from '@/i18n/server';
import { intlLocale } from '@/i18n/format';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarDays, CloudSun } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RelatedArticles from '@/components/RelatedArticles';
import { getBlogPost, postHreflang } from '@/services/blogApi';
import { getCityRegistry } from '@/services/cityRegistry';
import { LOCALES, localePath } from '@/i18n/config';
import { I18nProvider } from '@/i18n/client';
import { cityName } from '@/i18n/places';
import ProductImage from './ProductImage';
import { pageMetadata, ogImageUrl, SITE_URL } from '@/utils/seo';
import JsonLd, { AUTHOR, ORGANIZATION, breadcrumbs } from '@/components/JsonLd';
import BlogToc from '@/components/blog/BlogToc';
import BlogFaq from '@/components/blog/BlogFaq';
import { FurtherReading, Sources } from '@/components/blog/BlogLinks';
import { prepareBlogHtml } from '@/utils/blogHtml';

export const revalidate = 3600;

// Build par koi post pehle se nahi banti (backend build par zaroori nahi);
// pehli request par ban kar cache — city pages jaisa.
export async function generateStaticParams() {
  return [];
}

// generateMetadata aur page dono yahi call karte hain — Next.js ek hi
// URL ki fetch ko ek request mein mila deta hai (backend ko 1 call).
// Data 1 ghanta cache (services/blogApi.js), publish/edit par tag se foran. i18n Phase 4: doosri zaban →
// `?lang=` se us zaban ka published tarjuma (us zaban ka slug), warna 404.

// Category ka naam (backend English) → zaban mein; map mein nahi → doosri zaban mein chhupa
function categoryLabel(t, lang, category) {
  if (!category || lang === 'en') return category;
  const key = `blog.categories.${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const v = t(key);
  return v && v !== key ? v : null;
}

export async function generateMetadata({ params }) {
  const { slug, lang } = await params;
  const t = await getT(lang);
  const data = await getBlogPost(lang, slug);
  if (!data) return { title: t('blog.notFound') };

  const description = data.meta_description || data.excerpt || '';
  return {
    ...pageMetadata({
      absoluteTitle: blogTitle(data),
      imageTitle: data.title,
      kicker: categoryLabel(t, lang, data.category) || t('blog.kicker'),
      description,
      path: `/blog/${slug}`,
      type: 'article',
      // Share image: backend ki 1200×630 (og_image, upload se khud bani) →
      // featured image → warna generated
      image: data.og_image || data.featured_image || undefined,
      openGraph: { publishedTime: data.published_at },
      lang,
      // Sirf live tarjume (backend `translations`: {en: slug, de: slug-de, …})
      hreflang: postHreflang(data),
    }),
    ...(data.meta_keywords ? { keywords: data.meta_keywords } : {}),
  };
}

// "<meta_title> | WeatherApex Blog". Backend ke kuch meta_title pehle se
// "| WeatherApex Blog" par khatam hote hain — pehle yeh do dafa lag jata
// tha (React site ka purana bug). Ab pehle se ho to dobara nahi (owner,
// round 2, 2.2-b option A).
function blogTitle(data) {
  const base = (data.meta_title || data.title || '').trim();
  return /weatherapex(\s+blog)?\s*$/i.test(base) ? base : `${base} | WeatherApex Blog`;
}

export default async function BlogPostPage({ params }) {
  const { slug, lang } = await params;
  const t = await getT(lang);
  // Doosri zaban: sirf us zaban ka published tarjuma — warna 404 (English body
  // kabhi /de/blog/... par nahi)
  const data = await getBlogPost(lang, slug);
  if (!data) notFound();

  const { title, excerpt, content, featured_image, affiliate_products, published_at } = data;
  const category = categoryLabel(t, lang, data.category);
  // Blog editor round 2 — naye fields (purana backend na bheje → khaali, block nahi)
  const faqs = data.faqs || [];
  const furtherReading = data.further_reading || [];
  const sources = data.sources || [];
  const featuredAlt = data.featured_image_alt || title;
  const { html: contentHtml, toc } = prepareBlogHtml(content, { fallbackAlt: title });
  // Backend round B4: article ke linked shehar — sirf whitelist wale (unke
  // apne pages hain). Purana backend `cities` na bheje → [] (box nahi).
  // Registry (static + DB ke mukammal shehar) — jin ka page hai
  const reg = await getCityRegistry();
  const weatherCities = (data.cities || []).filter((c) => reg.has(c.slug))
    .map((c) => ({ ...c, name: cityName(lang, c.slug, c.name) }));

  // Article + Breadcrumb structured data (audit 2.4). Author = Person
  // "Zain Butt" (owner, Oct 2026 — backend abhi author nahi bhejta);
  // publisher = WeatherApex Organization + logo (ImageObject).
  const postUrl = `${SITE_URL}${localePath(lang, `/blog/${slug}`)}`;
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: data.meta_description || excerpt || undefined,
    datePublished: published_at,
    ...(data.updated_at ? { dateModified: data.updated_at } : {}),
    // Upload ki hui tasveer (featured + 1200×630 OG), warna generated
    image: [featured_image, data.og_image].filter(Boolean).length
      ? [featured_image, data.og_image].filter(Boolean)
      : [`${SITE_URL}${ogImageUrl(title, category || 'WeatherApex Blog')}`],
    author: AUTHOR,                 // Person (owner, Oct 2026)
    publisher: ORGANIZATION,
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
    ...(category ? { articleSection: category } : {}),
    inLanguage: lang,
  };

  // FAQPage — sirf jab FAQ hon (Google rich result kam dikhata hai, magar
  // Bing / AI search parhte hain; nuqsaan nahi). Jawab saada text.
  const faqLd = faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  } : null;

  // Language switcher: har zaban ka slug alag hai — '/de/blog/<ja-slug>' 404 tha
  // aur switcher gayab. Tarjuma hai → us ka URL, warna us zaban ki blog list.
  const translated = data.translations || { [lang]: slug };
  const alternates = Object.fromEntries(LOCALES.map((l) => [
    l, localePath(l, translated[l] ? `/blog/${translated[l]}` : '/blog'),
  ]));

  return (
    <I18nProvider alternates={alternates}>
    <div className="min-h-screen bg-[#f3f7ff]">
      <JsonLd data={articleLd} />
      {faqLd && <JsonLd data={faqLd} />}
      <JsonLd
        data={breadcrumbs([
          { name: t('nav.home'), path: '/' },
          { name: t('nav.blog'), path: '/blog' },
          { name: title, path: `/blog/${slug}` },
        ], lang)}
      />
      <Navbar />
      {/* Ek <main> landmark — Navbar/Footer bahar (a11y Task 7) */}
      <main>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0077b6] hover:text-[#005a8d] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {t('blog.back')}
        </Link>

        {/* Featured image — LCP: priority, width/height (backend) → jagah
            pehle se (CLS nahi). Alt admin se. */}
        {featured_image && (
          <div className="rounded-3xl overflow-hidden mb-8 shadow-sm">
            <img
              src={featured_image}
              // Perf (Oct 2026): backend 480/800/1200 WebP versions — mobile ko
              // chhoti file (article ki chaurai max 768px)
              {...(data.featured_image_srcset?.length > 1
                ? {
                  srcSet: data.featured_image_srcset.map((s) => `${s.url} ${s.width}w`).join(', '),
                  sizes: '(min-width: 800px) 768px, 100vw',
                }
                : {})}
              alt={featuredAlt}
              {...(data.featured_image_width && data.featured_image_height
                ? { width: data.featured_image_width, height: data.featured_image_height }
                : {})}
              fetchPriority="high"
              decoding="async"
              className="w-full h-auto max-h-96 object-cover"
            />
          </div>
        )}

        <header className="mb-8">
          {category && (
            <span className="text-xs font-extrabold text-[#0077b6] tracking-wider uppercase mb-3 inline-block">
              {category}
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#002244] leading-tight mb-4">
            {title}
          </h1>
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <CalendarDays className="w-3.5 h-3.5" />
            {new Date(published_at).toLocaleDateString(intlLocale(lang), {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
          <p className="mt-4 text-lg text-gray-600">{excerpt}</p>
        </header>

        {/* NOTE: dangerouslySetInnerHTML zaroori hai kyunki content CKEditor se
            RICH HTML mein aata hai (bold, links, images). Yeh safe hai kyunki
            content sirf TRUSTED admin se aata hai, public users se nahi. */}
        <BlogToc items={toc} t={t} />
        <div className="blog-content" dangerouslySetInnerHTML={{ __html: contentHtml }} />

        <BlogFaq faqs={faqs} t={t} />
        <FurtherReading links={furtherReading} t={t} />
        <Sources sources={sources} t={t} />

        {affiliate_products.length > 0 && (
          <div className="mt-10 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#002244] mb-4">{t('blog.gear')}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {affiliate_products.map((p) => (
                <a
                  key={p.name}
                  href={p.affiliate_url}
                  target="_blank"
                  // Affiliate (paid) link — Google ka rule: rel="sponsored" (audit 1.5)
                  rel="sponsored nofollow noopener noreferrer"
                  data-affiliate=""
                  className="bg-[#f3f7ff] rounded-2xl overflow-hidden flex flex-col hover:shadow-md transition-shadow border border-transparent hover:border-[#0077b6] group"
                >
                  <div className="h-36 bg-white p-3 flex items-center justify-center">
                    {p.image_url ? (
                      <ProductImage src={p.image_url} alt={p.name} />
                    ) : (
                      <span className="text-[#0077b6] font-extrabold text-3xl">
                        {p.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <span className="font-semibold text-slate-800 text-sm mb-1">{p.name}</span>
                    <span className="text-sm font-extrabold text-[#0077b6] mb-2">
                      {p.price_display || ''}
                    </span>
                    <span className="mt-auto text-xs font-bold text-[#0077b6] group-hover:underline">
                      {t('blog.viewOnAmazon')}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Backend round B4: "Weather in {City}" — article → shehar ke pages
            (internal linking dono taraf). Sirf linked whitelist shehar. */}
        {weatherCities.length > 0 && (
          <aside className="mt-10 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#002244] mb-4">
              <CloudSun className="w-5 h-5 text-[#0077b6]" />
              {t('blog.weatherIn', {
                // English: pehle jaisa "A, B and C" (Intl en-US Oxford comma lagata); baqi Intl.ListFormat
                cities: lang === 'en'
                  ? weatherCities.map((c) => c.name).join(', ').replace(/, ([^,]*)$/, ' and $1')
                  : new Intl.ListFormat(intlLocale(lang), { type: 'conjunction' }).format(weatherCities.map((c) => c.name)),
              })}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {weatherCities.map((c) => (
                <li key={c.slug} className="rounded-2xl bg-[#f3f7ff] p-4">
                  <p className="font-bold text-[#002244] mb-2">{c.name}</p>
                  {/* SEO fixes (Oct 2026): ek hi page — purana /weather/<city>
                      climate guide /weather/<country>/<city> mein merge (301) */}
                  <Link href={reg.cityPath(c.slug)} className="flex items-center gap-1.5 text-sm font-semibold text-[#0077b6] hover:underline">
                    {t('blog.cityWeatherLink', { city: c.name })} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </article>

      {/* Backend round B3: "You may also like" — article → article (khaali ho to kuch nahi) */}
      {/* Related: backend sirf English posts deta hai — doosri zaban mein nahi */}
      {lang === 'en' && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-12">
          <RelatedArticles post={slug} limit={3} title={t('blog.alsoLike')} />
        </div>
      )}

      </main>
      <Footer />
    </div>
    </I18nProvider>
  );
}
