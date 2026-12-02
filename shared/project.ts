import { isFilled, type ImageField, type KeyTextField } from '@prismicio/client'

type Cover = ImageField<'thumbnail'>

/** What a project document and a project linked from the home page list (strip) have in common. */
export interface ProjectSource {
    uid?: string | null
    /** Native Prismic tags: no guaranteed display order. */
    tags: string[]
    data?: {
        title?: KeyTextField
        cover?: Cover
        meta_image?: ImageField
    }
}

export interface ProjectView {
    /** Title, or the uid when the editor left it empty. */
    title: string
    tags: string[]
    /** The full, uncropped cover. Undefined when empty. */
    cover: Cover | undefined
    /** The 3:2 crop of the cover that Alizée frames herself, with the dimensions Prismic gives it. */
    thumbnail: Cover['thumbnail'] | undefined
    /** Image for social previews: the SEO image, else the cover. Undefined means the site default applies. */
    shareImage: ImageField | undefined
}

/** The fields of a project every reader needs (card, page, meta, sitemap), with their fallbacks in one place. */
export function getProjectView(source: ProjectSource): ProjectView {
    const { title, cover, meta_image: metaImage } = source.data ?? {}
    const filledCover = isFilled.image(cover) ? cover : undefined
    const thumbnail = filledCover && isFilled.image(filledCover.thumbnail) ? filledCover.thumbnail : undefined

    return {
        title: title || source.uid || '',
        tags: source.tags,
        cover: filledCover,
        thumbnail,
        shareImage: isFilled.image(metaImage) ? metaImage : filledCover,
    }
}
