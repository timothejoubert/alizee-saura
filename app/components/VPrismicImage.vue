<script lang="ts" setup>
import type { Component } from 'vue'
import { NuxtImg } from '#components'
import { getHeightForWidth } from '~/utils/media/aspect-ratio'
import { limitSrcset, pickImageOptions, toImageSizes } from '~/utils/media/image'
import { getMaxImageWidth, getPrismicImage, resolvePrismicImage, type PrismicImage, type ResolvedPrismicImage } from '~/utils/prismic/image'
import type { PrismicImageOptions, PrismicImageSource, VPrismicImageProps } from '~/types/media'

/**
 * Image field (or link to an image) rendered through @nuxt/image and imgix:
 * - `<picture>` when `sources` or a `#sources` slot is given (art direction),
 * - `<figure>` when the image has a copyright or a `#caption` slot is given,
 * - `<img>` otherwise. Renders nothing when the field is empty.
 * Every other NuxtImg prop or attribute (placeholder, fetchpriority...) goes to the `<img>`;
 * `class` and `style` go to the outer element.
 */
const props = withDefaults(defineProps<VPrismicImageProps>(), {
    loading: 'lazy',
    fit: 'cover',
    blurUp: true,
})

const slots = defineSlots<{
    sources?: (props: { getSource: typeof getSource }) => unknown
    caption?: () => unknown
}>()

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const $img = useImage()

const image = computed(() => getPrismicImage(props.field))
const resolved = computed(() => image.value && resolvePrismicImage(image.value, props))

/** `srcset` and `sizes` of a resolved image, without the candidates wider than its source (see limitSrcset). */
function getSrcset(image: PrismicImage, resolved: ResolvedPrismicImage, options: Pick<PrismicImageOptions, 'sizes' | 'densities' | 'preset'>) {
    const { src } = resolved
    // NuxtImg applies the default quality itself; $img.getSizes and $img don't
    const modifiers = { ...resolved.modifiers, quality: resolved.modifiers.quality ?? $img.options.quality }
    const { srcset, sizes } = $img.getSizes(src, {
        sizes: toImageSizes(options.sizes),
        densities: options.densities,
        preset: options.preset,
        provider: 'imgix',
        modifiers,
    })
    const maxWidth = getMaxImageWidth(image, resolved)
    if (!maxWidth) return { srcset, sizes }

    const getSrc = (width: number) => $img(src, {
        ...modifiers,
        width,
        height: getHeightForWidth(width, resolved.width, resolved.height),
    }, { provider: 'imgix' })

    return { srcset: limitSrcset(srcset, maxWidth, getSrc), sizes }
}

function getInheritedOptions(options: PrismicImageOptions): PrismicImageOptions {
    return {
        ...pickImageOptions(props),
        ...options,
        modifiers: { ...props.modifiers, ...options.modifiers },
    }
}

/**
 * `<source>` attributes (srcset, sizes, width, height) for an image field or one of its views,
 * built like the `<img>` (resolvePrismicImage). Exposed to the `#sources` slot.
 */
function getSource(field: unknown, options: Omit<PrismicImageSource, 'media' | 'field'> = {}) {
    const source = getPrismicImage(field, options.view)
    if (!source) return undefined

    const { view: _view, ...rest } = options
    const merged = getInheritedOptions(rest)
    // Width and height aren't inherited: each view or field keeps its own ratio unless given one
    const resolvedSource = resolvePrismicImage(source, { ...merged, width: rest.width, height: rest.height })
    const { srcset, sizes } = getSrcset(source, resolvedSource, merged)

    return { srcset, sizes, width: resolvedSource.width, height: resolvedSource.height }
}

const sourceList = computed(() => (props.sources || []).flatMap(({ media, field, ...options }) => {
    const source = getSource(field ?? props.field, options)

    return source ? [{ media, ...source }] : []
}))

// Wide enough to keep the image's colors and shapes, light enough to weigh under 1 kB
const PLACEHOLDER_WIDTH = 24

const placeholderUrl = computed(() => {
    if (!props.blurUp || !resolved.value) return undefined

    const height = getHeightForWidth(PLACEHOLDER_WIDTH, resolved.value.width, resolved.value.height)
    if (!height) return undefined

    return $img(resolved.value.src, { ...resolved.value.modifiers, width: PLACEHOLDER_WIDTH, height }, { provider: 'imgix' })
})

// Rendered as loading by the server too, so the image never shows sharp then blurred at hydration
const isLoading = ref(true)
let imgElement: HTMLImageElement | undefined

function setImgElement(instance: unknown) {
    const element = (instance as { $el?: unknown } | null)?.$el

    imgElement = element instanceof HTMLImageElement ? element : undefined
}

// An image loaded before hydration, or already cached, fired its `load` before any listener
function checkComplete() {
    if (imgElement?.complete) isLoading.value = false
}

onMounted(checkComplete)

watch(() => resolved.value?.src, async () => {
    isLoading.value = true
    await nextTick()
    checkComplete()
})

const copyrightText = computed(() => props.copyright ?? image.value?.copyright)
const isPicture = computed(() => !!sourceList.value.length || !!slots.sources)
const isFigure = computed(() => !!copyrightText.value || !!slots.caption)

// Only the keys the parent set: an undefined `style` would still render `style=""`
const rootAttrs = computed(() => Object.fromEntries(Object.entries({ class: attrs.class, style: attrs.style })
    .filter(([, value]) => value !== undefined)))

const imgProps = computed(() => {
    if (!image.value || !resolved.value) return undefined

    const { class: _class, style: _style, ...imgAttrs } = attrs

    return {
        src: resolved.value.src,
        alt: props.alt ?? image.value.alt,
        width: resolved.value.width,
        height: resolved.value.height,
        loading: props.loading,
        sizes: toImageSizes(props.sizes),
        densities: props.densities,
        preset: props.preset,
        // NuxtImg rewrites these three modifiers from its props
        fit: resolved.value.modifiers.fit,
        format: resolved.value.modifiers.format,
        quality: resolved.value.modifiers.quality,
        provider: 'imgix' as const,
        modifiers: resolved.value.modifiers,
        // Overrides NuxtImg's own srcset (its attributes come last). No `placeholder` prop is used here:
        // NuxtImg would leave the srcset out until the placeholder loads, this one never.
        srcset: getSrcset(image.value, resolved.value, props).srcset,
        ...imgAttrs,
        // The outermost element takes class and style
        ...(isPicture.value || isFigure.value ? {} : rootAttrs.value),
    }
})

const style = useCssModule()

// Shared by the three layouts below (img, picture, figure)
// NuxtImg is a generic component, which h() can't type: cast it
const Img = () => {
    const { class: className, style: inlineStyle, onLoad, onError, ...rest } = imgProps.value as Record<string, unknown>
    const isBlurred = !!placeholderUrl.value && isLoading.value

    return h(NuxtImg as Component, {
        ...rest,
        'ref': setImgElement,
        'class': [style.image, className],
        // Removed once loaded: a transparent image would keep the blurred copy behind it
        'style': [inlineStyle, isBlurred && { backgroundImage: `url("${placeholderUrl.value}")` }],
        // Attribute rather than class: the <noscript> style in nuxt.config.ts targets it
        'data-blur-up': isBlurred ? '' : undefined,
        // An error ends the blur too, the image would stay blurred for good otherwise
        'onLoad': [() => isLoading.value = false, onLoad],
        'onError': [() => isLoading.value = false, onError],
    })
}
const PictureSources = () => [
    ...sourceList.value.map(source => h('source', { key: source.media, ...source })),
    slots.sources?.({ getSource }),
]
</script>

<template>
    <figure
        v-if="imgProps && isFigure"
        v-bind="rootAttrs"
    >
        <picture v-if="isPicture">
            <PictureSources />
            <Img />
        </picture>
        <Img v-else />
        <figcaption :class="$style.caption">
            <slot name="caption" />
            <small v-if="copyrightText">{{ $t('media.copyright', { copyright: copyrightText }) }}</small>
        </figcaption>
    </figure>
    <picture
        v-else-if="imgProps && isPicture"
        v-bind="rootAttrs"
    >
        <PictureSources />
        <Img />
    </picture>
    <Img v-else-if="imgProps" />
</template>

<style lang="scss" module>
.image {
    display: var(--v-prismic-image-display, block);
    width: var(--v-prismic-image-width, 100%);
    max-width: 100%;
    height: var(--v-prismic-image-height, auto);
    background-color: var(--v-prismic-image-placeholder, transparent);

    // Keeps the blur inside the box: filter applies before clipping
    clip-path: inset(0);
    object-fit: var(--v-prismic-image-object-fit, initial);

    &[data-blur-up] {
        background-position: center;
        background-repeat: no-repeat;
        background-size: cover;
        filter: blur(16px);
    }

    @media (prefers-reduced-motion: no-preference) {
        transition: filter 0.4s ease-out;
    }
}

.caption {
    display: flex;
    flex-direction: column;
    margin-top: var(--v-prismic-image-caption-gap, 8px);
    gap: 4px;
}
</style>
