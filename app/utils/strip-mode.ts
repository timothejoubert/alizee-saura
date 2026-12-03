import { getRoutePath } from '#shared/prismic-schema'

/** Where the strip sits: `home` (centered), `about` (below the bio, muted), `project` and `hidden` (not displayed). */
export type StripMode = 'home' | 'about' | 'project' | 'hidden'

/** The strip mode of a route path. Any route that is not the home, the About or a project hides the strip (404). */
export function getStripMode(path: string): StripMode {
    const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path
    const projectPrefix = getRoutePath('project', { uid: '' })

    if (normalized === getRoutePath('index')) return 'home'
    if (normalized === getRoutePath('about')) return 'about'
    if (normalized.startsWith(projectPrefix) && normalized.length > projectPrefix.length) return 'project'
    return 'hidden'
}
