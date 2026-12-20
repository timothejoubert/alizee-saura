import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent } from 'vue'

async function readDescription(document: object, route: string) {
    let meta: ReturnType<typeof usePrismicMeta> | undefined
    const Probe = defineComponent({
        setup() {
            meta = usePrismicMeta(document as never)
            return () => null
        },
    })
    await mountSuspended(Probe, { route })
    return meta!.description.value
}

const page = (type: string, data: object, tags: string[] = []) => ({ id: 'p', uid: 'boegli', type, tags, lang: 'en-us', alternate_languages: [], data })

describe('usePrismicMeta description', () => {
    it('keeps the SEO description', async () => {
        expect(await readDescription(page('home_page', { meta_description: 'SEO' }), '/')).toBe('SEO')
    })

    it('falls back to the site description on a page without one', async () => {
        expect(await readDescription(page('home_page', {}), '/')).toMatch(/^Alizée Saura is a freelance digital art director/)
    })

    it('describes a project by its title and tags', async () => {
        expect(await readDescription(page('project_page', { title: 'Boegli' }, ['Art direction', 'Web']), '/projects/boegli'))
            .toMatch(/^Boegli \(Art direction, Web\), a project by Alizée Saura/)
        expect(await readDescription(page('project_page', { title: 'Boegli' }), '/projects/boegli'))
            .toMatch(/^Boegli, a project by Alizée Saura/)
    })
})
