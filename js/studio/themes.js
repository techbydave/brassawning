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
  glaze: T('Pink glaze', '#ff9ec6', '#3b0d1c', '#1b4fd6', '#8fcbf5', ['#ff9ec6', '#8fcbf5', '#ffd84f', '#ff5a8f'], 28, 800, 1, '-.045em', 'Baloo 2', 'Figtree', 'family=Baloo+2:wght@700;800&family=Figtree:wght@400;500;600', { cw: 0.55, lh: 0.86 }),
  pulp: T('Pulp', '#ff6426', '#2b0903', '#2b0903', '#d3e64a', ['#ff6426', '#ffb21f', '#e01f3d', '#d3e64a'], 24, 400, 0.84, '-.035em', 'Bowlby One', 'Outfit', 'family=Bowlby+One&family=Outfit:wght@400;500;600', { cw: 0.82, lh: 0.92 }),
  navy: T('Barber blue', '#0d2c58', '#fff3e4', '#ff8038', '#08204a', ['#0d2c58', '#ff8038', '#2f6fc0', '#071a3a'], 4, 800, 1.18, '-.02em', 'Big Shoulders Display', 'Barlow', 'family=Big+Shoulders+Display:wght@700;800&family=Barlow:wght@400;500;600', { cw: 0.5, up: 1, lh: 0.86 }),
  emerald: T('Emerald', '#050f0c', '#f1ead7', '#e0b25c', '#0c1d18', ['#050f0c', '#0f5a43', '#e0b25c', '#0a2f3a'], 2, 400, 1.16, '-.035em', 'Cormorant', 'Karla', 'family=Cormorant:wght@400;500&family=Karla:wght@400;500;600', { serif: 1, cw: 0.47 }),
  darkroom: T('Darkroom', '#0b0a0a', '#f3efe9', '#ff4a2e', '#1a1817', ['#0b0a0a', '#7d1d10', '#ff4a2e', '#2a2523'], 3, 400, 1.12, '-.035em', 'Instrument Serif', 'Instrument Sans', 'family=Instrument+Serif&family=Instrument+Sans:wght@400;500;600', { serif: 1, cw: 0.46, lh: 0.9 }),
  blush: T('Salon blush', '#ecd2cb', '#2c1010', '#8f1f35', '#2c1010', ['#ecd2cb', '#c8586a', '#ffb48c', '#fff0ea'], 20, 600, 0.76, '-.06em', 'Unbounded', 'Figtree', 'family=Unbounded:wght@500;600&family=Figtree:wght@400;500;600', { cw: 0.74, lh: 0.96 }),
  alpine: T('Alpine', '#f3f6f6', '#14282c', '#d4481a', '#14282c', ['#14282c', '#3f7a80', '#f2b18a', '#a9c7c9'], 6, 400, 0.88, '-.05em', 'Archivo Black', 'Archivo', 'family=Archivo+Black&family=Archivo:wght@400;500;600', { cw: 0.7, lh: 0.9 }),
  site: T('Hard hat', '#eeeeea', '#151515', '#ff6a13', '#151515', ['#151515', '#ff6a13', '#4b5a66', '#ffc08a'], 6, 700, 0.94, '-.055em', 'Archivo', 'Archivo', 'family=Archivo:wght@400;500;600;700', { cw: 0.56, lh: 0.9 }),
  gallery: T('White gallery', '#f1f1ef', '#0b0b0b', '#2c2cf0', '#0b0b0b', ['#f1f1ef', '#2c2cf0', '#ff5d2e', '#b9b9ff'], 0, 700, 1.02, '-.06em', 'Familjen Grotesk', 'Familjen Grotesk', 'family=Familjen+Grotesk:wght@400;500;600;700', { cw: 0.52, lh: 0.88 }),
};

// Type can also be chosen apart from the colours. Every theme's own type is available by the theme's name, plus these.
const MORE = {
  caprasimo: { label: 'Caprasimo', fd: '"Caprasimo",Georgia,serif', fb: '"Figtree",system-ui,sans-serif', dw: 400, k: 0.9, ls: '-.035em', cw: 0.63, fonts: 'family=Caprasimo&family=Figtree:wght@400;500;600', lh: 0.92 },
  fredoka: { label: 'Fredoka', fd: '"Fredoka",system-ui,sans-serif', fb: '"Figtree",system-ui,sans-serif', dw: 600, k: 0.98, ls: '-.04em', cw: 0.54, fonts: 'family=Fredoka:wght@600&family=Figtree:wght@400;500;600', lh: 0.9 },
  slab: { label: 'Alfa Slab One', fd: '"Alfa Slab One",Georgia,serif', fb: '"Figtree",system-ui,sans-serif', dw: 400, k: 0.84, ls: '-.03em', cw: 0.66, fonts: 'family=Alfa+Slab+One&family=Figtree:wght@400;500;600', lh: 0.94 },
  cinzel: { label: 'Cinzel', fd: '"Cinzel",Georgia,serif', fb: '"Karla",system-ui,sans-serif', dw: 500, k: 0.84, ls: '-.04em', cw: 0.64, fonts: 'family=Cinzel:wght@500&family=Karla:wght@400;500;600', lh: 0.98 },
  manrope: { label: 'Manrope', fd: '"Manrope",system-ui,sans-serif', fb: '"Manrope",system-ui,sans-serif', dw: 700, k: 0.92, ls: '-.06em', cw: 0.53, fonts: 'family=Manrope:wght@400;500;600;700', lh: 0.94 },
  krona: { label: 'Krona One', fd: '"Krona One",system-ui,sans-serif', fb: '"Outfit",system-ui,sans-serif', dw: 400, k: 0.68, ls: '-.06em', cw: 0.74, fonts: 'family=Krona+One&family=Outfit:wght@400;500;600', lh: 1 },
  tenor: { label: 'Tenor Sans', fd: '"Tenor Sans",system-ui,sans-serif', fb: '"Karla",system-ui,sans-serif', dw: 400, k: 0.96, ls: '-.045em', cw: 0.62, fonts: 'family=Tenor+Sans&family=Karla:wght@400;500;600', lh: 0.96 },
  abril: { label: 'Abril Fatface', fd: '"Abril Fatface",Georgia,serif', fb: '"Figtree",system-ui,sans-serif', dw: 400, k: 1, ls: '-.03em', cw: 0.58, fonts: 'family=Abril+Fatface&family=Figtree:wght@400;500;600', lh: 0.92 },
  bebas: { label: 'Bebas Neue', fd: '"Bebas Neue",system-ui,sans-serif', fb: '"Barlow",system-ui,sans-serif', dw: 400, k: 1.34, ls: '-.01em', cw: 0.4, fonts: 'family=Bebas+Neue&family=Barlow:wght@400;500;600', up: 1, lh: 0.84 },
  dmserif: { label: 'DM Serif Display', fd: '"DM Serif Display",Georgia,serif', fb: '"Figtree",system-ui,sans-serif', dw: 400, k: 1.02, ls: '-.035em', cw: 0.52, fonts: 'family=DM+Serif+Display&family=Figtree:wght@400;500;600', lh: 0.92 },
  righteous: { label: 'Righteous', fd: '"Righteous",system-ui,sans-serif', fb: '"Outfit",system-ui,sans-serif', dw: 400, k: 0.94, ls: '-.03em', cw: 0.55, fonts: 'family=Righteous&family=Outfit:wght@400;500;600', lh: 0.94 },
  space: { label: 'Space Grotesk', fd: '"Space Grotesk",system-ui,sans-serif', fb: '"Space Grotesk",system-ui,sans-serif', dw: 600, k: 0.92, ls: '-.06em', cw: 0.52, fonts: 'family=Space+Grotesk:wght@400;500;600', lh: 0.94 },
  rubik: { label: 'Rubik', fd: '"Rubik",system-ui,sans-serif', fb: '"Rubik",system-ui,sans-serif', dw: 800, k: 0.88, ls: '-.05em', cw: 0.58, fonts: 'family=Rubik:wght@400;500;600;800', lh: 0.92 },
  fraunces: { label: 'Fraunces', fd: '"Fraunces",Georgia,serif', fb: '"Figtree",system-ui,sans-serif', dw: 500, k: 0.96, ls: '-.045em', cw: 0.56, fonts: 'family=Fraunces:opsz,wght@9..144,400..600&family=Figtree:wght@400;500;600', lh: 0.94 },
  jakarta: { label: 'Plus Jakarta Sans', fd: '"Plus Jakarta Sans",system-ui,sans-serif', fb: '"Plus Jakarta Sans",system-ui,sans-serif', dw: 700, k: 0.9, ls: '-.055em', cw: 0.56, fonts: 'family=Plus+Jakarta+Sans:wght@400;500;600;700', lh: 0.94 },
  outfit: { label: 'Outfit', fd: '"Outfit",system-ui,sans-serif', fb: '"Outfit",system-ui,sans-serif', dw: 600, k: 0.94, ls: '-.05em', cw: 0.53, fonts: 'family=Outfit:wght@400;500;600', lh: 0.94 },
  playfair: { label: 'Playfair Display', fd: '"Playfair Display",Georgia,serif', fb: '"Karla",system-ui,sans-serif', dw: 500, k: 0.98, ls: '-.04em', cw: 0.56, fonts: 'family=Playfair+Display:wght@500&family=Karla:wght@400;500;600', lh: 0.96 },
};
const typeOf = ({ fd, fb, dw, k, ls, cw, fonts, up, lh }) => ({ label: fd.split('"')[1], fd, fb, dw, k, ls, cw, fonts, up, lh });
export const FONTS = { ...Object.fromEntries(Object.entries(THEMES).map(([n, t]) => [n, typeOf(t)])), ...Object.fromEntries(Object.entries(MORE).map(([n, t]) => [n, typeOf(t)])) };
