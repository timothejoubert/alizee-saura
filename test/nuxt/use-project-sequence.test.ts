import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { clearNuxtData } from '#app'
import { defineComponent } from 'vue'

const homeWith = (uids: string[]) => ({
    type: 'home_page',
    data: {
        projects: uids.map(uid => ({
            project: { link_type: 'Document', id: `id-${uid}`, uid, type: 'project_page', tags: [], lang: 'en-us', slug: uid, isBroken: false },
        })),
    },
})

const client = { getSingle: vi.fn(), getByID: vi.fn() }
const preview = vi.hoisted(() => ({ documentId: null as string | null }))

mockNuxtImport('usePrismic', () => () => ({ client }))
mockNuxtImport('usePrismicPreviewRoute', () => () => ({
    isPreview: { value: !!preview.documentId },
    documentId: { value: preview.documentId },
}))

async function readUids() {
    let uids: string[] = []
    const Probe = defineComponent({
        setup() {
            const sequence = useProjectSequence()
            return () => {
                uids = sequence.value.projects.map(project => project.uid)
                return null
            }
        },
    })
    await mountSuspended(Probe)
    return uids
}

describe('useProjectSequence', () => {
    beforeEach(() => {
        client.getSingle.mockReset()
        client.getByID.mockReset()
        preview.documentId = null
        clearNuxtData()
    })

    it('reads the published home page list', async () => {
        client.getSingle.mockResolvedValue(homeWith(['a', 'b']))

        expect(await readUids()).toEqual(['a', 'b'])
        expect(client.getByID).not.toHaveBeenCalled()
    })

    it('shows a draft of the home page in preview', async () => {
        preview.documentId = 'home-draft'
        client.getByID.mockResolvedValue(homeWith(['b', 'a']))

        expect(await readUids()).toEqual(['b', 'a'])
        expect(client.getSingle).not.toHaveBeenCalled()
    })

    it('keeps the published list when another document is previewed', async () => {
        preview.documentId = 'project-draft'
        client.getByID.mockResolvedValue({ type: 'project_page', data: {} })
        client.getSingle.mockResolvedValue(homeWith(['a', 'b']))

        expect(await readUids()).toEqual(['a', 'b'])
    })
})
