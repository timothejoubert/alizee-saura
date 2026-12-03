<script lang="ts" setup>
import { prismicDocumentType } from '~~/shared/prismic-schema'

// The strip is mounted by the default layout, not here
const page = await useFetchPage(prismicDocumentType.HOME_PAGE)
const sequence = useProjectSequence()
const isEmpty = computed(() => !sequence.value.projects.length)
</script>

<template>
    <VPageWrapper
        :class="isEmpty && $style['root--empty']"
        :page="page"
        :meta="{ schemaOrgType: 'CollectionPage', fallbackTitle: $t('home.title') }"
    >
        <h1 class="visually-hidden">
            {{ page.document?.data.meta_title || $t('home.title') }}
        </h1>
        <p
            v-if="isEmpty"
            :class="$style.empty"
        >
            {{ $t('home.empty') }}
        </p>
    </VPageWrapper>
</template>

<style lang="scss" module>
// With no project, there is no strip: the page takes the strip row of the layout and centers its message
.root--empty {
    display: grid;
    grid-row: 2 / span 2;
    place-items: center;
}

.empty {
    margin: 0;
    text-align: center;
}
</style>
