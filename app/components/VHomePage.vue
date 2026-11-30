<script lang="ts" setup>
import { isFilled } from '@prismicio/client'
import type { HomePageDocument } from '~~/prismicio-types'

const props = defineProps<{
    document: HomePageDocument
}>()

// Placeholder until the persistent project strip (docs/spec.md) is built
const projects = computed(() => props.document.data.projects
    .map(item => item.project)
    .filter(project => isFilled.contentRelationship(project)))
</script>

<template>
    <ul
        v-if="projects.length"
        class="grid-container"
    >
        <li
            v-for="project in projects"
            :key="project.id"
        >
            <VPrismicLink :to="project">
                {{ project.data?.title || project.uid }}
            </VPrismicLink>
        </li>
    </ul>
</template>
