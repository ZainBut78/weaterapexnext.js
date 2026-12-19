// ─────────────────────────────────────────────────────────────
//  SERVER se backend ko call — sirf Server Components ke liye
//
//  Browser wala apiClient.js relative "/api" use karta hai (proxy).
//  Server par relative URL kaam nahi karta, is liye yahan POORA pata:
//  API_INTERNAL_URL (local: http://127.0.0.1:8000/api, live:
//  https://api.weatherapex.com/api). Yeh value browser tak nahi jati.
//
//  `revalidate`: jawab itne second tak cache mein rehta hai — Google ya
//  1000 visitors aayein, backend ko phir bhi ek hi call jati hai.
//  (Open-Meteo ki limit bachane ke liye zaroori.)
//
//  Is file ko kisi 'use client' file mein import NA karein.
// ─────────────────────────────────────────────────────────────

const API_INTERNAL_URL = (process.env.API_INTERNAL_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

// Backend request #8: Next.js server ki calls `X-Internal-Key` ke saath —
// backend anon burst guard (600/min per IP) nahi lagata, taake Googlebot
// crawl par 429 na aaye. SERVER-ONLY env (NEXT_PUBLIC_ nahi) — browser
// bundle mein kabhi nahi jati. Khaali ho to header nahi bheja jata.
const INTERNAL_KEY = process.env.BACKEND_INTERNAL_KEY || '';

// Backend jawab na de to itne second baad chhor do (SEO recovery Dec 2026:
// 15s → 8s + 1 retry). Googlebot ko lamba latka hua page 5XX jaisa lagta hai;
// chhota timeout + ek dobara koshish aksar ek waqti jhatka par kar leti hai.
const TIMEOUT_MS = Number(process.env.BACKEND_TIMEOUT_MS || 8000);
const RETRIES = Number(process.env.BACKEND_RETRIES ?? 1);
const RETRY_DELAY_MS = 300;
// Sirf yeh status dobara try hote hain (gateway / overload). 4xx aur 500
// (asal code ghalti) dobara bhi wahi denge — retry bekaar.
const RETRY_STATUS = new Set([502, 503, 504]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Backend ke baghair faisla nahi ho sakta: page 5xx de, Next isay cache nahi karta. */
export function backendDownError(what) {
  const err = new Error(`Backend unreachable: ${what}`);
  err.status = 503;
  err.backendDown = true;
  return err;
}

// 404 → null (page `notFound()` dikhaye). Baqi har ghalti (5xx, timeout,
// network) → throw: page 5xx deta hai aur Next usay cache NAHI karta (ISR
// purana achha page hi rakhta hai). Ghalat 200 "not found" kabhi nahi.
// `tags`: on-demand revalidation ke liye (/api/revalidate → revalidateTag).
export async function serverGet(path, { params, revalidate = 3600, tags, noStore = false } = {}) {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  let res;
  for (let attempt = 0; ; attempt += 1) {
    try {
      res = await fetch(`${API_INTERNAL_URL}${path}${qs}`, {
        ...(noStore ? { cache: 'no-store' } : { next: { revalidate, ...(tags ? { tags } : {}) } }),
        headers: INTERNAL_KEY ? { Accept: 'application/json', 'X-Internal-Key': INTERNAL_KEY } : { Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (e) {
      if (attempt < RETRIES) { await sleep(RETRY_DELAY_MS); continue; }
      const err = new Error(`Backend unreachable for ${path}: ${e.name}`);
      err.status = 503;
      err.backendDown = true;
      throw err;
    }
    if (RETRY_STATUS.has(res.status) && attempt < RETRIES) { await sleep(RETRY_DELAY_MS); continue; }
    break;
  }
  if (res.status === 404) return null;
  if (!res.ok) {
    const err = new Error(`Backend ${res.status} for ${path}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

/**
 * POST (cache nahi) — jawab ka status aur JSON dono wapas (backend ke 4xx
 * bhi asal jawab hain, jaise "choose" / "not_found"). Network → throw.
 */
export async function serverPost(path, body, { timeoutMs = TIMEOUT_MS } = {}) {
  let res;
  try {
    res = await fetch(`${API_INTERNAL_URL}${path}`, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(INTERNAL_KEY ? { 'X-Internal-Key': INTERNAL_KEY } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    const err = new Error(`Backend unreachable for ${path}: ${e.name}`);
    err.status = 503;
    err.backendDown = true;
    throw err;
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    // khaali / HTML jawab
  }
  return { status: res.status, data };
}
