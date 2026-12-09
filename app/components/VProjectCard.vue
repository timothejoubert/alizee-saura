<script lang="ts" setup>
import type { SequenceProject } from '~/utils/project-sequence'
import { getProjectView } from '~~/shared/project'
import { getViewRegion } from '~/utils/prismic/image-region'

const props = defineProps<{
    project: SequenceProject
    /** Shows the title and tags without hover or focus (centered slide of the mobile carousel). */
    active?: boolean
    /** Duplicate of the loop: hidden from assistive technologies, so not a tab stop. */
    clone?: boolean
    /** Likeliest LCP (first card of the strip, home and About): the image is fetched at once, at high priority. */
    priority?: boolean
}>()

// The thumbnail is the 3:2 crop set by Alizée in Prismic: its size comes from the field
const view = computed(() => getProjectView(props.project))

const IMAGE_SIZES = { xs: '90vw', md: '265px' }

// A plain click opens the project: the project page grows its cover from this image (see VProjectGallery)
const { capture } = useProjectTransition()

// No `defaultPrevented` check: NuxtLink prevents the default before this runs. A drag never gets here (the strip cancels its click).
function onClick(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    // The project page grows the whole cover from this crop of it
    const { cover, thumbnail } = view.value
    const region = cover && thumbnail ? getViewRegion(cover, thumbnail) : undefined
    capture(props.project.uid, (event.currentTarget as HTMLElement).querySelector('img'), cover?.url && region
        ? { url: cover.url, width: cover.dimensions.width, height: cover.dimensions.height, region }
        : undefined)
}
</script>

<template>
    <VPrismicLink
        :to="project"
        :class="[$style.root, active && $style['root--active']]"
        :tabindex="clone ? -1 : undefined"
        draggable="false"
        @click="onClick"
    >
        <span :class="$style.title">{{ view.title }}</span>
        <VPrismicImage
            v-if="view.thumbnail"
            :field="view.thumbnail"
            :class="$style.image"
            :sizes="IMAGE_SIZES"
            :loading="priority ? 'eager' : 'lazy'"
            :fetchpriority="priority ? 'high' : undefined"
            alt=""
            draggable="false"
        />
        <span
            v-if="view.tags.length"
            :class="$style.tags"
        >
            <span
                v-for="tag in view.tags"
                :key="tag"
                :class="$style.tag"
            >{{ tag }}</span>
        </span>
    </VPrismicLink>
</template>

<style lang="scss" module>
// Desktop: title and tags sit well away from the image (about 80px in the 1440px Figma frame)
$info-gap: 12px;
$info-gap-desktop: 80px;

.root {
    position: relative;
    display: block;
    width: var(--v-project-card-width, 265px);
    color: inherit;
    text-decoration: none;
    -webkit-user-drag: none;
    user-select: none;

    &::after {
        position: absolute;
        background-color: var(--theme-color-overlay);
        content: '';
        inset: 0;
        opacity: var(--v-project-card-dim, 0);
        pointer-events: none;
        transition: opacity 0.3s;
    }

    &:focus-visible {
        outline-offset: 4px;
    }

    @media (prefers-reduced-motion: reduce) {
        &::after {
            transition: none;
        }
    }
}

.image {
    display: block;
    width: 100%;
    height: auto;
    object-fit: cover;
    pointer-events: none;
}

.title,
.tags {
    position: absolute;
    left: 0;
    opacity: 0;
    transition: opacity 0.3s;

    .root:focus-visible & {
        opacity: 1;
    }

    // Mobile carousel only: on desktop the first card isn't "centered", it would look hovered
    @include media('<md') {
        .root--active & {
            opacity: 1;
        }
    }

    @media (hover: hover) {
        .root:hover & {
            opacity: 1;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }

    // Home → project (useProjectTransition): only the image of the clicked card stays. Above `:hover`.
    :global(html[data-project-transition]) .root & {
        opacity: 0;
    }
}

.title {
    bottom: calc(100% + #{$info-gap});

    @include media('>=md') {
        bottom: calc(100% + #{$info-gap-desktop});
    }
}

.tags {
    top: calc(100% + #{$info-gap});
    display: flex;
    flex-direction: column;

    @include media('>=md') {
        top: calc(100% + #{$info-gap-desktop});
        gap: 8px;
    }
}

.tag {
    white-space: nowrap;
}
</style>
