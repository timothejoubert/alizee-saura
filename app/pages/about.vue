<script lang="ts" setup>
import { prismicDocumentType } from '~~/shared/prismic-schema'

const { document } = await useFetchPage(prismicDocumentType.ABOUT_PAGE, { meta: { schemaOrgType: 'AboutPage' } })

const page = computed(() => document.value?.data)
</script>

<template>
    <VPageWrapper class="grid-container">
        <VText
            v-if="page?.bio"
            :content="page.bio"
        />
    </VPageWrapper>
</template>
