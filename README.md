# Brass Awning dashboard

Private dashboard for Brass Awning at **dashboard.brassawning.com** (GitHub Pages, static).

| Page | What it does |
| --- | --- |
| Overview | Visits, calls due, unread mail, scheduled posts |
| Mail | Resend inboxes (info@brassawning.com and others): read, reply, compose, AI drafts |
| Calls & leads | The lead list: tap to call, log the outcome, automatic follow-up dates, AI call scripts |
| Website visits | brassawning.com traffic from `t.js` (no cookies) |
| Site builder | Describe a site or pick one of 20 templates, then change it by chat, by clicking on the page, or section by section. Undo, brand colour, own photos, zip or GitHub Pages. "Build from their links" (`#/build/client`) is the industry builder with menu import and owner dashboard |
| Studio | Photo posts, carousels and Reels from a prompt, in the brand; post or schedule to Instagram and LinkedIn through Zernio |
| Schedule | Everything queued in Zernio |
| Engines | GitHub repos that render videos (built-in engine, Remotion, …) |
| Settings | API keys (stored server-side in `ba_keys`, never sent to the browser) |

## How it fits together

- **Front end:** `index.html`, `css/app.css`, `js/core.js`, `js/pages/*.js`. No build step.
- **Back end:** Supabase project `techbydave-dashboard`. Tables `ba_*` and `wc_leads`, bucket `ba-media`, edge functions in `supabase/functions/` (`ba` for everything signed-in, `ba-track` for the public visit beacon). Access is limited to `public.is_admin()`.
- **Studio pages:** `js/studio/`. A page is JSON (`page.json`: theme + sections). `page.js` renders it to HTML, `style.js` holds the CSS, `runtime.js` the scroll motion and WebGL light and particles (no libraries), `templates.js` and `themes.js` the starting points, `library.js` + `img/` the sample pictures (3D renders made for Brass Awning, plus the Reels engine's photos). The AI only edits the JSON, and `clean()` checks everything it returns. Publishing packs the pictures into `img/` of the new repo.
- **Video renders:** `.github/workflows/render.yml` runs on GitHub Actions. The built-in engine is `engine/` (spec-driven Reels, Edge neural voice). The finished file is uploaded with a one-time signed link, so the workflow stores no secrets.
