// Client components ko layout se kaunse messages namespaces milte hain
// (baqi — about/privacy/terms/meta waghera — sirf server par, payload mein nahi).
// Har page par lagne wale client components (Navbar, Footer, FreeLimitModal…).
// Page-khaas namespaces (weather/wx — home + trip planner, climate — climate
// pages, trip, events, auth…) wahi page <ClientMessages> se deta hai — har
// page ke HTML payload mein ~6 KB faltu JSON na jaye.
//
// SEO recovery STEP 3 (Dec 2026): 'freeLimit' aur 'errors' har page se hata diye
// (~4-6 KB JSON har HTML mein). Ab:
//   • errors ki sirf error.js wali keys (ERROR_PAGE_KEYS) har page par — error
//     boundary kisi bhi page par khul sakta hai.
//   • errors (api.*) + freeLimit sirf un pages par jin ki client calls inhein
//     dikhati hain (auth pages, home, trip planner, events) — <ClientMessages>.
//   • FreeLimitModal ab providers.jsx mein nahi, inhi 3 pages par (free-limited
//     calls sirf wahan hoti hain; navbar search free-limited nahi).
export const CLIENT_NAMESPACES = ['common', 'nav', 'footer', 'units', 'langSwitch', 'search'];
export const ERROR_PAGE_KEYS = ['pageTitle', 'pageText', 'reload', 'goHome'];

// Home page ke client components (weather card, forecast, map, destinations)
export const HOME_NAMESPACES = ['weather', 'wx', 'wxNight', 'popular', 'freeLimit'];
