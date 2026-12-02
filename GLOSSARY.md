# alizeesaura.com

Portfolio of Alizée Saura, freelance art director. Visitors browse her projects; Alizée edits all content herself in Prismic.

## Language

### People

**Visitor**:
A person browsing the site, often a recruiter or a client.
_Avoid_: User, viewer

**Alizée**:
The owner of the site and its only editor.
_Avoid_: Editor, admin, client

### Content

**Project**:
A piece of work shown on the site, with a title, tags, a cover, a gallery and an optional external link.
_Avoid_: Work, case study, item

**Cover**:
The header image of a project page: full, uncropped, shown first at the top of the media column, before the gallery.
_Avoid_: Hero, main image, thumbnail (the strip shows the thumbnail, not the cover)

**Thumbnail**:
The 3:2 crop of a cover that Alizée frames herself, used in the strip.
_Avoid_: Preview, vignette

**Gallery**:
The ordered media of a project that follow its cover.
_Avoid_: Album, slideshow

**Gallery item**:
One image or one Vimeo/YouTube video of a gallery, shown at its natural ratio.
_Avoid_: Slide, asset

**Tag**:
A discipline label attached to a project (for example "AO").
_Avoid_: Category, discipline, keyword

**External link**:
The optional link of a project to the live work or a collaboration, with a free label.
_Avoid_: CTA, website link

**Availability**:
Alizée's free-text status shown in the footer; empty means hidden.
_Avoid_: Status, "Available" badge

**Legal notice**:
The publisher and host information shown in a dialog from the About page.
_Avoid_: Terms, legals, mentions

### Browsing

**Home list**:
The `projects` field of the home page in Prismic: the rows Alizée orders by drag and drop. It is raw editor input (it can hold empty rows, broken links and duplicates) and the only source of the display order. A project absent from it is never shown in browsing.
_Avoid_: Project order, playlist

**Project sequence**:
The data derived from the Home list: its valid projects in the same order, without empty rows, broken links or duplicates. It is what the strip, Prev / Next and Close read; it has no visual form.
_Avoid_: Project list, feed

**Strip**:
The single persistent row of cards that the visitor sees, mounted once in the layout. It renders the project sequence on the home page and on the About page (as a looping row, plus its clones for the loop), and becomes a swipeable carousel below 768 px. On the About page the whole strip is muted and acts as one link to the home, instead of one link per card.
_Avoid_: Slider, marquee, gallery

**Card**:
One project in the strip: its thumbnail, with its title and tags revealed on hover or focus. A project shown several times by the loop's clones has several cards.
_Avoid_: Tile, slide

**Current page**:
The menu entry matching the page being viewed, such as About on the About page, exposed with `aria-current="page"`.
_Avoid_: Active page, active link

**Loader**:
The first-visit animation that groups the thumbnails of all the projects and spreads them into the strip, shown once per session.
_Avoid_: Splash, intro

**Active card**:
On the mobile carousel, the card crossing the middle of the strip; it shows its title and tags, as a hovered card does on desktop.
_Avoid_: Current card, selected card

**Dimming**:
The temporary fade of the other cards, the header and the footer while a card is hovered or focused. It follows the visitor's action and ends with it.
_Avoid_: Overlay, blur, muted

**Muted**:
The permanent reduced emphasis of the strip on the About page. It is a state of the page, not a reaction to the visitor.
_Avoid_: Dimmed, faded

**Close**:
The project action that returns to the home with the strip centered on the project just left, or at its start when that project is an unlisted project.
_Avoid_: Back

**Unlisted project**:
A published project absent from the Home list. It is reachable by its URL but has no Prev / Next and never appears in the strip.
_Avoid_: Hidden project, draft

**Prev / Next**:
Moving to the previous or next project in the project sequence, looping from the last to the first.
_Avoid_: Previous/next page, pagination
