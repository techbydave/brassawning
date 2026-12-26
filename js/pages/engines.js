import { sb, api, esc, header, toast, busy, ago, setupNote, ARROW, $ } from '../core.js?v=41';

const SUGGESTED = [
  ['Remotion (React videos)', 'remotion-dev/template-helloworld', 'npx remotion render HelloWorld "$OUT_DIR/video.mp4" --props="$SPEC_FILE"', 'Make videos with React components. Fork the template, build your own composition, then point this engine at your fork.'],
  ['Revideo (code-driven video)', 'redotvideo/examples', 'echo "Set up a project, then run its render script with $SPEC_FILE"', 'Motion Canvas fork built for rendering from code and data.'],
  ['Editly (slideshow videos)', 'mifi/editly', 'npm i -g editly && editly "$SPEC_FILE" --out "$OUT_DIR/video.mp4"', 'JSON-described videos with titles, images and transitions.'],
];

export async function render(v) {
  v.innerHTML = header('<em>Engines.</em>', 'GitHub repos that make your videos. Each render installs the engine on a fresh GitHub machine and runs its command.') + `
  <div class="grid g2" style="align-items:start">
    <div class="card"><h2>Your engines</h2><div class="list" id="list"><div class="empty"><span class="spin"></span></div></div></div>
    <div class="card"><h2>Add an engine from GitHub</h2><form class="grid" id="ef">
      <div class="field"><label for="e-repo">Repo</label><div class="row"><input class="in" id="e-repo" placeholder="github.com/owner/name" style="flex:1" required><button type="button" class="btn ghost sm" id="check">Check</button></div><span class="hint" id="e-info">Paste a repo link or owner/name. Check fills in the rest for you.</span></div>
      <div class="field"><label for="e-name">Name</label><input class="in" id="e-name"></div>
      <div class="field"><label for="e-cmd">Command</label><textarea class="in" id="e-cmd" style="min-height:80px;font-family:ui-monospace,monospace;font-size:13px" placeholder='npx remotion render Main "$OUT_DIR/video.mp4" --props="$SPEC_FILE"'></textarea>
        <div class="sw-row" id="e-opts" hidden></div><span class="hint">Runs inside the repo after npm or pip install. $SPEC_FILE is the AI-written spec (JSON); save the finished .mp4 into $OUT_DIR.</span></div>
      <div class="field"><label for="e-notes">Notes</label><input class="in" id="e-notes"></div>
      <button class="btn">Add engine ${ARROW}</button></form>
      <h2 style="margin-top:24px">Ideas to try</h2><div class="list">${SUGGESTED.map((s, i) => `<div class="item"><div class="grow"><div class="t">${esc(s[0])}</div><div class="s">${esc(s[3])}</div></div><button class="btn ghost sm" data-s="${i}">Use</button></div>`).join('')}</div></div>
  </div>
  <div class="card" style="margin-top:18px"><h2>Recent renders <a class="btn ghost sm act" href="https://github.com/techbydave/brassawning/actions/workflows/render.yml" target="_blank" rel="noopener">Open on GitHub</a></h2><div class="list" id="runs"><div class="empty"><span class="spin"></span></div></div></div>`;
  load();
  // Check reads the repo (package.json, Remotion compositions, README, render scripts) and fills the form.
  let filled = {}, lastRepo = '';
  const setIf = (id, val) => { const el = $(id); if (val && (!el.value.trim() || el.value === filled[id])) { el.value = val; filled[id] = val; } };
  const check = async () => {
    const btn = $('#check'), repo = $('#e-repo').value.trim();
    if (!repo || btn.disabled) return;
    lastRepo = repo; busy(btn, true);
    $('#e-info').innerHTML = '<span class="spin"></span> Reading the repo and working out how to render with it. This can take up to a minute.';
    try {
      const r = await api('github', 'repo', { repo });
      const s = r.suggested ?? {};
      $('#e-repo').value = r.name; lastRepo = r.name;
      setIf('#e-name', s.name); setIf('#e-cmd', s.command); setIf('#e-notes', s.notes);
      const opts = s.options ?? [];
      $('#e-opts').hidden = opts.length < 2;
      $('#e-opts').innerHTML = opts.length < 2 ? '' : `<span class="hint" style="margin:0">Videos in this repo:</span>` + opts.map((o) => `<button type="button" class="btn ghost sm" data-o="${esc(o)}">${esc(o)}</button>`).join('');
      $('#e-opts').querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { const c = $('#e-cmd'); c.value = c.value.replace(/(remotion render )(\S+)/, `$1${b.dataset.o}`); filled['#e-cmd'] = c.value; });
      $('#e-info').innerHTML = `<b>${esc(r.name)}</b> · ${esc(r.language ?? '')} · ★ ${r.stars}<br>${s.how ? `<span class="${s.sure ? '' : 'warnt'}">${esc(s.how)}</span>` : esc(r.description ?? '')}${s.command && !s.sure ? '<br>Check the command before your first render.' : ''}`;
    } catch (err) { $('#e-info').textContent = err.message; }
    busy(btn, false);
  };
  $('#check').onclick = check;
  $('#e-repo').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
  $('#e-repo').addEventListener('change', () => { if ($('#e-repo').value.trim() !== lastRepo && /[\w.-]+\/[\w.-]+/.test($('#e-repo').value)) check(); });
  $('#e-repo').addEventListener('paste', () => setTimeout(() => { if (/[\w.-]+\/[\w.-]+/.test($('#e-repo').value)) check(); }, 50));
  document.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { const s = SUGGESTED[+b.dataset.s]; $('#e-name').value = s[0]; $('#e-repo').value = s[1]; $('#e-cmd').value = s[2]; $('#e-notes').value = s[3]; filled = { '#e-name': s[0], '#e-cmd': s[2], '#e-notes': s[3] }; lastRepo = s[1]; $('#e-repo').focus(); });
  $('#ef').onsubmit = async (e) => {
    e.preventDefault();
    const row = { name: $('#e-name').value.trim(), repo: $('#e-repo').value.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$|\/$/g, ''), command: $('#e-cmd').value.trim(), notes: $('#e-notes').value.trim() || null, kind: 'video' };
    if (!/^[\w.-]+\/[\w.-]+$/.test(row.repo)) return toast('Paste a GitHub repo link or owner/name first.', true);
    if (!row.command || !row.name) { await check(); return toast($('#e-cmd').value.trim() ? 'Filled in from the repo. Look it over, then press Add engine.' : 'Couldn\'t work out the command. Add it from the repo\'s README.', !$('#e-cmd').value.trim()); }
    const { data: have } = await sb.from('ba_engines').select('id').eq('repo', row.repo).eq('command', row.command); if (have?.length) return toast('That engine is already in your list.', true);
    const { error } = await sb.from('ba_engines').insert(row); if (error) return toast(error.message, true);
    toast('Engine added. Pick it in Studio > Reel.'); render(v);
  };
  api('github', 'runs').then(({ runs }) => {
    $('#runs').innerHTML = runs.map((r) => `<a class="item clickable" href="${esc(r.url)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="grow"><div class="t">${esc(r.name)}</div><div class="s">${ago(r.created)}</div></div><span class="chip ${r.conclusion === 'success' ? 'ok' : r.conclusion === 'failure' ? 'bad' : ''}">${esc(r.conclusion ?? r.status)}</span></a>`).join('') || '<div class="empty">No renders yet.</div>';
  }).catch((e) => { $('#runs').innerHTML = setupNote(e); });
}
async function load() {
  const { data } = await sb.from('ba_engines').select('*').order('created_at');
  $('#list').innerHTML = (data ?? []).map((x) => `<div class="item"><div class="grow"><div class="t">${esc(x.name)}</div><div class="s">${esc(x.repo)} · <code>${esc(x.command.slice(0, 60))}</code></div></div>${x.command === 'builtin' ? '<span class="chip navy">built in</span>' : `<button class="btn danger sm" data-del="${x.id}">Remove</button>`}</div>`).join('');
  $('#list').onclick = async (e) => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    const commit = async () => { await sb.from('ba_engines').delete().eq('id', b.dataset.del); load(); };
    if (window.MI) return window.MI.undo({ el: b.closest('.item, .card, tr, li') || null, label: 'Engine removed', commit });
    if (!confirm('Remove this engine?')) return; await commit(); toast('Removed.');
  };
}
