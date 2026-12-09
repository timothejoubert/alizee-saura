import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import VProjectStrip from '~/components/VProjectStrip.vue'
import type { SequenceProject } from '~/utils/project-sequence'
import type { StripMode } from '~/utils/strip-mode'

const projects = ['alpha', 'beta'].map(uid => ({
    link_type: 'Document',
    id: `id-${uid}`,
    uid,
    type: 'project_page',
    tags: [],
    lang: 'en-us',
    slug: uid,
    isBroken: false,
    data: { title: uid },
})) as unknown as SequenceProject[]

describe('VProjectStrip back on the home', () => {
    const reset = vi.fn()
    const centerOnIndex = vi.fn()
    const Carousel = defineComponent({
        setup(_, { expose }) {
            expose({ reset, centerOnIndex })
            return () => h('div')
        },
    })

    async function mountStrip(mode: StripMode) {
        return await mountSuspended(VProjectStrip, {
            props: { projects, mode },
            global: { stubs: { VLoopCarousel: Carousel } },
        })
    }

    beforeEach(() => {
        reset.mockClear()
        centerOnIndex.mockClear()
        useLastProject().value = null
    })

    it('centers on the project just left', async () => {
        const wrapper = await mountStrip('project')
        useLastProject().value = 'beta'

        await wrapper.setProps({ mode: 'home' })
        await flushPromises()

        expect(centerOnIndex).toHaveBeenCalledWith(1)
        expect(reset).not.toHaveBeenCalled()
        expect(useLastProject().value).toBeNull()
    })

    it('goes back to its start from an unlisted project', async () => {
        const wrapper = await mountStrip('project')
        useLastProject().value = 'unlisted'

        await wrapper.setProps({ mode: 'home' })
        await flushPromises()

        expect(reset).toHaveBeenCalled()
        expect(centerOnIndex).not.toHaveBeenCalled()
    })

    it('keeps its position from the About page: the strip only moves down and back up', async () => {
        const wrapper = await mountStrip('about')

        await wrapper.setProps({ mode: 'home' })
        await flushPromises()

        expect(reset).not.toHaveBeenCalled()
        expect(centerOnIndex).not.toHaveBeenCalled()
    })

    it('forgets the project left for the About page', async () => {
        const wrapper = await mountStrip('project')
        useLastProject().value = 'beta'

        await wrapper.setProps({ mode: 'about' })

        expect(useLastProject().value).toBeNull()
    })
})
