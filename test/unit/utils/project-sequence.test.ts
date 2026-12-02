import { describe, expect, it } from 'vitest'
import { createProjectSequence } from '~/utils/project-sequence'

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

function sequenceOf(...uids: string[]) {
    return createProjectSequence(uids.map(uid => project(uid)) as never)
}

describe('createProjectSequence', () => {
    describe('projects', () => {
        it('keeps the order of the home page list', () => {
            expect(sequenceOf('b', 'a', 'c').projects.map(p => p.uid)).toEqual(['b', 'a', 'c'])
        })

        it('skips empty rows, broken links and duplicates', () => {
            const { projects } = createProjectSequence([
                empty,
                project('a'),
                project('gone', { isBroken: true }),
                project('a'),
                project('b'),
            ] as never)
            expect(projects.map(p => p.uid)).toEqual(['a', 'b'])
        })

        it('is empty without items', () => {
            expect(createProjectSequence(undefined).projects).toEqual([])
            expect(createProjectSequence([empty] as never).projects).toEqual([])
        })
    })

    describe('find', () => {
        it('returns the neighbours of a project in the middle', () => {
            const { index, previous, next } = sequenceOf('a', 'b', 'c').find('b')
            expect([index, previous?.uid, next?.uid]).toEqual([1, 'a', 'c'])
        })

        it('loops at both ends', () => {
            const sequence = sequenceOf('a', 'b', 'c')
            expect(sequence.find('a').previous?.uid).toBe('c')
            expect(sequence.find('c').next?.uid).toBe('a')
        })

        it('ignores skipped rows when looking for neighbours', () => {
            const sequence = createProjectSequence([project('a'), empty, project('gone', { isBroken: true }), project('b')] as never)
            expect(sequence.find('a').next?.uid).toBe('b')
            expect(sequence.find('b').previous?.uid).toBe('a')
            expect(sequence.find('gone').index).toBe(-1)
        })

        it('has no neighbours with a single project', () => {
            expect(sequenceOf('a').find('a')).toMatchObject({ index: 0, previous: undefined, next: undefined })
        })

        it('returns index -1 for an unknown or missing uid', () => {
            const sequence = sequenceOf('a', 'b')
            expect(sequence.find('z')).toEqual({ index: -1, previous: undefined, next: undefined })
            expect(sequence.find(undefined)).toEqual({ index: -1, previous: undefined, next: undefined })
        })

        it('finds nothing in an empty sequence', () => {
            expect(createProjectSequence(undefined).find('a').index).toBe(-1)
        })
    })
})
