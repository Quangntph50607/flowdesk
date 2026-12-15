<template>
  <div class="fd-page">
    <AppPageHeader
      title="Người dùng"
      subtitle="Quản lý tài khoản người dùng trong toàn hệ thống"
      breadcrumb="Quản trị hệ thống"
    >
      <Button
        label="Thêm người dùng"
        icon="pi pi-user-plus"
        @click="showCreate = true"
      />
    </AppPageHeader>

    <section class="fd-card">
      <div
        class="flex flex-col gap-3 px-4 py-3 border-b border-fd-border sm:flex-row sm:items-center"
      >
        <IconField class="w-full sm:w-80">
          <InputIcon class="pi pi-search" />
          <InputText
            v-model="search"
            placeholder="Tìm theo tên hoặc email…"
            aria-label="Tìm người dùng"
            fluid
          />
        </IconField>
        <span class="text-13 text-fd-muted sm:ml-auto fd-num">
          {{ totalUsers }} người dùng
        </span>
      </div>

      <div class="overflow-x-auto">
        <DataTable
          :value="users"
          :loading="loading"
          lazy
          paginator
          :rows="10"
          :total-records="totalUsers"
          :first="tableFirst"
          data-key="id"
          row-hover
          table-style="min-width: 960px"
          @page="onPage"
        >
          <Column field="fullName" header="Người dùng" sortable>
            <template #body="{ data }">
              <div class="flex items-center gap-3">
                <span class="fd-avatar">
                  <img v-if="data.avatarUrl" :src="data.avatarUrl" :alt="data.fullName" />
                  <template v-else>{{
                    data.fullName?.charAt(0).toUpperCase() || "?"
                  }}</template>
                </span>
                <div class="min-w-0">
                  <p class="text-sm font-medium text-fd-ink truncate">
                    {{ data.fullName || "—" }}
                  </p>
                  <p class="text-xs text-fd-muted truncate">{{ data.email }}</p>
                </div>
              </div>
            </template>
          </Column>
          <Column field="phone" header="Điện thoại">
            <template #body="{ data }">
              <span class="text-fd-ink-2 fd-num">{{ data.phone || "—" }}</span>
            </template>
          </Column>
          <Column field="dateOfBirth" header="Ngày sinh" style="width: 120px">
            <template #body="{ data }">
              <span class="text-fd-ink-2 fd-num">{{ formatDate(data.dateOfBirth) }}</span>
            </template>
          </Column>
          <Column field="address" header="Địa chỉ">
            <template #body="{ data }">
              <span class="line-clamp-2 text-fd-ink-2">{{ data.address || "—" }}</span>
            </template>
          </Column>
          <Column field="updatedAt" header="Cập nhật" style="width: 150px">
            <template #body="{ data }">
              <span class="text-13 text-fd-muted fd-num">{{
                formatDateTime(data.updatedAt)
              }}</span>
            </template>
          </Column>
          <Column field="active" header="Trạng thái" style="width: 130px">
            <template #body="{ data }">
              <AppStatusTag :active="isUserActive(data)" />
            </template>
          </Column>
          <Column header="" style="width: 110px">
            <template #body="{ data }">
              <div class="flex items-center justify-end gap-1">
                <ToggleSwitch
                  :model-value="isUserActive(data)"
                  :aria-label="isUserActive(data) ? 'Vô hiệu hoá tài khoản' : 'Kích hoạt tài khoản'"
                  v-tooltip.top="isUserActive(data) ? 'Vô hiệu hoá' : 'Kích hoạt'"
                  @update:model-value="toggleUser(data)"
                />
                <Button
                  icon="pi pi-pencil"
                  text
                  rounded
                  severity="secondary"
                  aria-label="Chỉnh sửa người dùng"
                  v-tooltip.top="'Chỉnh sửa'"
                  @click="openEdit(data)"
                />
              </div>
            </template>
          </Column>
          <template #empty>
            <AppEmptyState
              icon="pi pi-users"
              message="Không tìm thấy người dùng"
              description="Thử từ khoá khác hoặc thêm người dùng mới."
            >
              <Button label="Thêm người dùng" icon="pi pi-user-plus" @click="showCreate = true" />
            </AppEmptyState>
          </template>
        </DataTable>
      </div>
    </section>

    <UserCreateDialog v-model:visible="showCreate" @created="fetchUsers" />

    <UserEditDialog
      v-model:visible="showEdit"
      :user="editingUser"
      @updated="fetchUsers"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: "auth" });

const api = useApi();
const authStore = useAuthStore();
const toast = useAppToast();

onMounted(() => {
  if (!authStore.isSuperAdmin) navigateTo(ROUTES.dashboard);
});

const users = ref<any[]>([]);
const totalUsers = ref(0);
const currentPage = ref(1);
const tableFirst = computed(() => (currentPage.value - 1) * 10);
const loading = ref(false);
const search = ref("");
const showCreate = ref(false);
const showEdit = ref(false);
const editingUser = ref<any>(null);
let searchTimer: ReturnType<typeof setTimeout> | undefined;

async function fetchUsers() {
  loading.value = true;
  try {
    const res = await api.get("/api/admin/users", {
      params: {
        search: search.value.trim() || undefined,
        limit: 10,
        page: currentPage.value,
      },
    });
    users.value = getPageItems(res.data.data);
    totalUsers.value = getPageTotal(res.data.data);
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể tải danh sách người dùng",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
}

watch(search, () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    currentPage.value = 1;
    fetchUsers();
  }, 1000);
});

function onPage(event: { page: number }) {
  currentPage.value = event.page + 1;
  fetchUsers();
}

function openEdit(user: any) {
  editingUser.value = user;
  showEdit.value = true;
}

function isUserActive(user: any) {
  return user.isActive ?? user.active ?? false;
}

function formatDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dateStr));
}

async function toggleUser(user: any) {
  try {
    await api.patch(`/api/admin/users/${user.id}/toggle-active`);
    toast.add({
      severity: "success",
      summary: "Thành công",
      detail: "Cập nhật trạng thái tài khoản thành công",
      life: 3000,
    });
    fetchUsers();
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể thay đổi trạng thái",
      life: 3000,
    });
  }
}

onMounted(fetchUsers);
</script>
