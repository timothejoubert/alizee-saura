import regularFontUrl from '~/assets/fonts/pp-neue-montreal-regular.woff2?url'
import mediumFontUrl from '~/assets/fonts/pp-neue-montreal-medium.woff2?url'

export default defineNuxtPlugin({
    parallel: true,
    async setup() {
        // Discovered late through the CSS otherwise: regular for the body text, medium for the menu in the header
        useHead({
            link: [regularFontUrl, mediumFontUrl].map(href => ({
                rel: 'preload',
                as: 'font',
                type: 'font/woff2',
                href,
                crossorigin: '',
            })),
        })
    },
})
