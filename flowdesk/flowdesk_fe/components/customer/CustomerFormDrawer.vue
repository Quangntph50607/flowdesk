<template>
  <Drawer
    v-model:visible="drawerVisible"
    position="right"
    :header="editingCustomer ? 'Sửa khách hàng' : 'Thêm khách hàng'"
    class="!w-full md:!w-[560px]"
    :pt="{ content: { class: '!p-0 flex flex-col' } }"
  >
    <form class="flex flex-col flex-1 min-h-0" @submit.prevent="$emit('submit')">
      <!-- Tabs -->
      <div
        v-if="editingCustomer"
        class="flex gap-1 px-6 border-b border-fd-border"
        role="tablist"
      >
        <button
          v-for="t in [
            { key: 'info', label: 'Thông tin' },
            { key: 'history', label: 'Lịch sử hoạt động' },
          ]"
          :key="t.key"
          type="button"
          role="tab"
          :aria-selected="activeTab === t.key"
          class="relative h-11 px-3 text-sm font-medium bg-transparent border-0 cursor-pointer transition-colors duration-fast"
          :class="
            activeTab === t.key
              ? 'text-fd-primary'
              : 'text-fd-muted hover:text-fd-ink'
          "
          @click="activeTab = t.key as 'info' | 'history'"
        >
          {{ t.label }}
          <span
            v-if="activeTab === t.key"
            class="absolute left-3 right-3 -bottom-px h-0.5 rounded-full bg-fd-primary"
            aria-hidden="true"
          />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-6 py-5">
        <div v-show="!editingCustomer || activeTab === 'info'">
          <!-- Liên hệ -->
          <section class="fd-form-section">
            <h3 class="fd-form-section__title">Thông tin liên hệ</h3>
            <div class="grid grid-cols-1 gap-4">
              <div class="fd-field">
              <label class="fd-label">Họ tên <span class="text-fd-danger" aria-hidden="true">*</span></label>
              <InputText v-model="form.name" fluid placeholder="Nguyễn Văn A" :invalid="Boolean(errors.name)" />
              <small v-if="errors.name" class="fd-error">{{ errors.name }}</small>
            </div>
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="fd-field">
              <label class="fd-label">Số điện thoại <span class="text-fd-danger" aria-hidden="true">*</span></label>
              <InputText v-model="form.phone" fluid placeholder="09xx xxx xxx" :invalid="Boolean(errors.phone)" inputmode="tel" />
              <small v-if="errors.phone" class="fd-error">{{ errors.phone }}</small>
            </div>
                <div class="fd-field">
              <label class="fd-label">Email</label>
              <InputText v-model="form.email" fluid placeholder="email@congty.vn" :invalid="Boolean(errors.email)" inputmode="email" />
              <small v-if="errors.email" class="fd-error">{{ errors.email }}</small>
            </div>
              </div>
              <div class="fd-field">
              <label class="fd-label">Địa chỉ</label>
              <InputText v-model="form.address" fluid placeholder="Số nhà, đường, quận/huyện" />
            </div>
            </div>
          </section>

          <!-- Phân bổ -->
          <section class="fd-form-section">
            <h3 class="fd-form-section__title">Phân bổ</h3>
            <div class="grid grid-cols-1 gap-4">
              <div v-if="canUseWorkspaceSelect" class="fd-field">
                <label class="fd-label">Workspace tổng <span class="text-fd-danger" aria-hidden="true">*</span></label>
                <Select
                  v-model="form.workspaceId"
                  :options="workspaceOptions"
                  option-label="name"
                  option-value="id"
                  placeholder="Chọn workspace"
                  fluid
                  :invalid="Boolean(errors.workspaceId)"
                  @change="$emit('workspace-change')"
                />
                <small v-if="errors.workspaceId" class="fd-error">{{ errors.workspaceId }}</small>
              </div>
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="fd-field">
                  <label class="fd-label">Chi nhánh <span class="text-fd-danger" aria-hidden="true">*</span></label>
                  <Select
                    v-model="form.branchId"
                    :options="formBranchOptions"
                    option-label="name"
                    option-value="id"
                    placeholder="Chọn chi nhánh"
                    fluid
                    :invalid="Boolean(errors.branchId)"
                    @change="$emit('branch-change')"
                  />
                  <small v-if="errors.branchId" class="fd-error">{{ errors.branchId }}</small>
                </div>
                <div class="fd-field">
                  <label class="fd-label">Người phụ trách</label>
                  <Select
                    v-model="form.assignedUserId"
                    :options="memberOptions"
                    option-label="fullName"
                    option-value="userId"
                    placeholder="Chưa phân công"
                    show-clear
                    fluid
                  />
                </div>
              </div>
              <AppInlineAlert v-if="willMoveOutOfVisibleBranch" severity="warn">
                Sau khi chuyển sang chi nhánh khác, bạn có thể không còn thấy
                khách hàng này.
              </AppInlineAlert>
            </div>
          </section>

          <!-- Phân loại -->
          <section class="fd-form-section">
            <h3 class="fd-form-section__title">Phân loại</h3>
            <div class="grid grid-cols-1 gap-4">
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="fd-field">
                  <label class="fd-label">Trạng thái</label>
                  <Select
                    v-model="form.status"
                    :options="statusOptions"
                    option-label="label"
                    option-value="value"
                    fluid
                  />
                </div>
                <div class="fd-field">
              <label class="fd-label">Nguồn</label>
              <InputText v-model="form.source" fluid placeholder="Facebook, Zalo…" />
            </div>
              </div>
              <div class="fd-field">
                <label class="fd-label">Tag</label>
                <MultiSelect
                  v-model="form.tagIds"
                  :options="formTags"
                  option-label="name"
                  option-value="id"
                  display="chip"
                  placeholder="Chọn tag"
                  fluid
                >
                  <template #option="{ option }">
                    <span class="flex items-center gap-2">
                      <span
                        class="w-2 h-2 rounded-full"
                        :style="{ backgroundColor: option.color }"
                        aria-hidden="true"
                      />
                      {{ option.name }}
                    </span>
                  </template>
                </MultiSelect>
              </div>
              <div class="fd-field">
                <label class="fd-label">Ghi chú</label>
                <Textarea
                  v-model="form.note"
                  rows="4"
                  fluid
                  auto-resize
                  placeholder="Nhu cầu, lịch hẹn, lưu ý khi liên hệ…"
                />
              </div>
            </div>
          </section>
        </div>

        <!-- Lịch sử: timeline -->
        <div v-if="editingCustomer" v-show="activeTab === 'history'">
          <ol v-if="activities.length" class="relative ml-2 border-l border-fd-border" role="list">
            <li v-for="item in activities" :key="item.id" class="relative pl-6 pb-5 last:pb-0">
              <span
                class="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-fd-surface border-2 border-fd-primary"
                aria-hidden="true"
              />
              <p class="text-sm text-fd-ink leading-relaxed">{{ item.description }}</p>
              <p class="mt-1 text-xs text-fd-muted">
                {{ item.actorName }}<template v-if="item.createdAt">
                  · {{ formatDateTime(item.createdAt) }}</template
                >
              </p>
            </li>
          </ol>
          <AppEmptyState
            v-else
            icon="pi pi-history"
            message="Chưa có lịch sử"
            description="Các thay đổi về khách hàng này sẽ được ghi lại tại đây."
          />
        </div>
      </div>

      <!-- Footer cố định -->
      <div
        class="flex justify-end gap-2 px-6 py-4 border-t border-fd-border bg-fd-surface"
      >
        <Button
          label="Huỷ"
          severity="secondary"
          outlined
          type="button"
          @click="drawerVisible = false"
        />
        <Button
          :label="editingCustomer ? 'Lưu thay đổi' : 'Thêm khách hàng'"
          icon="pi pi-check"
          type="submit"
          :loading="saving"
        />
      </div>
    </form>
  </Drawer>
</template>

<script setup lang="ts">
const props = defineProps<{
  visible: boolean;
  editingCustomer: any;
  form: any;
  canUseWorkspaceSelect: boolean;
  workspaceOptions: any[];
  formBranchOptions: any[];
  memberOptions: any[];
  formTags: any[];
  activities: any[];
  statusOptions: { label: string; value: string }[];
  willMoveOutOfVisibleBranch: boolean;
  saving: boolean;
  errors: Record<string, string>;
}>();

const emit = defineEmits<{
  (event: "update:visible", value: boolean): void;
  (event: "submit"): void;
  (event: "workspace-change"): void;
  (event: "branch-change"): void;
}>();

const activeTab = ref<"info" | "history">("info");

const drawerVisible = computed({
  get: () => props.visible,
  set: (value: boolean) => emit("update:visible", value),
});

watch(
  () => props.visible,
  (visible) => {
    if (visible) activeTab.value = "info";
  },
);
</script>
