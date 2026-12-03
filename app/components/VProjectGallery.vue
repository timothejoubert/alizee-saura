<script lang="ts" setup>
import type { ProjectPageDocumentData } from '~~/prismicio-types'
import type { ProjectView } from '~~/shared/project'

/**
 * The media column of a project page: the cover, then the gallery, stacked at the column width and
 * scrolling with the page.
 */
defineProps<{
    cover?: ProjectView['cover']
    items: ProjectPageDocumentData['gallery']
}>()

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
            v-for="(item, index) in items"
            :key="index"
        >
            <VPrismicMedia
                :field="item.video?.html ? item.video : item.image"
                :class="$style.media"
                :sizes="IMAGE_SIZES"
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
