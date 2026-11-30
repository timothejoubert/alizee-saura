import { isFilled } from '@prismicio/client'
import type { HomePageDocumentDataProjectsItem } from '~~/prismicio-types'

type ProjectRelationship = HomePageDocumentDataProjectsItem['project']

/** A project linked from the home page list: filled, not broken, with its fetched fields (title, cover). */
export type SequenceProject = Extract<ProjectRelationship, { id: string }> & { uid: string }

/**
 * Ordered list of the projects to show (strip, Prev/Next), in the order of the home page list.
 * Skips empty rows, broken links (unpublished or deleted project) and duplicates.
 */
export function getProjectSequence(items: readonly { project: ProjectRelationship }[] | undefined): SequenceProject[] {
    const seen = new Set<string>()
    const projects: SequenceProject[] = []

    for (const { project } of items ?? []) {
        if (!isFilled.contentRelationship(project) || project.isBroken || !project.uid) continue
        if (seen.has(project.id)) continue

        seen.add(project.id)
        projects.push(project as SequenceProject)
    }

    return projects
}

/**
 * Position of a project in the sequence and its neighbours, looping at both ends.
 * With a single project, previous and next are undefined. Unknown uid: index -1.
 */
export function getAdjacentProjects<Project extends { uid: string }>(projects: readonly Project[], uid: string | undefined) {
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
