<script lang="ts" setup>
import type { VWrapperElement } from '~/components/VWrapper.vue'

withDefaults(defineProps<{
    wrapper?: VWrapperElement
    fullPage?: boolean
    title?: string
    subtitle: string
    content: string
    errorMessage?: string
}>(), {
    fullPage: true,
})

defineOptions({
    inheritAttrs: false,
})
</script>

<template>
    <VWrapper
        :wrapper="wrapper || 'div'"
        v-bind="$attrs"
        :class="['text-body', $style.root, fullPage && $style['root--full-page']]"
    >
        <div
            role="alert"
            :class="$style.card"
        >
            <p :class="$style.subtitle">
                {{ subtitle }}
            </p>
            <h1
                v-if="title"
                class="text-menu"
                :class="$style.title"
            >
                {{ title }}
            </h1>
            <p :class="$style.content">
                {{ content }}
            </p>
            <pre
                v-if="errorMessage"
                :class="$style.debug"
            >{{ errorMessage }}</pre>
            <div :class="$style.actions">
                <slot />
            </div>
        </div>
    </VWrapper>
</template>

<style lang="scss" module>
// Fits under the header (the 404 renders outside the layout, without the strip and the footer)
.root {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-side);
    text-align: center;

    &--full-page {
        min-height: calc(100svh - var(--v-header-height));
    }
}

.card {
    max-width: 46ch;
}

.subtitle {
    margin-block: 0 12px;
}

.title {
    margin-block: 0 12px;
}

.content {
    margin-block: 0 24px;
}

.debug {
    padding: 12px 16px;
    border: 1px solid var(--theme-color-line);
    margin-block: 0 24px;
    overflow-wrap: anywhere;
    overflow-x: auto;
    text-align: left;
    white-space: pre-wrap;
}

.actions {
    display: flex;
    justify-content: center;
    gap: 12px;
}
</style>
