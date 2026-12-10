# Portfolio Improvement Plan

A working checklist for improving the portfolio's UX and market fit, one change at a time.

## How we work through this

1. Pick an item, read it, and write your view under **Your thoughts** (agree, change it, skip it, or ask questions).
2. Tell Claude which item(s) to apply, e.g. `apply 1.1` or `apply 1.3, 1.4`.
3. Claude reads your thoughts, makes the change the way you described, then:
   - updates the item's status in the tracker below
   - adds an **Applied** note under the item with what changed

Status key: ⬜ to do · 💬 discussing · ✅ done · ⏭️ skipped

---

## Tracker

| ID | Item | Phase | Status |
|---|---|---|---|
| 1.1 | Remove the forced loading screen | Quick fix | ✅ |
| 1.2 | Compress and lazy-load project images | Quick fix | ✅ |
| 1.3 | Delete the broken service worker | Quick fix | ✅ |
| 1.4 | Remove the missing `projects.css` link | Quick fix | ✅ |
| 1.5 | Make years of experience consistent | Quick fix | ✅ |
| 1.6 | Fix dead and blocked project links | Quick fix | ✅ |
| 1.7 | Replace fake structured data on projects page | Quick fix | ✅ |
| 1.8 | Unique page titles and canonical tags | Quick fix | ✅ |
| 1.9 | Real alt text and accessible link labels | Quick fix | ✅ |
| 1.10 | Remove "looks clickable but isn't" effects | Quick fix | ✅ (partly reverted) |
| 1.11 | Pick one font | Quick fix | ⏭️ |
| 1.12 | Fix contact copy that promises a newsletter | Quick fix | ✅ |
| 2.1 | Decide the primary audience | Positioning | ✅ |
| 2.2 | New hero: niche headline + call-to-action buttons | Positioning | ✅ |
| 2.3 | Add navigation | Positioning | ⏭️ |
| 2.4 | Add CV download | Positioning | ✅ |
| 2.5 | Availability, timezone and visible email | Positioning | ✅ |
| 2.6 | Add achievement bullets to experience | Positioning | ⏭️ |
| 2.7 | Curate projects: featured vs archive | Positioning | ✅ |
| 2.8 | Redesign project cards (readable, fully clickable) | Positioning | ✅ |
| 2.9 | Group skills instead of a logo wall | Positioning | ✅ |
| 2.10 | Social share image (1200×630) | Positioning | ✅ |
| 2.11 | Add analytics | Positioning | ✅ |
| 2.12 | Smooth scrolling on all pages (your request) | Positioning | ✅ |
| 2.13 | Floating WhatsApp button (your request) | Positioning | ✅ |
| 3.1 | Case-study pages (3–4) | Proof & reach | ⏭️ |
| 3.2 | Testimonials | Proof & reach | ⏭️ |
| 3.3 | AI work section | Proof & reach | ⏭️ |
| 3.4 | Custom domain | Proof & reach | ⏭️ |
| 3.5 | Align GitHub and LinkedIn with the site | Proof & reach | ⏭️ |
| 3.6 | Niche write-ups | Proof & reach | ⏭️ |

---

## Phase 1 — Quick fixes

Technical and accuracy fixes. None of these need content from you, but read them in case you disagree.

### 1.1 Remove the forced loading screen

- **Where:** [assets/js/script.js:9-17](assets/js/script.js#L9-L17), [index.html:55-58](index.html#L55-L58), [projects.html:54-57](projects.html#L54-L57), [assets/css/style.css](assets/css/style.css) (`.loading-screen`, `.loader`)
- **Problem:** The script waits for the whole page to load (including every image), then waits another 1.5s, then fades for 0.5s. Visitors stare at a white screen with a spinner during the first seconds they spend on the site. On the projects page that means waiting for ~9 MB of images first.
- **Proposed change:** Delete the loading screen markup, its CSS and the JS block. Content appears as soon as it's ready.
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Applied as proposed. Removed the `.loading-screen` markup from both pages, the `.loading-screen` / `.loader` / `@keyframes spin` CSS, and the `load` handler in `script.js`.

### 1.2 Compress and lazy-load project images

- **Where:** [assets/images/projects/](assets/images/projects/), every project `<img>` in [index.html](index.html) and [projects.html](projects.html)
- **Problem:** The folder is 8.9 MB. Cards display at about 350×220, but:
  - `ruchiexplorelimitless.png`: 4.9 MB, 2940×1466
  - `utshob.png`: 1.2 MB, 1920×1080
  - `bkash-cattle-market.png`: 1.2 MB, 1920×1080 (this one loads on the homepage too)

  No image has `loading="lazy"`, `width` or `height`, so all of them download at once and the layout jumps as they arrive.
- **Proposed change:**
  - Resize all project screenshots to 800px wide and convert to WebP (target under 80 KB each, under 1 MB total).
  - Add `loading="lazy"`, `decoding="async"`, `width` and `height` to every project image.
  - Remove the old PNGs once the new files are in place.
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Applied as proposed.
  - Converted all 28 screenshots to WebP (quality 80, max 800px wide; `takwa-pharma` kept at its original 509px). Folder went from 8.9 MB to about 0.6 MB; the three largest went from 4.9 MB / 1.2 MB / 1.2 MB to 34 KB / 37 KB / 31 KB.
  - Every project `<img>` now has `width`, `height` and `decoding="async"`. All get `loading="lazy"` except the first two cards on the projects page, which are visible on first paint.
  - Deleted the original PNGs (still recoverable from git history).

### 1.3 Delete the broken service worker

- **Where:** [service-worker.js](service-worker.js), registration script at [index.html:349-361](index.html#L349-L361) and [projects.html:592-604](projects.html#L592-L604)
- **Problem:** It pre-caches `project1.svg`–`project4.svg`, which don't exist ([service-worker.js:12-15](service-worker.js#L12-L15)), so installation fails on every visit. If those paths were fixed, its cache-first strategy would keep showing returning visitors an old version of the site after every update.
- **Proposed change:** Delete `service-worker.js` and both registration scripts. Add a tiny self-unregistering worker only if some visitors already have an old one installed (unlikely, since install always failed).
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Removed the registration scripts from both pages. Git history showed the worker *could* have installed for about 6 hours on 2025-04-21: it was added at 12:33, and the SVGs it caches weren't deleted until 18:17. Anyone who visited then may still be served the April 2025 site. A deleted worker file doesn't fix that (browsers keep the installed worker when the file 404s), so `service-worker.js` is now a cleanup worker. It clears the old caches, unregisters itself and reloads the page for those browsers. New visitors never download it. Delete the file in a few months.

### 1.4 Remove the missing `projects.css` link

- **Where:** [projects.html:49](projects.html#L49)
- **Problem:** Links to `assets/css/projects.css`, which doesn't exist. Returns 404 on the live site.
- **Proposed change:** Remove the `<link>` line.
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Applied as proposed. The file was deleted on 2025-04-21 (`e65c697`) but the link stayed.

### 1.5 Make years of experience consistent

- **Where:** [index.html:9](index.html#L9) ("3+ years"), [index.html:84](index.html#L84) ("over 4 years"), [index.html:322](index.html#L322) ("4+ years")
- **Problem:** Three different numbers on one page. Full-time since September 2021 makes it 5+ years (5 years 3 months as of December 2026). Recruiters compare this against LinkedIn and your CV.
- **Proposed change:** Use "5+ years" everywhere. Also make the job title consistent ("Senior Software Engineer" in hero, structured data and meta tags).
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Applied as proposed.
  - Years: meta description "3+" → "5+", About text "over 4" → "over 5", structured data "4+" → "5+".
  - Title: "Experienced Software Engineer", "Sr. Software Engineer" and "Full Stack (Software) Engineer" → "Senior Software Engineer" in the hero, meta description, Open Graph/Twitter titles and descriptions (both pages), structured data `jobTitle`, the Qtec timeline entry and `site.webmanifest`.
  - Left alone: the `<title>` tags (1.8), the rest of the hero wording (2.2), keyword meta tags, and "20+ businesses".

### 1.6 Fix dead and blocked project links

- **Where:** [projects.html:150](projects.html#L150) (Nagadhat), [projects.html:288](projects.html#L288) (Paikarihat)
- **Problem:**
  - `nagadhat.com.bd` no longer resolves, and `nagadhat.com` redirects to it, so the site is fully offline.
  - `paikarihat.promiseassets.com` returns 403 Forbidden (may be bot-blocking; please check in your browser).
- **Proposed change:** For offline projects, keep the card but replace the link with an "Offline — screenshots only" label (or a Wayback Machine snapshot link if one exists). Same for Paikarihat if it's really down.
- **Your thoughts:**
  > I don't want to remove the dead links, though the project URLs are not working. What do you suggest?
- **Revised proposal (after checking):**
  - **Nagadhat:** keep the card and a working link. Point the 🔗 at the Wayback Machine snapshot from 14 Apr 2023 (the month you left, so it shows the version you built; checked, it has the real storefront): `https://web.archive.org/web/20230414185540/https://nagadhat.com.bd/`. Add a small "Archived" label next to the title so visitors know it's a saved copy.
  - **Paikarihat:** the 403 comes from Cloudflare bot protection, so it probably works for real visitors. Open it in your browser: if it loads, no change. If it doesn't, there's no archived copy, so keep the link and add an "Offline" label.
  - **For later:** save a Wayback snapshot of each live client project now (web.archive.org/save), so future dead links can be swapped the same way.
- **Your decision:** Paikarihat moved to `https://paikarihat.promisemart.com`; for Nagadhat use `https://promisemart.com/`.
- **Applied (2026-12-09):** Nagadhat link → `https://promisemart.com/`, Paikarihat link → `https://paikarihat.promisemart.com` (both checked: 200, titles "Promise Mart Ltd." and "Paikarihat Bangladesh"). Card titles and descriptions unchanged.

### 1.7 Replace fake structured data on projects page

- **Where:** [projects.html:563-591](projects.html#L563-L591)
- **Problem:** The JSON-LD tells Google about two placeholder projects, "E-Commerce Platform" and "Task Management App", which don't exist on the page. Search engines treat mismatched structured data as a quality problem.
- **Proposed change:** Replace with entries for the real featured projects (name, URL, description), or remove the `mainEntity` list entirely.
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Option B (your choice after the explanation). Removed the placeholder `mainEntity` list ("E-Commerce Platform", "Task Management App"); the block still describes the page as a project collection by you. Add real entries for the featured projects once 2.7 settles which ones they are.

### 1.8 Unique page titles and canonical tags

- **Where:** [index.html:30](index.html#L30), [projects.html:28](projects.html#L28)
- **Problem:** Both pages use the title "Md. Asaduzzaman - Software Engineer", so they look identical in search results and browser tabs. The projects page has no canonical tag. The sitemap `lastmod` is from March 2026.
- **Proposed change:**
  - Home: `Md. Asaduzzaman — Senior Laravel Engineer`
  - Projects: `Projects — Md. Asaduzzaman`
  - Add `<link rel="canonical" href="https://s1kopath.github.io/projects.html">` to the projects page.
  - Update the sitemap `lastmod` whenever pages change.
- **Note from 1.5:** the site now says "Senior Software Engineer" everywhere. Decide here whether the home title says that too (consistent) or "Senior Laravel Engineer" (sharper niche, matches the 2.2 hero draft). If you pick the Laravel one, the meta tags should follow.
- **Your thoughts:**
  > 
- **Your decision:** keep "Senior Software Engineer" (consistent with 1.5).
- **Applied (2026-12-09):** Home title → `Md. Asaduzzaman - Senior Software Engineer`; projects title → `Projects - Md. Asaduzzaman`; added canonical tag to projects page; sitemap `lastmod` → 2026-12-09 for both pages.

### 1.9 Real alt text and accessible link labels

- **Where:** every project `<img>` (`alt="article-cover"`), avatar at [index.html:64](index.html#L64) (`alt="Developer Avatar"`), social links at [index.html:275-294](index.html#L275-L294), 🔗 links on each card
- **Problem:** Screen readers announce "article-cover" 28 times. Icon-only links have no accessible name (only a `title`). The 🔗 emoji is the only link on each card and is a tiny tap target.
- **Proposed change:**
  - Alt text like `alt="bKash Cattle Market — booking screen"`.
  - Avatar: `alt="Md. Asaduzzaman"`.
  - Add `aria-label` to social and project links.
  - Open external social links in a new tab with `rel="noopener noreferrer"`.
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Applied as proposed.
  - All 30 project images (2 home, 28 projects page): `alt="<Project name> screenshot"`.
  - All 30 🔗 links: `aria-label="Visit <Project name> (opens in a new tab)"`.
  - Avatar: `alt="Md. Asaduzzaman"`.
  - Social links on both pages: `aria-label`; GitHub, LinkedIn, WhatsApp and Telegram now open in a new tab with `rel="noopener noreferrer"` (email doesn't).
  - All Font Awesome icons: `aria-hidden="true"` so screen readers skip them.

### 1.10 Remove "looks clickable but isn't" effects

- **Where:** [assets/css/style.css:219-222](assets/css/style.css#L219-L222) (project image hover), [assets/css/style.css:549-552](assets/css/style.css#L549-L552) (tech icon hover)
- **Problem:** Project images and tech icons show a pointer cursor and zoom on hover, but clicking them does nothing. Users click and nothing happens.
- **Proposed change:** Remove the pointer cursor and zoom from tech icons. For project cards, this gets fully solved in 2.8 (whole card becomes the link); until then, remove the pointer cursor.
- **Your thoughts:**
  > 
- **Applied (2026-12-09):** Removed the zoom and pointer cursor from tech icons, and the pointer cursor from project images (the zoom on project images stays until 2.8 makes the whole card a link).
- **Partly reverted (2026-12-09, your request):** Tech icon hover zoom (1.5×) restored as on the live site, but without the hand cursor so the icons don't look clickable (your follow-up). Project images still have no hand cursor.

### 1.11 Pick one font

- **Where:** Google Fonts link at [index.html:37-41](index.html#L37-L41) and [projects.html:35-39](projects.html#L35-L39); `font-family` at [assets/css/style.css:17](assets/css/style.css#L17); cards use Arial at `.projects-article-card`
- **Problem:** Raleway is downloaded but never used. The body uses Segoe UI, which only exists on Windows, so the site looks different on Mac, iPhone and Android. Cards use a third font (Arial).
- **Proposed change (choose one):**
  - **A.** Use Raleway (or another chosen web font) everywhere, intentionally.
  - **B.** Drop Google Fonts and use a modern system font stack (fastest, native look on every device).
- **Your thoughts:**
  > 
- **Your decision:** B, system fonts.
- **Applied (2026-12-09):** Removed the Google Fonts links (2 preconnects + Raleway stylesheet) from both pages. Body font → `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`. Removed the Arial override on project cards.
- **Reverted (2026-12-09, your request):** Back to the original fonts: body `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif` (Tahoma on Mac, Segoe UI on Windows) and Arial on project cards. The Google Fonts (Raleway) download stays removed; it was never actually displayed, so it made no visual difference.

### 1.12 Fix contact copy that promises a newsletter

- **Where:** [index.html:269-272](index.html#L269-L272), [projects.html:521-524](projects.html#L521-L524)
- **Problem:** "Stay updated on my latest projects, insights, and offerings" suggests a blog or newsletter that doesn't exist. The section title "Let's Keep in Touch" is passive.
- **Proposed change:** Title like "Let's work together" and a line that says what to contact you about and how fast you reply. The final wording depends on 2.1.
- **Your thoughts:**
  > 
- **Your decision:** the "for both" version (employers and clients).
- **Applied (2026-12-09):** On both pages: heading "Let's Keep in Touch" → "Let's Work Together"; text → "Open to remote senior roles and contract projects. Based in Dhaka (GMT+6), and I usually reply within 24 hours." Adjust the reply time if 24h isn't realistic.

---

## Phase 2 — Positioning and conversion

These need decisions or content from you. Start with 2.1, since most of the rest depends on it.

### 2.1 Decide the primary audience

- **Problem:** The site doesn't say who it's for. WhatsApp/Telegram links and "helped 20+ businesses" suggest freelance clients; the CV-style timeline suggests employers. One page can serve both, but one audience should lead, with one main call-to-action.
- **Options:**
  - **A. Remote employers** (full-time or long contract): CTA = "Download CV" + email.
  - **B. Direct clients** (SMEs, agencies, startups): CTA = "Book a call" / "Tell me about your project".
  - **C. Both**, with A first and a smaller "Available for contract work" line.
- **Your thoughts:**
  > 
- **Your decision (2026-12-09):** C, both. Employers lead, contract work is offered alongside. Applied first in the 1.12 contact copy; drives the hero and buttons in 2.2.

### 2.2 New hero: niche headline + call-to-action buttons

- **Where:** [index.html:60-75](index.html#L60-L75)
- **Problem:** The headline lists frameworks ("PHP, Laravel, VueJs, ReactJs, NextJs, DBMS, Cloud and more"), which could describe thousands of developers. There's no button or next step on the first screen. Recruiters decide in about 6–10 seconds.
- **Proposed change (draft, edit freely):**
  > **Senior Laravel engineer for SaaS, commerce & payment-integrated products.**
  > 5+ years · 20+ products shipped · bKash, TimeQ, Nagadhat · Dhaka (GMT+6), working remotely.
  > [See my work] [Download CV] [Email me]

  Also reduce the hero from full-screen height so the next section peeks in, and keep the avatar.
- **Your thoughts:**
  > 
- **Your decisions:** headline keeps "Senior Software Engineer" plus the niche; proof line = 5+ years, 20+ businesses helped, Dhaka (GMT+6) remote (no client names); three buttons including the CV.
- **Applied (2026-12-09):**
  - Headline: "Senior Software Engineer building Laravel SaaS, commerce & payment-integrated products."
  - Proof line: "5+ years · 20+ businesses helped · Dhaka (GMT+6), remote".
  - Buttons: **See my work** (scrolls to projects), **Download CV**, **Email me**. New `.btn` / `.btn-primary` / `.btn-secondary` styles, plus a `--muted-color` token (#666) for better contrast than the old grey.
  - Hero is no longer full-screen (`min-height: 70vh`). Removed the bouncing scroll arrow and its JS; that JS also crashed on the projects page, where the arrow didn't exist.
  - Checked in Chrome at 1280×800 and in a true 390px phone frame: no overflow, buttons wrap 2 + 1.
- **Follow-up (2026-12-09):** New avatar from your `Confident Corporate Portrait.png`: cropped to head and shoulders, placed on light grey (#f0f0f0) so the circle reads against the white page, 400×400 JPEG (20 KB, was 100 KB). It replaces `assets/images/avatar.jpg`, so the share previews and structured data use it too. Added `width`/`height` to the hero `<img>`.
- **Your feedback (after the first version):** The buttons aren't the feel you wanted. The idea was not to overwhelm visitors with information, which is why the hero was a clean, full-screen view.
- **Revised (2026-12-09):** Back to the original minimal layout: full screen (`min-height: 100vh`), avatar, name, one-line headline, bouncing arrow. Kept the new headline text and the new avatar. Removed the proof line and all three buttons (and their CSS). Headline is grey again (`--muted-color` #767676, the lightest grey that still passes contrast). The arrow is now a real link to #about (keyboard-accessible, no extra JS) and is properly centred while bouncing. The CV moved to the contact section (see 2.4).
- **Tagline update (2026-12-09, your request to bring it closer to the original):** "Senior Software Engineer building Laravel SaaS, commerce & payment-integrated products. Helped 20+ businesses turn ideas into scalable web solutions." Removed the 640px width limit so it wraps across the full width like the original.
- **Tagline rewrite (2026-12-09, your request):** You don't want to sound technical; you want to come across as someone who solves problems, not only programming problems. New tagline: "Problem solver first, software engineer second. I help businesses turn complicated problems into simple solutions that work. 20+ businesses so far." Added `text-wrap: balance` so the lines come out even (no lone "so far."), and a non-breaking space in "I help". Technical detail stays further down the page (About, skills, projects), and the search/share descriptions keep their keywords for recruiters searching by tech stack.
- **Final tagline (2026-12-09, your decision):** Your original text, word for word: "Experienced Software Engineer specializing in PHP, Laravel, VueJs, ReactJs, NextJs, DBMS, Cloud and more. Helped 20+ Businesses turn ideas into scalable Web Solutions". The hero says "Experienced"; page titles, share titles and structured data still say "Senior Software Engineer" (from 1.5). Line breaks are the browser default, as on the live site.
- **Hero matches the live site (2026-12-09, your request: same text, font and effects as s1kopath.github.io):** Tagline back to the light grey (`--secondary-color` #979797), no `text-wrap: balance`, hero `height: 100vh` as before, and removed the unused `--muted-color` token. Differences from the live hero: the new portrait (your request), and the bouncing arrow is now a link that stays centred while bouncing (on the live site it drifts right of centre).
- **Icons (2026-12-09, your request: use the new avatar everywhere):** Regenerated every icon in `assets/favicon_io/` from the new portrait, with a tighter head crop so it reads at small sizes and the same light grey background as the hero:
  - `favicon.ico` (16/32/48), `favicon-16x16.png`, `favicon-32x32.png`: browser tab
  - `android-chrome-192x192.png`, `android-chrome-512x512.png`: Android home screen and splash screen
  - `apple-touch-icon.png`: full square, since iOS rounds the corners itself and turns transparent corners black
  - Share previews (Open Graph/Twitter) and structured data already use `avatar.jpg`, so they have the new photo too. Not in this repo: the photo inside your CV PDF, GitHub and LinkedIn profile pictures.

### 2.3 Add navigation

- **Problem:** No menu. The projects page's only way back is a "Back to Home" button.
- **Proposed change:** A slim sticky top bar: name on the left; Work · Experience · About · Contact on the right; a "Hire me" / "Download CV" button. Collapses on mobile.
- **Your thoughts:**
  > 
- **Skipped (2026-12-09, your decision):** Built and tested a slim bar that appeared after the hero, then removed it at your request; the site has no navigation bar. The projects page keeps its "Back to Home" button.

### 2.4 Add CV download

- **Problem:** Recruiters usually need a PDF to forward internally. There's no CV on the site.
- **Proposed change:** Add `assets/cv/Md-Asaduzzaman-CV.pdf` (you provide the file) and link it from the hero, nav and contact section.
- **Your thoughts:**
  > 
- **Applied (partial, 2026-12-09):** CV added as `assets/cv/Md-Asaduzzaman-CV.pdf` (copied from `~/Downloads/Md. Asaduzzaman-cv.pdf`). After the hero revision it's linked as a download icon next to the social icons in the contact section on both pages, not from the hero. There's no nav (2.3 skipped), so the contact section is where the CV lives.
- **Known issues in the published CV (your call to publish as is):** it shows your home address and your reference's personal phone/email; the Nagadhat link is the dead `nagadhat.com.bd`; typos ("Archived 1st price", "Build the backend", "Timeq", "Linked In"). When you export a fixed version, overwrite the same file path. No HTML changes needed.

### 2.5 Availability, timezone and visible email

- **Where:** contact section, hero
- **Problem:** Email is only reachable through an icon (`mailto:`), which does nothing on computers without a mail app set up. Nothing says whether you're available or what hours you work.
- **Proposed change:**
  - Show the email address as text with a "Copy" button.
  - Add a line like "Open to remote senior Laravel roles & contracts · GMT+6, overlaps with EU mornings · replies within 24h".
  - Optional: a booking link (Cal.com / Calendly).
- **Your thoughts:**
  > 
- **Your decisions:** do it; skip the booking link (Calendly).
- **Applied (2026-12-09):**
  - Availability and timezone were already added to the contact text in 1.12.
  - Email address shown as text under the contact text on both pages, with a small copy icon. Clicking copies the address; the icon turns into a ✓ for 2 seconds and screen readers hear "Email address copied". If the browser refuses clipboard access, the address gets selected instead so it can be copied by hand.
  - Social icon row can now wrap: with the CV icon there are six, which is right at the limit of a 390px phone.
  - Tested in a scripted real Chrome: copy puts the address on the clipboard, icon resets after 2s, fallback selects the address; no sideways overflow on a 390px phone.

### 2.6 Add achievement bullets to experience

- **Where:** [index.html:149-188](index.html#L149-L188)
- **Problem:** Each job shows only company, title and dates. Reviewers then look for what you actually did.
- **Proposed change:** 2–3 bullets per role, each with a result. Examples of the shape (you supply the real facts and numbers):
  - "Led backend for bKash Cattle Market, an in-app booking product inside the bKash app (payment gateway v2, Azure SSO)."
  - "Built [N] SaaS products (1Commerce, HireMe, AIContentPro) used by [N] businesses."
  - "Cut [page load / query time / manual work] by [X%] by [what you did]."
- **Your thoughts:**
  > 
- **Skipped (2026-12-09, your decision).**

### 2.7 Curate projects: featured vs archive

- **Where:** [projects.html](projects.html), homepage projects section [index.html:223-263](index.html#L223-L263)
- **Problem:** 28 projects at equal weight. Student-level projects (C++ GameShop, grocery list, trivia quiz) sit next to bKash and make the senior work look less senior.
- **Proposed change:**
  - **Featured (4–6):** e.g. bKash Cattle Market, TimeQ, 1Commerce, HireMe, AIContentPro, Nagadhat/AMC-JMS.
  - **More work:** a compact list (name, one line, stack tags, link).
  - **Remove or move to GitHub only:** GameShop, Grocery App, OpenTrivia Quiz, maybe Electron Screen Recorder.
  - Homepage shows 3–4 featured instead of 2.
  - Consider adding recent GitHub work not on the site yet (`news-pulse`, `evanafresh-ERP-POS`, `bechakeena-investment-platform`, `livewire-inertia-boilerplate`, `opencode-figma-webflow-mcp`) if any are in shape to show.
- **Your thoughts (which to feature, which to drop):**
  > 
- **Your decisions:** feature your CV's top 6; keep all 28 projects; 4 on the homepage; the rest in the same card style under their own heading.
- **Applied (2026-12-09):**
  - Projects page: **Featured** (bKash Cattle Market, Utshob, TimeQ, RUCHI Explore Limitless, Vidmology, Nagadhat.com: same order as your CV), then **More projects** with the other 22 in their previous order. Headings are 1.8rem with the same fade-in as the cards. Card markup unchanged; Vidmology moved up from #11.
  - Homepage: 4 cards instead of 2 (added Utshob and RUCHI, lazy-loaded), then "View All Projects" as before.
  - Checked: 6 + 22 cards on the projects page, 4 on the homepage, HTML balanced, no script errors.
  - Follow-up from 1.7: the featured list is now settled, so these 6 could be added to the projects page's structured data.

### 2.8 Redesign project cards (readable, fully clickable)

- **Where:** `.projects-article-card` markup and CSS
- **Problem:** 12px white text over a screenshot in a fixed 220px box: hard to read, hides the screenshot, and only the 🔗 emoji is clickable.
- **Proposed change:** Screenshot on top, then below it: title, a one-line summary, stack tags (e.g. `Laravel` `Vue` `bKash PGW`) and "Live site" / "Case study" / "Code" links. The whole card is clickable.
- **Your thoughts:**
  > 
- **Your direction:** keep the current card style; clicking a card's image should show it in a large view.
- **Applied (2026-12-09):**
  - Clicking anywhere on a project card (except its 🔗) opens the screenshot large in a viewer over a dark backdrop, with the project name underneath. Close with ✕, a click on the backdrop, or Esc. The 🔗 still opens the live site.
  - Built on the native `<dialog>` element (keyboard focus stays inside, Esc works). Page scrolling (Lenis) pauses while it's open. Short fade/zoom-in when it opens.
  - Cards now show a zoom-in (magnifier) cursor, since clicking them really does open the large view. Works on both pages (homepage cards too) and on phones.
  - Tested in a scripted real Chrome: opens with the right image and caption, page stays put while scrolling with it open, ✕ and backdrop close it, 🔗 doesn't open it, scrolling resumes after closing.
  - Not done from the original proposal (by your choice): text below the image, tech tags.
  - Option: the viewer shows screenshots at up to 800px (the size from 1.2). Higher-resolution copies could be made from the originals in git history and loaded only when a card is clicked.

### 2.9 Group skills instead of a logo wall

- **Where:** [index.html:97-145](index.html#L97-L145)
- **Problem:** 28 logos with no sense of depth. Items like jQuery, cPanel and Heroku read as dated. Things senior Laravel roles often ask about (testing, queues/Redis, CI/CD, TypeScript, AI APIs) are missing, if you use them.
- **Proposed change:** Group by what you'd be hired for, with short text instead of logos (or small logos plus text):
  - **Core:** PHP, Laravel, Livewire, Filament, REST APIs
  - **Frontend:** Vue + Inertia, React, Next.js, Tailwind
  - **Payments & auth:** bKash PGW, other gateways, Azure SSO
  - **Data:** MySQL, PostgreSQL, Redis, MongoDB
  - **Infra:** Docker, AWS, DigitalOcean, CI/CD
  - **AI:** LLM APIs, Laravel AI SDK / Prism, MCP
- **Your thoughts (what to add or drop):**
  > 
- **Your decisions:** keep the logos and hover zoom, regroup; add TypeScript, Redis, Google Cloud, Express.js; remove nothing.
- **Applied (2026-12-09):**
  - Five groups: **Frontend** (12, + TypeScript after JavaScript), **Backend** (PHP, Laravel, Node.js, + Express.js, Filament), **Databases** (+ Redis), **Cloud & DevOps** (new: AWS, + Google Cloud, DigitalOcean, Docker moved from Backend, Firebase, Heroku, Netlify, cPanel), **Tools** (Git, Postman).
  - New icons from Devicon 2.17.0 (same icon set as the existing ones), self-hosted in `assets/images/icons/`: `typescript-original.svg`, `express-original.svg`, `redis-original-wordmark.svg`, `googlecloud-original.svg`. Picked the variants that read best at 40px.
  - Checked in a real Chrome: all 32 icons load, no overflow on a 390px phone.

### 2.10 Social share image (1200×630)

- **Where:** `og:image` / `twitter:image` in both pages' `<head>`
- **Problem:** The share image is the square avatar, but the card type is `summary_large_image`, so LinkedIn, WhatsApp and Slack previews crop it badly. These previews are where your link actually gets seen.
- **Proposed change:** A 1200×630 image with your name, the new headline and avatar, saved as `assets/images/og-card.png`, plus a separate one for the projects page.
- **Your thoughts:**
  > 
- **Applied (2026-12-09):**
  - `assets/images/og-card.jpg` (home, 49 KB): new portrait on the left; name, "Experienced Software Engineer", your hero lines (stack and "Helped 20+ Businesses…"), and s1kopath.github.io. Site font and colours, thin dark bar along the bottom.
  - `assets/images/og-card-projects.jpg` (projects page, 89 KB): "Some of My Projects", your name and title, and the six featured screenshots in a grid.
  - Both pages' `og:image` and `twitter:image` now point to these (instead of the square avatar), plus `og:image:width/height` and alt text. Both are JPEGs well under 300 KB, which WhatsApp needs to show a preview.
  - After this is live, LinkedIn and others may still show the old cached preview. Paste the URL into LinkedIn's Post Inspector (linkedin.com/post-inspector) to refresh it.

### 2.11 Add analytics

- **Problem:** No way to know how many people visit, where they come from, or whether they click the CV or contact links.
- **Proposed change:** A free, privacy-friendly option with no cookie banner: GoatCounter or Cloudflare Web Analytics. Track CV downloads and contact clicks as events.
- **Your thoughts (which tool, or none):**
  > 
- **Your decisions:** free tools only → GoatCounter, site code `s1kopath` (dashboard: https://s1kopath.goatcounter.com).
- **Applied (2026-12-10):**
  - GoatCounter script on both pages (your snippet, with `https://` for the script URL). No cookies, no banner needed.
  - Click events (`data-goatcounter-click`), same on both pages: `cv-download`, `email-icon`, `email-address`, `email-copy`, `whatsapp-icon`, `whatsapp-float`, `github`, `linkedin`, `telegram`.
  - Tested in a real Chrome with GoatCounter's requests answered locally (nothing sent to your dashboard): one page view per page load, one event per click, all 9 on both pages, no script errors. GoatCounter ignores localhost visits on its own, so local testing never shows up in your stats.
  - Counting starts once the site is live (after merging into `main`).
  - To keep your own visits out of the stats: open `https://s1kopath.github.io/#toggle-goatcounter` once in each browser you use.

### 2.12 Smooth scrolling on all pages (your request)

- **Where:** [assets/js/lenis.min.js](assets/js/lenis.min.js), [assets/js/script.js](assets/js/script.js), [assets/css/style.css](assets/css/style.css), script tags in both pages
- **Your request:** add a smooth scroll effect to all pages. Asked which kind, you chose both: eased wheel/trackpad scrolling and gliding in-page links.
- **Applied (2026-12-09):**
  - Added Lenis v1.3.27 (MIT, released 2026-10-15), self-hosted like `aos.js`, loaded on both pages before `script.js`.
  - `script.js`: `new Lenis({ anchors: true, autoRaf: true })` replaces the old hand-written `#link` handler. Phones keep native touch scrolling; visitors with "reduce motion" turned on get normal scrolling (Lenis default).
  - `style.css`: `scroll-behavior: smooth` as a fallback if Lenis doesn't load, switched off while Lenis is active (`html.lenis`) so the two don't fight; off for reduced motion.
  - Checked in headless Chrome: Lenis starts on both pages (`<html class="lenis">`), no console errors. The scroll feel needs a check by hand.

### 2.13 Floating WhatsApp button (your request)

- **Where:** end of `<body>` in both pages, `.whatsapp-float` in [assets/css/style.css](assets/css/style.css)
- **Your request:** a floating WhatsApp button in the bottom-right corner.
- **Applied (2026-12-09):** Green (#25D366) 56px circle with the WhatsApp icon, fixed 24px from the bottom-right (50px and 16px on phones), slight grow on hover. Opens `https://wa.me/8801762979871` in a new tab, labelled "Chat on WhatsApp" for screen readers. Shown on both pages, including over the hero. Like any floating button it can briefly cover what's under that corner while scrolling.
- **Pulse (2026-12-09, your follow-up):** A green ring keeps expanding from the button and fading out (every 2s, scale 1 → 1.6). Turned off for visitors whose system is set to reduce motion.

---

## Phase 3 — Proof and reach

Bigger pieces that raise your rate and response rate. Most need content only you have.

### 3.1 Case-study pages (3–4)

- **Problem:** Hiring guides consistently say 2–3 deep projects beat many shallow ones. Nothing on the site shows your role, decisions or results.
- **Proposed change:** One page per flagship project, e.g. `projects/bkash-cattle-market.html`. Structure:
  1. **Context:** client, what the product does, who uses it
  2. **Your role:** what you owned, team size
  3. **Challenges & decisions:** e.g. payment gateway integration, peak load during Eid, SSO
  4. **Result:** numbers (bookings, users, uptime, speed, time saved)
  5. **Stack** and screenshots
  6. **What you'd do differently**
- **Candidates:** bKash Cattle Market, TimeQ, 1Commerce/HireMe, AIContentPro.
- **What I need from you:** the facts and numbers for each, and anything under NDA to leave out.
- **Your thoughts:**
  > 
- **Skipped (2026-12-10, your decision).**

### 3.2 Testimonials

- **Problem:** No third-party proof. This matters most for moving above the typical South Asia freelance rate band.
- **Proposed change:** Ask 2–3 past managers or clients for a 2–3 sentence quote with name, role and company (LinkedIn recommendations work). Show them between projects and contact.
- **Your thoughts (who could you ask?):**
  > 
- **Skipped (2026-12-10, your decision).**

### 3.3 AI work section

- **Problem:** AI skills appear in a fast-growing share of job postings, and Laravel released a first-party AI SDK in February 2026. You have AIContentPro and an MCP repo, but nothing presents them as AI expertise.
- **Proposed change:** A short "AI in Laravel products" section (or a featured case study) covering what you've built with LLM APIs, MCP, or the Laravel AI SDK / Prism.
- **Your thoughts:**
  > 
- **Skipped (2026-12-10, your decision).**

### 3.4 Custom domain

- **Problem:** `s1kopath.github.io` doesn't contain your name, so it's harder to remember and looks less established.
- **Proposed change:** Buy a domain with your name (e.g. a `.dev` or `.com`, about $10–15/year), point GitHub Pages at it, and update canonical tags, sitemap and `og:url`. Optional: matching email address.
- **Your thoughts:**
  > 
- **Skipped (2026-12-10, your decision).**

### 3.5 Align GitHub and LinkedIn with the site

- **Outside this repo, so you'll do these yourself; listed so they're not forgotten.**
- **Proposed change:**
  - Same title, headline and years of experience on site, CV, LinkedIn and GitHub.
  - GitHub: rewrite the bio (currently a pipe-separated stack list), set "Available for hire", pin 4–6 repos with descriptions and READMEs (most recent repos have no description).
- **Your thoughts:**
  > 
- **Skipped (2026-12-10, your decision).**

### 3.6 Niche write-ups

- **Problem:** No content brings people to the site from search.
- **Proposed change:** One short article a month on narrow topics you know well, e.g. "Integrating bKash PGW v2 with Laravel", "Azure SSO in a Laravel + Inertia app", "Adding AI features to a Laravel SaaS". These searches likely have little competition and match what clients and employers look for. Can be hosted here, on dev.to, or both.
- **Your thoughts:**
  > 
- **Skipped (2026-12-10, your decision).**

---

## Reference: market context

Summary of the research behind this plan (December 2026). Most sources are job boards and vendor blogs, so treat the numbers as rough.

- **Laravel demand is steady and often remote.** About 46% of tracked Laravel listings were remote in late 2026, but many "remote" EU roles require EU residency. Platforms open to Bangladesh-based engineers include Turing (listed at $55–110/hr), Crossover, Lemon.io (senior roles $50–70/hr) and Jobgether (about 200–400 open roles).
- **Rates depend on region unless you prove more.** South Asia freelance rates are typically quoted at $19–30/hr, Eastern Europe $45–80, senior US $90–150. Evidence of results, references and communication is what moves you up.
- **AI skills are becoming a filter.** Dice: postings mentioning at least one AI skill went from 15% (Jan 2024) to 73% (May 2026). In software-engineer-title postings, 28% mention AI, and "AI agents" is the fastest-growing single requirement (9.7%).
- **Reviewers decide fast.** Recruiters spend about 6–7 seconds on a first screen, mostly on title, company, dates and education. Portfolio guides say: make clear who you are within about 10 seconds; show the problem, your role, decisions and results.

**Sources:** [SharpSkill – Laravel jobs 2026](https://sharpskill.dev/en/blog/laravel/laravel-developer-jobs-2026) · [Remote Rocketship](https://www.remoterocketship.com/jobs/laravel/) · [Laracopilot – Laravel rates by region](https://laracopilot.com/blog/laravel-developer-hourly-rates/) · [Lemon.io](https://lemon.io/for-developers/laravel-developer-jobs/) · [ZTABS](https://ztabs.co/hire/laravel-developers) · [Upwork](https://www.upwork.com/hire/laravel-developer/) · [Jobgether – Bangladesh](https://jobgether.com/remote-jobs/bangladesh/software-engineer) · [Crossover – Bangladesh](https://www.crossover.com/jobs/software-developer/bangladesh) · [Levels.fyi – Bangladesh](https://www.levels.fyi/jobs/title/software-engineer/location/bangladesh) · [InterviewStack – AI in SWE postings](https://interviewstack.io/blog/how-ai-is-changing-software-engineering-2026) · [QuickHire – tech hiring trends 2026](https://www.quickhire.services/industry-perspectives/tech-hiring-trends-2026) · [Laravel AI SDK overview](https://dev.to/hafiz619/laravel-ai-sdk-what-it-changes-why-it-matters-and-should-you-use-it-51e7) · [TheLadders eye-tracking study](https://www.bu.edu/com/files/2018/10/TheLadders-EyeTracking-StudyC2.pdf) · [Cornell – 6 seconds](https://ecornell-impact.cornell.edu/a-recruiter-will-spend-6-seconds-on-your-resume-if-youre-lucky/) · [Finch – SWE portfolio](https://applyfinch.com/blog/software-engineer-portfolio-website) · [salari.dev](https://salari.dev/writing/software-engineer-portfolio-website/) · [codeboards](https://codeboards.io/blog/developer-portfolio-guide-2026) · [Dossier](https://dossier-cv.com/blog/developer-portfolio-website)
