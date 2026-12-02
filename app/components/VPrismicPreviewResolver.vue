<script lang="ts" setup>
import { cookie } from '@prismicio/client'

/**
 * Resolves the Prismic preview: cookies, then redirect to the previewed document. Renders nothing.
 * `usePrismicPreview` only sets the cookies when Prismic sends a `session`; otherwise it expects the Prismic
 * toolbar to set the preview one, and the toolbar reads the token from the URL before Nuxt restores it on a
 * prerendered page. Without the cookie the document is fetched in its published version and doesn't exist yet.
 */
const params = new URLSearchParams(location.search)
const token = params.get('token')

if (token && !params.get('session')) {
    const isEmbedded = window.self !== window.top && window.isSecureContext
    useCookie(cookie.preview, isEmbedded ? { sameSite: 'none', secure: true } : { sameSite: 'lax' }).value = token
}

usePrismicPreview()
</script>

<template>
    <span hidden />
</template>
