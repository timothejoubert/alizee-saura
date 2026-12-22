import { getAspectRatio } from '~/utils/media/aspect-ratio'
import { getPrismicEmbed, type PrismicEmbed } from '~/utils/prismic/embed'
import { getPrismicImage, type PrismicImage } from '~/utils/prismic/image'
import { getPrismicVideo, type PrismicVideo } from '~/utils/prismic/video'

export type PrismicVideoMedia = { kind: 'video', video: PrismicVideo } | { kind: 'embed', embed: PrismicEmbed }
export type PrismicMedia = { kind: 'image', image: PrismicImage } | PrismicVideoMedia

/** What a video field holds, a video file before an embed. Undefined when it holds neither. */
export function parsePrismicVideoMedia(field: unknown): PrismicVideoMedia | undefined {
    const video = getPrismicVideo(field)
    if (video) return { kind: 'video', video }

    const embed = getPrismicEmbed(field)

    return embed ? { kind: 'embed', embed } : undefined
}

/**
 * What a media field holds, parsed once: an image, then a video file, then an embed (YouTube, Vimeo or
 * another provider). The single place for that precedence. Undefined when the field is empty.
 */
export function parsePrismicMedia(field: unknown): PrismicMedia | undefined {
    const image = getPrismicImage(field)

    return image ? { kind: 'image', image } : parsePrismicVideoMedia(field)
}

interface Dimensions {
    width?: number | string
    height?: number | string
}

/**
 * CSS ratio of a video box, set at server render and never changed afterwards (no layout shift). First known of:
 * - the `width` + `height` props;
 * - the video's, when known in advance: 9 / 16 for a YouTube Short (its oEmbed dimensions can be 200 × 150),
 *   else the embed's dimensions (YouTube: 200 × 113 for a 16 / 9 video, its `thumbnail_*` ones are always 4 / 3);
 * - the poster image's;
 * - else undefined: the CSS default, 16 / 9.
 */
export function getVideoBoxRatio(media: PrismicVideoMedia | undefined, size: Dimensions, poster?: Dimensions) {
    const propRatio = getAspectRatio(size.width, size.height)
    if (propRatio) return propRatio

    const embed = media?.kind === 'embed' ? media.embed : undefined
    if (embed?.source?.vertical) return '9 / 16'

    return getAspectRatio(embed?.width, embed?.height) || getAspectRatio(poster?.width, poster?.height)
}
