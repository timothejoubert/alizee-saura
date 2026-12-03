<script lang="ts" setup>
import { SKIP_LINKS } from '~/constants/skip-links'

const { availability, email, instagram } = await useSettings()
</script>

<template>
    <footer
        :id="SKIP_LINKS.footer.elementId"
        role="contentinfo"
        :class="$style.root"
    >
        <p
            v-if="availability"
            :class="$style.item"
        >
            {{ availability }}
        </p>
        <a
            v-if="email"
            :href="`mailto:${email}`"
            :class="$style.item"
        >
            {{ $t('footer.contact') }}
        </a>
        <PrismicLink
            v-if="instagram"
            :field="instagram"
            :class="$style.item"
        >
            {{ $t('footer.instagram') }}
        </PrismicLink>
    </footer>
</template>

<style lang="scss" module>
// Mobile: no footer, availability, Contact and Instagram live in the About text
.root {
    display: none;

    @include media('>=md') {
        display: flex;
        min-height: var(--v-footer-height, 65px);
        align-items: center;
        justify-content: space-between;
        padding-inline: 24px;
    }
}

.item {
    margin: 0;
}
</style>
