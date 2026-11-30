<script lang="ts" setup>
import { prismicRouteByName } from '~~/shared/prismic-schema'
</script>

<template>
    <nav
        :aria-label="$t('main_nav')"
        role="navigation"
        :class="$style.root"
    >
        <p :class="$style.role">
            {{ $t('nav.role') }}
        </p>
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
