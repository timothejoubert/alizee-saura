import { prismicDocumentType } from '~~/shared/prismic-schema'
import type { HomePageDocument } from '~~/prismicio-types'
import { createProjectSequence } from '~/utils/project-sequence'

/**
 * The project sequence, read from the home page list whatever the current route.
 * Shares its payload entry with the home page fetch (`useFetchPage`), so the document is fetched once.
 * A draft of the home page is honoured in preview; any other previewed document leaves the published list.
 */
export function useProjectSequence() {
    const prismicClient = usePrismic().client
    const { fetchLocaleOption } = useLocale()
    const { isPreview, documentId } = usePrismicPreviewRoute()

    const previewId = isPreview.value ? documentId.value : null
    const key = `page-${prismicDocumentType.HOME_PAGE}-${previewId || 'single-document'}`
    const fetchOptions = { ...fetchLocaleOption.value, brokenRoute: '/404' }

    const { data } = useAsyncData<HomePageDocument>(key, async () => {
        if (previewId) {
            const previewed = await prismicClient.getByID(previewId, fetchOptions)
            if (previewed.type === prismicDocumentType.HOME_PAGE) return previewed as HomePageDocument
        }
        return await prismicClient.getSingle(prismicDocumentType.HOME_PAGE, fetchOptions)
    }, {
        getCachedData: (key, nuxtApp) => nuxtApp.static.data?.[key] ?? nuxtApp.payload.data?.[key],
        dedupe: 'defer',
        deep: false,
    })

    return computed(() => createProjectSequence(data.value?.data.projects))
}
