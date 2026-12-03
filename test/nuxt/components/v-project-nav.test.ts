import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { VProjectNav } from '#components'
import { createProjectSequence } from '~/utils/project-sequence'

const state = vi.hoisted(() => ({ uids: ['a', 'b', 'c'] as string[] }))

mockNuxtImport('useProjectSequence', () => () => computed(() => createProjectSequence(state.uids.map(uid => ({
    project: { link_type: 'Document', id: `id-${uid}`, uid, type: 'project_page', tags: [], lang: 'en-us', slug: uid, url: `/projects/${uid}`, isBroken: false, data: { title: `Project ${uid}` } },
})) as never)))

const mountNav = (uid: string) => mountSuspended(VProjectNav, { props: { uid }, route: `/projects/${uid}` })

describe('VProjectNav', () => {
    beforeEach(() => {
        state.uids = ['a', 'b', 'c']
    })

    it('has a labelled navigation landmark with Close linking to the home', async () => {
        const wrapper = await mountNav('b')

        expect(wrapper.find('nav').attributes('aria-label')).toBe('Project navigation')
        expect(wrapper.find('a[href="/"]').text()).toBe('Close')
    })

    it('links to the previous and next projects, with their title in the accessible name', async () => {
        const wrapper = await mountNav('b')

        const prev = wrapper.find('a[href="/projects/a"]')
        const next = wrapper.find('a[href="/projects/c"]')
        expect(prev.text()).toBe('Prev, project: Project a')
        expect(next.text()).toBe('Next, project: Project c')
        // The visible label comes first, the rest is visually hidden
        expect(prev.find('.visually-hidden').exists()).toBe(true)
    })

    it('loops from the last project to the first, and from the first to the last', async () => {
        const last = await mountNav('c')
        expect(last.find('a[href="/projects/a"]').text()).toContain('Next')

        const first = await mountNav('a')
        expect(first.find('a[href="/projects/c"]').text()).toContain('Prev')
    })

    it('hides Prev and Next with a single project', async () => {
        state.uids = ['a']
        const wrapper = await mountNav('a')

        expect(wrapper.find('ul').exists()).toBe(false)
        expect(wrapper.find('a[href="/"]').exists()).toBe(true)
    })

    it('has no Prev and Next for a project outside the home list', async () => {
        const wrapper = await mountNav('unlisted')

        expect(wrapper.find('ul').exists()).toBe(false)
        expect(wrapper.find('a[href="/"]').text()).toBe('Close')
    })
})
