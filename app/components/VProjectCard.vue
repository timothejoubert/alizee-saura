<script lang="ts" setup>
import type { SequenceProject } from '~/utils/project-sequence'

const props = defineProps<{
    project: SequenceProject
    /** Shows the title and tags without hover or focus (centered slide of the mobile carousel). */
    active?: boolean
}>()

// 3:2 crop set by Alizée in Prismic (responsive view `thumbnail` of the cover)
const thumbnail = computed(() => props.project.data?.cover?.thumbnail)
const title = computed(() => props.project.data?.title || props.project.uid)

const IMAGE_SIZES = { xs: '90vw', md: '265px' }
</script>

<template>
    <VPrismicLink
        :to="project"
        :class="[$style.root, active && $style['root--active']]"
        draggable="false"
    >
        <span :class="$style.title">{{ title }}</span>
        <VPrismicImage
            v-if="thumbnail"
            :field="thumbnail"
            :class="$style.image"
            :sizes="IMAGE_SIZES"
            width="795"
            height="530"
            alt=""
            draggable="false"
        />
        <span
            v-if="project.tags.length"
            :class="$style.tags"
        >
            <span
                v-for="tag in project.tags"
                :key="tag"
                :class="$style.tag"
            >{{ tag }}</span>
        </span>
    </VPrismicLink>
</template>

<style lang="scss" module>
$info-gap: 12px;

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
    aspect-ratio: 3 / 2;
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

    .root--active & {
        opacity: 1;
    }

    @media (hover: hover) {
        .root:hover & {
            opacity: 1;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
}

.title {
    bottom: calc(100% + #{$info-gap});
}

.tags {
    top: calc(100% + #{$info-gap});
    display: flex;
    flex-direction: column;
}

.tag {
    white-space: nowrap;
}
</style>
