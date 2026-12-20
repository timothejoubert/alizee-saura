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
const creativeWorkId = useSchemaOrgProject(view)
</script>

<template>
    <VPageWrapper
        :page="page"
        :meta="{ schemaOrgType: 'ItemPage', mainEntityId: creativeWorkId }"
    >
        <template v-if="project && view">
            <VProjectInfo
                :title="view.title"
                :tags="view.tags"
                :link="project.link"
            />
            <VProjectGallery
                :cover="view.cover"
                :items="project.gallery"
                :uid="String(route.params.uid)"
            />
            <VProjectNav :uid="String(route.params.uid)" />
        </template>
    </VPageWrapper>
</template>
