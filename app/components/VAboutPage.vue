<script lang="ts" setup>
import type { AboutPageDocument } from '~~/prismicio-types'

const props = defineProps<{
    document: AboutPageDocument
}>()

const page = computed(() => props.document.data)
</script>

<template>
    <div class="grid-container">
        <VText
            v-if="page.bio"
            :content="page.bio"
        />
    </div>
</template>
