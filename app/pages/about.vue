<script lang="ts" setup>
import { getSchemaOrgPersonId } from '~/utils/schema-org'
import { ensureProtocol } from '~/utils/url'
import { prismicDocumentType } from '~~/shared/prismic-schema'

const page = await useFetchPage(prismicDocumentType.ABOUT_PAGE)

const content = computed(() => page.document?.data)
const personId = getSchemaOrgPersonId(ensureProtocol(useRuntimeConfig().public.site.url))
</script>

<template>
    <VPageWrapper
        class="grid"
        :page="page"
        :meta="{ schemaOrgType: 'AboutPage', mainEntityId: personId, fallbackTitle: $t('about.meta_title') }"
    >
        <h1 class="visually-hidden">
            {{ content?.meta_title || $t('about.title') }}
        </h1>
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
