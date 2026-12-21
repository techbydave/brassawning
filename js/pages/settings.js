import { api, esc, header, toast, busy, setupNote, ARROW, $ } from '../core.js';

const KEYS = [
  ['anthropic', 'Claude (Anthropic API key)', 'Writes websites, posts, Reel scripts and replies. Best quality.', 'https://console.anthropic.com/settings/keys', 'sk-ant-…'],
  ['zernio', 'Zernio (Brass Awning workspace)', 'Posts and schedules to @brassawning on Instagram and to LinkedIn. Use a key from the Zernio account that has Brass Awning connected.', 'https://zernio.com/dashboard/api-keys', 'sk_…'],
  ['github', 'GitHub token', 'Creates repos for the sites you build and starts video renders. Fine-grained token with Contents, Administration, Pages and Actions set to Read and write.', 'https://github.com/settings/personal-access-tokens/new', 'github_pat_…'],
  ['resend', 'Resend (full access key)', 'Reads and sends your email. Already set for your other dashboard; only change it if mail stops working.', 'https://resend.com/api-keys', 're_…'],
  ['gemini', 'Google Gemini (backup AI)', 'Used when no Claude key is set. Free tier.', 'https://aistudio.google.com/apikey', 'AIza…'],
];

export async function render(v) {
  v.innerHTML = header('Settings', 'Connect your accounts. Keys are stored on the server and never shown again.') + `<div class="grid" id="keys"><div class="empty"><span class="spin"></span></div></div>
    <div class="card" style="margin-top:18px"><h2>Connected social accounts</h2><div id="accs" class="list"><div class="empty"><span class="spin"></span></div></div></div>
    <div class="card" style="margin-top:18px"><h2>Website visit tracker</h2><p class="small muted" style="margin:0">Already on brassawning.com. To count visits on another site you own, paste this before <code>&lt;/body&gt;</code> and add the site's address to the tracker's allowed list.</p>
      <div class="code" style="margin-top:10px">&lt;script async src="https://dashboard.brassawning.com/t.js"&gt;&lt;/script&gt;</div></div>`;
  let st;
  try { st = (await api('keys', 'status')).keys; } catch (e) { $('#keys').innerHTML = setupNote(e); return; }
  $('#keys').innerHTML = KEYS.map(([k, name, what, link, ph]) => {
    const s = st[k] ?? {};
    return `<div class="card"><div class="row"><h2 style="margin:0">${esc(name)}</h2>${s.set ? `<span class="chip ok">Connected${s.hint ? ' ' + esc(s.hint) : s.source === 'project' ? ' (project secret)' : ''}</span>` : '<span class="chip warn">Not connected</span>'}</div>
      <p class="small muted" style="margin:8px 0 12px">${esc(what)} <a href="${link}" target="_blank" rel="noopener">Get a key</a></p>
      <form class="row" data-k="${k}"><input class="in" type="password" autocomplete="off" spellcheck="false" placeholder="${esc(ph)}" aria-label="${esc(name)}" style="flex:1;min-width:220px">
      <button class="btn">Save ${ARROW}</button>${s.source === 'settings' ? '<button type="button" class="btn ghost sm" data-del>Remove</button>' : ''}</form></div>`;
  }).join('');
  $('#keys').querySelectorAll('form').forEach((f) => {
    f.onsubmit = async (e) => {
      e.preventDefault(); const b = f.querySelector('button'); const value = f.querySelector('input').value.trim();
      if (!value) return toast('Paste the key first.', true);
      busy(b, true);
      try { await api('keys', 'set', { name: f.dataset.k, value }); toast('Saved.'); render(v); } catch (err) { busy(b, false); toast(err.message, true); }
    };
    const del = f.querySelector('[data-del]'); if (del) del.onclick = async () => { if (!confirm('Remove this key?')) return; await api('keys', 'delete', { name: f.dataset.k }); toast('Removed.'); render(v); };
  });
  api('social', 'accounts').then(({ accounts }) => {
    $('#accs').innerHTML = accounts.map((a) => `<div class="item"><span class="chip navy">${esc(a.platform)}</span><div class="grow"><div class="t">${esc(a.name || a.username)}</div><div class="s">@${esc(a.username ?? '')}</div></div></div>`).join('') || '<div class="empty">No accounts in this Zernio workspace.</div>';
  }).catch((e) => { $('#accs').innerHTML = setupNote(e); });
}
