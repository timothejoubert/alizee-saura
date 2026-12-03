<script lang="ts" setup>
/**
 * What a project says about itself, next to its media: the page title (the only `h1`) and its tags.
 * Desktop: a fixed left column, the title at mid-height, the tags lower. Mobile: a row above the media.
 */
defineProps<{
    title: string
    tags: string[]
}>()
</script>

<template>
    <div :class="$style.root">
        <h1 :class="$style.title">
            {{ title }}
        </h1>
        <ul
            v-if="tags.length"
            :class="$style.tags"
        >
            <li
                v-for="tag in tags"
                :key="tag"
            >
                {{ tag }}
            </li>
        </ul>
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

    @include media('>=md') {
        grid-row: 2;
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
