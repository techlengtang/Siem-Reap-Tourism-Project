<template>
    <div class="page-container"><slot /></div>
</template>

<style scoped>
.page-container {
    width: min(100%, var(--layout-max-main));
    margin-inline: auto;
    padding-inline: var(--layout-container-padding);
}
</style>
