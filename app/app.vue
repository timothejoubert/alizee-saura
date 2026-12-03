<script lang="ts" setup>
const { locale } = useI18n()

// Also for the pages without a document (preview, error): `usePageMeta` only covers the others
useHead({ htmlAttrs: { lang: locale } })
useRouteTitleFocus()
await useSchemaOrgPerson()
</script>

<template>
    <NuxtRouteAnnouncer />
    <VSkipLink />

    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>

    <DevOnly>
        <VGridVisualizer />
    </DevOnly>
</template>
