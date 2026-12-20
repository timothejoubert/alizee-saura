import type { NuxtApp } from '#app'

/** Prismic redirects a broken content relationship here, so a link to a deleted document never leaks. */
export const PRISMIC_BROKEN_ROUTE = '/404'

/** Payload entry of a key, from the static payload (generated site) or the SSR payload: no refetch on hydration. */
export function getCachedPayload(key: string, nuxtApp: NuxtApp) {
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
