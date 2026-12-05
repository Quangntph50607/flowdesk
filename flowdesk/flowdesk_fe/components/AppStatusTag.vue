<template>
  <span :class="['fd-badge', active ? 'fd-badge--success' : 'fd-badge--neutral']">
    <span class="fd-dot" aria-hidden="true" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{ active: boolean }>();

const label = computed(() => (props.active ? "Hoạt động" : "Vô hiệu"));
</script>
