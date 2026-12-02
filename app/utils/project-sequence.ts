import { isFilled } from '@prismicio/client'
import type { HomePageDocumentDataProjectsItem } from '~~/prismicio-types'

type ProjectRelationship = HomePageDocumentDataProjectsItem['project']

/** A project linked from the home page list: filled, not broken, with its fetched fields (title, cover). */
export type SequenceProject = Extract<ProjectRelationship, { id: string }> & { uid: string }

/** Where a project sits in the sequence. `index` is -1 and the neighbours are undefined when it isn't there. */
export interface ProjectPosition {
    index: number
    previous: SequenceProject | undefined
    next: SequenceProject | undefined
}

export interface ProjectSequence {
    /** Valid projects, in the order of the home page list. */
    projects: SequenceProject[]
    /** Position and neighbours (looping at both ends) of a project. With a single project there are no neighbours. */
    find: (uid: string | undefined) => ProjectPosition
}

/**
 * The project sequence: the valid projects of the home page list, in the same order (strip, Prev/Next, Close).
 * Skips empty rows, broken links (unpublished or deleted project) and duplicates.
 */
export function createProjectSequence(items: readonly { project: ProjectRelationship }[] | undefined): ProjectSequence {
    const seen = new Set<string>()
    const projects: SequenceProject[] = []

    for (const { project } of items ?? []) {
        if (!isFilled.contentRelationship(project) || project.isBroken || !project.uid) continue
        if (seen.has(project.id)) continue

        seen.add(project.id)
        projects.push(project as SequenceProject)
    }

    function find(uid: string | undefined): ProjectPosition {
        const index = uid ? projects.findIndex(project => project.uid === uid) : -1

        if (index === -1 || projects.length < 2) {
            return { index, previous: undefined, next: undefined }
        }

        return {
            index,
            previous: projects[(index - 1 + projects.length) % projects.length],
            next: projects[(index + 1) % projects.length],
        }
    }

    return { projects, find }
}
