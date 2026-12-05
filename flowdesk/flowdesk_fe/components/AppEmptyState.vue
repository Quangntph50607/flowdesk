<template>
  <div class="flex flex-col items-center justify-center text-center py-14 px-6">
    <span
      class="flex items-center justify-center w-16 h-16 rounded-full bg-fd-subtle border border-fd-border text-fd-muted mb-5"
      aria-hidden="true"
    >
      <i :class="[icon, 'text-2xl']" />
    </span>
    <p class="text-base font-semibold text-fd-ink">{{ message }}</p>
    <p v-if="description" class="text-sm text-fd-muted mt-1.5 max-w-sm">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="mt-5">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string;
    message: string;
    description?: string;
  }>(),
  {
    icon: "pi pi-inbox",
  },
);
</script>
