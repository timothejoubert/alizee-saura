import { cookie } from '@prismicio/client'
import type { NuxtApp } from '#app'

/** Prismic redirects a broken content relationship here, so a link to a deleted document never leaks. */
export const PRISMIC_BROKEN_ROUTE = '/404'

/** Whether the browser is in a Prismic preview. The toolbar also sets this cookie without one, for its tracker. */
function hasActivePreview() {
    if (import.meta.server) return false
    const value = document.cookie.split('; ').find(entry => entry.startsWith(`${cookie.preview}=`))

    return !!value && /previews(?:\/|%2F)/i.test(value)
}

/**
 * Payload entry of a key, from the static payload (generated site) or the SSR payload: no refetch on hydration.
 * It holds the published content, so it must not answer a refresh (how the Prismic module shows a draft over
 * the prerendered page), nor a navigation during a preview.
 */
export function getCachedPayload(key: string, nuxtApp: NuxtApp, { cause }: { cause: string }) {
    if (cause !== 'initial' || (!nuxtApp.isHydrating && hasActivePreview())) return undefined

    return nuxtApp.static.data?.[key] ?? nuxtApp.payload.data?.[key]
}

/** What every Prismic fetch shares: the client and its locale and broken link options. */
export function usePrismicRequest() {
    const client = usePrismic().client
    const { fetchLocaleOption } = useLocale()

    return {
        client,
        // Computed: follows a locale switch
        fetchOptions: computed(() => ({ ...fetchLocaleOption.value, brokenRoute: PRISMIC_BROKEN_ROUTE })),
    }
}
