<script lang="ts" setup>
</script>

<template>
    <NuxtRouteAnnouncer />
    <VSkipLink />

    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>

    <DevOnly>
        <VGridVisualizer />
    </DevOnly>
</template>
