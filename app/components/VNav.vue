<script lang="ts" setup>
import { prismicRouteByName } from '~~/shared/prismic-schema'

const { label } = await useSettings()
const isDimmed = useChromeDimmed()
</script>

<template>
    <nav
        :aria-label="$t('main_nav')"
        role="navigation"
        :class="[$style.root, isDimmed && $style['root--dimmed']]"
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
// Dimmed while a project card is hovered or focused: 30% less, like the card overlay token
$dim-opacity: 0.7;

.root {
    display: flex;
    min-height: var(--v-header-height, 65px);
    align-items: center;
    justify-content: space-between;
    padding-inline: 24px;
    transition: opacity 0.3s;

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
}

.root--dimmed {
    opacity: $dim-opacity;
}

.role {
    margin: 0;
}

.link {
    display: block;
    padding-block: 16px;
}
</style>
