<script lang="ts" setup>
import { getRoutePath, prismicRouteByName, prismicDocumentType } from '~~/shared/prismic-schema'

const { data: settings } = await usePrismicFetchDocument(prismicDocumentType.SETTINGS)

// Set explicitly so the state does not depend on how NuxtLink resolves the localized route
const route = useRoute()
const isAboutCurrent = computed(() => route.path.replace(/\/$/, '') === getRoutePath('about'))

const label = computed(() => settings.value?.data?.label || '')
</script>

<template>
    <nav
        :aria-label="$t('main_nav')"
        :class="$style.root"
    >
        <p :class="$style.role">
            {{ label || $t('nav.role') }}
        </p>
        <VPrismicLink
            :to="prismicRouteByName.index"
            :class="$style.logo"
            :aria-label="$t('nav.home')"
        >
            <!-- The visible text is decorative: the link is named by aria-label -->
            <span aria-hidden="true">a~</span>
        </VPrismicLink>
        <VPrismicLink
            :to="prismicRouteByName.about"
            :class="$style.link"
            :aria-current="isAboutCurrent ? 'page' : undefined"
        >
            {{ $t('nav.about') }}
        </VPrismicLink>
    </nav>
</template>

<style lang="scss" module>
.root {
    display: grid;
    min-height: var(--v-header-height, 65px);
    align-items: center;

    // Equal side columns keep the logo centered whatever the side widths
    grid-template-columns: 1fr auto 1fr;
    padding-inline: 24px;
}

.role {
    margin: 0;
}

.logo {
    display: block;
    padding-block: 16px;
    text-align: center;
}

.link {
    display: block;
    justify-self: end;
    padding-block: 16px;

    // The current page is marked by an underline, not by color alone
    &[aria-current='page'] {
        text-decoration: underline;
        text-underline-offset: 0.25em;
    }
}
</style>
