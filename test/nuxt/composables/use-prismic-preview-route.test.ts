import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'

async function isPreviewAt(path: string) {
    let isPreview: Ref<boolean> | undefined
    await mountSuspended(defineComponent({
        setup() {
            isPreview = usePrismicPreviewRoute().isPreview
            return () => null
        },
    }), { route: path })

    return isPreview?.value
}

describe('usePrismicPreviewRoute', () => {
    it('detects the preview page', async () => {
        expect(await isPreviewAt('/preview')).toBe(true)
    })

    it('ignores a page whose path contains the preview path', async () => {
        expect(await isPreviewAt('/projects/preview-app')).toBe(false)
    })
})
