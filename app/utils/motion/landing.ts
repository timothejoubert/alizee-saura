/** A card of the strip, by the index of its project in the list. */
export interface LandingCard {
    index: number
    left: number
    width: number
}

/**
 * The cards each project's thumbnail lands on. The strip repeats its list, so a project may show on
 * several cards: every copy in view gets a thumbnail, or a copy left without one would only fade in with
 * the overlay. A project with no card in view lands on the copy closest to the center (it flies out of
 * sight). Cards are in view when any part of them is within [0, `viewWidth`].
 */
export function getLandingCards<T extends LandingCard>(cards: T[], viewWidth: number): Map<number, T[]> {
    const center = viewWidth / 2
    const distance = (card: T) => Math.abs(card.left + card.width / 2 - center)
    const landings = new Map<number, T[]>()

    for (const card of cards) {
        if (!card.width) continue
        const list = landings.get(card.index) ?? []
        list.push(card)
        landings.set(card.index, list)
    }

    for (const [index, list] of landings) {
        const inView = list.filter(card => card.left + card.width > 0 && card.left < viewWidth)
        const closest = list.reduce((best, card) => (distance(card) < distance(best) ? card : best))
        landings.set(index, inView.length ? inView : [closest])
    }

    return landings
}
