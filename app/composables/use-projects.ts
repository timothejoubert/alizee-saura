import { prismicDocumentType } from '~~/shared/prismic-schema'
import { getProjectSequence } from '~/utils/project-sequence'

/**
 * Projects in the order Alizée sets in the home page list, shared by every page (strip, Prev/Next).
 * Fetched once under its own key, whatever the current route.
 */
export function useProjects() {
    const prismicClient = usePrismic().client
    const { fetchLocaleOption } = useLocale()

    const { data } = useAsyncData('home-projects', () => prismicClient.getSingle(prismicDocumentType.HOME_PAGE, {
        ...fetchLocaleOption.value,
        brokenRoute: '/404',
    }), {
        getCachedData: (key, nuxtApp) => nuxtApp.static.data?.[key] ?? nuxtApp.payload.data?.[key],
    })

    return computed(() => getProjectSequence(data.value?.data.projects))
}
