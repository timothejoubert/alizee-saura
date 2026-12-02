<script lang="ts" setup>
import { prismicDocumentType } from '~~/shared/prismic-schema'

const page = await useFetchPage(prismicDocumentType.ABOUT_PAGE)

const content = computed(() => page.document?.data)
</script>

<template>
    <VPageWrapper
        class="grid"
        :page="page"
        :meta="{ schemaOrgType: 'AboutPage' }"
    >
        <VText
            v-if="content?.bio"
            :content="content.bio"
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
