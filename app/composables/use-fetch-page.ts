import { getDocumentTypeByUrl } from '~/utils/prismic/route-resolver'
import type { PrismicDocumentPageType } from '~~/shared/prismic-schema'

/** Fetches the Prismic document of a page and sets its meta: a page can't forget the second step. */
export async function useFetchPage<T extends PrismicDocumentPageType>(type: T | undefined) {
    const route = useRoute()
    const documentType = (type || getDocumentTypeByUrl(route.path)) as T | undefined
    const { isPreview } = usePrismicPreviewRoute()

    if (!documentType && !isPreview.value) {
        throw showError({
            message: 'can\'t find prismic document to display during use-fetch-page',
            statusCode: 404,
        })
    }

    return usePrismicFetchDocument<T>(documentType)
}
