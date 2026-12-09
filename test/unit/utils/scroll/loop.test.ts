import { describe, expect, it } from 'vitest'
import { copiesNeeded, getAlignDelta, releaseVelocity, stepMomentum, wrapOffset } from '~/utils/scroll/loop'

describe('wrapOffset', () => {
    it('keeps the offset within (-setWidth, 0]', () => {
        expect(wrapOffset(-30, 100)).toBe(-30)
        expect(wrapOffset(-130, 100)).toBe(-30)
        expect(wrapOffset(30, 100)).toBe(-70)
        expect(wrapOffset(100, 100)).toBe(-0)
    })

    it('leaves the offset alone before the first measure', () => {
        expect(wrapOffset(-42, 0)).toBe(-42)
    })
})

describe('copiesNeeded', () => {
    it('covers the viewport on both sides of the visible copy', () => {
        expect(copiesNeeded(1520, 600)).toBe(5)
        expect(copiesNeeded(1000, 5000)).toBe(3)
    })

    it('stays bounded when the measured width depends on the copy count', () => {
        // Regression: a track growing its own container made the copy count run away (960+ copies)
        expect(copiesNeeded(1_539_277, 1600)).toBe(20)
    })

    it('falls back to the minimum with an unusable measure', () => {
        expect(copiesNeeded(1520, 0)).toBe(3)
        expect(copiesNeeded(Number.NaN, 600)).toBe(3)
    })
})

describe('releaseVelocity', () => {
    const drag = Array.from({ length: 11 }, (_, i) => ({ x: 600 - i * 20, time: i * 10 }))

    it('is the signed speed over the last moves', () => {
        expect(releaseVelocity(drag, 100)).toBe(-2000)
    })

    it('ignores samples older than the window', () => {
        expect(releaseVelocity(drag, 100, 30)).toBe(-2000)
        expect(releaseVelocity([{ x: 0, time: 0 }, { x: 500, time: 10 }, ...drag.map(s => ({ ...s, time: s.time + 500 }))], 600)).toBe(-2000)
    })

    it('is 0 when the pointer was held still before the release', () => {
        expect(releaseVelocity(drag, 400)).toBe(0)
    })

    it('is 0 without enough samples', () => {
        expect(releaseVelocity([], 100)).toBe(0)
        expect(releaseVelocity([{ x: 10, time: 90 }], 100)).toBe(0)
    })
})

describe('stepMomentum', () => {
    it('travels then slows down', () => {
        const step = stepMomentum(-2000, 16)
        expect(step.distance).toBeCloseTo(-31.7, 0)
        expect(step.velocity).toBeGreaterThan(-2000)
        expect(step.velocity).toBeLessThan(0)
    })

    it('covers about velocity × friction before stopping', () => {
        let velocity = -2000
        let total = 0
        for (let i = 0; i < 1000 && velocity; i++) {
            const step = stepMomentum(velocity, 8)
            total += step.distance
            velocity = step.velocity
        }
        expect(total).toBeGreaterThan(-650)
        expect(total).toBeLessThan(-550)
    })

    it('stops below the minimum speed', () => {
        expect(stepMomentum(15, 16).velocity).toBe(0)
    })
})

describe('stepMomentum framerate', () => {
    it('glides the same distance at 60 and 144 fps', () => {
        const glide = (delta: number) => {
            let velocity = -2000
            let total = 0
            while (velocity) {
                const step = stepMomentum(velocity, delta)
                total += step.distance
                velocity = step.velocity
            }
            return total
        }
        expect(Math.abs(glide(1000 / 60) - glide(1000 / 144))).toBeLessThan(8)
    })
})

describe('getAlignDelta', () => {
    it('moves the leftmost fully visible item flush left, hiding the cropped one before it', () => {
        expect(getAlignDelta([-223, 54, 331], 0)).toBe(-54)
    })

    it('does nothing when an item is already flush left', () => {
        expect(getAlignDelta([-277, 0, 277], 0)).toBe(0)
    })

    it('follows the left edge of the view', () => {
        expect(getAlignDelta([10, 287], 24)).toBe(-263)
    })

    it('does nothing with no item in the view', () => {
        expect(getAlignDelta([], 0)).toBe(0)
        expect(getAlignDelta([-300], 0)).toBe(0)
    })
})
