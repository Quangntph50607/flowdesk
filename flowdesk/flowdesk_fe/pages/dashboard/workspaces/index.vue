<template>
  <div class="fd-page">
    <AppPageHeader
      title="Workspace"
      subtitle="Quản lý các workspace tổng và chi nhánh trực thuộc"
      breadcrumb="Quản lý"
    >
      <Button
        v-if="authStore.isSuperAdmin"
        label="Tạo workspace"
        icon="pi pi-plus"
        @click="openCreate"
      />
    </AppPageHeader>

    <section class="fd-card">
      <div
        v-if="authStore.isSuperAdmin"
        class="flex flex-col gap-3 px-5 py-4 border-b border-fd-border sm:flex-row sm:items-center"
      >
        <IconField class="w-full sm:w-80">
          <InputIcon class="pi pi-search" />
          <InputText
            v-model="search"
            placeholder="Tìm theo tên workspace…"
            aria-label="Tìm theo tên workspace"
            fluid
          />
        </IconField>
        <span class="text-13 text-fd-muted sm:ml-auto fd-num">
          {{ workspaces.length }} workspace
        </span>
      </div>

      <div class="overflow-x-auto">
        <DataTable
          :value="workspaces"
          :loading="loading"
          paginator
          :rows="10"
          data-key="id"
          row-hover
          table-style="min-width: 640px"
        >
          <Column field="name" header="Workspace" sortable>
            <template #body="{ data }">
              <NuxtLink
                :to="`/dashboard/workspaces/${data.id}`"
                class="flex items-center gap-3 no-underline group"
              >
                <span
                  class="flex items-center justify-center w-9 h-9 rounded-fd-md bg-fd-sage-200/60 text-fd-primary font-serif text-base font-semibold shrink-0"
                  aria-hidden="true"
                  >{{ data.name?.charAt(0)?.toUpperCase() }}</span
                >
                <span class="min-w-0">
                  <span
                    class="block font-medium text-fd-ink group-hover:text-fd-primary transition-colors duration-fast"
                    >{{ data.name }}</span
                  >
                  <span v-if="data.slug" class="block text-xs text-fd-muted"
                    >/{{ data.slug }}</span
                  >
                </span>
              </NuxtLink>
            </template>
          </Column>
          <Column field="description" header="Mô tả">
            <template #body="{ data }">
              <span class="text-fd-ink-2 line-clamp-2">{{
                data.description || "—"
              }}</span>
            </template>
          </Column>
          <Column field="ownerName" header="Chủ sở hữu">
            <template #body="{ data }">
              <span class="flex items-center gap-2">
                <span class="fd-avatar fd-avatar--sm">{{
                  data.ownerName?.charAt(0)?.toUpperCase() || "?"
                }}</span>
                <span class="text-fd-ink-2">{{ data.ownerName || "—" }}</span>
                <AppRoleBadge
                  v-if="data.roleCode"
                  :code="data.roleCode"
                  class="ml-1"
                />
              </span>
            </template>
          </Column>
          <Column header="" style="width: 132px">
            <template #body="{ data }">
              <div class="fd-row-actions flex justify-end gap-1">
                <Button
                  icon="pi pi-arrow-right"
                  text
                  rounded
                  severity="secondary"
                  aria-label="Xem chi tiết"
                  v-tooltip.top="'Xem chi tiết'"
                  @click="navigateTo(`/dashboard/workspaces/${data.id}`)"
                />
                <template v-if="authStore.isSuperAdmin">
                  <Button
                    icon="pi pi-pencil"
                    text
                    rounded
                    severity="secondary"
                    aria-label="Chỉnh sửa"
                    v-tooltip.top="'Chỉnh sửa'"
                    @click="openEdit(data)"
                  />
                  <Button
                    icon="pi pi-trash"
                    text
                    rounded
                    severity="danger"
                    aria-label="Xoá"
                    v-tooltip.top="'Xoá'"
                    @click="confirmDelete(data)"
                  />
                </template>
              </div>
            </template>
          </Column>
          <template #empty>
            <AppEmptyState
              icon="pi pi-briefcase"
              message="Chưa có workspace nào"
              :description="
                authStore.isSuperAdmin
                  ? 'Tạo workspace đầu tiên để bắt đầu quản lý chi nhánh và thành viên.'
                  : 'Bạn chưa thuộc workspace nào. Hãy liên hệ quản trị viên.'
              "
            >
              <Button
                v-if="authStore.isSuperAdmin"
                label="Tạo workspace"
                icon="pi pi-plus"
                @click="openCreate"
              />
            </AppEmptyState>
          </template>
        </DataTable>
      </div>
    </section>

    <WorkspaceFormDialog
      v-if="authStore.isSuperAdmin"
      v-model:visible="showDialog"
      :workspace="editing"
      @saved="fetchWorkspaces"
    />
  </div>
</template>

<script setup lang="ts">

definePageMeta({ middleware: "auth" });

const api = useApi();
const authStore = useAuthStore();
const confirm = useAppConfirm();
const toast = useAppToast();

const workspaces = ref<any[]>([]);
const loading = ref(false);
const search = ref("");
const showDialog = ref(false);
const editing = ref<any>(null);
let searchTimer: ReturnType<typeof setTimeout> | undefined;

async function fetchWorkspaces() {
  loading.value = true;
  try {
    if (authStore.isSuperAdmin) {
      // SUPER_ADMIN: lấy toàn bộ workspace qua admin API
      const res = await api.get("/api/admin/workspaces", {
        params: { search: search.value.trim() || undefined, limit: 10, page: 1 },
      });
      workspaces.value = getPageItems(res.data.data);
    } else {
      // OWNER/ADMIN/AGENT: lấy workspace của mình từ /api/me
      // đảm bảo user đã được load
      if (!authStore.currentUser) {
        await authStore.fetchMe();
      }
      // Map từ WorkspaceInfo sang shape tương tự WorkspaceResponse
      workspaces.value = (authStore.myWorkspaces ?? []).map((w) => ({
        id: w.workspaceId,
        name: w.workspaceName,
        slug: w.workspaceSlug,
        ownerName: authStore.currentUser?.fullName ?? "",
        roleCode: w.roleCode,
      }));
    }
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể tải workspaces",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
}

watch(search, () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(fetchWorkspaces, 1000);
});

function openCreate() {
  editing.value = null;
  showDialog.value = true;
}

function openEdit(ws: any) {
  editing.value = ws;
  showDialog.value = true;
}

function confirmDelete(ws: any) {
  confirm.require({
    message: `Bạn có chắc muốn xóa workspace "${ws.name}"?`,
    header: "Xác nhận xóa",
    icon: "pi pi-exclamation-triangle",
    rejectLabel: "Hủy",
    acceptLabel: "Xóa",
    acceptProps: { severity: "danger" },
    accept: async () => {
      try {
        await api.delete(`/api/admin/workspaces/${ws.id}`);
        toast.add({
          severity: "success",
          summary: "Đã xóa",
          detail: ws.name,
          life: 3000,
        });
        fetchWorkspaces();
      } catch {
        toast.add({
          severity: "error",
          summary: "Lỗi",
          detail: "Không thể xóa workspace",
          life: 3000,
        });
      }
    },
  });
}

onMounted(fetchWorkspaces);
</script>
