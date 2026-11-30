<script lang="ts" setup>
import { prismicRouteByName, prismicDocumentType } from '~~/shared/prismic-schema'

const { data: settings } = await usePrismicFetchDocument(prismicDocumentType.SETTINGS)

const label = computed(() => settings.value?.data?.label || '')
</script>

<template>
    <nav
        :aria-label="$t('main_nav')"
        role="navigation"
        :class="$style.root"
    >
        <VPrismicLink
            :class="$style.role"
            :to="prismicRouteByName.index"
        >
            {{ label || $t('nav.role') }}
        </VPrismicLink>
        <VPrismicLink
            :to="prismicRouteByName.about"
            :class="$style.link"
        >
            {{ $t('nav.about') }}
        </VPrismicLink>
    </nav>
</template>

<style lang="scss" module>
.root {
    display: flex;
    min-height: var(--v-header-height, 65px);
    align-items: center;
    justify-content: space-between;
    padding-inline: 24px;
}

.role {
    margin: 0;
}

.link {
    display: block;
    padding-block: 16px;
}
</style>
