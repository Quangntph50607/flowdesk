<template>
  <header
    class="flex flex-col gap-4 mb-8 md:flex-row md:items-end md:justify-between"
  >
    <div class="flex items-start gap-3 min-w-0">
      <button
        v-if="back"
        type="button"
        class="fd-icon-btn fd-icon-btn--outlined mt-1"
        aria-label="Quay lại"
        @click="$router.back()"
      >
        <i class="pi pi-arrow-left" />
      </button>
      <div class="min-w-0">
        <span v-if="breadcrumb" class="fd-breadcrumb">{{ breadcrumb }}</span>
        <h1 class="fd-page-title" :class="breadcrumb ? 'mt-1.5' : ''">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="fd-page-subtitle">{{ subtitle }}</p>
      </div>
    </div>
    <div v-if="$slots.default" class="flex flex-wrap items-center gap-2 shrink-0">
      <slot />
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  subtitle?: string;
  breadcrumb?: string;
  back?: boolean;
}>();
</script>
