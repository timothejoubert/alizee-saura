import { describe, expect, it } from 'vitest'
import { getOgLocale } from '~/utils/i18n/og-locale'

describe('getOgLocale', () => {
    it('gives a bare language its default territory', () => {
        expect(getOgLocale('en')).toBe('en_US')
        expect(getOgLocale('fr')).toBe('fr_FR')
    })

    it('converts a locale with a territory', () => {
        expect(getOgLocale('en-us')).toBe('en_US')
        expect(getOgLocale('en-GB')).toBe('en_GB')
        expect(getOgLocale('fr_CA')).toBe('fr_CA')
    })

    it('falls back to the language as territory for an unknown one', () => {
        expect(getOgLocale('de')).toBe('de_DE')
    })
})
