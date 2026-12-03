<script lang="ts" setup>
import { getRoutePath, prismicRouteByName, prismicDocumentType } from '~~/shared/prismic-schema'

const { data: settings } = await usePrismicFetchDocument(prismicDocumentType.SETTINGS)

// Set explicitly so the state does not depend on how NuxtLink resolves the localized route
const route = useRoute()
const isAboutCurrent = computed(() => route.path.replace(/\/$/, '') === getRoutePath('about'))

const props = defineProps<{
    /** On a project page: dimmed, no centered logo on desktop, no About on mobile (Prev / Next take its place). */
    project?: boolean
}>()

const label = computed(() => settings.value?.data?.label || '')
const isChromeDimmed = useChromeDimmed()
const isDimmed = computed(() => isChromeDimmed.value || props.project)
</script>

<template>
    <nav
        :aria-label="$t('main_nav')"
        :class="[$style.root, isDimmed && $style['root--dimmed']]"
    >
        <p :class="$style.role">
            {{ label || $t('nav.role') }}
        </p>
        <!-- Placeholder text until the `a~` SVG source is provided (open question in docs/spec.md) -->
        <VPrismicLink
            :class="[$style.logo, project && $style['logo--project']]"
            :to="prismicRouteByName.index"
            :aria-label="$t('nav.home')"
        >
            <span aria-hidden="true">a~</span>
        </VPrismicLink>
        <VPrismicLink
            :to="prismicRouteByName.about"
            :class="[$style.link, project && $style['link--project']]"
            :aria-current="isAboutCurrent ? 'page' : undefined"
        >
            {{ $t('nav.about') }}
        </VPrismicLink>
    </nav>
</template>

<style lang="scss" module>
$touch-target: 44px;

// Mobile: logo top center, About fixed at the bottom center

// Dimmed while a project card is hovered or focused: 30% less, like the card overlay token
$dim-opacity: 0.7;

.root {
    display: grid;
    min-height: var(--v-header-height, 65px);
    align-items: center;
    justify-content: center;
    padding-inline: 24px;
    transition: opacity 0.3s;

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }

    // Desktop: equal side columns keep the logo centered whatever the side widths
    @include media('>=md') {
        justify-content: normal;
        grid-template-columns: 1fr auto 1fr;
    }
}

.root--dimmed {
    opacity: $dim-opacity;
}

.role {
    display: none;
    margin: 0;

    @include media('>=md') {
        display: initial;
    }
}

.logo {
    display: flex;
    min-width: $touch-target;
    min-height: $touch-target;
    align-items: center;
    justify-content: center;

    @include media('>=md') {
        padding-block: 16px;
    }
}

.link {
    position: fixed;
    z-index: 10;
    bottom: env(safe-area-inset-bottom, 0);
    left: 50%;
    display: flex;
    min-width: $touch-target;
    min-height: $touch-target;
    align-items: center;
    justify-content: center;
    font-weight: 530;
    line-height: 1.2;
    transform: translateX(-50%);

    // The current page is marked by an underline, not by color alone
    &[aria-current='page'] {
        text-decoration: underline;
        text-underline-offset: 0.25em;
    }

    @include media('>=md') {
        position: static;
        display: block;
        min-width: initial;
        min-height: initial;
        justify-self: end;
        padding-block: 16px;
        transform: none;
    }
}

.logo--project {
    // The Close link of the page replaces the logo on desktop: the name is neither shown nor focusable
    @include media('>=md') {
        visibility: hidden;
    }
}

.link--project {
    // Mobile: the Prev / Next bar sits where About is on the other pages
    @include media('<md') {
        display: none;
    }
}
</style>
