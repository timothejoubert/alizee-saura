<script lang="ts" setup>
import { SKIP_LINKS } from '~/constants/skip-links'

const { availability, email, instagram } = await useSettings()
const isDimmed = useChromeDimmed()
</script>

<template>
    <footer
        :id="SKIP_LINKS.footer.elementId"
        role="contentinfo"
        :class="[$style.root, isDimmed && $style['root--dimmed']]"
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

// Dimmed while a project card is hovered or focused: 30% less, like the card overlay token
$dim-opacity: 0.7;

.root {
    display: none;
    transition: opacity 0.3s;

    // Figma MenuItems: availability, Contact and Instagram share the Label/Menu/MD style
    @include text-menu;

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }

    @include media('>=md') {
        display: flex;
        min-height: var(--v-footer-height, 65px);
        align-items: center;
        justify-content: space-between;
        padding-inline: 24px;
    }
}

.root--dimmed {
    opacity: $dim-opacity;
}

.item {
    margin: 0;
}

// Contact and Instagram are menu labels; availability is plain text
a.item {
    @include menu-item;
}
</style>
