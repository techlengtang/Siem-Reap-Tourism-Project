<script setup lang="ts">
import InformationDocumentLayout from '@/components/information/InformationDocumentLayout.vue'
import { TERMS_DOCUMENT } from '@/constants/termsContent'
</script>

<template>
    <InformationDocumentLayout :document="TERMS_DOCUMENT" />
</template>
