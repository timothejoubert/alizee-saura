<script lang="ts" setup>
const sequence = useProjectSequence()
</script>

<template>
    <div :class="$style.root">
        <h1 class="visually-hidden">
            {{ $t('home.title') }}
        </h1>
        <VProjectStrip
            v-if="sequence.projects.length"
            :projects="sequence.projects"
        />
    </div>
</template>

<style lang="scss" module>
.root {
    display: grid;
    min-height: calc(100svh - var(--v-header-height, 65px) - var(--v-footer-height, 65px));
    align-items: center;

    // minmax(0, ...): an auto column grows with the strip, which would feed back into its copy count
    grid-template-columns: minmax(0, 1fr);
    overflow-x: clip;
}
</style>
