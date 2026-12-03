<script setup lang="ts">
import type { NuxtError } from 'nuxt/app'
import { getRoutePath } from '~~/shared/prismic-schema'

const { error } = defineProps<{
    error: NuxtError
}>()

const { t, locale } = useI18n()

const isServerError = computed(() => String(error.statusCode)?.startsWith('5')) // 50x errors
const title = computed(() => {
    if (error.statusCode === 404) {
        return t('error_page.not_found_title')
    }

    if (error.statusCode === 401) return t('error_page.unauthenticated_user_error_title')

    if (error.statusCode === 403) return t('error_page.unauthorized_access_error_title')

    if (isServerError.value) return t('error_page.server_error_title')

    return t('error_page.fallback_title')
})

const subtitle = computed(() => t('error_page.status', { code: error.statusCode }))
const content = computed(() => {
    if (error.statusCode === 404) return t('error_page.not_found_content')
    else if (isServerError.value) return t('error_page.server_error_content')

    return t('error_page.content')
})

const errorMessage = computed(() => import.meta.dev ? error.message : undefined)

useHead({
    title: title.value,
    htmlAttrs: { lang: locale },
})

const homePath = getRoutePath('index')

// The link keeps its href (new tab, copy); a plain click leaves the error page by clearing the error
function goToHome() {
    clearError({ redirect: homePath })
}

function reload() {
    window.location.reload()
}
</script>

<template>
    <VSkipLink />
    <VNav />
    <VPageWrapper>
        <VErrorContent
            :title="title"
            :subtitle="subtitle"
            :content="content"
            :error-message="errorMessage"
        >
            <button
                v-if="isServerError"
                type="button"
                :class="$style.button"
                @click="reload"
            >
                {{ $t('error_page.refresh') }}
            </button>
            <NuxtLink
                v-else
                :to="homePath"
                :class="$style.link"
                @click.prevent="goToHome"
            >
                {{ $t('error_page.back_home') }}
            </NuxtLink>
        </VErrorContent>
    </VPageWrapper>
</template>

<style lang="scss" module>
.link,
.button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
    font: inherit;
    text-decoration: underline;
    text-decoration-thickness: 0.5px;
    text-underline-offset: 2px;
}
</style>
