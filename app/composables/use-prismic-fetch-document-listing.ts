import type { RepeatableDocument } from '~/types/api'
import { generateHashFromObject } from '~/utils/hash'

type PrismicClient = ReturnType<typeof usePrismic>['client']
export type GetAllByTypeParams = Parameters<PrismicClient['getAllByType']>[1]

export type RepeatableDocumentType = RepeatableDocument['type']

export function usePrismicFetchDocumentListing(
    prismicDocument: RepeatableDocumentType,
    options: MaybeRefOrGetter<GetAllByTypeParams> = {},
) {
    const { client: prismicClient, fetchOptions: requestOptions } = usePrismicRequest()

    // Route resolution comes from the client config (nuxt.config.ts `prismic.clientConfig.routes`).
    const fetchOptions = computed(() => ({
        ...requestOptions.value,
        ...toValue(options),
    }))

    const key = `documents-${prismicDocument}-${generateHashFromObject(fetchOptions.value)}`

    return useAsyncData(key, () => prismicClient.getAllByType(prismicDocument, fetchOptions.value), {
        getCachedData: getCachedPayload,
        deep: false,
        watch: [fetchOptions],
    })
}
