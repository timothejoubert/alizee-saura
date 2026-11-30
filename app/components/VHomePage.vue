<script lang="ts" setup>
import type { HomePageDocument } from '~~/prismicio-types'

defineProps<{
    document: HomePageDocument
}>()

const projects = useProjects()
</script>

<template>
    <div :class="$style.root">
        <h1 class="visually-hidden">
            {{ $t('home.title') }}
        </h1>
        <VProjectStrip
            v-if="projects.length"
            :projects="projects"
        />
    </div>
</template>

<style lang="scss" module>
.root {
    display: grid;
    min-height: calc(100svh - var(--v-header-height, 65px) - var(--v-footer-height, 65px));
    align-items: center;
    overflow-x: clip;
}
</style>
