import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import AboutPage from '~/pages/about.vue'

const state = vi.hoisted(() => ({ legal: [] as unknown[] }))

mockNuxtImport('useFetchPage', () => async () => ({
    document: {
        type: 'about_page',
        data: {
            bio: [{ type: 'paragraph', text: 'I am Alizée.', spans: [] }],
            legal_notice: state.legal,
        },
    },
    error: null,
}))
mockNuxtImport('useSettings', () => async () => ({
    label: ref(''),
    availability: ref('Available'),
    email: ref('hello@example.com'),
    instagram: ref(undefined),
}))

describe('about page', () => {
    it('renders one h1, the greeting and the bio', async () => {
        const wrapper = await mountSuspended(AboutPage)

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.text()).toContain('Hello!')
        expect(wrapper.text()).toContain('I am Alizée.')
    })

    it('opens the legal notice from a button when the notice is filled', async () => {
        state.legal = [{ type: 'paragraph', text: 'Published by Alizée Saura.', spans: [] }]
        const wrapper = await mountSuspended(AboutPage)

        expect(wrapper.find('button[aria-haspopup="dialog"]').exists()).toBe(true)
        expect(wrapper.find('dialog').text()).toContain('Published by Alizée Saura.')
    })

    it('shows the rights mention as plain text without a legal notice', async () => {
        state.legal = []
        const wrapper = await mountSuspended(AboutPage)

        expect(wrapper.find('dialog').exists()).toBe(false)
        expect(wrapper.text()).toContain('All rights reserved.')
    })

    it('moves the footer content into the text for mobile', async () => {
        const wrapper = await mountSuspended(AboutPage)

        expect(wrapper.find('a[href="mailto:hello@example.com"]').exists()).toBe(true)
    })
})
