<template>
  <Dialog
    :visible="visible"
    header="Chat riêng"
    modal
    class="w-[min(400px,calc(100vw-32px))]"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="flex flex-col gap-3 pt-2">
      <InputText
        v-model="search"
        placeholder="Tìm tên hoặc email…"
        fluid
        autofocus
      />

      <div
        class="flex flex-col gap-1 overflow-y-auto max-h-[320px]"
      >
        <div
          v-for="m in filteredMembers"
          :key="m.userId"
          class="flex items-center gap-3 px-3 py-2.5 rounded-fd-md cursor-pointer transition-colors transition-colors duration-fast"
          :class="{ 'bg-slate-50': hoveredId === m.userId }"
          @mouseenter="hoveredId = m.userId"
          @mouseleave="hoveredId = null"
          @click="handleSelect(m.userId)"
        >
          <div
            class="fd-avatar !w-8 !h-8 !text-xs"
          >
            <img
              v-if="m.avatarUrl"
              :src="m.avatarUrl"
              :alt="m.fullName"
              class="w-full h-full rounded-full object-cover"
            />
            <span v-else>{{ m.fullName?.charAt(0).toUpperCase() }}</span>
          </div>
          <div class="min-w-0">
            <p class="text-sm font-medium truncate text-fd-ink">
              {{ m.fullName }}
            </p>
            <p class="text-xs truncate text-fd-muted">{{ m.email }}</p>
          </div>
        </div>

        <div
          v-if="filteredMembers.length === 0"
          class="py-8 text-center text-sm text-fd-muted"
        >
          {{ search ? "Không tìm thấy thành viên" : "Không có thành viên nào" }}
        </div>
      </div>
    </div>

    <template #footer>
      <Button
        label="Đóng"
        severity="secondary"
        text
        @click="$emit('update:visible', false)"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import type { WorkspaceMember } from "~/types/chat";

const props = defineProps<{
  visible: boolean;
  members: WorkspaceMember[];
  currentUserId: number;
}>();

const emit = defineEmits<{
  (e: "update:visible", val: boolean): void;
  (e: "select", userId: number): void;
}>();

const search = ref("");
const hoveredId = ref<number | null>(null);

const filteredMembers = computed(() => {
  const q = search.value.toLowerCase();
  return props.members.filter(
    (m) =>
      m.userId !== props.currentUserId &&
      (!q ||
        m.fullName?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q)),
  );
});

function handleSelect(userId: number) {
  emit("select", userId);
  emit("update:visible", false);
  search.value = "";
}

watch(
  () => props.visible,
  (val) => {
    if (!val) search.value = "";
  },
);
</script>
