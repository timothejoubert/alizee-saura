import { NotFoundError } from '@prismicio/client'
import type { AsyncDataOptions } from '#app'
import type { ExtractPrismicDocument, PrismicDocumentType } from '~/types/api'
import { isDynamicDocument } from '~~/shared/prismic-schema'

export function usePrismicFetchDocument<Type extends PrismicDocumentType = PrismicDocumentType>(
    prismicDocument: Type | undefined,
    options?: { uid?: string } & AsyncDataOptions<ExtractPrismicDocument<Type> | undefined>,
) {
    const { uid: uidOverride, ...asyncDataOptions } = options ?? {}

    const route = useRoute()
    const routeUid = uidOverride || route.params?.uid || ''
    // A single type (settings, menu) is the same document on every route: keyed without the route's uid,
    // it is fetched once instead of once per dynamic page
    const isDynamic = !!prismicDocument && isDynamicDocument(prismicDocument)
    const uid = isDynamic ? (Array.isArray(routeUid) ? routeUid.at(-1) : routeUid) : undefined // last uid of a subpage

    const { documentId, isPreview } = usePrismicPreviewRoute()

    const dataKey = `page-${prismicDocument}-${uid || documentId.value || 'single-document'}`

    const { client: prismicClient, fetchOptions } = usePrismicRequest()

    return useAsyncData<ExtractPrismicDocument<Type> | undefined>(dataKey, async () => {
        const prismicFetchOptions = fetchOptions.value

        try {
            if (isPreview.value && documentId.value) {
                // Every fetch of the preview page sees the documentId: only the one of the previewed type keeps it
                const previewed = await prismicClient.getByID(documentId.value, prismicFetchOptions)
                if (previewed.type === prismicDocument) return previewed as ExtractPrismicDocument<Type>
            }
            if (uid && prismicDocument) {
                // @ts-expect-error - prismicDocument is a generic string, getByUID expects a narrower literal type
                return await prismicClient.getByUID(prismicDocument, uid, prismicFetchOptions)
            }
            if (prismicDocument) {
                // @ts-expect-error - prismicDocument is a generic string, getSingle expects a narrower literal type
                return await prismicClient.getSingle(prismicDocument, prismicFetchOptions)
            }
            return undefined
        }
        catch (e) {
            if (e instanceof NotFoundError) {
                throw createError({ statusCode: 404, statusMessage: 'Not Found', cause: e })
            }
            throw e
        }
    }, {
        getCachedData: getCachedPayload,
        dedupe: 'defer',
        deep: false,
        ...asyncDataOptions,
    })
}
