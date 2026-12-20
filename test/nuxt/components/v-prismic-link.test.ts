import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { VPrismicLink } from '#components'

describe('VPrismicLink', () => {
    it('shows an icon hidden from assistive technologies on a link opening a new window', async () => {
        const wrapper = await mountSuspended(VPrismicLink, { props: { to: 'https://boegli.example', label: 'Boegli' } })
        const icon = wrapper.find('a > [aria-hidden="true"]')

        expect(icon.exists()).toBe(true)
        expect(wrapper.find('a').text()).toBe('Boegli (new window)')
    })

    it('shows no icon on an internal link', async () => {
        const wrapper = await mountSuspended(VPrismicLink, { props: { to: '/about', label: 'About' } })

        expect(wrapper.find('a > [aria-hidden="true"]').exists()).toBe(false)
    })
})
