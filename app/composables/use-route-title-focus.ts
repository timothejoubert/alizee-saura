import { focusPageTitle } from '~/utils/a11y/focus-page-title'

/**
 * RGAA: after a client-side navigation to another page, focus moves to the page title.
 * The announcement itself comes from `NuxtRouteAnnouncer`, which reads the new document title
 * into a live region. App-wide behaviour: called once from the app root.
 *
 * Not applied to the initial load (the browser already handles it) nor to a change of
 * hash or query only (same page).
 */
export function useRouteTitleFocus() {
    if (import.meta.server) return

    const nuxtApp = useNuxtApp()
    const router = useRouter()
    let pending = false

    router.afterEach((to, from) => {
        pending = !nuxtApp.isHydrating && to.path !== from.path
    })

    // `page:finish`: the new page is rendered, its title exists in the DOM
    nuxtApp.hook('page:finish', async () => {
        if (!pending) return

        pending = false
        await nextTick()
        focusPageTitle()
    })
}
