/**
 * Whether the header and footer are dimmed: true while a project card is hovered or keyboard focused.
 * Shared state at the app level: the project strip writes it, the header and footer read it.
 */
export function useChromeDimmed() {
    return useState('chrome-dimmed', () => false)
}
