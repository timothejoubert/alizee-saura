<script lang="ts" setup>
import { prismicDocumentType } from '~~/shared/prismic-schema'

const { data: document, error } = await useFetchPage(prismicDocumentType.ABOUT_PAGE)

const page = computed(() => document.value?.data)
</script>

<template>
    <VPageWrapper
        class="grid"
        :document="document"
        :error="error"
        :meta="{ schemaOrgType: 'AboutPage' }"
    >
        <VText
            v-if="page?.bio"
            :content="page.bio"
            :class="$style.bio"
        />
    </VPageWrapper>
</template>

<style lang="scss" module>
.bio {
    grid-column: 1 / -1;

    @include media('>=lg') {
        grid-column: 3 / span 4;
    }
}
</style>
