<script lang="ts" setup>
import type { RichTextField } from '@prismicio/client'

defineProps<{
    /** The legal notice, rich text from Prismic */
    content: RichTextField
}>()

const titleId = useId()
const dialog = useTemplateRef('dialog')

// Native modal dialog: the browser traps the focus, closes on Escape and gives the focus back to the trigger
function open() {
    dialog.value?.showModal()
}

function close() {
    dialog.value?.close()
}

// The backdrop belongs to the dialog element: a click whose target is the dialog itself is outside the panel
function onDialogClick(event: MouseEvent) {
    if (event.target === dialog.value) close()
}
</script>

<template>
    <button
        type="button"
        aria-haspopup="dialog"
        :class="$style.trigger"
        @click="open"
    >
        {{ $t('legal.trigger') }}
        <span class="visually-hidden">{{ $t('legal.trigger_hint') }}</span>
    </button>
    <dialog
        ref="dialog"
        :aria-labelledby="titleId"
        :class="$style.root"
        @click="onDialogClick"
    >
        <div :class="$style.panel">
            <header :class="$style.header">
                <h2
                    :id="titleId"
                    :class="$style.title"
                >
                    {{ $t('legal.title') }}
                </h2>
                <button
                    type="button"
                    :class="$style.close"
                    @click="close"
                >
                    {{ $t('legal.close') }}
                </button>
            </header>
            <VText :content="content" />
        </div>
    </dialog>
</template>

<style lang="scss" module>
$panel-width: 560px;
$backdrop-color: rgb(1 1 1 / 70%); // The overlay token (#0101014d) is too light to isolate a text panel

.trigger {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
    font: inherit;
    text-align: start;

    @media (hover: hover) {
        &:hover {
            text-decoration: underline;
            text-underline-offset: 0.25em;
        }
    }
}

.root {
    width: min(#{$panel-width}, 100% - 2 * var(--spacing-side));
    max-width: none;
    max-height: calc(100svh - 2 * var(--spacing-side));
    padding: 0;
    border: 0;
    background-color: var(--theme-color-background);
    color: var(--theme-color-on-background);
    overscroll-behavior: contain;

    &::backdrop {
        background-color: $backdrop-color;
    }

    @media (prefers-reduced-motion: no-preference) {
        &[open] {
            animation: legal-dialog-in 0.25s ease-out;
        }
    }
}

.panel {
    padding: var(--spacing-side);
}

.header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--spacing-side);
    margin-block-end: var(--spacing-side);
}

.title {
    margin: 0;
    font-weight: inherit;
}

.close {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
    font: inherit;
    font-weight: 500;
}

@keyframes legal-dialog-in {
    from {
        opacity: 0;
    }
}
</style>
