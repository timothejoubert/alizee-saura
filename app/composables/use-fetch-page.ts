import { getDocumentTypeByUrl } from '~/utils/prismic/route-resolver'
import type { PrismicDocumentPageType } from '~~/shared/prismic-schema'

/** Fetches the Prismic document of a page. Its meta and error are handled by `VPageWrapper`, which takes the result. */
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

    const { data, error } = await usePrismicFetchDocument<T>(documentType)

    // `document` and `error` unwrapped, so a page hands `page` to `VPageWrapper` as one prop
    return reactive({ document: data, error })
}
