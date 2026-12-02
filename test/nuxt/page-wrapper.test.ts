import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { VPageWrapper } from '#components'

const error = { statusCode: 404, statusMessage: 'Not Found', message: 'Not Found' } as never

describe('VPageWrapper', () => {
    it('renders the main landmark and its content', async () => {
        const wrapper = await mountSuspended(VPageWrapper, { slots: { default: () => 'content' } })

        expect(wrapper.find('main').exists()).toBe(true)
        expect(wrapper.text()).toBe('content')
    })

    it('throws a fatal error to the error page by default', async () => {
        await expect(mountSuspended(VPageWrapper, { props: { page: { error } } })).rejects.toMatchObject({ statusCode: 404 })
    })

    it('renders its content with a non fatal error', async () => {
        const wrapper = await mountSuspended(VPageWrapper, {
            props: { page: { error }, fatal: false },
            slots: { default: () => 'empty page' },
        })

        expect(wrapper.text()).toBe('empty page')
    })
})
