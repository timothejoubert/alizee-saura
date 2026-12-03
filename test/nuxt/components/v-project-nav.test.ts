import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { VProjectNav } from '#components'

describe('VProjectNav', () => {
    it('has a labelled navigation landmark with Close linking to the home', async () => {
        const wrapper = await mountSuspended(VProjectNav, { route: '/projects/boegli' })

        expect(wrapper.find('nav').attributes('aria-label')).toBe('Project navigation')
        const close = wrapper.find('a[href="/"]')
        expect(close.text()).toBe('Close')
    })
})
