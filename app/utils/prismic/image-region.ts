import { getImgixSource } from '~/utils/prismic/image'

/** A region of an image, in fractions of its width and height (0 to 1). */
export interface ImageRegion {
    x: number
    y: number
    width: number
    height: number
}

interface PrismicImageLike {
    url?: string | null
    dimensions?: { width: number, height: number } | null
}

/** The crop `rect` (x, y, width, height, in pixels of the original asset) Prismic puts in an image URL. */
function getRect(url: string): [number, number, number, number] | undefined {
    const rect = getImgixSource(url).modifiers.rect?.split(',').map(Number)
    if (rect?.length !== 4 || rect.some(value => !Number.isFinite(value)) || rect[2]! <= 0 || rect[3]! <= 0) return undefined
    return rect as [number, number, number, number]
}

/**
 * Where a view of a Prismic image (a thumbnail, cropped by the editor) sits in the image itself, from the
 * crop `rect` both URLs carry, in pixels of the same original asset. An image without `rect` is the whole
 * asset, its dimensions being the asset's. Undefined when the view has no crop or falls outside the image.
 */
export function getViewRegion(image: PrismicImageLike, view: PrismicImageLike): ImageRegion | undefined {
    if (!image.url || !view.url) return undefined

    const inner = getRect(view.url)
    const outer = getRect(image.url) ?? (image.dimensions && [0, 0, image.dimensions.width, image.dimensions.height])
    if (!inner || !outer || !outer[2] || !outer[3]) return undefined

    const region = {
        x: (inner[0] - outer[0]) / outer[2],
        y: (inner[1] - outer[1]) / outer[3],
        width: inner[2] / outer[2],
        height: inner[3] / outer[3],
    }
    const tolerance = 0.01
    const isInside = region.x >= -tolerance && region.y >= -tolerance
      && region.x + region.width <= 1 + tolerance && region.y + region.height <= 1 + tolerance

    return isInside ? region : undefined
}

/**
 * Box (CSS, in % of a frame) of an image showing only `region` of it in that frame: the whole image is
 * larger than the frame and offset so that the region fills it. Without a region, the image fills the frame.
 */
export function getRegionBox(region?: ImageRegion) {
    if (!region) return { top: '0%', left: '0%', width: '100%', height: '100%' }

    return {
        top: `${-region.y / region.height * 100}%`,
        left: `${-region.x / region.width * 100}%`,
        width: `${100 / region.width}%`,
        height: `${100 / region.height}%`,
    }
}
