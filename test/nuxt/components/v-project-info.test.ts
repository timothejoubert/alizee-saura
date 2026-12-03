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

    it('renders no list without tags', async () => {
        const wrapper = await mountSuspended(VProjectInfo, { props: { title: 'Boegli', tags: [] } })

        expect(wrapper.find('ul').exists()).toBe(false)
    })
})
