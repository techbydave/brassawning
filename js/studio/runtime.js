// Browser code that ships inside each page. Written as plain functions here and turned into text, so it can be read
// and checked like any other code. It must not use anything from outside its own body.
function runtime() {
  const R = document.documentElement, q = (s, e = document) => [...e.querySelectorAll(s)], cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  q('form').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault(); const o = f.querySelector('output'), to = f.dataset.to;
    for (const i of f.elements) if (i.required && !i.value.trim()) { o.textContent = 'Please fill in your ' + i.name + '.'; i.focus(); return; }
    if (!to) { o.textContent = 'This form needs an email address before it can send.'; return; }
    const b = [...f.elements].filter((i) => i.name).map((i) => i.name + ': ' + i.value).join('\n');
    location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Website message') + '&body=' + encodeURIComponent(b); o.textContent = 'Your email app should open now. If not, write to ' + to + '.';
  }));
  q('[data-fx=panels]').forEach((g) => { const on = (e) => { const p = e.target.closest('.pan'); if (p) q('.pan', g).forEach((x) => x.classList.toggle('on', x === p)); }; g.addEventListener('pointerover', on); g.addEventListener('focusin', on); g.addEventListener('click', on); });
  const hd = document.querySelector('.hd'), ov = hd.classList.contains('ov'), h0 = document.querySelector('.hero'); let sy = scrollY;
  const head = () => { const y = scrollY, past = y > (h0 ? (/cinema|mask|tunnel/.test(h0.className) ? innerHeight * 0.08 : h0.offsetHeight * 0.8) : 40); hd.classList.toggle('so', past); hd.classList.toggle('up', y > sy + 4 && past); if (y < sy - 4) hd.classList.remove('up'); sy = y; };
  addEventListener('scroll', head, { passive: true }); head();
  if (!R.classList.contains('m')) return;
  const F = R.classList.contains('f'), io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  q('[data-in]').forEach((e) => io.observe(e));
  const it = q('[data-p]').map((el) => ({ el, k: el.dataset.p, v: null })); let H = innerHeight;
  function size() {
    H = innerHeight;
    q('.rail').forEach((s) => { const t = s.querySelector('.track'); s.removeAttribute('data-on'); if (!F || innerWidth < 901) return; s.setAttribute('data-on', ''); const x = t.scrollWidth - innerWidth; if (x < 80) { s.removeAttribute('data-on'); return; } s.style.setProperty('--x', x + 'px'); s.style.setProperty('--h', x + H + 'px'); });
  }
  function goal(o) {
    const r = o.el.getBoundingClientRect(); if (o.k !== 'cover' && (r.bottom < -H || r.top > H * 2)) return o.v;
    switch (o.k) {
      case 'pin': return cl(-r.top / Math.max(1, r.height - H)); case 'leave': return cl(-r.top / Math.max(1, r.height)); case 'read': return cl((H * 0.8 - r.top) / (r.height + H * 0.3));
      case 'enter': return cl((H - r.top) / (H * 0.7)); case 'line': return cl((H * 0.6 - r.top) / r.height); case 'end': return cl(1 - (R.scrollHeight - H - scrollY) / (H * 0.5));
      case 'cover': { const n = o.el.nextElementSibling; return n ? cl(1 - (n.getBoundingClientRect().top - r.top) / Math.max(1, r.height)) : 0; }
      default: return cl((H - r.top) / (H + r.height));
    }
  }
  // ---- liquid light: four palette colours folded through moving noise ----
  function liquid(c) {
    const g = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!g) return null;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = 'precision highp float;uniform vec2 s,m;uniform float t,y,L;uniform vec3 c0,c1,c2,c3;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float b(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n(p);p=mat2(1.5,1.1,-1.1,1.5)*p;a*=.42;}return clamp((v/.79-.5)*1.75+.5,0.,1.);}void main(){vec2 u=gl_FragCoord.xy/s,p=(gl_FragCoord.xy-.5*s)/s.y;p.x*=.8;p+=m*.12;float a=t*.05;vec2 w=vec2(b(p*.9+a),b(p*.9+vec2(5.2,1.3)-a*.8));vec2 z=vec2(b(p*.8+2.4*w+vec2(1.7,9.2)+a*.6),b(p*.8+2.4*w+vec2(8.3,2.8)-a*.5));float f=b(p*.7+2.2*z+y*.5);float r=pow(.5+.5*sin(f*15.+z.x*5.),2.5);vec3 k=mix(c0,c3,smoothstep(.3,.8,z.y)*.9);k=mix(k,c1,smoothstep(.5,.86,f));k=mix(k,c2,smoothstep(.56,.92,z.x)*.95);float e=smoothstep(0.,1.,r);k+=(c3-k)*e*.14;k*=1.-.16*(1.-e)*smoothstep(.3,.7,f);k=mix(k,c0,smoothstep(.75,.05,distance(u,vec2(.2,.62)))*L);k+=(h(gl_FragCoord.xy+fract(t))-.5)*.03;gl_FragColor=vec4(k,1.);}';
    const sh = (k, x) => { const o = g.createShader(k); g.shaderSource(o, x); g.compileShader(o); return o; }, P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, vs)); g.attachShader(P, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(P, 'p'), 2, g.FLOAT, false, 0, 0);
    const U = (k) => g.getUniformLocation(P, k), u = { s: U('s'), m: U('m'), t: U('t'), y: U('y') }; g.uniform1f(U('L'), c.dataset.l === '1' ? 0.86 : 0.5); c.dataset.c.split(',').forEach((x, i) => { const v = parseInt(x.slice(1), 16); g.uniform3f(U('c' + i), (v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255); });
    return (t, p) => { const w = Math.round(c.clientWidth * 0.6), h = Math.round(c.clientHeight * 0.6); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; g.viewport(0, 0, w, h); } g.uniform2f(u.s, w, h); g.uniform2f(u.m, mx, my); g.uniform1f(u.t, t / 1000 + 20); g.uniform1f(u.y, p); g.drawArrays(g.TRIANGLES, 0, 3); };
  }
  // ---- particles: a woven tube of points that opens out as you scroll ----
  function particles(c) {
    const g = c.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false }); if (!g) return null; const N = innerWidth < 800 ? 16000 : 42000, a = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { a[i * 4] = Math.random() * 6.2832; a[i * 4 + 1] = Math.random() * 6.2832; a[i * 4 + 2] = Math.random(); a[i * 4 + 3] = Math.random(); }
    const vs = 'attribute vec4 a;uniform float t,p,r;uniform vec2 m;varying float v,k;void main(){float u=a.x,w=floor(a.y*5.1)/5.1+a.z*.05,b=w+u*3.+t*.16;float R=1.5+.34*sin(u*3.+t*.2)+p*1.6,q=.5+.13*sin(u*5.-t*.4)+(a.w-.5)*.05+p*a.w*1.8;vec3 o=vec3((R+q*cos(b))*cos(u),q*sin(b)*1.15+.24*sin(u*2.+t*.3),(R+q*cos(b))*sin(u));float x=-.55+m.y*.25,y=t*.09+m.x*.4;o.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*o.xz;o.yz=mat2(cos(x),-sin(x),sin(x),cos(x))*o.yz;float z=o.z+5.2;gl_Position=vec4((o.x+(r>1.?1.05:0.))*2.3/r,(o.y+(r>1.?.1:.2))*2.3,0.,z);gl_PointSize=(1.1+a.w*a.w*3.4)*4.6/z;v=clamp((6.6-z)/3.4,.08,1.)*(1.-p*.75);k=step(.965,a.z);}';
    const fs = 'precision mediump float;varying float v,k;uniform vec3 c0,c1;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c0,c1,k),smoothstep(.5,.12,d)*v);}';
    const sh = (k, x) => { const o = g.createShader(k); g.shaderSource(o, x); g.compileShader(o); return o; }, P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, vs)); g.attachShader(P, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); const L = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(L); g.vertexAttribPointer(L, 4, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA);
    const U = (k) => g.getUniformLocation(P, k), u = { t: U('t'), p: U('p'), r: U('r'), m: U('m') }; c.dataset.c.split(',').forEach((x, i) => { const v = parseInt(x.slice(1), 16); g.uniform3f(U('c' + i), (v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255); });
    return (t, p) => { const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; g.viewport(0, 0, w, h); } g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform1f(u.t, t / 1000); g.uniform1f(u.p, p); g.uniform1f(u.r, w / h); g.uniform2f(u.m, mx, my); g.drawArrays(g.POINTS, 0, N); };
  }
  // one-line headlines are measured once the real font is in, and shrunk if they would touch the edges
  const fitOne = () => q('.depth h1,.depth .fwd,.mask h1,.ft .big,.glow .gw,.doors .dw').forEach((h) => { h.style.fontSize = ''; const g = document.createRange(); g.selectNodeContents(h); const w = g.getBoundingClientRect().width / (h.getBoundingClientRect().width / h.offsetWidth || 1), m = innerWidth * (h.closest('.mask') ? 0.93 : 0.955); if (w > m) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * m / w + 'px'; });
  let mx = 0, my = 0, tx = 0, ty = 0, px = -999, py = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / H - 0.5; px = e.clientX; py = e.clientY; }, { passive: true });
  const cv = q('canvas[data-fx]').map((el) => ({ el, draw: undefined, n: 0 })), floats = q('[data-fx=float]'), spots = q('[data-fx=spot]').map((el) => ({ el, x: 0.72, y: 0.42, hot: 0 })), rings = q('[data-fx=ring]').map((el) => ({ el, a: 14 })), tk = q('.tick>div').map((el) => ({ el, x: 0, w: 0 }));
  spots.forEach((o) => { o.el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') o.hot = 1; }); o.el.addEventListener('pointerleave', () => { o.hot = 0; }); });
  // list rows show their picture beside the pointer
  let pk = null, kx = 0, ky = 0; if (matchMedia('(hover:hover) and (pointer:fine)').matches) q('[data-fx=peek]').forEach((g) => { g.addEventListener('pointerover', (e) => { const n = e.target.closest('li')?.querySelector('.pk') || null; if (n === pk) return; if (pk) { pk.style.opacity = 0; pk.style.visibility = 'hidden'; } else { kx = px; ky = py; } pk = n; if (pk) { pk.style.visibility = 'visible'; pk.style.opacity = 1; } }); g.addEventListener('pointerleave', () => { if (pk) { pk.style.opacity = 0; pk.style.visibility = 'hidden'; } pk = null; }); });
  let y0 = scrollY, vel = 0, last = 0;
  function frame(t) {
    const dt = Math.min(50, t - last || 16); last = t; vel += (scrollY - y0 - vel) * 0.12; y0 = scrollY; mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    for (const o of it) {
      const g = goal(o); if (g == null) continue; const n = o.v == null ? g : o.v + (g - o.v) * (1 - Math.pow(0.0009, (dt / 1000) * 1.5)), v = Math.abs(g - n) < 0.0005 ? g : n;
      if (v !== o.v) { o.v = v; o.el.style.setProperty(o.k === 'enter' ? '--q' : '--p', v.toFixed(4)); }
      if (o.k === 'enter') { const r = o.el.getBoundingClientRect(); if (r.bottom > -50 && r.top < H + 50) o.el.style.setProperty('--p', cl((H - r.top) / (H + r.height)).toFixed(4)); }
    }
    for (const o of cv) { const r = o.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || o.draw === null) continue; if (o.draw === undefined) { try { o.draw = (o.el.dataset.fx === 'liquid' ? liquid : particles)(o.el); } catch (e) { o.draw = null; } if (!o.draw) continue; } o.draw(t, cl(-r.top / r.height)); if (!o.n++) o.el.classList.add('go'); }
    for (const f of floats) { f.style.setProperty('--mx', (mx * 2).toFixed(4)); f.style.setProperty('--my', (my * 2).toFixed(4)); }
    // the second photo shows inside a circle that follows the pointer, or wanders by itself
    for (const o of spots) { const r = o.el.getBoundingClientRect(); if (r.bottom < 0) continue; const gx = o.hot ? (px - r.left) / r.width : 0.56 + 0.27 * Math.cos(t / 2100), gy = o.hot ? (py - r.top) / r.height : 0.43 + 0.17 * Math.sin(t / 1500); o.x += (gx - o.x) * 0.09; o.y += (gy - o.y) * 0.09; o.el.style.setProperty('--sx', (o.x * 100).toFixed(2) + '%'); o.el.style.setProperty('--sy', (o.y * 100).toFixed(2) + '%'); }
    for (const o of rings) { const r = o.el.getBoundingClientRect(); if (r.bottom < -300 || r.top > H + 300) continue; o.a -= dt * 0.011 + vel * 0.16 + mx * 0.22; o.el.style.setProperty('--a', o.a.toFixed(2) + 'deg'); }
    for (const o of tk) { const r = o.el.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) continue; o.w = o.w || o.el.firstElementChild.offsetWidth; o.x = (o.x - (dt * 0.06 + vel * 0.8)) % o.w; if (o.x > 0) o.x -= o.w; o.el.style.transform = 'translate3d(' + o.x + 'px,0,0)'; }
    if (pk) { kx += (px - kx) * 0.13; ky += (py - ky) * 0.13; const w = pk.offsetWidth, h = pk.offsetHeight; pk.style.transform = 'translate(' + Math.min(innerWidth - w - 12, kx + 26) + 'px,' + Math.max(12, Math.min(H - h - 12, ky - h / 2)) + 'px) rotate(' + ((px - kx) * 0.04).toFixed(2) + 'deg)'; }
    requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', () => { fitOne(); size(); }); addEventListener('load', size); if (document.fonts) document.fonts.ready.then(() => { fitOne(); size(); tk.forEach((o) => { o.w = 0; }); }); requestAnimationFrame(frame);
}
// Only inside the dashboard's editor: click words to change them, click a picture to replace it.
function editor() {
  const send = (m) => parent.postMessage({ ba: 1, ...m }, '*'), st = document.createElement('style');
  st.textContent = '[data-e]{cursor:text}[data-e]:hover{outline:2px dashed currentColor;outline-offset:4px}[data-e]:focus{outline:3px solid #2563eb;outline-offset:4px}[data-m]{cursor:pointer}[data-m]:hover::before{content:"Change picture";position:absolute;left:14px;top:90px;background:#fff;color:#000;font:600 14px system-ui;padding:10px 14px;border-radius:10px;z-index:9}.pk[data-m]{position:static;visibility:visible;opacity:1;width:90px;grid-column:1/-1;pointer-events:auto}.pans .pan .tx>div{grid-template-rows:1fr auto;opacity:1}.hd{position:static}';
  document.head.append(st);
  document.querySelectorAll('[data-e]').forEach((e) => { e.contentEditable = 'plaintext-only'; if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.addEventListener('keydown', (k) => { if (k.key === 'Enter') { k.preventDefault(); e.blur(); } }); let was = e.textContent; e.addEventListener('blur', () => { const v = e.textContent.trim(); if (v && v !== was) { was = v; send({ t: 'text', path: e.dataset.e, value: v }); } else if (!v) e.textContent = was; }); });
  document.addEventListener('click', (e) => { if (e.target.closest('a,button,summary')) e.preventDefault(); const text = e.target.closest('[data-e]'); let m = e.target.closest('[data-m]'); if (!m && !text) m = e.target.closest('.pan,.card,.cell,.hero,.scene')?.querySelector('[data-m]'); if (m && !text) send({ t: 'pic', path: m.dataset.m }); const s = e.target.closest('[data-s]'); if (s) send({ t: 'sel', id: s.dataset.s }); }, true);
  document.querySelectorAll('details').forEach((d) => { d.open = true; });
}
export const RUNTIME = `(${runtime.toString()})();`;
export const EDITOR = `(${editor.toString()})();`;
