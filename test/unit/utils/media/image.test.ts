import { describe, expect, it } from 'vitest'
import { scaleImageSizes } from '~/utils/media/image'

describe('scaleImageSizes', () => {
    it('multiplies every length, rounded up', () => {
        expect(scaleImageSizes({ xs: '90vw', md: '265px' }, 1.19)).toEqual({ xs: '108vw', md: '316px' })
    })

    it('leaves a value it cannot read as is', () => {
        expect(scaleImageSizes({ xs: 'calc(100vw - 48px)' }, 2)).toEqual({ xs: 'calc(100vw - 48px)' })
    })
})
