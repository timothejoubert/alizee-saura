# TODO

Every task left before going live, from `docs/spec.md`. Check a box when
the task is committed (and verified in the browser for front-end work).

## Setup

- [x] Prismic repository `alizee-saura`, models pushed (4 types, no slices).
- [x] Responsive view `thumbnail` (795×530, 3:2) on the project cover.
- [x] Invite Alizée to the Prismic repository.
- [x] Mark the required fields in the Type Builder (project title, cover, uid) and add editor hints where useful.
- [x] Register the preview and simulator URLs (`npx prismic preview add`, `npx prismic preview set-simulator`), or drop the slice simulator page and its `libraries` entry since the site has no slices.
- [x] Netlify Staging linked to develop, with prismic webhook
- [ ] Netlify site: build `pnpm generate`, publish `dist`, `develop` as branch deploy (preview), `main` as production.
- [ ] `.env.netlify`: `NUXT_PUBLIC_SITE_URL=https://alizeesaura.com`, `NUXT_PUBLIC_SITE_ENV=production`.
- [ ] Prismic webhook on publish → Netlify build hook (production).
- [ ] Domain `alizeesaura.com` pointed to Netlify, HTTPS, `www` → apex.
- [ ] Dependencies: `pnpm outdated`, `pnpm update --latest`, `pnpm audit`, in a separate `chore(deps)` commit (front conventions).

## Design tokens and assets

- [x] Dark theme colors from Figma (background, text, line, overlay).
- [ ] PP Neue Montreal variable `.woff2` + `@font-face` (weights 450 and 530) once Alizée has bought the web license; check the license allows the files in a public repo, otherwise make the repo private.
- [ ] Restore the main font preload plugin (removed with the starter font, `app/plugins/00.head.ts`).
- [ ] Typography tokens: 14 px everywhere, body weight 450 / line-height 1.4, menu labels weight 530 / line-height 1.2; drop the starter's unused heading mixins and fluid font sizes that don't apply.
- [ ] Spacing tokens: side margin 24 px, media gap 12 px, about covers gap 24 px (the Figma has two conflicting scales: use the values actually used).
- [ ] Logo `a~` as SVG (header, favicon).
- [ ] Favicons, `apple-touch-icon.png`, `site.webmanifest`, `share.jpg` (1200×630).

## Layout: header and footer

- [x] Header "Digital Art Director" + About, footer availability, Contact (mailto), Instagram (from `settings`), 65 px high.
- [ ] Logo `a~` centered in the header, linking to the home.
- [ ] Hover and active states of `MenuItems`, `Links` (underline `#ffffff26`) and `Button` from Figma (not read yet: Figma MCP quota).
- [ ] "About" in its active state on the About page (`aria-current="page"`).
- [ ] Mobile: logo top center, About bottom center; no availability / Contact / Instagram in the footer (they live in the About text).
- [ ] Project page: header dimmed, Close / Prev / Next instead of the footer links.
- [ ] Hovering a cover dims the header and footer too (shared state at the layout level).

## Home: project strip

- [x] `VProjectStrip` + `VProjectCard`: looping auto-scroll, wheel, drag,
  pause on hover / focus / drag, pause button visible on keyboard focus,
  no auto-scroll with reduced motion, scroll-snap carousel below md.
- [x] Project order from the home page list (`project-sequence`, tested).
- [ ] Fix lag on scroll and drag in VProjectStrip animation (very laggy after some second of animation)
- [ ] Check in the browser: loop seams, drag vs click, wheel, keyboard
  focus bringing a card into view, mobile active slide, with 1, 3 and
  10+ projects.
- [ ] Check the dimmed text contrast and the visible focus on covers
  (RGAA).
- [ ] Persistent strip: mount it once in the layout and move it by route
  (home: centered, 265×176, gap 12; about: below the bio, 283×188, gap 24,
  dimmed, still clickable; project: hidden after the transition).
- [ ] Close brings the strip back centered on the project just left.

## Project page

- [ ] Desktop layout: centered 589 px media column (cover first, then the
  gallery, 12 px gap, scrolls); fixed left panel (title centered
  vertically, tags, external link at the bottom); fixed right panel (Close
  centered, Prev / Next at the bottom).
- [ ] Mobile layout: logo + Close on top, title left and tags + link right,
  stacked media (329 px), Prev / Next bottom bar.
- [ ] Prev / Next from `getAdjacentProjects` (loop), hidden with a single
  project.
- [ ] Gallery media at their natural ratio, width fixed; images through
  `VPrismicImage`, videos through `VPrismicVideo`.
- [ ] Embed URL module (tested): YouTube → `youtube-nocookie.com`, Vimeo →
  `dnt=1`, ratio from the oEmbed width / height; check what `VPrismicVideo`
  already does before writing it.
- [ ] External link with its label, opening in a new tab (announced).
- [ ] SEO: meta title / description from the project, share image from the
  cover when `meta_image` is empty.

## About page

- [x] Bio from Prismic.
- [ ] Layout from Figma: "Hello!", bio, "All rights reserved." + "Legals terms." at x 260 / 401 px wide on desktop; Contact + Instagram links in the text on mobile.
- [ ] Legal notice modal: native `<dialog>` opened by "Legals terms.", focus trapped, Escape closes, focus returns to the trigger, `legal_notice` rich text.
- [ ] Strip of covers below the bio (persistent strip, about position).

## Motion

- [ ] Loader on the first visit of the session (sessionStorage): six 84×56
  thumbnails grouped at the center, spreading into the strip.
- [ ] Home → project transition: the clicked card grows into the cover at
  the top of the column (FLIP); fade on other route changes.
- [ ] All motion off with `prefers-reduced-motion`.

## Error and edge cases

- [ ] 404 page in the site's style with a link to the home (check `error.vue` / `VErrorContent`, still on starter styles).
- [ ] Home with no project yet: empty state instead of a blank page.
- [ ] Route change announced and focus moved to the page title (RGAA).

## Content (Alizée, in Prismic)

- [ ] Real projects (title, tags, cover cropped in 3:2, gallery, link), ordered in the Home list; delete the test project `project1`.
- [ ] Settings: email, Instagram URL, availability.
- [ ] About: final bio, legal notice (publisher, SIRET, host Netlify,  embeds without cookies).
- [ ] SEO fields of the Home and About pages, default share image.

## To ask Alizée

- [ ] Tag « AO » on an English site.
- [ ] Which bio to keep (desktop vs mobile wording, page `Test` variant).
- [ ] Legal notice text (publisher, SIRET).
- [ ] Logo `a~` source file.
- [ ] What "Available" becomes when she isn't (free text, or hidden).

## Before going live

- [ ] Full check: `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm generate`.
- [ ] RGAA pass: keyboard on every page, focus order, contrast, reduced motion, screen reader on the strip and the modal.
- [ ] Sitemap & robots.txt
- [ ] SEO & GEO audit
- [ ] Performance: LCP image priority, no layout shift on hydration, Lighthouse on mobile.
- [ ] Recette with Alizée on the `develop` preview, then merge to `main`.
- [ ] `../home/works/<date>-alizee-saura/project.md` and the `../home/ops/sites.md` entry updated once live.
