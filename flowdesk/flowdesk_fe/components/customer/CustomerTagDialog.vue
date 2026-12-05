<template>
  <Dialog
    v-model:visible="dialogVisible"
    header="Quản lý tag"
    modal
    class="w-[min(520px,calc(100vw-32px))]"
  >
    <div class="flex flex-col gap-4">
      <div
        class="flex items-center gap-2 rounded-fd-md bg-fd-subtle px-3 py-2.5 text-13 text-fd-ink-2"
      >
        <i class="pi pi-briefcase text-xs text-fd-muted" aria-hidden="true" />
        <span class="font-medium">{{ tagWorkspaceName }}</span>
      </div>

      <form
        class="grid grid-cols-[minmax(0,1fr)_40px_auto] items-center gap-2"
        @submit.prevent="$emit('create')"
      >
        <InputText
          v-model="tagForm.name"
          class="w-full"
          :invalid="Boolean(tagErrors.name)"
          placeholder="Tên tag"
        />
        <input
          v-model="tagForm.color"
          type="color"
          class="h-10 w-10 rounded-fd-md border border-fd-border-strong bg-fd-surface p-[3px] cursor-pointer"
          aria-label="Màu tag"
        />
        <Button
          icon="pi pi-plus"
          label="Thêm"
          type="submit"
          :loading="tagSaving"
        />
      </form>
      <div
        v-if="tagErrors.name || tagErrors.color"
        class="-mt-2 fd-error"
      >
        {{ tagErrors.name || tagErrors.color }}
      </div>

      <div class="flex max-h-[280px] flex-col gap-2 overflow-auto">
        <div
          v-for="tag in tagDrafts"
          :key="tag.id"
          class="grid grid-cols-[40px_minmax(0,1fr)_40px_40px] items-center gap-2"
        >
          <input
            v-model="tag.color"
            type="color"
            class="h-10 w-10 rounded-fd-md border border-fd-border-strong bg-fd-surface p-[3px] cursor-pointer"
            aria-label="Màu tag"
          />
          <InputText v-model="tag.name" class="w-full" />
          <Button
            icon="pi pi-check"
            aria-label="Lưu tag"
            v-tooltip.top="'Lưu'"
            text
            rounded
            severity="secondary"
            @click="$emit('update-tag', tag)"
          />
          <Button
            icon="pi pi-trash"
            aria-label="Xoá tag"
            v-tooltip.top="'Xoá'"
            text
            rounded
            severity="danger"
            :loading="deletingTagId === tag.id"
            @click="$emit('delete-tag', tag)"
          />
        </div>
        <AppEmptyState
          v-if="!tagDrafts.length"
          icon="pi pi-tags"
          message="Chưa có tag"
          description="Tạo tag để phân loại khách hàng theo nhu cầu."
        />
      </div>

      <div class="flex justify-end">
        <Button
          label="Đóng"
          severity="secondary"
          outlined
          type="button"
          @click="dialogVisible = false"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  visible: boolean;
  tagWorkspaceName: string;
  tagForm: { name: string; color: string };
  tagDrafts: any[];
  tagSaving: boolean;
  deletingTagId: number | null;
  tagErrors: Record<string, string>;
}>();

const emit = defineEmits<{
  (event: "update:visible", value: boolean): void;
  (event: "create"): void;
  (event: "update-tag", tag: any): void;
  (event: "delete-tag", tag: any): void;
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: (value: boolean) => emit("update:visible", value),
});
</script>
