<script setup lang="ts">
import InformationDocumentLayout from '@/components/information/InformationDocumentLayout.vue'
import { PRIVACY_DOCUMENT } from '@/constants/privacyContent'
</script>

<template>
    <InformationDocumentLayout :document="PRIVACY_DOCUMENT" />
</template>
