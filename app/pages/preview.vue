<script lang="ts" setup>
import { SKIP_LINKS } from '~/constants/skip-links'

useSeoMeta({ title: 'Prismic Preview', robots: 'noindex, nofollow' })

// `usePrismicPreview` reads the token and the document id from the URL once mounted. On a statically generated
// page, Nuxt hydrates on the prerendered path (without query) and restores the real URL, query included,
// only after hydration: resolving the preview before that finds no token and redirects to the home.
const isReady = ref(false)
onNuxtReady(() => {
    isReady.value = true
})
</script>

<template>
    <main
        :id="SKIP_LINKS.main.elementId"
        :class="$style.root"
    >
        <p role="status">
            {{ $t('preview.loading') }}
        </p>
        <VPrismicPreviewResolver v-if="isReady" />
    </main>
</template>

<style lang="scss" module>
.root {
    display: grid;
    min-height: calc(100svh - var(--v-header-height, 65px) - var(--v-footer-height, 65px));
    place-items: center;
}
</style>
