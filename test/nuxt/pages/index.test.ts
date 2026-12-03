import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import HomePage from '~/pages/index.vue'

const sequence = vi.hoisted(() => ({ projects: [] as { uid: string }[] }))

mockNuxtImport('useFetchPage', () => async () => ({ document: { type: 'home_page', data: {} }, error: null }))
mockNuxtImport('useProjectSequence', () => () => ({ value: sequence }))

describe('home page', () => {
    it('shows an empty state when the home list has no project', async () => {
        sequence.projects = []
        const wrapper = await mountSuspended(HomePage)

        expect(wrapper.text()).toContain('Projects coming soon.')
        expect(wrapper.find('h1').exists()).toBe(true)
    })

    it('shows no empty state when there are projects', async () => {
        sequence.projects = [{ uid: 'alpha' }]
        const wrapper = await mountSuspended(HomePage)

        expect(wrapper.text()).not.toContain('Projects coming soon.')
    })
})
