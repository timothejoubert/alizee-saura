<script lang="ts" setup>
import { prismicRouteByName } from '~~/shared/prismic-schema'

/**
 * The project page actions, as menu labels: Close (back to the home, the strip recenters on the project left),
 * then Prev / Next. Desktop: a fixed right column, Close at the height of the title, Prev / Next at the bottom.
 * Mobile: Close at the top right, Prev / Next in a bar at the bottom.
 */
</script>

<template>
    <nav
        :aria-label="$t('project.nav')"
        :class="$style.root"
    >
        <VPrismicLink
            :to="prismicRouteByName.index"
            :class="$style.close"
        >
            {{ $t('project.close') }}
        </VPrismicLink>
    </nav>
</template>

<style lang="scss" module>
$margin: 24px;
$touch-target: 44px;

.root {
    @include text-menu;

    @include media('>=md') {
        position: fixed;
        z-index: 1;
        top: 0;
        right: 0;
        bottom: 0;
        display: grid;
        width: calc((100vw - var(--v-project-column-width)) / 2);
        box-sizing: border-box;
        padding: 0 $margin $margin;
        grid-template-rows: 1fr auto 1fr;
        justify-items: end;
    }
}

.close {
    position: fixed;
    z-index: 11;
    top: 0;
    right: $margin;
    display: flex;
    min-width: $touch-target;
    height: var(--v-header-height, 65px);
    align-items: center;
    justify-content: flex-end;
    text-decoration: none;

    @include media('>=md') {
        position: static;
        height: auto;
        grid-row: 2;
    }

    @media (hover: hover) {
        &:hover {
            text-decoration: underline;
            text-underline-offset: 0.25em;
        }
    }
}
</style>
