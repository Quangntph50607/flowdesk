<template>
  <Dialog
    :visible="visible"
    header="Tạo nhóm mới"
    modal
    class="w-[min(460px,calc(100vw-32px))]"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="flex flex-col gap-4 pt-2">
      <div class="flex justify-center">
        <button
          type="button"
          class="relative w-24 h-24 rounded-full bg-fd-sage-200 text-fd-primary flex items-center justify-center font-serif font-semibold text-3xl overflow-visible shrink-0 transition-shadow hover:shadow-fd-md focus:outline-none focus:ring-2 focus:ring-fd-primary"
          :disabled="uploadingGroupAvatar"
          @click="avatarInputRef?.click()"
        >
          <img
            v-if="groupAvatarUrl"
            :src="groupAvatarUrl"
            :alt="groupName || 'group'"
            class="w-full h-full rounded-full object-cover"
          />
          <span v-else>{{ groupName.trim().charAt(0).toUpperCase() || "N" }}</span>
          <span
            class="absolute right-0 bottom-0 w-8 h-8 rounded-full bg-fd-primary text-fd-on-primary border-2 border-fd-surface flex items-center justify-center shadow-sm"
          >
            <i
              class="pi text-13"
              :class="uploadingGroupAvatar ? 'pi-spin pi-spinner' : 'pi-camera'"
            />
          </span>
        </button>
        <input
          ref="avatarInputRef"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleAvatarFile"
        />
      </div>
      <!-- Tên nhóm -->
      <div class="flex flex-col gap-1">
        <label class="fd-label">
          Tên nhóm <span class="text-red-500">*</span>
        </label>
        <InputText
          v-model="groupName"
          placeholder="Nhập tên nhóm…"
          fluid
          autofocus
        />
      </div>

      <!-- Tìm thành viên -->
      <div class="flex flex-col gap-2">
        <label class="fd-label">Thêm thành viên</label
        >
        <InputText
          v-model="search"
          placeholder="Tìm tên hoặc email…"
          class="w-full"
        />

        <!-- Selected chips -->
        <div v-if="selected.length > 0" class="flex flex-wrap gap-1.5">
          <div
            v-for="m in selected"
            :key="m.userId"
            class="flex items-center gap-1.5 h-7 pl-3 pr-1.5 rounded-full text-xs font-medium bg-fd-primary-soft text-fd-primary"
          >
            <span>{{ m.fullName }}</span>
            <button type="button" class="w-5 h-5 inline-flex items-center justify-center rounded-full border-0 bg-transparent cursor-pointer text-fd-primary hover:bg-fd-surface" :aria-label="`Bỏ chọn ${m.fullName}`" @click="toggleMember(m)"><i class="pi pi-times text-[10px]" /></button>
          </div>
        </div>

        <!-- Member list -->
        <div
          class="flex flex-col gap-0.5 overflow-y-auto max-h-[240px]"
        >
          <div
            v-for="m in filteredMembers"
            :key="m.userId"
            class="flex items-center gap-3 px-3 py-2 rounded-fd-md cursor-pointer"
            :class="isSelected(m.userId) ? 'bg-fd-primary-soft/60' : 'hover:bg-fd-subtle'"
            @click="toggleMember(m)"
          >
            <Checkbox
              :modelValue="isSelected(m.userId)"
              :binary="true"
              @click.stop
              @change="toggleMember(m)"
            />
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
              <p class="text-xs truncate text-fd-muted">
                {{ m.email }}
              </p>
            </div>
          </div>

          <div
            v-if="filteredMembers.length === 0"
            class="py-6 text-center text-sm text-fd-muted"
          >
            {{
              search ? "Không tìm thấy thành viên" : "Không có thành viên nào"
            }}
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <Button label="Hủy" severity="secondary" text @click="handleClose" />
      <Button
        label="Tạo nhóm"
        :loading="loading"
        :disabled="!groupName.trim() || selected.length === 0"
        @click="handleCreate"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import type { WorkspaceMember } from "../../types/chat";

const props = defineProps<{
  visible: boolean;
  members: WorkspaceMember[];
  currentUserId: number;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", val: boolean): void;
  (e: "create", payload: { name: string; avatarUrl?: string | null; memberIds: number[] }): void;
}>();

const groupName = ref("");
const groupAvatarUrl = ref<string | null>(null);
const avatarInputRef = ref<HTMLInputElement | null>(null);
const uploadingGroupAvatar = ref(false);
const search = ref("");
const selected = ref<WorkspaceMember[]>([]);
const { uploadAvatar } = useFileUpload();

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

function isSelected(userId: number): boolean {
  return selected.value.some((m) => m.userId === userId);
}

function toggleMember(m: WorkspaceMember) {
  if (isSelected(m.userId)) {
    selected.value = selected.value.filter((s) => s.userId !== m.userId);
  } else {
    selected.value.push(m);
  }
}

function handleCreate() {
  if (!groupName.value.trim() || selected.value.length === 0) return;
  emit("create", {
    name: groupName.value.trim(),
    avatarUrl: groupAvatarUrl.value,
    memberIds: selected.value.map((m) => m.userId),
  });
}

async function handleAvatarFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  uploadingGroupAvatar.value = true;
  try {
    const uploaded = await uploadAvatar(file);
    if (uploaded?.fileUrl) groupAvatarUrl.value = uploaded.fileUrl;
  } finally {
    uploadingGroupAvatar.value = false;
  }
}

function handleClose() {
  emit("update:visible", false);
}

function reset() {
  groupName.value = "";
  groupAvatarUrl.value = null;
  search.value = "";
  selected.value = [];
}

watch(
  () => props.visible,
  (val) => {
    if (!val) reset();
  },
);
</script>
