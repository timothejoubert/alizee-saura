import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { h } from 'vue'
import VLoopCarousel from '~/components/VLoopCarousel.vue'

const items = [{ id: 'a', name: 'Alpha' }, { id: 'b', name: 'Beta' }]

async function mountCarousel() {
    return mountSuspended(VLoopCarousel, {
        props: { items, itemKey: (item: unknown) => (item as typeof items[number]).id, label: 'Projects' },
        slots: { item: ({ item, index }: { item: unknown, index: number }) => h('span', { 'data-slot': index }, (item as typeof items[number]).name) },
    })
}

describe('VLoopCarousel', () => {
    it('is a labelled region rendering every item through the slot', async () => {
        const wrapper = await mountCarousel()
        expect(wrapper.find('section').attributes('aria-label')).toBe('Projects')
        expect(wrapper.findAll('li:not([aria-hidden]) [data-slot]').map(slot => slot.text())).toEqual(['Alpha', 'Beta'])
    })

    it('repeats the list in copies hidden from assistive technologies and focus', async () => {
        const wrapper = await mountCarousel()
        const all = wrapper.findAll('li')
        expect(all.length).toBeGreaterThanOrEqual(items.length * 3)
        const clones = wrapper.findAll('li[aria-hidden="true"]')
        expect(clones).toHaveLength(all.length - items.length)
        expect(clones.every(clone => clone.attributes('inert') !== undefined)).toBe(true)
    })

    it('has a pause button that toggles its pressed state and label', async () => {
        const wrapper = await mountCarousel()
        const button = wrapper.find('button')
        expect(button.attributes('aria-pressed')).toBe('false')
        const before = button.text()
        await button.trigger('click')
        expect(button.attributes('aria-pressed')).toBe('true')
        expect(button.text()).not.toBe(before)
    })
})
