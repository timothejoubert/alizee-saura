# Lighthouse mobile audit

Audit for issue #35 (LCP image priority, no layout shift on hydration,
Lighthouse on mobile). Measured on 2026-12-09 on the branch of PR #48 (first-visit
loader and card to cover transition), with the real Prismic content (6 projects).

## How it was measured

```bash
pnpm install && pnpm generate
npx serve dist -l 4173 -n
# Lighthouse 13.7, mobile preset (Moto G Power, simulated Slow 4G, 4x CPU), headless Chrome
npx lighthouse http://localhost:4173/<path> --form-factor=mobile \
  --throttling-method=simulate --only-categories=performance,accessibility \
  --chrome-path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --chrome-flags="--headless=new --no-sandbox" --output=json
```

- Each Lighthouse run starts on a clean profile, so the home run **with loader**
  is a first visit (the loader plays). The **without loader** run adds
  `--force-prefers-reduced-motion` to the Chrome flags: the inline script then
  skips the loader, the same state as a second visit in the session.
- One run per page and state (variation between two runs of the same build:
  about 0.1 s of LCP, 1 point of score). The raw JSON reports are not committed.

## Results

| Page | State | Perf | A11y | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Home | with loader | 100 -> 100 | 100 | 0.9 s | 0.9 s -> 0.9 s | 0 ms | 0 |
| Home | no loader | 97 -> 97 | 100 | 0.9 s | 2.5 s -> 2.5 s | 0 ms | 0 |
| Project (`/projects/celestins`) | - | 98 -> 97 | 100 | 0.9 s | 2.4 s -> 2.5 s | 10 ms | 0 |
| About | - | 96 -> 98 | 100 | 0.9 s | 2.7 s -> 2.4 s | 0 ms | 0 |

Format: before -> after the fix below. The simulated LCP does not move beyond the
run to run noise; what changed is observed in the trace (see below).

## What was checked

- **LCP element.** Home with loader: the logo text (the strip is transparent
  while the loader plays, so cards are not LCP candidates). Home without
  loader and About: the first card image of the strip. Project: a gallery image
  under the cover. Page weights: 262-367 KiB, of which the entry chunk is
  133 kB transferred.
- **Priority.** The project cover was already `loading="eager"` +
  `fetchpriority="high"`. Strip cards were all `loading="lazy"`, including the
  one in sight: this was the only real LCP priority defect (Lighthouse
  `lcp-discovery`: "lazy loaded", "no fetchpriority").
- **Responsive images.** Prismic imgix `srcset` / `sizes` come from
  `getImageSizes` (100vw on mobile for the gallery, 90vw for cards, 41vw / 265 px
  from md). `auto=format,compress` serves AVIF / WebP; the LCP card is 35 kB. No
  oversize beyond 13 kB on one card (Lighthouse `image-delivery`).
- **CLS on hydration: 0 on every page.** Media boxes take their ratio from the
  field dimensions (`width` / `height` on every `<img>`), the loader is client
  only and never in the server HTML. Lighthouse lists no layout shift at all,
  header and footer included.
- **Inline loader script.** One 230-byte synchronous script in `<head>`
  (path + `sessionStorage` + media query, in a `try`): no measurable cost on
  FCP (0.9 s with or without it) or TBT.
- **JS.** Entry chunk 364 kB raw, 133 kB transferred; 48 kB reported unused on
  load. TBT 0-10 ms. Filed (#50).
- **Render blocking.** `entry.css` and `layout.css` (2 kB each) block render
  (150-300 ms in the simulation, FCP stays 0.9 s). Filed (#50).
- **Accessibility score: 100** on every page (the loader is `aria-hidden`, and
  skipped with `prefers-reduced-motion`, which the audit's reduced-motion runs
  confirm for the home).

## Fixed

- `perf: fetch the first strip card at high priority instead of lazily`:
  `VProjectCard` gets a `priority` prop (`loading="eager"` +
  `fetchpriority="high"`), set by `VProjectStrip` on the first card of the real
  list (not on the loop clones). In the trace the LCP image's resource load
  delay on the home without loader dropped from 62 ms to about 6-30 ms, and
  Lighthouse now sees it as eager and priority hinted.

Tried and dropped: eager on the first three strip cards (more bytes on mobile
where one card is in sight, no gain), and eager on the first gallery image
under the cover (+34 kB on the project page, no LCP gain).

## Filed

- #49 Measure LCP on a real mobile device and network (the simulated 2.4-2.5 s
  on image pages comes from the cold connection to `images.prismic.io` and the
  throttled download, not from the markup).
- #50 Trim the entry JavaScript and the two render-blocking stylesheets.
- #51 Re-run the audit once PP Neue Montreal is added (no font file is
  committed yet: font swap CLS and preload could not be measured).

## Not measured

- A real device and a real network: the figures are Lighthouse's simulated
  throttling on a laptop, served by `serve` (no HTTP/2, no Netlify cache headers
  or CDN).
- The cost of the loader animation and of the card to cover transition at
  runtime (INP, frame rate): Lighthouse measures the load only.
- `prefers-reduced-motion` was only emulated through the Chrome flag on the
  home load, not on the transition.
- The `/preview` page and the Prismic toolbar (not loaded when
  `NUXT_PUBLIC_SITE_ENV=production`).
