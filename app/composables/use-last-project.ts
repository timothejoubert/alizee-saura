/**
 * Uid of the project the visitor just left, kept for the strip: back on the home (Close, browser back,
 * keyboard), it centers on that project. `null` means the strip goes back to its start.
 * The project page writes it, the strip reads it and clears it.
 */
export function useLastProject() {
    return useState<string | null>('last-project-uid', () => null)
}
