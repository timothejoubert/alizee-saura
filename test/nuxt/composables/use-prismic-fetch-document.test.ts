import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { prismicDocumentType } from '~~/shared/prismic-schema'
import type { PrismicDocumentType } from '~/types/api'

const { getSingle, getByUID, getByID } = vi.hoisted(() => ({
    getSingle: vi.fn(async (type: string) => ({ type })),
    getByUID: vi.fn(async (type: string, uid: string) => ({ type, uid })),
    getByID: vi.fn(async (id: string) => ({ type: 'project_page', id })),
}))

mockNuxtImport('usePrismic', () => () => ({ client: { getSingle, getByUID, getByID } }))

async function fetchAt(path: string, type: PrismicDocumentType) {
    let data: Ref<unknown> | undefined
    await mountSuspended(defineComponent({
        async setup() {
            data = (await usePrismicFetchDocument(type)).data
            return () => null
        },
    }), { route: path })

    return data?.value
}

describe('usePrismicFetchDocument', () => {
    it('fetches a dynamic document by the route uid', async () => {
        expect(await fetchAt('/projects/alpha', prismicDocumentType.PROJECT_PAGE)).toEqual({ type: 'project_page', uid: 'alpha' })
        expect(useNuxtApp().payload.data).toHaveProperty('page-project_page-alpha')
    })

    it('fetches a single type once whatever the route uid', async () => {
        await fetchAt('/projects/alpha', prismicDocumentType.SETTINGS)
        await fetchAt('/projects/beta', prismicDocumentType.SETTINGS)

        expect(getSingle).toHaveBeenCalledTimes(1)
        expect(useNuxtApp().payload.data).toHaveProperty('page-settings-single-document')
    })

    describe('on the preview page', () => {
        const previewPath = '/preview?token=t&documentId=draft&websitePreviewId=w'

        it('fetches the previewed document by its id', async () => {
            expect(await fetchAt(previewPath, prismicDocumentType.PROJECT_PAGE)).toEqual({ type: 'project_page', id: 'draft' })
        })

        it('fetches a document of another type as usual', async () => {
            expect(await fetchAt(previewPath, prismicDocumentType.SETTINGS)).toEqual({ type: 'settings' })
        })
    })
})
