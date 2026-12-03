import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { VProjectInfo } from '#components'

describe('VProjectInfo', () => {
    it('renders the project title as the only h1, then its tags', async () => {
        const wrapper = await mountSuspended(VProjectInfo, { props: { title: 'Boegli', tags: ['Website', 'UI/UX'] } })

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.find('h1').text()).toBe('Boegli')
        expect(wrapper.findAll('li').map(li => li.text())).toEqual(['Website', 'UI/UX'])
    })

    it('renders the external link with its label, in a new tab announced to screen readers', async () => {
        const wrapper = await mountSuspended(VProjectInfo, {
            props: { title: 'Boegli', tags: [], link: { link_type: 'Web', url: 'https://boegli.example', text: 'BETC Collaboration' } },
        })
        const link = wrapper.find('a[href="https://boegli.example"]')

        expect(link.attributes('target')).toBe('_blank')
        expect(link.attributes('rel')).toContain('noopener')
        expect(link.text()).toBe('BETC Collaboration (new window)')
        expect(link.find('.visually-hidden').text()).toBe('(new window)')
    })

    it('falls back to a default label when the link has none', async () => {
        const wrapper = await mountSuspended(VProjectInfo, {
            props: { title: 'Boegli', tags: [], link: { link_type: 'Web', url: 'https://boegli.example' } },
        })

        expect(wrapper.find('a').text()).toBe('View Website (new window)')
    })

    it('renders no link when the field is empty', async () => {
        const wrapper = await mountSuspended(VProjectInfo, {
            props: { title: 'Boegli', tags: [], link: { link_type: 'Web' } as never },
        })

        expect(wrapper.find('a').exists()).toBe(false)
    })

    it('renders no list without tags', async () => {
        const wrapper = await mountSuspended(VProjectInfo, { props: { title: 'Boegli', tags: [] } })

        expect(wrapper.find('ul').exists()).toBe(false)
    })
})
