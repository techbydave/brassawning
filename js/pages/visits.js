import { sb, esc, header } from '../core.js?v=22';

let range = 30;
export async function render(v) {
  v.innerHTML = header('Website <em>visits.</em>', 'brassawning.com, counted without cookies.',
    `<div class="tabs" id="rng">${[7, 30, 90].map((d) => `<button data-d="${d}" class="${d === range ? 'on' : ''}">${d} days</button>`).join('')}</div>`) +
    `<div class="grid g4" id="stats"></div>
     <div class="card" style="margin-top:18px"><h2>Visits per day</h2><div class="bars" id="days" style="height:200px"></div><div class="row small muted" id="axis" style="justify-content:space-between;margin-top:8px"></div></div>
     <div class="grid g3" style="margin-top:18px">
       <div class="card"><h2>Top pages</h2><div id="pages"></div></div>
       <div class="card"><h2>Where they came from</h2><div id="refs"></div></div>
       <div class="card"><h2>Devices</h2><div id="devs"></div></div>
     </div>`;
  document.getElementById('rng').onclick = (e) => { const b = e.target.closest('button'); if (b) { range = +b.dataset.d; render(v); } };
  const since = new Date(Date.now() - (range - 1) * 864e5); since.setHours(0, 0, 0, 0);
  const prevSince = new Date(since.getTime() - range * 864e5);
  const [{ data }, { count: prev }] = await Promise.all([
    sb.from('ba_visits').select('created_at,path,referrer,device,session_id').gte('created_at', since.toISOString()).order('created_at').limit(50000),
    sb.from('ba_visits').select('id', { count: 'exact', head: true }).gte('created_at', prevSince.toISOString()).lt('created_at', since.toISOString()),
  ]);
  const rows = data ?? [];
  const sessions = new Set(rows.map((r) => r.session_id).filter(Boolean)).size;
  const days = [...Array(range)].map((_, i) => { const d = new Date(since.getTime() + i * 864e5); return { k: d.toDateString(), l: d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }), n: 0 }; });
  for (const r of rows) { const d = days.find((x) => x.k === new Date(r.created_at).toDateString()); if (d) d.n++; }
  const change = prev ? Math.round((rows.length - prev) / prev * 100) : null;
  const best = days.reduce((a, d) => (d.n > a.n ? d : a), days[0]);
  document.getElementById('stats').innerHTML = [
    ['Page views', rows.length, change === null ? 'first period with data' : `${change >= 0 ? '+' : ''}${change}% vs the ${range} days before`],
    ['Visitors', sessions, 'counted by browser tab'],
    ['Pages per visit', sessions ? (rows.length / sessions).toFixed(1) : '0', 'higher means more interest'],
    ['Best day', best?.n ?? 0, best?.n ? best.l : 'no visits yet'],
  ].map(([k, val, d], i) => `<div class="card stat ${i === 0 ? 'navy' : ''}"><div class="k">${k}</div><div class="v">${esc(val)}</div><div class="d">${esc(d)}</div></div>`).join('');
  const max = Math.max(1, ...days.map((d) => d.n));
  document.getElementById('days').innerHTML = days.map((d) => `<i style="height:${Math.max(2, d.n / max * 100)}%" data-tip="${d.l}: ${d.n}"></i>`).join('');
  document.getElementById('axis').innerHTML = `<span>${days[0].l}</span><span>${days[days.length - 1].l}</span>`;
  const top = (key, map = (x) => x || 'Direct') => {
    const c = {}; for (const r of rows) { const k = map(r[key]); c[k] = (c[k] ?? 0) + 1; }
    const list = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 8), m = list[0]?.[1] ?? 1;
    return list.map(([k, n]) => `<div style="margin-bottom:12px"><div class="row small" style="justify-content:space-between"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%">${esc(k)}</span><b>${n}</b></div><div class="meter"><i style="width:${n / m * 100}%"></i></div></div>`).join('') || '<div class="empty">No data yet.</div>';
  };
  document.getElementById('pages').innerHTML = top('path', (p) => p || '/');
  document.getElementById('refs').innerHTML = top('referrer', (r) => { if (!r) return 'Direct or app'; try { const h = new URL(r).hostname.replace(/^www\./, ''); return /instagram/.test(h) ? 'Instagram' : /linkedin|lnkd/.test(h) ? 'LinkedIn' : /google\./.test(h) ? 'Google' : /facebook|fb\./.test(h) ? 'Facebook' : h; } catch { return r; } });
  document.getElementById('devs').innerHTML = top('device', (d) => d ? d[0].toUpperCase() + d.slice(1) : 'Unknown');
  if (!rows.length) document.getElementById('stats').insertAdjacentHTML('afterend', '<div class="note" style="margin-top:18px">Counting starts the moment the tracker went live on brassawning.com. Visits will appear here as people arrive.</div>');
}
