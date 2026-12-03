<script lang="ts" setup>
import { prismicDocumentType } from '~~/shared/prismic-schema'
import { getProjectView } from '~~/shared/project'

const page = await useFetchPage(prismicDocumentType.PROJECT_PAGE)

// The project being left: the strip centers on it when the visitor comes back to the home
const route = useRoute()
const lastProject = useLastProject()
watch(() => route.params.uid, (uid) => {
    if (typeof uid === 'string') lastProject.value = uid
}, { immediate: true })

const view = computed(() => page.document && getProjectView(page.document))
const project = computed(() => page.document?.data)

const IMAGE_SIZES = { xs: '100vw', md: '589px' }
</script>

<template>
    <VPageWrapper
        :page="page"
        :meta="{ schemaOrgType: 'ItemPage' }"
    >
        <template v-if="project && view">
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
        </template>
    </VPageWrapper>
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
