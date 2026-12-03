<script lang="ts" setup>
import { getStripMode } from '~/utils/strip-mode'

/**
 * The site layout: header, page, footer, and the project strip, which lives here so that it is mounted
 * once and keeps its scroll position across pages. The route only moves it (`mode`): see `VProjectStrip`.
 * With no project in the home list there is no strip (the home shows its empty state).
 */
const route = useRoute()
const mode = computed(() => getStripMode(route.path))
const sequence = useProjectSequence()
</script>

<template>
    <div :class="$style.root">
        <header role="banner">
            <VNav />
        </header>
        <slot />
        <VProjectStrip
            v-if="sequence.projects.length"
            :class="[$style.strip, mode === 'about' && $style['strip--about']]"
            :projects="sequence.projects"
            :mode="mode"
        />
        <VFooter :class="$style.footer" />
    </div>
</template>

<style lang="scss" module>
// Rows: header, page, strip, footer. The page takes its height (the strip sits right below the bio on the
// About page) and the strip row takes the rest: centered between header and footer on the home.
.root {
    display: grid;
    min-height: 100svh;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto 1fr auto;
    overflow-x: clip;
}

.strip {
    align-self: center;
    grid-row: 3;
}

.strip--about {
    align-self: start;
}

.footer {
    grid-row: 4;
}
</style>
