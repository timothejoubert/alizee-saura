import { describe, expect, it } from 'vitest'
import { getLandingCards } from '~/utils/motion/landing'

const card = (index: number, left: number, width = 265) => ({ index, left, width })

describe('getLandingCards', () => {
    it('lands on every copy of a project in view', () => {
        const cards = [card(0, -300), card(0, 100), card(0, 1700), card(1, 400)]
        const landings = getLandingCards(cards, 1920)
        expect(landings.get(0)).toEqual([card(0, 100), card(0, 1700)])
        expect(landings.get(1)).toEqual([card(1, 400)])
    })

    it('counts a card cropped by an edge as in view', () => {
        expect(getLandingCards([card(0, -200), card(0, 1900)], 1920).get(0)).toEqual([card(0, -200), card(0, 1900)])
    })

    it('lands a project with no card in view on the copy closest to the center', () => {
        expect(getLandingCards([card(2, -2000), card(2, 1100)], 1024).get(2)).toEqual([card(2, 1100)])
    })

    it('skips cards with no size (not displayed)', () => {
        expect(getLandingCards([card(0, 100, 0)], 1024).has(0)).toBe(false)
    })
})
