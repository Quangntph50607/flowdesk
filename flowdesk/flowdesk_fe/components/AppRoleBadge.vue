<template>
  <span :class="['fd-badge', toneClass]">
    <i v-if="code === 'OWNER' || code === 'SUPER_ADMIN'" class="pi pi-star-fill text-[9px]" aria-hidden="true" />
    {{ text }}
  </span>
</template>

<script setup lang="ts">
/** Badge vai trò: OWNER/SUPER_ADMIN viền champagne, ADMIN sage, AGENT trung tính. */
const props = defineProps<{ code?: string | null; label?: string | null }>();

const DEFAULT_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super admin",
  OWNER: "Chủ sở hữu",
  ADMIN: "Quản trị",
  AGENT: "Nhân viên",
};

const text = computed(
  () => props.label || (props.code ? (DEFAULT_LABELS[props.code] ?? props.code) : "—"),
);

const toneClass = computed(() => {
  if (props.code === "OWNER" || props.code === "SUPER_ADMIN") return "fd-badge--champagne";
  if (props.code === "ADMIN") return "fd-badge--sage";
  return "fd-badge--neutral";
});
</script>
