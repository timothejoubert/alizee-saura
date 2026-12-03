import { getSchemaOrgPersonId } from '~/utils/schema-org'
import { ensureProtocol } from '~/utils/url'

/**
 * The site owner as a schema.org `Person` (name, job, profile links), on every page: what search
 * engines and generative answer engines read to know who the site is about.
 */
export async function useSchemaOrgPerson() {
    const { site } = useRuntimeConfig().public
    const { t } = useI18n()
    const { instagram } = await useSettings()
    const siteUrl = ensureProtocol(site.url)

    useSchemaOrg([
        definePerson({
            '@id': getSchemaOrgPersonId(siteUrl),
            'name': site.name,
            'jobTitle': t('nav.role'),
            'url': siteUrl,
            'sameAs': instagram.value?.url ? [instagram.value.url] : undefined,
        }),
    ])
}
