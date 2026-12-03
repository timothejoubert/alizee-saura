<script lang="ts" setup>
import { isFilled } from '@prismicio/client'
import { getSchemaOrgPersonId } from '~/utils/schema-org'
import { ensureProtocol } from '~/utils/url'
import { prismicDocumentType } from '~~/shared/prismic-schema'

// The strip is mounted by the layout: it sits right below this text block (muted, one link to the home)
const page = await useFetchPage(prismicDocumentType.ABOUT_PAGE)
const { availability, email, instagram } = await useSettings()

const content = computed(() => page.document?.data)
const legalNotice = computed(() => {
    const notice = content.value?.legal_notice
    return isFilled.richText(notice) ? notice : undefined
})
const personId = getSchemaOrgPersonId(ensureProtocol(useRuntimeConfig().public.site.url))
</script>

<template>
    <VPageWrapper
        :class="['grid', $style.root]"
        :page="page"
        :meta="{ schemaOrgType: 'AboutPage', mainEntityId: personId, fallbackTitle: $t('about.meta_title') }"
    >
        <h1 class="visually-hidden">
            {{ content?.meta_title || $t('about.title') }}
        </h1>
        <p :class="$style.item">
            {{ $t('about.hello') }}
        </p>
        <VText
            v-if="content?.bio"
            :content="content.bio"
            :class="$style.item"
        />
        <!-- Mobile only: the footer is hidden below the md breakpoint, so its content moves into the text -->
        <div
            v-if="availability || email || instagram"
            :class="[$style.item, $style.contact]"
        >
            <p
                v-if="availability"
                :class="$style.availability"
            >
                {{ availability }}
            </p>
            <a
                v-if="email"
                :href="`mailto:${email}`"
                :class="$style.link"
            >
                {{ $t('footer.contact') }}
            </a>
            <PrismicLink
                v-if="instagram"
                :field="instagram"
                :class="$style.link"
            >
                {{ $t('footer.instagram') }}
            </PrismicLink>
        </div>
        <div
            v-if="legalNotice"
            :class="$style.item"
        >
            <VLegalDialog :content="legalNotice" />
        </div>
        <p
            v-else
            :class="$style.item"
        >
            {{ $t('legal.trigger') }}
        </p>
    </VPageWrapper>
</template>

<style lang="scss" module>
// Figma, 1440 px frame: the text block starts 260 px from the left (3rd column of the grid) and is 401 px wide,
// its three parts are 48 px apart (the 24 px `--spacing-about-gap` is the gap of the strip cards, not of the text).
// Below it, 76 px before the strip; 197 px under the header on desktop.
$text-gap: 48px;
$text-width: 401px;

.root {
    align-content: start;
    padding-block: 42px;
    row-gap: $text-gap;

    @include media('>=md') {
        padding-block: 197px 76px;
    }
}

.item {
    max-width: $text-width;
    margin: 0;
    grid-column: 1 / -1;

    @include media('>=lg') {
        grid-column: 3 / span 4;
    }
}

.contact {
    display: flex;
    flex-wrap: wrap;
    gap: 12px var(--spacing-side);

    @include media('>=md') {
        display: none;
    }
}

.availability {
    width: 100%;
    margin: 0;
}

.link {
    padding-block: 4px; // 24 px minimum target height (WCAG 2.5.8)
    text-decoration: underline;
    text-decoration-thickness: 0.5px;
    text-underline-offset: 2px;
}
</style>
