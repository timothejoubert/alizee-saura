<script lang="ts" setup>
import { prismicDocumentType } from '~~/shared/prismic-schema'

const { data: document, error } = await useFetchPage(prismicDocumentType.HOME_PAGE)
const sequence = useProjectSequence()
</script>

<template>
    <VPageWrapper
        :class="$style.root"
        :document="document"
        :error="error"
        :meta="{ schemaOrgType: 'CollectionPage' }"
    >
        <h1 class="visually-hidden">
            {{ document?.data.meta_title || $t('home.title') }}
        </h1>
        <VProjectStrip
            v-if="sequence.projects.length"
            :projects="sequence.projects"
        />
    </VPageWrapper>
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
