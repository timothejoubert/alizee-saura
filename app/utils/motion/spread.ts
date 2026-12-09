/**
 * Horizontal offsets (px, from the center) of `count` items spread in a row: `itemWidth` wide with `gap`
 * between them, or tighter (overlapping) when the row would be wider than `available`. A single item stays
 * at the center.
 */
export function getSpreadOffsets(count: number, itemWidth: number, gap: number, available: number): number[] {
    if (count <= 0) return []
    if (count === 1) return [0]

    const fitting = (available - itemWidth) / (count - 1)
    const step = Math.max(0, Math.min(itemWidth + gap, fitting))

    return Array.from({ length: count }, (_, index) => (index - (count - 1) / 2) * step)
}
