<script lang="ts" setup>
/**
 * The site layout: header, page, footer, and the project strip, which lives here so that it is mounted
 * once and keeps its scroll position across pages. The route only moves it (`mode`): see `VProjectStrip`.
 * The mode switches when the pages swap, and the strip moves down to the About page and back up: see
 * `useStripMode`.
 * With no project in the home list there is no strip (the home shows its empty state).
 * A project page has no footer and a fixed, dimmed header (the strip is hidden there).
 */
const strip = useTemplateRef('strip')
const mode = useStripMode(() => strip.value?.$el)
const isProject = computed(() => mode.value === 'project')
const sequence = useProjectSequence()

// First visit of the session: thumbnails spread into the strip, which fades in as they leave
const loader = useFirstVisitLoader(() => sequence.value.projects.length > 0)
</script>

<template>
    <div :class="$style.root">
        <!-- Faded out and back in by the home → project transition (useProjectTransition): opacity only, the
             About link of the mobile nav is fixed and a transform would move it -->
        <header
            role="banner"
            :class="[$style.fade, isProject && $style['header--project']]"
            class="stagger-item stagger-item--fade"
            :style="{ '--stagger': 3 }"
        >
            <VNav :project="isProject" />
        </header>
        <slot />
        <VProjectStrip
            v-if="sequence.projects.length"
            ref="strip"
            :class="[$style.strip, mode === 'about' && $style['strip--about'], loader.isPointerIdle.value && $style['strip--idle']]"
            :projects="sequence.projects"
            :mode="mode"
            :hold="loader.isHolding.value"
        />
        <VLoader
            v-if="loader.isRunning.value"
            :projects="sequence.projects"
            :target="strip?.$el"
            @prepare="strip?.alignToStart()"
            @reveal="loader.reveal"
            @done="loader.end"
        />
        <VFooter
            v-if="!isProject"
            :class="[$style.fade, $style.footer]"
            class="stagger-item"
        />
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

// A project page: the header sticks to the top, in the flow (the media start below it, not at the top of the
// screen), above the fixed side columns of the project on desktop, which would cover its links. On mobile it
// has its own background, the logo would otherwise sit on the media; on desktop only its side items show.
.header--project {
    position: sticky;
    z-index: 10;
    top: 0;
    background-color: var(--theme-color-background);

    @include media('>=md') {
        background-color: transparent;
    }
}

// Header and footer follow the strip: transparent from the first paint while the first-visit loader has to
// run, so they don't show for a moment before its overlay mounts. Same way out as the strip.
.fade {
    transition: opacity 0.6s;

    :global(html[data-loader]) & {
        animation: strip-failsafe 0s 6s forwards;
        opacity: 0;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
}

.strip {
    align-self: center;
    grid-row: 3;

    // First visit: transparent (not hidden, it stays readable by assistive technologies) while the loader
    // runs, see `useFirstVisitLoader`. No transition on the way out: the strip must be fully opaque under the
    // overlay before it fades, or the thumbnails fading out and the cards fading in add up to less than 100%
    // and the cards dim for a moment. The animation is the way out if the loader never takes over.
    :global(html[data-loader]) & {
        animation: strip-failsafe 0s 6s forwards;
        opacity: 0;
    }
}

@keyframes strip-failsafe {
    to {
        opacity: 1;
    }
}

.strip--about {
    align-self: start;
}

// Until the pointer moves after the first-visit loader, see `useFirstVisitLoader`
.strip--idle {
    pointer-events: none;
}

.footer {
    grid-row: 4;
}
</style>
