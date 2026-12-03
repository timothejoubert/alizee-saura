import { afterEach, describe, expect, it } from 'vitest'
import { focusPageTitle } from '~/utils/a11y/focus-page-title'

afterEach(() => {
    document.body.innerHTML = ''
})

function render(html: string) {
    document.body.innerHTML = html
}

describe('focusPageTitle', () => {
    it('focuses the h1 of the main landmark', () => {
        render('<a href="/">link</a><main id="main-content"><h1>Title</h1></main>')

        expect(focusPageTitle()).toBe(true)
        expect(document.activeElement?.textContent).toBe('Title')
    })

    it('makes the title focusable by script only', () => {
        render('<main id="main-content"><h1>Title</h1></main>')
        focusPageTitle()

        expect(document.querySelector('h1')?.getAttribute('tabindex')).toBe('-1')
    })

    it('keeps an existing tabindex', () => {
        render('<main id="main-content"><h1 tabindex="0">Title</h1></main>')
        focusPageTitle()

        expect(document.querySelector('h1')?.getAttribute('tabindex')).toBe('0')
    })

    it('ignores a heading outside the main landmark', () => {
        render('<header><h1>Site</h1></header><main id="main-content"><p>No title</p></main>')

        expect(focusPageTitle()).toBe(false)
        expect(document.activeElement).toBe(document.body)
    })
})
