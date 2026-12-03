<script lang="ts" setup>
import { parsePrismicMedia } from '~/utils/prismic/media'
import type { ProjectPageDocumentData } from '~~/prismicio-types'
import type { ProjectView } from '~~/shared/project'

/**
 * The media column of a project page: the cover, then the gallery, stacked at the column width and
 * scrolling with the page.
 */
const props = defineProps<{
    cover?: ProjectView['cover']
    items: ProjectPageDocumentData['gallery']
}>()

// One media per item, its video when it has one, else its image. An item with neither renders no row:
// an empty row would still take its gap.
const medias = computed(() => props.items
    .map(item => item.video?.embed_url ? item.video : item.image)
    .filter(field => parsePrismicMedia(field)))

// The column is 40.9vw from 768px (see --v-project-column-width) and the viewport minus margins below
const IMAGE_SIZES = { xs: '100vw', md: '41vw' }
</script>

<template>
    <ul :class="$style.root">
        <li v-if="cover">
            <VPrismicImage
                :field="cover"
                :class="$style.media"
                :sizes="IMAGE_SIZES"
                loading="eager"
                fetchpriority="high"
            />
        </li>
        <li
            v-for="(field, index) in medias"
            :key="index"
        >
            <!-- Space is reserved from the field's ratio (the image dimensions, the video box), never from its load -->
            <VPrismicMedia
                :field="field"
                :class="$style.media"
                :sizes="IMAGE_SIZES"
                loading="lazy"
            />
        </li>
    </ul>
</template>

<style lang="scss" module>
$margin: 24px;
$gap: 12px;

.root {
    display: flex;
    width: calc(100% - #{$margin * 2});
    flex-direction: column;
    padding: 0;

    // Room for the fixed Prev / Next bar on mobile
    padding-bottom: calc(44px + env(safe-area-inset-bottom, 0px) + #{$margin});
    margin: 0 auto;
    gap: $gap;
    list-style: none;

    @include media('>=md') {
        width: var(--v-project-column-width);
        padding-bottom: 0;
    }
}

.media {
    display: block;
    width: 100%;
    height: auto;
}
</style>
