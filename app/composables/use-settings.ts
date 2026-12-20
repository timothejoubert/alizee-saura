import { isFilled } from '@prismicio/client'
import { prismicDocumentType } from '~~/shared/prismic-schema'

/**
 * The fields of the settings document, read by the nav and the footer.
 * One payload entry whatever the route: `usePrismicFetchDocument` keys by the route's uid and would refetch
 * the settings on every project page.
 */
export async function useSettings() {
    const { client, fetchOptions } = usePrismicRequest()

    const { data } = await useAsyncData('settings', () => client.getSingle(prismicDocumentType.SETTINGS, fetchOptions.value), {
        getCachedData: getCachedPayload,
        dedupe: 'defer',
        deep: false,
    })

    return {
        label: computed(() => data.value?.data.label || ''),
        availability: computed(() => data.value?.data.availability),
        email: computed(() => data.value?.data.email),
        instagram: computed(() => {
            const link = data.value?.data.instagram_url
            return isFilled.link(link) ? link : undefined
        }),
    }
}
