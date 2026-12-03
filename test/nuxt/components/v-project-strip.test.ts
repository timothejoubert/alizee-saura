import { beforeEach, describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import VProjectStrip from '~/components/VProjectStrip.vue'
import type { SequenceProject } from '~/utils/project-sequence'
import type { StripMode } from '~/utils/strip-mode'

const projects = ['alpha', 'beta'].map(uid => ({
    link_type: 'Document',
    id: `id-${uid}`,
    uid,
    type: 'project_page',
    tags: ['Branding'],
    lang: 'en-us',
    slug: uid,
    isBroken: false,
    data: { title: uid },
})) as unknown as SequenceProject[]

async function mountStrip(mode: StripMode = 'home') {
    const wrapper = await mountSuspended(VProjectStrip, { props: { projects, mode }, attachTo: document.body })
    return { wrapper, card: wrapper.find('li:not([aria-hidden]) a').element as HTMLElement }
}

function pointerEvent(type: string, pointerType: string) {
    const event = new Event(type) as Event & { pointerType: string }
    event.pointerType = pointerType
    return event
}

describe('VProjectStrip dims the header and footer', () => {
    const dimmed = () => useChromeDimmed().value

    beforeEach(() => {
        useChromeDimmed().value = false
    })

    it('is off until a card is hovered or focused', async () => {
        const { wrapper } = await mountStrip()
        expect(dimmed()).toBe(false)
        wrapper.unmount()
    })

    it('dims while a mouse hovers a card, and clears when it leaves', async () => {
        const { wrapper, card } = await mountStrip()

        card.dispatchEvent(pointerEvent('pointerenter', 'mouse'))
        await nextTick()
        expect(dimmed()).toBe(true)

        card.dispatchEvent(pointerEvent('pointerleave', 'mouse'))
        await nextTick()
        expect(dimmed()).toBe(false)
        wrapper.unmount()
    })

    it('ignores a touch, which is not a hover', async () => {
        const { wrapper, card } = await mountStrip()

        card.dispatchEvent(pointerEvent('pointerenter', 'touch'))
        await nextTick()
        expect(dimmed()).toBe(false)
        wrapper.unmount()
    })

    it('dims when a card gets the keyboard focus, and clears on blur', async () => {
        const { wrapper, card } = await mountStrip()
        // The test DOM has no keyboard modality: stand in for `:focus-visible`
        const matches = card.matches.bind(card)
        Object.defineProperty(card, 'matches', { value: (selector: string) => selector === ':focus-visible' || matches(selector) })

        card.focus()
        await nextTick()
        expect(dimmed()).toBe(true)

        card.blur()
        await nextTick()
        expect(dimmed()).toBe(false)
        wrapper.unmount()
    })

    it('is off again once the strip is gone', async () => {
        const { wrapper, card } = await mountStrip()

        card.dispatchEvent(pointerEvent('pointerenter', 'mouse'))
        await nextTick()
        wrapper.unmount()
        expect(dimmed()).toBe(false)
    })
})
