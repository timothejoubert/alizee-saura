import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { RichTextField } from '@prismicio/client'
import { VLegalDialog } from '#components'

const content = [{ type: 'paragraph', text: 'Published by Alizée Saura.', spans: [] }] as RichTextField

describe('VLegalDialog', () => {
    it('opens a native modal dialog named by its title', async () => {
        const wrapper = await mountSuspended(VLegalDialog, { props: { content }, attachTo: document.body })
        const dialog = wrapper.get('dialog').element
        const showModal = vi.spyOn(dialog, 'showModal').mockImplementation(() => dialog.setAttribute('open', ''))

        await wrapper.get('button[aria-haspopup="dialog"]').trigger('click')

        expect(showModal).toHaveBeenCalledOnce()
        const titleId = dialog.getAttribute('aria-labelledby')
        expect(titleId).toBeTruthy()
        expect(wrapper.get(`#${CSS.escape(titleId!)}`).text()).toBe('Legal notice')
        expect(dialog.textContent).toContain('Published by Alizée Saura.')
        wrapper.unmount()
    })

    it('keeps the visible trigger text in its accessible name', async () => {
        const wrapper = await mountSuspended(VLegalDialog, { props: { content } })

        expect(wrapper.get('button[aria-haspopup="dialog"]').text()).toBe('All rights reserved. Open the legal notice')
    })

    it('closes from the close button and from a click on the backdrop, not from inside the panel', async () => {
        const wrapper = await mountSuspended(VLegalDialog, { props: { content }, attachTo: document.body })
        const dialog = wrapper.get('dialog')
        const close = vi.spyOn(dialog.element, 'close').mockImplementation(() => {})

        await dialog.find('p').trigger('click')
        expect(close).not.toHaveBeenCalled()

        await dialog.trigger('click')
        expect(close).toHaveBeenCalledTimes(1)

        const closeButton = dialog.findAll('button').find(button => button.text() === 'Close')
        await closeButton!.trigger('click')
        expect(close).toHaveBeenCalledTimes(2)
        wrapper.unmount()
    })
})
