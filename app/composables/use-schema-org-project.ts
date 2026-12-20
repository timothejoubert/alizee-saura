import { joinURL } from 'ufo'
import type { ProjectView } from '#shared/project'
import { getSchemaOrgCreativeWorkId, getSchemaOrgPersonId, getSchemaOrgPrimaryImageId } from '~/utils/schema-org'
import { ensureProtocol } from '~/utils/url'

/**
 * The project as a schema.org `CreativeWork` made by the site owner. Returns its `@id`, for the page to set as
 * the `mainEntity` of its `ItemPage`.
 */
export function useSchemaOrgProject(view: MaybeRefOrGetter<ProjectView | null | undefined>) {
    const siteUrl = ensureProtocol(useRuntimeConfig().public.site.url)
    // Same canonical URL as `usePrismicMeta`, so the ids point to the nodes of this page's graph
    const canonicalUrl = joinURL(siteUrl, useRoute().path)
    const id = getSchemaOrgCreativeWorkId(canonicalUrl)

    if (!usePrismicPreviewRoute().isPreview.value) {
        // nuxt-schema-org has no `defineCreativeWork`: a plain node, with absolute ids so nothing renumbers them
        useSchemaOrg([
            () => {
                const project = toValue(view)
                return project && {
                    '@type': 'CreativeWork',
                    '@id': id,
                    'name': project.title,
                    'url': canonicalUrl,
                    'image': { '@id': getSchemaOrgPrimaryImageId(canonicalUrl) },
                    'keywords': project.tags.length ? project.tags : undefined,
                    'creator': { '@id': getSchemaOrgPersonId(siteUrl) },
                }
            },
        ])
    }

    return id
}
