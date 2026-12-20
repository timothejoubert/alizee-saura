/** `@id` of a page's main image, scoped to that page's canonical URL (nuxt-schema-org would otherwise number it by position in each page's graph). */
export function getSchemaOrgPrimaryImageId(canonicalUrl: string) {
    return `${canonicalUrl}#primaryimage`
}

/** `@id` of the work a project page is about, scoped to that page's canonical URL. */
export function getSchemaOrgCreativeWorkId(canonicalUrl: string) {
    return `${canonicalUrl}#creativework`
}

/**
 * `@id` of the site owner's `Person` node, shared by every page's graph so that pages can point to it.
 * `#identity` is the id nuxt-schema-org reads as the site identity: it links the `WebSite` (publisher) and the
 * home page (about) to that `Person`.
 */
export function getSchemaOrgPersonId(siteUrl: string) {
    return `${siteUrl.replace(/\/+$/, '')}/#identity`
}
