import { api, esc, header, toast, fmtTime, setupNote, ARROW, $ } from '../core.js?v=41';

let status = 'scheduled';
export async function render(v) {
  v.innerHTML = header('Schedule', 'Everything queued for @brassawning on Instagram and LinkedIn.', `<a class="btn lunar" href="#/studio">Make a post ${ARROW}</a>`) +
    `<div class="row" style="margin-bottom:16px"><div class="tabs" id="st">${[['scheduled', 'Coming up'], ['published', 'Posted'], ['failed', 'Failed']].map(([k, l]) => `<button data-s="${k}" class="${k === status ? 'on' : ''}">${l}</button>`).join('')}</div></div>
     <div class="grid g3" id="posts"><div class="empty"><span class="spin"></span></div></div>`;
  $('#st').onclick = (e) => { const b = e.target.closest('button'); if (b) { status = b.dataset.s; render(v); } };
  try {
    const { posts } = await api('social', 'posts', { status });
    $('#posts').innerHTML = posts.map((p) => {
      const m = p.media[0];
      return `<div class="card" style="padding:14px">
        <div style="aspect-ratio:4/5;border-radius:16px;overflow:hidden;background:var(--n900);margin-bottom:12px">${m ? (m.type === 'video' ? `<video src="${esc(m.url)}#t=1.5" preload="metadata" muted controls playsinline style="width:100%;height:100%;object-fit:cover"></video>` : `<img src="${esc(m.url)}" alt="" style="width:100%;height:100%;object-fit:cover">`) : ''}</div>
        <div class="row" style="margin-bottom:6px"><b class="small">${esc(fmtTime(p.scheduledFor))}</b><span class="spacer"></span>${p.platforms.map((x) => `<span class="chip ${x.status === 'published' ? 'ok' : x.status === 'failed' ? 'bad' : ''}">${esc(x.platform)}</span>`).join(' ')}</div>
        <div class="small" style="white-space:pre-wrap;max-height:84px;overflow:hidden">${esc(p.content)}</div>
        ${p.platforms.some((x) => x.error) ? `<div class="note bad small" style="margin-top:8px">${esc(p.platforms.find((x) => x.error).error)}</div>` : ''}
        <div class="row" style="margin-top:10px">${p.platforms.filter((x) => x.url).map((x) => `<a class="btn ghost sm" href="${esc(x.url)}" target="_blank" rel="noopener">View on ${esc(x.platform)}</a>`).join('')}
        ${status === 'scheduled' ? `<button class="btn danger sm" data-cancel="${esc(p.id)}">Cancel</button>` : ''}</div></div>`;
    }).join('') || `<div class="card"><div class="empty">${status === 'scheduled' ? 'Nothing scheduled.' : 'Nothing here.'}</div></div>`;
    $('#posts').onclick = async (e) => {
      const b = e.target.closest('[data-cancel]'); if (!b) return;
      const id = b.dataset.cancel, card = b.closest('.card');
      const commit = async () => { try { await api('social', 'cancel', { id }); } catch (err) { toast(err.message, true); render(v); } };
      if (window.MI) return window.MI.undo({ el: card, label: 'Post cancelled', commit });
      if (!confirm('Cancel this scheduled post? It will be removed from the queue.')) return;
      await commit(); toast('Cancelled.'); render(v);
    };
  } catch (e) { const el = $('#posts'); if (el) el.outerHTML = setupNote(e); }
}
