# AGENTS.md

Portfolio of Alizée Saura, freelance art director (alizeesaura.com).
Personal project of Timothé, duplicated from `prismic-nuxt-4-starter`
(commit 606ed7a). This file only adds what is specific to the site on top of
the conventions in `../home/docs/`.

- Product spec: `docs/spec.md` (decisions, user stories, scope). Read it
  before any feature work.
- Figma: `https://www.figma.com/design/50IlSuACiDdbV8DJ8aAy7j/Alizee-Saura---Website`
  (page `Boards` is the reference, page `Test` holds older iterations).
- Prismic repository: `alizee-saura`. Alizée edits the content herself:
  keep the models simple, with required fields and editor hints.
- A fix or convention found here that isn't site-specific is ported back to
  the starter.
- Debugging Prismic, rendering, deploy or a11y: check
  `../home/docs/learnings.md` first; add an entry there when a fix cost time.
- Baseline target: Widely available. A newer feature needs a fallback or
  progressive enhancement (see "Platform first" in
  `../home/docs/front-conventions.md`).

## Site specifics

- English only: single locale `en-us`, no URL prefix. `@nuxtjs/i18n` stays
  so a second locale can be added later.
- Static site on Netlify (`pnpm generate`, publish `dist`): `develop`
  deploys the preview, `main` the production; a Prismic webhook rebuilds
  production on publish.
- Prismic draft preview (`/preview`, `app/pages/preview.vue`) works on the
  `develop` deploy and locally, never on production: the Prismic toolbar
  loads only when `NUXT_PUBLIC_SITE_ENV` isn't `production`, and the preview
  needs it. Alizée previews on the Netlify `develop` site ("Staging" in
  Prismic). Test a preview change on `pnpm generate` served locally, not only
  in `pnpm dev`: on a static page Nuxt restores the URL's query after
  hydration (see `VPrismicPreviewResolver`, and `../home/docs/learnings.md`).
- No slices: home, about and project pages are built from document fields.
- Font: PP Neue Montreal (commercial, web license bought by Alizée). Never
  commit another commercial font.
- No analytics, no contact form, no cookie banner: Vimeo/YouTube embeds use
  their no-cookie modes.

## Checking a change

`pnpm test` (Vitest), `pnpm lint`, `pnpm typecheck`, then `pnpm generate`,
which fetches the real Prismic repository. Tests live in `test/unit/` (pure
modules, Node) and `test/nuxt/` (Nuxt environment), never next to the code:
Nuxt scans `app/utils/` for auto-imports.

`pnpm type-gen` runs `npx prismic gen types`, which an agent can't run without
`--task-id` and `--user-intent`: run `npx prismic gen types --task-id … --user-intent …`
then `node scripts/sync-prismic-routes.js` instead.

## Architecture

- Route paths come from `getRoutePath(name)` or `prismicRouteByName`
  (`shared/prismic-schema.ts`), never written by hand.
- Media components (`VPrismicMedia`, `VPrismicImage`, `VPrismicVideo`):
  read `docs/media-components.md` before using or changing them.

## Version notes

- Video.js is pinned to an exact 10.x (v10 is recent and moves fast). Its
  web components are client side only, and their tags are listed one by one
  in `VIDEOJS_ELEMENTS` (`app/constants/videojs.ts`, read by
  `vue.compilerOptions.isCustomElement` in `nuxt.config.ts`): add a tag there
  when a template uses a new one. `@videojs/youtube-video` and
  `@videojs/vimeo-video` are optional peers of `@videojs/html` (which
  re-exports them under `@videojs/html/media/*`): pnpm doesn't install
  optional peers, so they stay direct dependencies, at the same version.
  `react` in `node_modules` comes from an optional peer of `@videojs/store`
  and never reaches the bundle.
- Overrides in `pnpm-workspace.yaml` document their reason and drop
  condition in comments: recheck them on every dependency update.
- `@stylistic/stylelint-plugin` v6 reads SCSS under its `scss/` namespace:
  `@stylistic/scss/indentation` is the rule that indents SCSS and `.vue` styles.

## Agent skills

### Issue tracker

GitHub issues on `timothejoubert/alizee-saura` (public), via `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
