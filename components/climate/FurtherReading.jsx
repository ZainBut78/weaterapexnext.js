// ─────────────────────────────────────────────────────────────
//  FurtherReading — month/city page se mutalliqa blog posts (Dec 2026, owner)
//
//  Server component. Rules: data/blogReading.js. Har post backend se (getBlogPost, 5 min
//  cache): title page ki zaban mein; post na mile / tarjuma published na ho → woh link nahi,
//  koi na ho → kuch render nahi (page kabhi nahi tootta).
//  data-reading-section: freeze test isi se is section ko pehchanta hai.
// ─────────────────────────────────────────────────────────────
import Link from '@/components/LocaleLink';
import { BookOpen } from 'lucide-react';
import { getBlogPost } from '@/services/blogApi';
import { readingFor } from '@/data/blogReading';

const TITLE = { en: 'Further reading', de: 'Weiterlesen', it: 'Approfondimenti', fr: 'Pour aller plus loin', es: 'Lecturas recomendadas', ja: '関連記事' };

export default async function FurtherReading({ lang = 'en', city, month = null, row = null }) {
  const rules = readingFor(lang, { city, month, row });
  if (!rules.length) return null;
  const posts = (await Promise.all(rules.map(async (r) => {
    try {
      const p = await getBlogPost(lang, r.slug);
      return p?.title ? { slug: r.slug, title: p.title } : null;
    } catch {
      return null;
    }
  }))).filter(Boolean);
  if (!posts.length) return null;

  return (
    <section data-reading-section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
      <h2 className="text-xl font-bold text-[#002244] flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-[#0077b6]" aria-hidden="true" /> {TITLE[lang] || TITLE.en}
      </h2>
      <ul className="space-y-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="text-[#0077b6] font-semibold hover:underline">{p.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
