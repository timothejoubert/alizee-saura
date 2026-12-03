<script lang="ts" setup>
import { prismicRouteByName } from '~~/shared/prismic-schema'

const { label } = await useSettings()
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
        <!-- Placeholder text until the `a~` SVG source is provided (open question in docs/spec.md) -->
        <VPrismicLink
            :class="$style.logo"
            :to="prismicRouteByName.index"
            :aria-label="$t('nav.home')"
        >
            <span aria-hidden="true">a~</span>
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
$touch-target: 44px;

// Mobile: logo top center, About fixed at the bottom center
.root {
    display: flex;
    min-height: var(--v-header-height, 65px);
    align-items: center;
    justify-content: center;
    padding-inline: 24px;

    @include media('>=md') {
        justify-content: space-between;
    }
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

    // Desktop centering of the logo is tracked in its own ticket
    @include media('>=md') {
        display: none;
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

    @include media('>=md') {
        position: static;
        display: block;
        min-width: initial;
        min-height: initial;
        padding-block: 16px;
        transform: none;
    }
}
</style>
