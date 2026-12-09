<script lang="ts" setup>
import { isFilled, type LinkField } from '@prismicio/client'

/**
 * What a project says about itself, next to its media: the page title (the only `h1`), its tags and its
 * external link. VPrismicLink opens it in a new tab and announces it to assistive technologies.
 * Desktop: a fixed left column, the title at mid-height, the tags lower. Mobile: a row above the media.
 */
const props = defineProps<{
    title: string
    tags: string[]
    /** The optional external link of the project: the live work or a collaboration, with a free label. */
    link?: LinkField
}>()

// Nothing to show for an empty link, or one that isn't a web link (the model only allows those)
const externalLink = computed(() => props.link && isFilled.link(props.link) ? props.link : undefined)
</script>

<template>
    <div :class="$style.root">
        <!-- Staggered in after the home → project transition (useProjectTransition) -->
        <h1
            :class="$style.title"
            class="stagger-item"
            :style="{ '--stagger': 0 }"
        >
            {{ title }}
        </h1>
        <ul
            v-if="tags.length"
            :class="$style.tags"
            class="stagger-item"
            :style="{ '--stagger': 1 }"
        >
            <li
                v-for="tag in tags"
                :key="tag"
            >
                {{ tag }}
            </li>
        </ul>
        <VPrismicLink
            v-if="externalLink"
            :to="externalLink"
            :class="$style.link"
            class="stagger-item"
            :style="{ '--stagger': 2 }"
        >
            {{ externalLink.text || $t('project.link') }}
        </VPrismicLink>
    </div>
</template>

<style lang="scss" module>
$margin: 24px;
$gap: 8px;

.root {
    @include text-body;

    display: grid;
    align-items: start;
    padding: calc(var(--v-header-height, 65px) + $margin) $margin $margin;
    gap: $gap $margin;
    grid-template-columns: minmax(0, 1fr) auto;

    @include media('>=md') {
        position: fixed;
        z-index: 1;
        top: 0;
        bottom: 0;
        left: 0;
        width: calc((100vw - var(--v-project-column-width)) / 2);
        box-sizing: border-box;
        padding: 0 $margin $margin;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: 1fr auto 1fr;
    }
}

.title {
    margin: 0;
    font: inherit;
    grid-row: 1 / span 2;

    @include media('>=md') {
        grid-row: 2;
    }
}

.link {
    grid-column: 2;

    // Underlined with the line token, so the link doesn't rely on color alone
    justify-self: start;
    text-decoration: underline;
    text-decoration-color: var(--theme-color-line);
    text-underline-offset: 0.25em;

    @include media('>=md') {
        align-self: end;
        grid-column: 1;
        grid-row: 3;
    }

    @media (hover: hover) {
        &:hover {
            text-decoration-color: currentcolor;
        }
    }
}

.tags {
    display: flex;
    flex-direction: column;
    padding: 0;
    margin: 0;
    gap: $gap;
    grid-column: 2;
    list-style: none;

    @include media('>=md') {
        align-self: center;
        grid-column: 1;
        grid-row: 3;
    }
}
</style>
