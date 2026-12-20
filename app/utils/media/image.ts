// No `~` import: nuxt.config.ts imports this file, where the alias isn't resolved

/** @nuxt/image screens (breakpoints, px), the single list: nuxt.config.ts `image.screens` uses it too. */
export const IMAGE_SCREENS = {
    xs: 375,
    sm: 480,
    md: 768,
    lg: 1024,
    vl: 1280,
    xl: 1440,
    xxl: 1600,
    hd: 1920,
    qhd: 2500,
} as const

export type ImageScreen = keyof typeof IMAGE_SCREENS

/**
 * NuxtImg `sizes` listing every breakpoint. @nuxt/image yields one image width per key, computed at that
 * breakpoint (its lower bound): a breakpoint left out leaves a range served by a too small image. Each
 * breakpoint takes the value of the closest one given at or below it.
 * @example getImageSizes({ xs: '100vw', md: '33vw' }) // 'xs:100vw sm:100vw md:33vw lg:33vw … qhd:33vw'
 */
export function getImageSizes(sizes: Partial<Record<ImageScreen, string>>) {
    let current: string | undefined

    return (Object.keys(IMAGE_SCREENS) as ImageScreen[]).flatMap((screen) => {
        current = sizes[screen] ?? current

        return current ? [`${screen}:${current}`] : []
    }).join(' ')
}

/**
 * `sizes` of an image shown `factor` times larger than its box (cropped by it): every length multiplied.
 * @example scaleImageSizes({ xs: '90vw', md: '265px' }, 2) // { xs: '180vw', md: '530px' }
 */
export function scaleImageSizes(sizes: Partial<Record<ImageScreen, string>>, factor: number) {
    return Object.fromEntries(Object.entries(sizes).map(([screen, size]) => [
        screen,
        size.replace(/^([\d.]+)(\w+)$/, (_, value: string, unit: string) => `${Math.ceil(Number(value) * factor)}${unit}`),
    ])) as Partial<Record<ImageScreen, string>>
}

/** Image `sizes`: per breakpoint, completed by `getImageSizes`, or a NuxtImg `sizes` string kept as is. */
export type ImageSizes = string | Partial<Record<ImageScreen, string>>

/** NuxtImg `sizes` string of an `ImageSizes`. */
export function toImageSizes(sizes?: ImageSizes) {
    return typeof sizes === 'object' ? getImageSizes(sizes) : sizes
}

const IMAGE_OPTION_KEYS = ['sizes', 'densities', 'fit', 'format', 'quality', 'preset'] as const

type ImageOptionKey = typeof IMAGE_OPTION_KEYS[number]

/** The NuxtImg options (but size and modifiers) of `options`, e.g. a component's props. */
export function pickImageOptions<Options extends Partial<Record<ImageOptionKey, unknown>>>(options: Options) {
    return Object.fromEntries(IMAGE_OPTION_KEYS.map(key => [key, options[key]])) as Pick<Options, ImageOptionKey>
}

/**
 * `srcset` (width descriptors) without the candidates wider than `maxWidth`, the widest the image can be
 * served without upscaling: imgix upscales, so a larger candidate is a heavier file of the same pixels.
 * When candidates are dropped, one at `maxWidth` takes their place (`getSrc` builds its URL), so the
 * largest screens still get the whole image. A density (`x`) srcset is returned as is.
 */
export function limitSrcset(srcset: string, maxWidth: number, getSrc: (width: number) => string) {
    const candidates = srcset.split(/,\s+/).map((candidate) => {
        const [src = '', descriptor = ''] = candidate.trim().split(/\s+/)

        return { src, width: descriptor.endsWith('w') ? Number.parseInt(descriptor) : Number.NaN }
    })
    if (!maxWidth || candidates.some(({ width }) => Number.isNaN(width))) return srcset

    const kept = candidates.filter(({ width }) => width <= maxWidth)
    if (kept.length === candidates.length) return srcset
    if (kept.at(-1)?.width !== maxWidth) kept.push({ src: getSrc(maxWidth), width: maxWidth })

    return kept.map(({ src, width }) => `${src} ${width}w`).join(', ')
}
