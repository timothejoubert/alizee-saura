/** A pointer position sampled during a drag. `time` is in ms (`event.timeStamp`). */
export interface PointerSample {
    x: number
    time: number
}

/** Keep an offset within one copy of a looped track: (-setWidth, 0]. */
export function wrapOffset(offset: number, setWidth: number) {
    if (!setWidth) return offset
    return ((offset % setWidth) - setWidth) % setWidth
}

/**
 * Copies of a set needed to cover the viewport on both sides of the visible one.
 * Bounded by `maxCopies`: a measured width that depends on the copy count (a track growing its own
 * container) would otherwise make it run away.
 */
export function copiesNeeded(viewportWidth: number, setWidth: number, { minCopies = 3, maxCopies = 20 } = {}) {
    if (!setWidth || !Number.isFinite(viewportWidth)) return minCopies
    return Math.min(maxCopies, Math.max(minCopies, Math.ceil(viewportWidth / setWidth) + 2))
}

/**
 * Release velocity of a drag, in px per second (signed). Only the samples within `window` ms of the
 * release count. Returns 0 when the pointer was held still before the release.
 */
export function releaseVelocity(samples: PointerSample[], releaseTime: number, window = 100) {
    const first = samples.find(sample => releaseTime - sample.time <= window)
    const last = samples.at(-1)
    if (!first || !last || releaseTime - last.time > window) return 0
    const elapsed = last.time - first.time
    return elapsed > 0 ? ((last.x - first.x) / elapsed) * 1000 : 0
}

/**
 * One frame of an exponential glide: the new velocity (px per second) and the distance travelled
 * during `delta` ms. The glide ends (velocity 0) below `minSpeed`.
 */
export function stepMomentum(velocity: number, delta: number, { friction = 325, minSpeed = 20 } = {}) {
    const decay = Math.exp(-delta / friction)
    // Exact integral of the decaying velocity over the frame, so the glide doesn't depend on the framerate
    const distance = (velocity * friction * (1 - decay)) / 1000
    const next = velocity * decay
    return { distance, velocity: Math.abs(next) < minSpeed ? 0 : next }
}
