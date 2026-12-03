/** Default territory of the languages the site may be translated into, for Open Graph's `language_TERRITORY` format. */
const DEFAULT_TERRITORIES: Record<string, string> = {
    en: 'US',
    fr: 'FR',
}

/**
 * Open Graph expects a `language_TERRITORY` locale (`en_US`), not a bare language code (`en`).
 * A locale with a territory (`en-gb`) is converted as is; a bare language gets its default territory.
 */
export function getOgLocale(locale: string): string {
    const [language = locale, territory] = locale.split(/[-_]/)

    return `${language.toLowerCase()}_${(territory || DEFAULT_TERRITORIES[language.toLowerCase()] || language).toUpperCase()}`
}
