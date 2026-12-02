<script lang="ts" setup>
import type { NuxtError } from '#app'
import { SKIP_LINKS } from '~/constants/skip-links'
import type { PrismicMetaOptions } from '~/composables/use-prismic-meta'
import type { ReachableDocument } from '~/types/api'

/**
 * Wraps the content of a page: the `main` landmark, and what a page does with the document `useFetchPage`
 * returned: its error (page error by default, a status only when `fatal` is off) and its meta.
 * Without a `document` (error page), no meta is set.
 */
const props = withDefaults(defineProps<{
    document?: ReachableDocument | null
    error?: NuxtError | null
    /** Throw the error to the error page. When off, the page renders empty with the error status. */
    fatal?: boolean
    meta?: PrismicMetaOptions
}>(), {
    fatal: true,
})

if (props.error) {
    if (props.fatal) {
        throw showError(props.error)
    }
    setResponseStatus(props.error.statusCode ?? 404)
}

if (props.document !== undefined) {
    // Getter: the meta follows the document if the wrapper is reused for another one
    usePrismicMeta(() => props.document, props.meta)
    usePage({ document: props.document })
}
</script>

<template>
    <main :id="SKIP_LINKS.main.elementId">
        <slot />
    </main>
</template>
