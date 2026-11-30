<script lang="ts" setup>
import { isFilled } from '@prismicio/client'
import { prismicDocumentType } from '~~/shared/prismic-schema'
import { SKIP_LINKS } from '~/constants/skip-links'

const { data: settings } = await usePrismicFetchDocument(prismicDocumentType.SETTINGS)

const availability = computed(() => settings.value?.data.availability)
const email = computed(() => settings.value?.data.email)
const instagram = computed(() => {
    const link = settings.value?.data.instagram_url
    return isFilled.link(link) ? link : undefined
})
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
.root {
    display: flex;
    min-height: var(--v-footer-height, 65px);
    align-items: center;
    justify-content: space-between;
    padding-inline: 24px;
}

.item {
    margin: 0;
}
</style>
