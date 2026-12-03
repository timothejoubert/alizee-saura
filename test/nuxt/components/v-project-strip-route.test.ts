import { describe, expect, it } from 'vitest'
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

describe('VProjectStrip by route', () => {
    async function mountStrip(mode: StripMode) {
        return await mountSuspended(VProjectStrip, { props: { projects, mode }, attachTo: document.body })
    }

    it('is one link with an accessible name on the About page, its cards out of the tab order', async () => {
        const wrapper = await mountStrip('about')

        const link = wrapper.find('a[aria-label="Back to the projects"]')
        expect(link.exists()).toBe(true)
        expect(link.attributes('href')).toBe('/')
        expect(wrapper.find('ul').attributes('inert')).toBeDefined()
        wrapper.unmount()
    })

    it('has no back link on the home, and its cards are reachable', async () => {
        const wrapper = await mountStrip('home')

        expect(wrapper.find('a[aria-label="Back to the projects"]').exists()).toBe(false)
        expect(wrapper.find('ul').attributes('inert')).toBeUndefined()
        wrapper.unmount()
    })

    it('stays mounted, with the same elements, when the route changes', async () => {
        const wrapper = await mountStrip('home')
        const list = wrapper.find('ul').element

        await wrapper.setProps({ mode: 'about' })
        await wrapper.setProps({ mode: 'project' })
        await wrapper.setProps({ mode: 'home' })

        expect(wrapper.find('ul').element).toBe(list)
        wrapper.unmount()
    })
})
