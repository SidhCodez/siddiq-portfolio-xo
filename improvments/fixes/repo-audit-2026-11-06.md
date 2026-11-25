# Repository audit — siddiq-portfolio

Date: 2026-11-06
Scope: whole repository. Read-only — no code was changed.

## What this repo does:

A personal portfolio for Siddiq — a statically generated Next.js 15 (App Router) site with a home page of animated sections, a projects index and case studies, an MDX blog ("Talk/Resources"), a Resend-backed contact form, a command palette, a PWA service worker, and a WebGL intro animation. Content lives in `content/blog/*.mdx` and `src/data/projects.ts`; there is no database.

**Load assumed:** one Vercel deployment, statically generated pages, low concurrent traffic. The only writable path is the contact form, and it can see bot/spam bursts. That is the load I judged everything against.

---

## Must fix

### 1. **Fabricated testimonials presented as real** — `src/components/ui/stagger-testimonials.tsx:18-335`, `src/components/sections/testimonials-section.tsx:21-24`, `src/app/page.tsx:61`
- **What this is:** 20 testimonials with invented people and companies ("Raj, Operations Manager at StreamlineSolutions", "Lila, Workflow Specialist at ProcessPro"), rendered under "Kind words… from the people I have built with".
- **Problem:** A visitor, recruiter or client reads these as real endorsements. The section also hotlinks portraits from `cdn.21st.dev`. This is a credibility and false-endorsement problem, not a design choice.
- **Fix:** Delete the section (remove the import and the two files), or replace it with real quotes you have permission to publish, self-hosted images. Smallest version: delete.
- **If we skip it:** The first person who recognises a stock face or a fake company name knows the rest of the site may be invented too. That is the worst possible signal on a portfolio.

### 2. **Random stock photos presented as the author's own photography** — `src/components/ui/orbital-gallery.tsx:14-23`, `src/components/ui/photo-strip.tsx:27`, used at `hero-section.tsx:18` and `page.tsx:43`
- **What this is:** Ten hardcoded `picsum.photos/seed/...` URLs. The hero orbital ring and the mobile photo strip show random photos from the internet, hotlinked at runtime.
- **Problem:** They are not the author's work, carry no credit, and are a third-party request on the critical path. Picsum can be slow or unavailable; the images are unrelated to the portfolio.
- **Fix:** Replace with real project screenshots or your own photos, self-hosted under `public/`. If there is nothing real yet, remove the gallery; the hero copy stands alone.
- **If we skip it:** A personal site decorated with strangers' photos, and a hero that depends on a free image proxy staying up.

### 3. **Contact rate limit can be bypassed and grows memory without bound** — `src/app/api/contact/route.ts:38-56`
- **What this is:** An in-memory `Map<string, {count, resetAt}>` keyed by the first value of `x-forwarded-for`, or `"unknown"` when headers are missing. Expired entries are only replaced when that same IP returns.
- **Problem:** A bot rotating or spoofing the header gets a fresh bucket every request and the map keeps every key forever. A single wave of unique IPs grows the instance's memory until it recycles. With no header at all, every visitor shares a 3-per-minute bucket.
- **Fix:** Use the platform-provided client IP (the last trusted hop, not the first), and sweep expired entries on write (one loop over `rateLimitStore`, or delete the key when it expires). Keep it in-memory; do not add Redis for a portfolio.
- **If we skip it:** The only write endpoint is protected by a guard that both misses attackers and punishes legitimate shared-IP visitors.

### 4. **The contact API has no tests, while only its client does** — `src/app/api/contact/route.ts`, tests in `src/components/__tests__/contact-section.test.tsx`
- **What this is:** The client form is tested for success, server error and whitespace. Nothing tests the route itself: schema validation, honeypot, rate limiting, HTML escaping, or the Resend failure branch.
- **Problem:** The route is the only place user input leaves the system and lands in an email. A refactor can break the honeypot or reintroduce unescaped HTML and the suite stays green.
- **Fix:** One route test file with Resend mocked: invalid body → 400, honeypot → 200 without sending, fourth request → 429, Resend error → 502, and a `name` containing `<script>` appears escaped in the HTML.
- **If we skip it:** The riskiest code in the repo is the only code with no test behind it.

### 5. **Rate limiting runs before validation and the honeypot** — `src/app/api/contact/route.ts:151-190`
- **What this is:** The IP check happens first; JSON parsing, schema validation and the honeypot come after.
- **Problem:** Malformed payloads and obvious bot submissions burn the quota, so a few junk requests can lock out a real user behind the same IP. It also gives a spammer a cheap way to probe the limit.
- **Fix:** Move `isRateLimited` to just before `resend.emails.send`, after parsing, validation and the honeypot.
- **If we skip it:** The guard counts the wrong traffic and makes the form easier to knock over.

---

## Should fix

### 6. **The intro overlay delays first paint on every hard load** — `src/components/site-intro.tsx:20-23,105-122`, rendered from `src/app/layout.tsx`
- **What this is:** A full-screen brand intro that plays 1.9 s, waits up to an extra 1.2 s if the WebGL chunk is slow, then fades 0.45 s. It locks scrolling and has no "seen it already" flag.
- **Problem:** Every full page load — including a returning visitor opening a blog post from Google — starts with 2–3 seconds of a logo instead of content. LCP is measured on exactly that.
- **Fix:** Show it once per session with `sessionStorage` (a single `if` around the initial phase). Keep the pointer/key skip that already exists.
- **If we skip it:** The site's first impression is a loading screen, and Core Web Vitals record it.

### 7. **A 43 KB / 1,099-line WebGL engine exists to show a logo for two seconds** — `src/components/ui/liquid-glass-logo-reveal.tsx`, dynamically imported at `site-intro.tsx:9-12`
- **What this is:** A full shader/engine implementation loaded after hydration on every hard page load, with an SVG fallback already in `site-intro.tsx`.
- **Problem:** The heaviest client asset on the site runs on mobile GPUs for a decoration most visitors skip by clicking. It is a large, rarely-touched surface to maintain.
- **Fix:** Replace the intro with the CSS/SVG animation the fallback already proves works, or load the WebGL version only on the home page. Delete the engine if the CSS version is enough.
- **If we skip it:** The largest file in `src/` stays on the critical path for a two-second flourish.

### 8. **The blog layer re-reads and re-parses every MDX file on every call** — `src/lib/blog.ts:79-129`
- **What this is:** `getAllPosts()` does a sync `readdirSync`, a `readFileSync` and `gray-matter` parse per post. `getAllPostMeta`, `getPostBySlug`, `getAdjacentPosts` and `getBlogCategories` each call it again, and `layout.tsx:184` calls it too.
- **Problem:** Today it runs at build time, so it is invisible. The moment a page becomes dynamic or ISR, every request repeats the whole scan, and `getAdjacentPosts` does it twice.
- **Fix:** Cache the result in a module-level variable (three lines) or wrap it in `react`'s `cache` if it ever runs per request. No new dependency.
- **If we skip it:** A build-time non-issue becomes a per-request filesystem cost the day the site goes dynamic.

### 9. **The service worker caches everything with no size or expiry limit** — `public/sw.js:83-119`
- **What this is:** Every same-origin GET (pages, images, JSON) is written into one `RUNTIME` cache via `cache.put`, with no trimming.
- **Problem:** Cache storage grows for the life of a version. A visitor who browses for months accumulates HTML and images indefinitely; the only fix is clearing site data.
- **Fix:** Cap the cache (delete the oldest entries when it exceeds a fixed count) or restrict caching to `/_next/static`, fonts and icons. No library needed.
- **If we skip it:** A quiet disk/memory leak on returning visitors, invisible until someone checks storage.

### 10. **The contact email and social links are copied in four places** — `src/lib/site.ts:10,21-25`, `src/components/footer.tsx:25-35`, `src/components/sections/contact-section.tsx:27`, `src/components/command-palette.tsx:8`
- **What this is:** `CONTACT_EMAIL` exists in `site.ts` and again in `footer.tsx` and `contact-section.tsx`; `SOCIAL_LINKS` is exported from `site.ts` but nothing imports it, because the footer keeps its own copy with icons.
- **Problem:** Changing the address or a profile URL means finding every copy. Miss one and the footer and contact form disagree.
- **Fix:** Import `CONTACT_EMAIL`/`AUTHOR` in the footer and contact section; map icons over the existing `AUTHOR` links and delete the footer constants. Net deletion.
- **If we skip it:** The site will eventually show two different contact addresses.

### 11. **Two dead remote image hosts in the Next config** — `next.config.ts:9-20`
- **What this is:** `images.unsplash.com` and `coresg-normal.trae.ai` are allowed, but nothing in `src/` references them. Only `picsum.photos` is used, and the testimonial portraits are plain `<img>`.
- **Problem:** Dead configuration implies image usage that does not exist and widens the optimizer's allowed origins for no benefit.
- **Fix:** Delete both entries. If the placeholder images go (finding 2), the whole `images` block can go.
- **If we skip it:** Config that lies about the app, and one more thing to read before changing images.

### 12. **Dead marquee CSS** — `src/app/globals.css:335-351`
- **What this is:** `@keyframes marquee`, `.marquee-track` and `.marquee-viewport` are defined, but no component uses those classes. The separate `photo-strip-*` animation is the one in use.
- **Problem:** Seventeen lines of animation code that will never run, left behind by the reverted Talk/Resources work.
- **Fix:** Delete the block.
- **If we skip it:** The next person adding a marquee will find two implementations and guess wrong.

### 13. **The sitemap claims every URL changed on every build** — `src/app/sitemap.ts:7,12-33`
- **What this is:** `const now = new Date()` is used as `lastModified` for the home page, projects index, blog index and every project.
- **Problem:** Crawlers are told untouched pages changed, every deploy. Post routes already use `publishedAt` correctly.
- **Fix:** Drop `lastModified` for the routes with no real date, or derive it from content. One line each.
- **If we skip it:** Crawl-budget noise and a sitemap that cannot be trusted to show what actually changed.

---

## Nice to have

### 14. **The kinetic grid keeps a `requestAnimationFrame` callback running while idle** — `src/components/ui/kinetic-grid.tsx:431-458`
- **What this is:** The loop already skips repainting when nothing moves and stops when hidden or reduced-motion, but it still reschedules itself every frame while the hero is visible and idle.
- **Problem:** A permanent 60 fps callback keeps the main thread from going fully idle on laptops and phones.
- **Fix:** Stop the loop after N idle frames and restart it on `pointermove`/`click`; the listeners already exist for input.
- **If we skip it:** Small, continuous battery cost on the most-visited page.

### 15. **Blog category chips follow post order, not a stable order** — `src/lib/blog.ts:128-129`
- **What this is:** `getBlogCategories()` returns categories in the order they first appear in the date-sorted post list.
- **Problem:** Publish a post in a new category and the chip row reorders. The test pins today's content, so it will not catch the drift.
- **Fix:** Add `.sort()` to the returned array.
- **If we skip it:** Harmless reordering between deploys, with a test that silently follows it.

### 16. **User-controlled text goes into the email subject unmodified** — `src/app/api/contact/route.ts:198`
- **What this is:** `subject: \`New inquiry from ${name}\`` — `name` is trimmed and length-checked but internal CR/LF is allowed.
- **Problem:** Newlines in a subject are the classic email-header injection vector. Resend's JSON API very likely encodes the subject, so this may be theoretical — but it costs one line to remove.
- **Fix:** Strip `[\r\n]` from `name` before building the subject.
- **If we skip it:** Probably nothing; worth confirming once against Resend's handling.

### 17. **No README** — repository root
- **What this is:** There is no `README.md`; setup, env vars, content format and deploy steps live only in code comments and `.env.example`.
- **Problem:** A new owner (or future you) must reverse-engineer `npm run dev`, the three env vars, the MDX frontmatter and the test commands.
- **Fix:** A 20-line README: install, env vars, content frontmatter, `npm run typecheck|lint|test`, deploy note.
- **If we skip it:** Onboarding cost every time the project is picked up again.

### 18. **An untracked 352 KB Obsidian vault sits inside the repo** — `improvments/`
- **What this is:** Notes, PDFs and two minified Obsidian plugin bundles (`main.js`, 235 KB and 28 KB) in `improvments/`, not tracked and not ignored.
- **Problem:** Repo-wide searches and editor indexing include it, and a careless `git add .` commits third-party plugin code. The folder is your work, so this is a housekeeping note, not a deletion request.
- **Fix:** Add `improvments/` to `.gitignore`, or move it outside the repo.
- **If we skip it:** Nothing breaks today; the repo gets noisier and eventually carries code nobody reviewed.

---

**Verdict:** The foundation is good: real project case studies, a real MDX blog, clean typed data, sensible route structure, and the usual Next conventions. The risk is concentrated in two places: credibility (fake testimonials and stock photography presented as the author's) and the contact path (untested, bypassable rate limit, wrong ordering). Fix the Must-fix items before showing this to anyone who might hire you; the rest is hygiene. Nothing here requires new architecture or a new dependency.

**Lean:** -400 lines, -0 dependencies possible. Deleting the fabricated testimonials, dead marquee CSS, duplicated footer constants and unused image hosts gets most of it; replacing the WebGL intro with the existing SVG/CSS fallback would remove roughly another 1,200 lines.

**Not checked:** `experience-section.tsx`, `skills-section.tsx` and the prose of `content/blog/*.mdx`; most test bodies (only names and a few assertions were read); `globals.css` outside the greps; the internals of `liquid-glass-logo-reveal.tsx`; `blog-index.tsx` and `talk-resources-section.tsx`; `mdx-components.tsx`; `manifest.ts`/`robots.ts`/`next.config.ts` redirects beyond reading; `improvments/` contents. No build, Lighthouse run, or runtime profiling — findings 6–9 are code-reading conclusions, not measurements.
