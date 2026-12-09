import { describe, expect, it } from 'vitest'
import { getSpreadOffsets } from '~/utils/motion/spread'

describe('getSpreadOffsets', () => {
    it('returns nothing without items', () => {
        expect(getSpreadOffsets(0, 84, 12, 1000)).toEqual([])
    })

    it('keeps a single item at the center', () => {
        expect(getSpreadOffsets(1, 84, 12, 1000)).toEqual([0])
    })

    it('spreads a few items with the full gap, symmetrically', () => {
        expect(getSpreadOffsets(3, 84, 12, 1000)).toEqual([-96, 0, 96])
    })

    it('tightens the step so that a long row stays within the available width', () => {
        const offsets = getSpreadOffsets(12, 84, 12, 390)
        const first = offsets[0]!
        const last = offsets[offsets.length - 1]!

        expect(last - first + 84).toBeCloseTo(390)
        expect(first).toBeCloseTo(-last)
    })

    it('stacks the items when there is less room than one item', () => {
        expect(getSpreadOffsets(3, 84, 12, 50).every(offset => Math.abs(offset) === 0)).toBe(true)
    })
})
