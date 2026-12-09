import { getStripMode } from '~/utils/strip-mode'

/**
 * Page transitions (see `pageTransition` in nuxt.config.ts): a fade, except from the home to a project
 * opened from a card: the home fades out but the card (the route waits for it), the card grows into the
 * cover (`VProjectGallery`), then the project page fades in, staggered. See `useProjectTransition`. No page
 * fade then, it would fade the animation itself: app.vue swaps it for an instant one. Reduced motion: the
 * card transition doesn't run either.
 */
export default defineNuxtRouteMiddleware(async (to, from) => {
    if (import.meta.server) return

    const transition = useProjectTransition()
    if (!transition.pending.value) return

    const isCardToProject = getStripMode(from.path) === 'home'
      && getStripMode(to.path) === 'project'
      && transition.isFor(to.params.uid)

    if (!isCardToProject || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        transition.pending.value = null
        return
    }

    // The page fade is swapped for an instant one by app.vue while the transition runs (`phase`)
    await transition.leave()
})
