# Spec — alizeesaura.com

Status: ready-for-agent. Source: grilling session with Timothé (2026-11-30)
and the Figma file `Alizee Saura - Website` (page `Boards`).

## Problem Statement

Alizée Saura, a freelance art director based in Lyon, has no website to show
her work. She needs a portfolio that looks exactly like the design she made
in Figma (a dark, minimal site built around a strip of project thumbnails), that
she can update herself without a developer, and that recruiters and clients
(often abroad) can browse quickly on desktop and mobile.

## Solution

An English-only static site at `alizeesaura.com`, built with Nuxt 4 and
Prismic from Timothé's starter, hosted on Netlify. Three templates:

- **Home**: a horizontal strip of project thumbnails that scrolls by itself in
  a loop and can be driven with the wheel or by dragging. Hovering (or
  focusing) a card dims the rest of the page and shows the project title and
  tags around it. On mobile it becomes a swipeable carousel where the active
  slide shows its title and tags.
- **Project**: a centered column of media (cover first, then the gallery:
  images or Vimeo/YouTube videos at their natural ratio), with the title,
  tags and an optional external link on the left, and Close / Prev / Next on
  the right.
- **About**: a short bio, Contact and Instagram links, "All rights
  reserved." and a "Legals terms." link opening a modal with the legal
  notice. The strip moves down below the bio, muted; clicking anywhere on it goes back to the home.

The strip is one persistent element: it stays mounted across pages and
animates between its home position, its about position, and the project
page (the clicked card grows into the cover at the top of the column).
A loader groups the thumbnails of all the projects at the center on the first visit, then
spreads them into the strip.

Alizée edits everything in Prismic: projects, their order, the bio, the
legal notice, the availability status and her contact links.

## User Stories

### Visitor — home

1. As a visitor, I want to see all of Alizée's projects as a strip of thumbnails on the home page, so that I grasp the range of her work at a glance.
2. As a visitor, I want the strip to scroll by itself, so that the page feels alive without me doing anything.
3. As a visitor, I want the strip to loop endlessly, so that I never hit an end and can keep browsing.
4. As a visitor, I want to drive the strip with my mouse wheel or trackpad, so that I can move to a project faster than the auto-scroll.
5. As a visitor, I want to drag the strip, so that I can browse it like a physical film strip.
6. As a visitor, I want the auto-scroll to pause while I hover, focus or drag the strip, so that the card I'm looking at doesn't slide away.
7. As a visitor hovering a card, I want the rest of the page to dim and the project title and tags to appear around that card, so that I know what it is before clicking.
8. As a visitor, I want to click a card and see it grow into the project page, so that the navigation feels continuous.
9. As a mobile visitor, I want to swipe through the cards as a carousel, so that I can browse with one thumb.
10. As a mobile visitor, I want the centered slide to show its title and tags, so that I get the same information as the desktop hover.
11. As a first-time visitor, I want a short loader where thumbnails spread into the strip, so that the site opens with a signature moment.
12. As a returning visitor in the same session, I want to skip the loader, so that I'm not slowed down.

### Visitor — project

13. As a visitor, I want to see the project cover at full size at the top of the column, so that the transition from the strip lands on the same image.
14. As a visitor, I want to scroll through the project's images and videos at their natural ratio, so that I see the work uncropped.
15. As a visitor, I want videos from Vimeo or YouTube to play inside the column, so that I see motion work without leaving the site.
16. As a visitor, I want to read the project title and tags next to the media, so that I know the client and the disciplines involved.
17. As a visitor, I want an optional external link with a free label ("View Website", "BETC Collaboration"), so that I can see the live work or the collaboration.
18. As a visitor, I want Prev and Next buttons following the home order and looping from the last to the first project, so that I can browse every project without going back.
19. As a visitor, I want Close to bring me back to the home with the strip centered on the project I left, so that I keep my place.
20. As a mobile visitor, I want the title, tags and link above the media and Prev / Next in a bottom bar, so that the layout fits a narrow screen.

### Visitor — about, header, footer

21. As a visitor, I want an About page with Alizée's bio, so that I know who she is and what she does.
22. As a visitor, I want Contact (email) and Instagram links, so that I can reach her.
23. As a visitor, I want to see whether Alizée is currently available, so that I know if it's worth contacting her now.
24. As a visitor, I want to open the legal notice in a modal from the About page, so that I can check who publishes the site without leaving the page.
25. As a visitor on the About page, I want the strip below the bio, and clicking anywhere on it to take me back to the home, so that I can return to the projects. For a keyboard or screen reader user the strip is then a single tab stop with an accessible name such as "Back to the projects", instead of one stop per card.
26. As a visitor, I want the header to show "Digital Art Director", the site name "Alizée Saura" linking to the home, and About, so that I can always get back.
27. As a visitor reaching a wrong URL, I want a minimal 404 page in the site's style with a link to the home, so that I'm not stuck.

### Visitor — accessibility (RGAA)

28. As a keyboard user on the home page, I want to tab through the cards and see the same title and tags as on hover, so that I get the same information as a mouse user.
29. As a keyboard user, I want a pause button for the auto-scroll that appears when I focus it (visually hidden otherwise), so that I can stop the moving content (RGAA 13.8).
30. As a screen reader user on the home page, I want each card to have an accessible name (project title), so that I know where each link goes.
31. As a user who prefers reduced motion, I want no auto-scroll, no loader and no growing transition, so that the site doesn't make me uncomfortable.
32. As a keyboard user, I want the legal modal to trap focus, close with Escape and return focus to its trigger, so that I don't get lost.
33. As a screen reader user, I want route changes announced and focus moved to the page title, so that I know the page changed.
34. As a low-vision visitor, I want dimmed text to keep a sufficient contrast, so that I can still read it.

### Visitor — privacy and performance

35. As a visitor, I want embedded videos not to drop tracking cookies, so that I don't need to accept a cookie banner.
36. As a visitor, I want the site to load fast on mobile, so that I don't leave before seeing the work.
37. As a visitor sharing a project link, I want a preview with the project cover and title, so that the link looks good on social networks.

### Alizée — editing

38. As Alizée, I want to create a project with a title, tags, an optional link, a cover and a gallery, so that I can publish new work alone.
39. As Alizée, I want to set the 3:2 crop of my cover used in the strip myself, so that the thumbnail frames my work the way I want.
40. As Alizée, I want the full, uncropped cover to open the project gallery, so that I don't upload the same image twice.
41. As Alizée, I want each gallery item to be an image or a Vimeo/YouTube video, so that I can mix stills and motion.
42. As Alizée, I want to reorder the projects by drag and drop in one list, so that I control what visitors see first.
43. As Alizée, I want a project left out of that list to stay off the strip, so that I can prepare or hide a project.
44. As Alizée, I want to edit my bio and legal notice, so that I keep them up to date.
45. As Alizée, I want to edit my availability text (empty hides it), so that the footer reflects my schedule.
46. As Alizée, I want to set my email and Instagram once, so that every place showing them stays consistent.
47. As Alizée, I want to preview a draft project before publishing, so that I check it looks right.
    Previews run on the `develop` deploy only ("Staging" preview in Prismic): the Prismic toolbar they need is off in production.
48. As Alizée, I want the site to update by itself after I publish, so that I don't need Timothé.
49. As Alizée, I want required fields and short hints in the editor, so that I can't publish a broken project.

### Timothé — maintenance

50. As Timothé, I want models in code pushed to Prismic, so that the content structure is versioned.
51. As Timothé, I want `develop` deployed as a preview and `main` as production, so that Alizée can review before going live.
52. As Timothé, I want the prev/next and video URL logic covered by unit tests, so that I can refactor safely.

## Implementation Decisions

### Project setup

- Duplicated from `prismic-nuxt-4-starter` at commit 606ed7a without its
  history; the starter's commercial font (TT Norms Pro) is not carried over.
- Prismic repository `alizee-saura` and Netlify site on Timothé's accounts,
  Alizée invited as editor. Domain `alizeesaura.com` owned by Alizée.
- Static generation with the `netlify-static` preset; `develop` is a branch
  deploy (preview), `main` is production; a Prismic webhook triggers the
  production build on publish.
- English only: a single locale `en-us`, no URL prefix; `@nuxtjs/i18n` is
  kept with that one locale. Routes: `/`, `/about`, `/projects/:uid`,
  declared in the route schema (single source of routes).
- No analytics, no contact form, no consent banner.
- Font: PP Neue Montreal, three static weights (400, 500 and 700) subset to Latin, web
  license bought by Alizée. Its license must allow the files in a public
  repo, otherwise the repo goes private.

### Starter cleanup

- Remove the starter types that have no template here (`archive_page`,
  `project_listing_page`, `menu` unless the header needs it) and all
  starter slices (`AllFieldsTest`, `ContactSlice`, `MediaSlice`,
  `ProjectFeedSlice`, `SimpleTextSlice`). Models are changed through the
  Prismic CLI / Type Builder and the generated files regenerated, never
  edited by hand.

### Content model (no slices)

- **`project_page`** (repeatable, uid): `title` (key text, required);
  native Prismic tags as the disciplines shown on the site; `link`
  (optional link) with a free `link_label`; `cover` (image, required) with
  a responsive view `thumbnail` at 3:2 that Alizée crops herself; `gallery`
  (repeatable group): each item is either an `image` or a `video` (embed
  field, Vimeo or YouTube), the `image` being the video's thumbnail when
  both are filled, and `autoplay` (boolean, off by default) playing the
  video as a muted loop with a pause button; SEO fields (meta title, description), share
  image falling back to the cover.
- **`home_page`** (singleton): `projects`, a repeatable group of content
  relationships to `project_page`. Its order is the single source for the
  strip, Prev/Next and the About strip.
- **`about_page`** (singleton): `bio` (rich text), `legal_notice` (rich
  text), SEO fields.
- **`settings`** (singleton): `availability` (key text, hidden when
  empty), `email`, `instagram_url`, default SEO and share image.
- Native tags have no guaranteed display order. If Alizée needs a specific
  order, tags move to a repeatable key text group.

### Modules

- **Project sequence** (pure module): takes the home page's ordered
  relationships and returns the ordered list of valid projects (skipping
  broken or unpublished links), plus, for a given uid, its previous and next
  project with looping. Used by the strip, Prev/Next and Close (which needs
  the index to center the strip). A project missing from the home list stays
  reachable by its URL: it has no previous or next, and Close brings the
  strip back to its start. This is the main test seam.
- **Embed URL** (pure module): normalizes a Prismic embed (Vimeo or
  YouTube) into a privacy-friendly player URL: `youtube-nocookie.com` for
  YouTube, `dnt=1` for Vimeo, plus the ratio from the oEmbed width/height.
- **Strip** (`VProjectStrip`, persistent in the app layout): mounted once,
  its layout depends on the route (home: centered, 265×176 cards, 12 px
  gap; about: below the bio, same cards, muted, the whole strip is one link to the home; between the two
  it only moves down and back up, keeping its position; project:
  hidden after the transition). Auto-scroll loops (cloned items), driven by
  wheel and drag, pauses on hover, focus, drag, or with the pause button,
  and is off with `prefers-reduced-motion`. Mobile (< 768 px): swipe
  carousel with an active slide (scroll-snap).
- **Card**: shows the cropped `thumbnail` view; on hover or focus,
  title above and tags below, rest of the page dimmed with the overlay
  token.
- **Transitions**: home → project fades the home out but the clicked
  card, then a FLIP animation grows the card into the cover at the top of
  the column, then the project page fades in, staggered (title, tags,
  link, Close and header, Prev / Next, rest of the gallery); other route
  changes fade.
  Loader shown once per session (sessionStorage). All disabled with
  reduced motion.
- **Project page**: thin page; fixed side panels on desktop (title, tags
  and link on the left; Close, Prev, Next on the right), centered 589 px
  media column, 12 px gap; stacked layout on mobile.
- **Legal modal**: native `<dialog>` opened by "Legals terms." on the
  About page, focus trap, Escape, focus returned to the trigger.
- **Header / footer**: header "Digital Art Director", site name
  "Alizée Saura" (text, links home), About; footer availability, Contact (mailto), Instagram.
  Mobile: site name top center, About bottom center; on a project, Close top
  right and Prev/Next bottom bar; Contact and Instagram live in the About
  page on mobile.

### Design tokens (from Figma variables)

- Background `brand/primary-grey` `#2c2627`, text `#ffffff`, link underline
  `#ffffff26`, dimming overlay `#0101014d`.
- Typography: PP Neue Montreal, weights 400 / 500 / 700. H1 12 px / 1.1;
  Overtitle 700, 14 px (16 px from 768 px) / 1.2; body LG 20 / 1.6,
  MD 16 / 1.5, SM 14 / 1.4 (site default), XS 12 / 1.5; menu label
  500, 14 px / 1.2.
- Side margin 24 px, media gap 12 px, about cards gap 24 px.
- Breakpoint: desktop layout from 768 px, fluid sizes between 768 and
  1440 px (the 589 px column and side panels are tight around 768–1024 px:
  check in review).

## Testing Decisions

- A good test checks external behavior through the module's public
  interface (inputs → outputs), never internal state or implementation
  details, so refactors don't break it.
- Seams, from highest to lowest:
  1. **Project sequence** (unit, `test/unit`): order kept from the home
     list; broken/unpublished relationships skipped; prev/next loop at both
     ends; single project (prev and next are itself or hidden); unknown uid.
  2. **Embed URL** (unit, `test/unit`): YouTube watch / short / youtu.be
     URLs → nocookie embed; Vimeo URL → player URL with `dnt=1`; ratio from
     oEmbed dimensions; unsupported provider handled.
- The strip, transitions and loader are checked in the browser (keyboard,
  reduced motion, mobile) rather than unit tested.
- Prior art: the starter's pure-module tests under `test/unit/utils/`
  (media aspect ratio, Prismic image and media helpers), run by the `unit`
  Vitest project in Node.
- Full check before a commit: `pnpm test`, `pnpm lint`, `pnpm typecheck`,
  `pnpm generate`.

## Out of Scope

- A second language (the structure allows adding it later).
- Analytics, contact form, cookie consent.
- Project filtering by tag, a separate project list page, an archive.
- Lightbox on gallery media.
- A tablet-specific design (fluid between the two Figma widths instead).
- Writing the legal notice text (Alizée and Timothé provide it).

## Further Notes

- Not yet read in Figma (MCP quota on the Starter plan): exact hover and
  active states of `MenuItems`, `Links` and `Button`, and prototype links.
  Read them when building those components.
- Open content questions for Alizée: the "AO" tag on an English site, which
  bio wording to keep (desktop, mobile and page `Test` differ).
- "About" stays visible on the About page in Figma: treat it as the current
  page state (`aria-current="page"`), plain white with no underline.
- Setup steps (Prismic repo, Netlify, webhook, domain, favicons, share
  image, font files) are tracked in `TODO.md`.
