<script lang="ts" setup>
import { prismicDocumentType } from '~~/shared/prismic-schema'

// The strip is mounted by the default layout, not here
const page = await useFetchPage(prismicDocumentType.HOME_PAGE)
</script>

<template>
    <VPageWrapper
        :page="page"
        :meta="{ schemaOrgType: 'CollectionPage' }"
    >
        <h1 class="visually-hidden">
            {{ page.document?.data.meta_title || $t('home.title') }}
        </h1>
    </VPageWrapper>
</template>
