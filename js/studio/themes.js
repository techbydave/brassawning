// Colour and type, one per template. bg/ink page, ac the one loud colour, pn/pi the second surface and its text,
// glow: four colours for the liquid-light hero. k scales headlines per typeface.
const s = 'system-ui,sans-serif', f = 'Georgia,serif';
const T = (label, bg, ink, ac, pn, glow, r, dw, k, ls, face, body, fonts, x = {}) => ({ label, bg, ink, ac, pn, glow, r, dw, k, ls, fd: `"${face}",${x.serif ? f : s}`, fb: `"${body}",${s}`, fonts, ...x });
export const THEMES = {
  signal: T('Signal red', '#c22a17', '#fff3ec', '#140807', '#140807', ['#c22a17', '#ff6a3a', '#5a0c06', '#ffb38a'], 6, 800, 0.98, '-.045em', 'Syne', 'Inter', 'family=Syne:wght@600;700;800&family=Inter:wght@400;500;600', { cw: 0.98 }),
  iron: T('Raw iron', '#d3d3cf', '#0c0c0b', '#c4210b', '#0c0c0b', ['#d3d3cf', '#c4210b', '#0c0c0b', '#8b8b86'], 0, 400, 1.26, '-.015em', 'Anton', 'Inter', 'family=Anton&family=Inter:wght@400;500;600', { cw: 0.47, up: 1, lh: 0.9 }),
  butter: T('Butter and green', '#f2c037', '#0f2c1c', '#0f2c1c', '#0f2c1c', ['#f2c037', '#ff8f3a', '#0f2c1c', '#fff0b8'], 28, 800, 0.98, '-.045em', 'Gabarito', 'Figtree', 'family=Gabarito:wght@600;700;800&family=Figtree:wght@400;500;600', { cw: 0.56 }),
  velvet: T('Velvet', '#140b10', '#f4e2dc', '#f0866c', '#24131b', ['#140b10', '#7a2436', '#f0866c', '#3a2150'], 2, 400, 1.04, '-.035em', 'Bodoni Moda', 'Jost', 'family=Bodoni+Moda:opsz,wght@6..96,400..600&family=Jost:wght@400;500;600', { cw: 0.56, serif: 1 }),
  slate: T('Slate dusk', '#e6e9ea', '#10161b', '#10161b', '#10161b', ['#10161b', '#2c5a86', '#f0a45a', '#8fb3cc'], 4, 500, 0.94, '-.055em', 'Host Grotesk', 'Host Grotesk', 'family=Host+Grotesk:wght@400;500;600', { cw: 0.56 }),
  mist: T('Lake mist', '#dbe2e2', '#12211f', '#12211f', '#12211f', ['#12211f', '#54736f', '#f1cda6', '#b7c9c9'], 2, 400, 1.02, '-.03em', 'Gilda Display', 'Karla', 'family=Gilda+Display&family=Karla:wght@400;500;600', { cw: 0.54, serif: 1 }),
  daylight: T('Daylight blue', '#ffffff', '#0a1230', '#1c46f5', '#eef2ff', ['#f3f6ff', '#1c46f5', '#ff7a3c', '#a9c4ff'], 22, 600, 0.9, '-.05em', 'Onest', 'Onest', 'family=Onest:wght@400;500;600', { cw: 0.56 }),
  undertow: T('Undertow', '#07080b', '#eceff4', '#c9d3ff', '#12141b', ['#07080b', '#1c2b8f', '#ff6b3d', '#2b1254'], 14, 500, 0.92, '-.055em', 'Inter Tight', 'Inter Tight', 'family=Inter+Tight:wght@400;500;600', { cw: 0.53 }),
  afterdark: T('After dark', '#0d0610', '#ffeee2', '#ff5a2b', '#1f0d24', ['#0d0610', '#ff5a2b', '#d3146b', '#4a0d6e'], 0, 800, 0.96, '-.05em', 'Syne', 'Outfit', 'family=Syne:wght@600;700;800&family=Outfit:wght@400;500;600', { cw: 0.84 }),
  petal: T('Night garden', '#0e1812', '#f5e8ea', '#ff9db4', '#1b2a20', ['#0e1812', '#ff9db4', '#2f5a3c', '#7a2747'], 200, 400, 1.04, '-.04em', 'Newsreader', 'Instrument Sans', 'family=Newsreader:opsz,wght@6..72,300..500&family=Instrument+Sans:wght@400;500;600', { cw: 0.5, serif: 1 }),
  ember: T('Ember', '#180c06', '#ffe9cf', '#ff8a24', '#2a160c', ['#180c06', '#ff8a24', '#a82a0c', '#5a1d08'], 12, 400, 0.98, '-.03em', 'Young Serif', 'Figtree', 'family=Young+Serif&family=Figtree:wght@400;500;600', { cw: 0.58, serif: 1 }),
  gallery: T('White gallery', '#f1f1ef', '#0b0b0b', '#2c2cf0', '#0b0b0b', ['#f1f1ef', '#2c2cf0', '#ff5d2e', '#b9b9ff'], 0, 700, 1.02, '-.06em', 'Familjen Grotesk', 'Familjen Grotesk', 'family=Familjen+Grotesk:wght@400;500;600;700', { cw: 0.52, lh: 0.88 }),
};
