/* Brass Awning visit counter: one beacon per page view, no cookies, no IP stored. */
(() => { try {
  const k = 'ba_sid'; let s = sessionStorage.getItem(k);
  if (!s) { s = Math.random().toString(36).slice(2, 12); sessionStorage.setItem(k, s); }
  const u = new URL(location.href), utm = ['utm_source', 'utm_medium', 'utm_campaign'].map((x) => u.searchParams.get(x)).filter(Boolean).join('/');
  const ref = document.referrer && !document.referrer.includes(location.host) ? document.referrer : '';
  fetch('https://cumnaymqcdhfsnklcsbx.supabase.co/functions/v1/ba-track', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ path: location.pathname, ref, sid: s, utm }) });
} catch (e) { /* never break the page */ } })();
