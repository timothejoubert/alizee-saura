<script lang="ts" setup>
const { locale } = useI18n()

// Also for the pages without a document (preview, error): `usePageMeta` only covers the others
useHead({ htmlAttrs: { lang: locale } })
useRouteTitleFocus()
await useSchemaOrgPerson()

// Home → project from a card: no page fade, the card grows into the cover (`useProjectTransition`). Not
// `pageTransition: false` on the route: NuxtPage would render the project page outside of <Transition>, and the
// next route change (Prev / Next) couldn't fade it out. `page-instant` has no CSS: the swap is immediate.
const transitionPhase = useProjectTransition().phase
const pageTransition = computed(() => transitionPhase.value === 'leaving' || transitionPhase.value === 'flipping'
    ? { name: 'page-instant', mode: 'out-in' as const }
    : undefined)
</script>

<template>
    <NuxtRouteAnnouncer />
    <NuxtLoadingIndicator color="var(--theme-color-overlay)" />
    <VSkipLink />

    <NuxtLayout>
        <NuxtPage :transition="pageTransition" />
    </NuxtLayout>

    <DevOnly>
        <VGridVisualizer />
    </DevOnly>
</template>
