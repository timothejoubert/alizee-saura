<script lang="ts" setup>
useRouteTitleFocus()
</script>

<template>
    <NuxtRouteAnnouncer />
    <VSkipLink />

    <header role="banner">
        <VNav />
    </header>
    <NuxtPage />
    <VFooter />

    <DevOnly>
        <VGridVisualizer />
    </DevOnly>
</template>
