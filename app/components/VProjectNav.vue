<script lang="ts" setup>
import { prismicRouteByName } from '~~/shared/prismic-schema'
import { getProjectView } from '~~/shared/project'

const props = defineProps<{
    /** Uid of the project shown, to find its neighbours in the project sequence. */
    uid: string
}>()

// Looping neighbours; none with a single project or when the project is not in the home list (unlisted)
const sequence = useProjectSequence()
const links = computed(() => {
    const { previous, next } = sequence.value.find(props.uid)
    if (!previous || !next) return []

    return [
        { key: 'prev', project: previous },
        { key: 'next', project: next },
    ].map(({ key, project }) => ({ key, project, title: getProjectView(project).title }))
})

/**
 * The project page actions, as menu labels: Close (back to the home, the strip recenters on the project left),
 * then Prev / Next. Desktop: a fixed right column, Close at the height of the title, Prev / Next at the bottom.
 * Mobile: Close at the top right, in the row of the sticky header, Prev / Next in a bar at the bottom.
 */
</script>

<template>
    <nav
        :aria-label="$t('project.nav')"
        :class="$style.root"
    >
        <!-- Staggered in after the home → project transition (useProjectTransition) -->
        <VPrismicLink
            :to="prismicRouteByName.index"
            :class="$style.close"
            class="stagger-item"
            :style="{ '--stagger': 3 }"
        >
            {{ $t('project.close') }}
        </VPrismicLink>
        <ul
            v-if="links.length"
            :class="$style.pager"
            class="stagger-item"
            :style="{ '--stagger': 4 }"
        >
            <li
                v-for="link in links"
                :key="link.key"
            >
                <!-- The visible label stays the start of the accessible name (WCAG 2.5.3) -->
                <VPrismicLink
                    :to="link.project"
                    :class="$style.link"
                >
                    {{ $t(`project.${link.key}`) }}<span class="visually-hidden">{{ $t('project.target', { title: link.title }) }}</span>
                </VPrismicLink>
            </li>
        </ul>
    </nav>
</template>

<style lang="scss" module>
$margin: 24px;
$touch-target: 44px;

.root {
    @include text-menu;

    @include media('>=md') {
        position: fixed;
        z-index: 1;
        top: 0;
        right: 0;
        bottom: 0;
        display: grid;
        width: calc((100vw - var(--v-project-column-width)) / 2);
        box-sizing: border-box;
        padding: 0 $margin $margin;
        grid-template-rows: 1fr auto 1fr;
        justify-items: end;
    }
}

// Mobile: in the row of the sticky header
.close {
    position: fixed;
    z-index: 11;
    top: 0;
    right: $margin;
    display: flex;
    min-width: $touch-target;
    height: var(--v-header-height, 65px);
    align-items: center;
    justify-content: flex-end;
    text-decoration: none;

    @include media('>=md') {
        position: static;
        height: auto;
        grid-row: 2;
    }

}

// Mobile: a bottom bar, Prev on the left and Next on the right
.pager {
    position: fixed;
    z-index: 10;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    box-sizing: border-box;
    justify-content: space-between;
    padding: 0 $margin env(safe-area-inset-bottom, 0);
    margin: 0;
    background-color: var(--theme-color-background);
    list-style: none;

    @include media('>=md') {
        position: static;
        flex-direction: column;
        align-self: end;
        padding: 0;
        background-color: transparent;
        gap: 12px;
        grid-row: 3;
    }
}

.link {
    display: flex;
    min-height: $touch-target;
    align-items: center;
    text-decoration: none;

    @include media('>=md') {
        min-height: initial;
    }
}

.close,
.link {
    @media (hover: hover) {
        &:hover {
            text-decoration: underline;
            text-underline-offset: 0.25em;
        }
    }
}
</style>
