<script lang="ts" setup>
import type { ProjectPageDocument } from '~~/prismicio-types'
import { getProjectView } from '~~/shared/project'

const props = defineProps<{
    document: ProjectPageDocument
}>()

const project = computed(() => props.document.data)
const view = computed(() => getProjectView(props.document))

const IMAGE_SIZES = { xs: '100vw', md: '589px' }
</script>

<template>
    <article :class="$style.root">
        <h1>{{ view.title }}</h1>
        <ul
            v-if="view.tags.length"
            :class="$style.tags"
        >
            <li
                v-for="tag in view.tags"
                :key="tag"
            >
                {{ tag }}
            </li>
        </ul>
        <PrismicLink
            v-if="project.link"
            :field="project.link"
        />
        <VPrismicImage
            v-if="view.cover"
            :field="view.cover"
            :sizes="IMAGE_SIZES"
            loading="eager"
            fetchpriority="high"
        />
        <template
            v-for="(item, index) in project.gallery"
            :key="index"
        >
            <VPrismicMedia
                :field="item.video?.html ? item.video : item.image"
                :sizes="IMAGE_SIZES"
            />
        </template>
    </article>
</template>

<style lang="scss" module>
.root {
    position: relative;
    max-width: min(90%, 1180px);
    margin-inline: auto;
}

.tags {
    padding: initial;
    margin: initial;
    list-style: none;
}
</style>
