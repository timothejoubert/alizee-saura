# Media components

How the Prismic media components render. The browser check still open is
tracked in https://github.com/timothejoubert/prismic-nuxt-4-starter/issues/1.

## Principles

- Prismic components only: `VPrismicMedia`, `VPrismicImage` and
  `VPrismicVideo`; field-agnostic helpers live in `app/utils/media/`.
- Every component renders nothing when its field is empty.
- Shared interface, mapped to the native attribute of the element rendered:

  | Prop | Image | Video file | YouTube / Vimeo / other embed |
  |---|---|---|---|
  | `field` | image field, link to an image | link to a video file | embed field |
  | `width`, `height` | ratio, imgix crop | ratio, space reserved | ratio, space reserved |
  | `loading` | `loading` | thumbnail `loading` | thumbnail `loading` |
  | `alt` / `title` | `alt` (overrides Prismic's) | `title` | `title` |
  | `sizes` | `sizes` | thumbnail `sizes` | thumbnail `sizes` |

  Default ratio: the field's dimensions for an image. For a video, the box
  ratio is set at server render and never changes afterwards (no layout
  shift), first known of: the video's when known in advance (9 / 16 for a
  YouTube Short, else the embed dimensions), the `poster` image's, else 16 / 9.
  A `poster` of another ratio is cropped to the box. The dimensions of YouTube's
  own thumbnail (4 / 3 with baked-in bars) are never used. A video of
  another ratio plays whole inside the box (skin `contain`, bars); a
  background video fills it (`cover`); a file's first-frame thumbnail is
  shown whole (`contain`).

## Types

`app/types/media.ts` is the single place for the props of the three
components; each one only calls `defineProps<VPrismic…Props>()`, and prop docs
live there as JSDoc. Add or change a prop in that file, never inline.

```text
PrismicMediaBaseProps            field, width, height, loading
├── VPrismicImageProps           + alt, sources, copyright, PrismicImageOptions (minus width/height)
├── VPrismicVideoProps           + title, poster, sizes, background, tracks (PrismicVideoTrack[])
└── VPrismicMediaProps           + alt, sizes, title (picked from the two above),
                                   imageProps / videoProps: the type-specific props of each

PrismicImageOptions              NuxtImg options: width, height, sizes, densities, fit,
│                                format, quality, preset, modifiers
└── PrismicImageSource           + media, view?, field?  (one entry of `sources`)
```

- `field` takes the real Prismic field types, as generated in
  `prismicio-types.d.ts`: `PrismicImageFieldValue` (image field, link to
  media, any link), `PrismicVideoFieldValue` (link to media, any link, embed
  field), and their union `PrismicMediaFieldValue` for `VPrismicMedia`, which
  narrows the field before handing it to the right component. `null` and
  `undefined` are accepted, so an optional field needs no `v-if`.
- `modifiers` is `PrismicImageModifiers`: imgix's own parameters, typed by
  `ImgixParams` (imgix-url-builder's `ImgixURLParams`, derived from
  `asImageSrc` in `@prismicio/client`, no extra dependency) minus `w`, `h`
  and `fit`. Spell them as imgix does (`crop: ['faces']`, `sat: -100`).
  `fit`, `format` and `quality` are typed from it too.
- `PrismicImageOptions` is shared by the `<img>` and every `<source>`, and is
  the type of the `getSource(field, options)` options given to the `#sources`
  slot.
- `imageProps` also accepts free `<img>` attributes (`fetchpriority`…).
- Reuse the runtime helpers rather than rewriting them in a component.
  `app/utils/prismic/` turns Prismic fields into normalized objects
  (mirroring `app/utils/media/`). Two carry a rule:
  - `resolvePrismicImage(image, options)` (`app/utils/prismic/image.ts`) is
    the one recipe behind every image URL (`<img>`, `<source>`, video
    poster, Open Graph image). It is pure and returns
    `{ src, width, height, modifiers }` for NuxtImg, `$img.getSizes` or
    `$img(src, modifiers, { provider: 'imgix' })`.
  - `IMAGE_SCREENS` (`app/utils/media/image.ts`) is the one breakpoint list,
    also read by `nuxt.config.ts`; build `sizes` with
    `getImageSizes({ xs: '100vw', md: '33vw' })`, which lists every
    breakpoint (a missing one leaves a range served by a too small image).
  `app/utils/media/image.ts` and `app/constants/videojs.ts` are loaded by
  `nuxt.config.ts`, so they import nothing.

## VPrismicMedia

Dispatches on what the field holds: image → `VPrismicImage`; video file or
embed → `VPrismicVideo`.

- Takes the shared interface flat, plus `image-props` and `video-props` for
  type-specific props. A prop set in both places takes the object's value.
- Image and video thumbnails are separate fields in most models: pass the
  thumbnail through `video-props.poster` (see `MediaSlice`).

## VPrismicImage

Also accepts every `NuxtImg` prop (`sizes`, `densities`, `fit`, `format`,
`quality`, `modifiers`, `preset`, `preload`, `placeholder`…); the provider is
always imgix. `class` and `style` go to the outer element (`<figure>`,
`<picture>` or `<img>`), every other attribute to the `<img>`.
Size and imgix params come from `resolvePrismicImage`, shared with `<source>`,
the video poster and the Open Graph image:

- `width` + `height` crop to that ratio; one of them alone keeps the image's
  ratio; none keeps its size. Size goes through `width`/`height`, never
  `modifiers`.
- `fit` defaults to `cover` (imgix `fit=crop`).
- `srcset` (`<img>` and `<source>`) never goes past the source: imgix upscales, so
  wider candidates are dropped and one at the source width replaces them
  (`limitSrcset`, `getMaxImageWidth`). The default `quality` is applied too.
- `format` sets `fm` and drops `format` from Prismic's `auto=compress,format`
  (imgix's `auto=format` wins over `fm`), keeping `compress`.
- Merge order: the params Prismic puts in the URL (`rect`, `auto`…), then
  `fit`, `format` and `quality`, then `modifiers`, which have the last word.
- Blur-up (`blur-up`, default `true`): while the image loads, a 24 px wide
  imgix copy of it shows as the `<img>` background, blurred with
  `filter: blur(16px)` (`data-blur-up` attribute); on `load` or `error` the
  background goes and the filter eases to none in 0.4 s (no transition with
  `prefers-reduced-motion`). `clip-path: inset(0)` keeps the blur inside the
  box. An image already loaded at mount (cached, or loaded before hydration)
  skips it. A `<noscript>` style at the end of the body cancels the filter
  without JS: in the `<head>` it breaks `@nuxt/icon`. Turned off with
  `:blur-up="false"` where the image must show sharp at once (the project
  cover, end of the strip → project transition). The placeholder is a CSS
  background, so it isn't lazy: every placeholder of a page loads with it
  (under 1 kB each). With art direction, it comes from the main field.

Rendered element:

- `<picture>` when a `sources` prop or a `#sources` slot is given.
  - `sources`: `{ media, view? | field?, ...NuxtImg options }[]`. `view` is a
    responsive view of the main field, `field` another image field; options
    left out inherit the component's props, except `width` and `height`: each
    view or field keeps its own ratio unless given one.
  - `#sources` slot: hand-written `<source>` elements, rendered before the
    `<img>`. It receives `getSource(field, options)`, which returns the
    `srcset`, `sizes`, `width` and `height` of a field (or `options.view`)
    built like the `<img>`: `<source media="…" v-bind="getSource(field)">`.
- `<figure>` when the field has a `copyright` or a `#caption` slot is given
  (may wrap a `<picture>`). `<figcaption>`: caption slot first, then the
  copyright in a `<small>`, prefixed with `©` from i18n. A `copyright` prop
  overrides the field's; `copyright=""` hides it.
- `<img>` otherwise.

## VPrismicVideo

Player: Video.js 10 (version notes in `AGENTS.md`). Same controls for
files, YouTube and Vimeo; default skin, themed per site through its CSS custom properties.
They cross the skin's shadow root, so they are set on the `VPrismicVideo` root:
`--media-accent-color` and `--media-accent-text-color` (sliders, focus ring),
mapped to the site theme's `primary` / `on-primary`. Others a site may set:
`--media-foreground`, `--media-background`, `--media-controls` (control bar
background), `--media-control-radius`, `--media-font-family`.

### Facade (default)

- Server-rendered thumbnail at the `width`/`height` ratio (no layout shift)
  with a real `<button>` to play.
- Video.js is imported on click, then playback starts (`autoplay` on the
  media) and focus moves to the player container. Its poster is the
  thumbnail's `currentSrc` (the srcset candidate already downloaded), so
  the click fetches no second image. A browser that refuses
  the autoplay leaves the skin's play button.
- Thumbnail source, first available:
  1. `poster` prop: Prismic image field (through imgix at the ratio) or URL;
  2. embed field `thumbnail_url` (YouTube / Vimeo / other);
  3. video file: `<video preload="metadata">`, which shows its first frame.
- Privacy: `youtube-nocookie.com`, Vimeo `dnt`; no provider iframe or script
  loads before the click. Only the embed thumbnail image (step 2 above) is
  fetched from the provider (`i.ytimg.com`, Vimeo's CDN); a `poster` avoids it.

### Background mode (`background` prop)

Autoplay, muted, loop, `playsinline` and a pause button. It starts even with
`prefers-reduced-motion`: the pause button is the RGAA 13.8 control, and a
decorative loop is part of the design.

- It plays only while visible in the viewport and pauses when it leaves it.
  A visitor's pause is kept when they scroll back.
- The toggle sits at the bottom right, like the facade's play button. On a
  device with hover it shows on hover or keyboard focus only; on touch it
  stays visible.

- Video file: plain native `<video>`, no Video.js (no controls to show).
- YouTube / Vimeo: Video.js loaded when the player enters the viewport, still
  through nocookie / `dnt`. Accepted trade-off: the provider is contacted on
  display, without a click.

### Captions

`tracks` prop: `{ field (link to a .vtt) | src, srclang, label, kind, default }[]`,
rendered as `<track>` on video files. Site models add the field when needed.
The `<video>` then gets `crossorigin="anonymous"`: the `.vtt` host must send
CORS headers (to check on Prismic's media CDN).

### Other providers

Embeds other than YouTube and Vimeo render the `html` Prismic stores, injected
only after the click on the thumbnail, inside a box at the field's ratio. The
provider's own player then needs a second click: its markup can't be told to
autoplay. No background mode for them.

## Accessibility caveats (RGAA)

- YouTube and Vimeo captions are drawn inside the provider iframe, not by
  Video.js; YouTube caption tracks only appear once playback starts.
- Fullscreen on YouTube / Vimeo shows the provider's own controls.
- The other-provider `html` fallback carries no accessibility guarantee
  (missing iframe `title`, focus inside a cross-origin frame).
- Test keyboard, focus after the click, and screen reader announcements on
  the three kinds in the slice simulator (`AllFieldsTest`).
