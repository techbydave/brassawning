// Brass Awning site kit. Five industry templates, each with its own layout, type, motion and signature moment,
// and three looks per industry (palette + type designed together). The AI only writes words and picks a look;
// everything visual lives in ./themes. Photos are only ever the owner's own. Nothing is invented.
import { normalise as norm, renderDash as dash, INDUSTRY_IDS } from './core.js?v=3';
import * as restaurant from './themes/restaurant.js?v=3';
import * as salon from './themes/salon.js?v=3';
import * as counsellor from './themes/counsellor.js?v=3';
import * as cleaning from './themes/cleaning.js?v=3';
import * as contractor from './themes/contractor.js?v=3';

const T = { restaurant, salon, counsellor, cleaning, contractor };
export const INDUSTRIES = INDUSTRY_IDS.map((id) => ({ id, ...T[id].meta, looks: T[id].looks }));
export const LOOKS = Object.fromEntries(INDUSTRY_IDS.map((id) => [id, T[id].looks]));
export const BRASS_PAGES = { restaurant: 'https://brassawning.com/websites-for-restaurants.html', salon: 'https://brassawning.com/websites-for-salons.html', counsellor: 'https://brassawning.com/websites-for-counsellors.html', cleaning: 'https://brassawning.com/websites-for-cleaning-services.html', contractor: 'https://brassawning.com/websites-for-contractors.html' };

// Brand colour: when the owner has a colour of their own, it replaces the look's accent, and spectral.js
// (paint-like Kubelka-Munk mixing) makes the tints from it so they look mixed, not washed out.
export function lookFor(d) {
  const base = LOOKS[d.industry][d.look];
  return d.brandLook ? { ...base, ...d.brandLook } : base;
}

export function normalise(d) {
  const x = { ...d };
  if (!x.industry && x.kind) x.industry = x.kind === 'service' ? 'salon' : 'restaurant'; // builds from the old kit
  return norm(x, LOOKS);
}
export function renderSite(raw) { const d = normalise(raw); return T[d.industry].render(d, lookFor(d)); }
export function renderDash(raw) { const d = normalise(raw); return dash(d, lookFor(d)); }
