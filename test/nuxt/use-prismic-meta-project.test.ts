import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent } from 'vue'

const image = (name: string) => ({
    url: `https://images.prismic.io/alizee-saura/${name}.jpg?auto=format,compress`,
    alt: null,
    copyright: null,
    dimensions: { width: 2400, height: 1600 },
    id: name,
    edit: { x: 0, y: 0, zoom: 1, background: 'transparent' },
})

const project = (data: object) => ({ id: 'p', uid: 'boegli', type: 'project_page', tags: [], lang: 'en-us', alternate_languages: [], data }) as never

async function readMeta(data: object) {
    let meta: ReturnType<typeof usePrismicMeta> | undefined
    const Probe = defineComponent({
        setup() {
            meta = usePrismicMeta(project(data))
            return () => null
        },
    })
    await mountSuspended(Probe, { route: '/projects/boegli' })
    return meta!
}

describe('usePrismicMeta on a project', () => {
    it('uses the meta title, description and image of the project', async () => {
        const meta = await readMeta({ title: 'Boegli', meta_title: 'Boegli, brand site', meta_description: 'A website', meta_image: image('seo'), cover: image('cover') })

        expect(meta.title.value).toContain('Boegli, brand site')
        expect(meta.description.value).toBe('A website')
        expect(meta.image.value).toContain('/seo.jpg')
    })

    it('falls back to the title and to the cover for the share image', async () => {
        const meta = await readMeta({ title: 'Boegli', cover: image('cover') })

        expect(meta.title.value).toContain('Boegli')
        expect(meta.image.value).toContain('/cover.jpg')
        expect(meta.image.value).toContain('w=1200')
    })
})
