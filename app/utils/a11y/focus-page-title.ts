import { SKIP_LINKS } from '~/constants/skip-links'

/**
 * Moves focus to the title (`h1`) of the page rendered in the `main` landmark, so that a keyboard
 * or screen reader user lands on the new page instead of staying on the link they activated.
 * A heading isn't focusable by itself: it gets `tabindex="-1"` (focusable by script, out of the tab order).
 * Returns whether a title was found and focused.
 */
export function focusPageTitle(root: ParentNode = document): boolean {
    const title = root.querySelector<HTMLElement>(`#${SKIP_LINKS.main.elementId} h1`)

    if (!title) return false

    if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1')

    // The new page is already scrolled to its top by the router: focusing must not scroll again
    title.focus({ preventScroll: true })

    return true
}
