<script lang="ts" setup>
import { getProjectView, type ProjectSource } from '~~/shared/project'
import { scaleImageSizes, type ImageScreen } from '~/utils/media/image'
import { getRegionBox, getViewRegion } from '~/utils/prismic/image-region'

/**
 * The image of a project as the strip shows it: the 3:2 crop Alizée sets in Prismic (the `thumbnail`
 * view of the cover), cut in CSS out of the whole cover instead of loaded as a file of its own. The
 * home → project transition grows this very image, already loaded, opening it progressively to the
 * whole cover (`VProjectGallery`). Without a crop it can read, the thumbnail file itself.
 * The root is the visible frame: `data-project-thumbnail`, to measure it (the image overflows it).
 */
const props = defineProps<{
    project: ProjectSource
    /** `sizes` of the frame; the image, larger than its frame, gets them scaled. */
    sizes: Partial<Record<ImageScreen, string>>
    loading?: 'eager' | 'lazy'
    fetchpriority?: 'high' | 'low' | 'auto'
}>()

const view = computed(() => getProjectView(props.project))
const region = computed(() => view.value.cover && view.value.thumbnail
    ? getViewRegion(view.value.cover, view.value.thumbnail)
    : undefined)
const ratio = computed(() => {
    const dimensions = view.value.thumbnail?.dimensions
    return dimensions ? `${dimensions.width} / ${dimensions.height}` : undefined
})

defineExpose({ region })
</script>

<template>
    <span
        v-if="view.thumbnail"
        :class="$style.root"
        :style="{ aspectRatio: ratio }"
        data-project-thumbnail
    >
        <!-- An empty copyright keeps a plain <img>: a <figure> would take the class and style -->
        <VPrismicImage
            v-if="region && view.cover"
            :field="view.cover"
            :class="$style.image"
            :style="{ ...getRegionBox(region), maxWidth: 'none' }"
            :sizes="scaleImageSizes(sizes, 1 / region.width)"
            :loading="loading ?? 'lazy'"
            :fetchpriority="fetchpriority"
            copyright=""
            alt=""
            draggable="false"
        />
        <VPrismicImage
            v-else
            :field="view.thumbnail"
            :class="$style.image"
            :style="{ ...getRegionBox(), maxWidth: 'none' }"
            :sizes="sizes"
            :loading="loading ?? 'lazy'"
            :fetchpriority="fetchpriority"
            copyright=""
            alt=""
            draggable="false"
        />
    </span>
</template>

<style lang="scss" module>
.root {
    position: relative;
    display: block;
    overflow: hidden;
    width: 100%;
}

// Its box (inline, above VPrismicImage's own size rules) comes from the crop, or fills the frame
.image {
    position: absolute;
    object-fit: cover;
    pointer-events: none;
}
</style>
