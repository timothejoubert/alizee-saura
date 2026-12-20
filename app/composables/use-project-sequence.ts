import { prismicDocumentType } from '~~/shared/prismic-schema'
import type { HomePageDocument } from '~~/prismicio-types'
import { createProjectSequence } from '~/utils/project-sequence'

/**
 * The project sequence, read from the home page list whatever the current route.
 * Shares its payload entry with the home page fetch (`useFetchPage`), so the document is fetched once.
 * A draft of the home page is honoured in preview; any other previewed document leaves the published list.
 */
export function useProjectSequence() {
    const { client: prismicClient, fetchOptions } = usePrismicRequest()
    const { isPreview, documentId } = usePrismicPreviewRoute()

    const previewId = isPreview.value ? documentId.value : null
    const key = `page-${prismicDocumentType.HOME_PAGE}-${previewId || 'single-document'}`

    const { data } = useAsyncData<HomePageDocument>(key, async () => {
        if (previewId) {
            const previewed = await prismicClient.getByID(previewId, fetchOptions.value)
            if (previewed.type === prismicDocumentType.HOME_PAGE) return previewed as HomePageDocument
        }
        return await prismicClient.getSingle(prismicDocumentType.HOME_PAGE, fetchOptions.value)
    }, {
        getCachedData: getCachedPayload,
        dedupe: 'defer',
        deep: false,
    })

    return computed(() => createProjectSequence(data.value?.data.projects))
}
