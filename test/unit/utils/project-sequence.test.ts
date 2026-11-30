import { describe, expect, it } from 'vitest'
import { getAdjacentProjects, getProjectSequence } from '~/utils/project-sequence'

function project(uid: string, extra: Record<string, unknown> = {}) {
    return {
        project: {
            link_type: 'Document',
            id: `id-${uid}`,
            uid,
            type: 'project_page',
            tags: [],
            lang: 'en-us',
            slug: uid,
            isBroken: false,
            data: { title: uid, cover: {} },
            ...extra,
        },
    }
}

const empty = { project: { link_type: 'Document' } }

describe('getProjectSequence', () => {
    it('keeps the order of the home page list', () => {
        const sequence = getProjectSequence([project('b'), project('a'), project('c')] as never)
        expect(sequence.map(p => p.uid)).toEqual(['b', 'a', 'c'])
    })

    it('skips empty rows, broken links and duplicates', () => {
        const sequence = getProjectSequence([
            empty,
            project('a'),
            project('gone', { isBroken: true }),
            project('a'),
            project('b'),
        ] as never)
        expect(sequence.map(p => p.uid)).toEqual(['a', 'b'])
    })

    it('returns an empty list without items', () => {
        expect(getProjectSequence(undefined)).toEqual([])
        expect(getProjectSequence([empty] as never)).toEqual([])
    })
})

describe('getAdjacentProjects', () => {
    const projects = [{ uid: 'a' }, { uid: 'b' }, { uid: 'c' }]

    it('returns the neighbours of a project in the middle', () => {
        expect(getAdjacentProjects(projects, 'b')).toEqual({ index: 1, previous: { uid: 'a' }, next: { uid: 'c' } })
    })

    it('loops at both ends', () => {
        expect(getAdjacentProjects(projects, 'a').previous).toEqual({ uid: 'c' })
        expect(getAdjacentProjects(projects, 'c').next).toEqual({ uid: 'a' })
    })

    it('has no neighbours with a single project', () => {
        expect(getAdjacentProjects([{ uid: 'a' }], 'a')).toEqual({ index: 0, previous: undefined, next: undefined })
    })

    it('returns index -1 for an unknown uid', () => {
        expect(getAdjacentProjects(projects, 'z')).toEqual({ index: -1, previous: undefined, next: undefined })
        expect(getAdjacentProjects(projects, undefined).index).toBe(-1)
    })
})
