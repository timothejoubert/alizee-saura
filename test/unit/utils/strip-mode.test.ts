import { describe, expect, it } from 'vitest'
import { getStripMode } from '~/utils/strip-mode'

describe('getStripMode', () => {
    it('centers the strip on the home', () => {
        expect(getStripMode('/')).toBe('home')
    })

    it('mutes the strip on the About page, with or without a trailing slash', () => {
        expect(getStripMode('/about')).toBe('about')
        expect(getStripMode('/about/')).toBe('about')
    })

    it('hides the strip on a project', () => {
        expect(getStripMode('/projects/some-project')).toBe('project')
    })

    it('hides the strip anywhere else', () => {
        expect(getStripMode('/projects')).toBe('hidden')
        expect(getStripMode('/projects/')).toBe('hidden')
        expect(getStripMode('/nope')).toBe('hidden')
    })
})
