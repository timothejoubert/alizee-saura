<script lang="ts" setup>
import type { SequenceProject } from '~/utils/project-sequence'

/**
 * Strip of project covers: a `VLoopCarousel` of `VProjectCard`. The loop, drag, momentum, pause button
 * and mobile carousel come from the carousel; this only plugs the cards into it.
 */
defineProps<{
    projects: SequenceProject[]
}>()
</script>

<template>
    <VLoopCarousel
        :items="projects"
        :item-key="project => project.id"
        :label="$t('project_strip.label')"
        :pause-label="$t('project_strip.pause')"
        :play-label="$t('project_strip.play')"
    >
        <template #item="{ item, active }">
            <VProjectCard
                :class="$style.card"
                :project="item"
                :active="active"
            />
        </template>
    </VLoopCarousel>
</template>

<style lang="scss" module>
// The card reads its own variables: map them to the ones the carousel gives its items
.card {
    --v-project-card-width: var(--v-loop-carousel-item-width);
    --v-project-card-dim: var(--v-loop-carousel-item-dim, 0);
}
</style>
