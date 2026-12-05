<template>
  <div class="fd-page">
    <AppPageHeader
      :title="workspace?.name ?? 'Workspace'"
      :subtitle="workspace?.slug ? `/${workspace.slug}` : undefined"
      breadcrumb="Workspace tổng"
      back
    >
      <Button
        label="Xem khách hàng"
        icon="pi pi-id-card"
        severity="secondary"
        outlined
        @click="navigateTo(`/dashboard/customers`)"
      />
      <Button
        v-if="canManage"
        label="Sửa workspace"
        icon="pi pi-pencil"
        severity="secondary"
        outlined
        @click="openEditWorkspace"
      />
    </AppPageHeader>

    <!-- Thông tin -->
    <dl v-if="workspace" class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
      <div class="fd-meta-tile border border-fd-border">
        <dt class="fd-eyebrow">Chủ sở hữu</dt>
        <dd class="mt-2 flex items-center gap-2 text-sm font-semibold text-fd-ink">
          <span class="fd-avatar fd-avatar--sm">{{
            workspace.ownerName?.charAt(0)?.toUpperCase() || "?"
          }}</span>
          {{ workspace.ownerName ?? "—" }}
        </dd>
      </div>
      <div class="fd-meta-tile border border-fd-border">
        <dt class="fd-eyebrow">Cấp độ</dt>
        <dd class="mt-2">
          <span class="fd-badge fd-badge--sage">
            <i class="pi pi-sitemap text-[10px]" aria-hidden="true" />
            Workspace tổng · {{ branches.length }} chi nhánh
          </span>
        </dd>
      </div>
      <div class="fd-meta-tile border border-fd-border">
        <dt class="fd-eyebrow">Trạng thái</dt>
        <dd class="mt-2">
          <AppStatusTag :active="!!workspace.isActive" />
        </dd>
      </div>
    </dl>

    <div class="grid grid-cols-1 xl:grid-cols-5 gap-4">
      <!-- CHI NHÁNH (dạng cây) -->
      <section class="fd-card xl:col-span-2 self-start">
        <div class="fd-card-header flex items-center justify-between gap-3">
          <div>
            <h2 class="fd-card-title">Chi nhánh</h2>
            <p class="fd-card-desc">Cấu trúc trực thuộc workspace này</p>
          </div>
          <Button
            v-if="canManage"
            label="Tạo chi nhánh"
            icon="pi pi-plus"
            size="small"
            @click="openCreateBranch"
          />
        </div>

        <div class="p-3">
          <!-- Gốc -->
          <div class="flex items-center gap-3 px-3 py-2.5">
            <span
              class="flex items-center justify-center w-8 h-8 rounded-fd-md bg-fd-primary text-fd-on-primary font-serif text-sm font-semibold shrink-0"
              aria-hidden="true"
              >{{ workspace?.name?.charAt(0)?.toUpperCase() ?? "W" }}</span
            >
            <div class="min-w-0">
              <p class="text-sm font-semibold text-fd-ink truncate">
                {{ workspace?.name ?? "Workspace" }}
              </p>
              <p class="text-xs text-fd-muted">Workspace tổng</p>
            </div>
          </div>

          <!-- Nhánh -->
          <ul class="ml-[27px] border-l border-fd-border-strong" role="list">
            <template v-if="loadingBranches">
              <li v-for="n in 3" :key="n" class="flex items-center gap-3 pl-5 py-3">
                <span class="fd-skeleton h-4 w-40" />
              </li>
            </template>
            <li
              v-for="b in branches"
              v-else
              :key="b.id"
              class="relative pl-5 py-1"
            >
              <span
                class="absolute left-0 top-1/2 w-4 border-t border-fd-border-strong"
                aria-hidden="true"
              />
              <div
                class="group flex items-center gap-3 px-3 py-2 rounded-fd-md hover:bg-fd-subtle transition-colors duration-fast"
              >
                <NuxtLink
                  :to="`/dashboard/workspaces/${workspaceId}/branches/${b.id}`"
                  class="flex-1 min-w-0 no-underline"
                >
                  <span class="flex items-center gap-2">
                    <span
                      class="text-sm font-medium text-fd-ink truncate group-hover:text-fd-primary"
                      >{{ b.name }}</span
                    >
                    <span
                      v-if="!b.isActive"
                      class="fd-badge fd-badge--neutral !h-5 !text-[11px]"
                      >Đã tắt</span
                    >
                  </span>
                  <span class="block text-xs text-fd-muted truncate">/{{ b.slug }}</span>
                </NuxtLink>
                <div v-if="canManage" class="flex gap-0.5 shrink-0">
                  <Button
                    icon="pi pi-pencil"
                    text
                    rounded
                    size="small"
                    severity="secondary"
                    aria-label="Sửa chi nhánh"
                    v-tooltip.top="'Sửa'"
                    @click="openEditBranch(b)"
                  />
                  <Button
                    icon="pi pi-trash"
                    text
                    rounded
                    size="small"
                    severity="danger"
                    aria-label="Xoá chi nhánh"
                    v-tooltip.top="'Xoá'"
                    @click="confirmDeleteBranch(b)"
                  />
                </div>
              </div>
            </li>
            <li
              v-if="!loadingBranches && !branches.length"
              class="pl-5 py-4 text-13 text-fd-muted"
            >
              Chưa có chi nhánh nào.
              <button
                v-if="canManage"
                type="button"
                class="fd-link bg-transparent border-0 p-0 cursor-pointer"
                @click="openCreateBranch"
              >
                Tạo chi nhánh đầu tiên
              </button>
            </li>
          </ul>
        </div>
      </section>

      <!-- THÀNH VIÊN -->
      <section class="fd-card xl:col-span-3">
        <div class="fd-card-header flex items-center justify-between gap-3">
          <div>
            <h2 class="fd-card-title">Thành viên</h2>
            <p class="fd-card-desc">
              Thành viên thuộc workspace và các chi nhánh
            </p>
          </div>
          <Button
            v-if="canManage"
            label="Thêm thành viên"
            icon="pi pi-user-plus"
            size="small"
            @click="openAddMember"
          />
        </div>
        <!-- BE trả về grouped — mỗi dòng là 1 user -->
        <div class="overflow-x-auto">
          <DataTable
            :value="allMembers"
            :loading="loadingMembers"
            data-key="userId"
            row-hover
            class="cursor-pointer"
            table-style="min-width: 680px"
            @row-click="openMemberDetail"
          >
            <Column header="Thành viên">
              <template #body="{ data }">
                <div class="flex items-center gap-3">
                  <span class="fd-avatar">{{
                    data.fullName?.charAt(0).toUpperCase()
                  }}</span>
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-fd-ink truncate">
                      {{ data.fullName }}
                    </p>
                    <p class="text-xs text-fd-muted truncate">{{ data.email }}</p>
                  </div>
                </div>
              </template>
            </Column>
            <Column header="Vai trò" style="width: 140px">
              <template #body="{ data }">
                <AppRoleBadge :code="data.roleCode" :label="data.roleName" />
              </template>
            </Column>
            <!-- Chi nhánh: BE tính sẵn "A, B +1..." -->
            <Column header="Chi nhánh" style="width: 190px">
              <template #body="{ data }">
                <span v-if="data.branchLabels" class="text-sm text-fd-ink-2">{{
                  data.branchLabels
                }}</span>
                <span v-else class="text-13 text-fd-muted">Workspace tổng</span>
              </template>
            </Column>
            <Column header="Trạng thái" style="width: 130px">
              <template #body="{ data }">
                <span
                  :class="[
                    'fd-badge',
                    data.accountActive ? 'fd-badge--success' : 'fd-badge--danger',
                  ]"
                >
                  <span class="fd-dot" aria-hidden="true" />
                  {{ data.accountActive ? "Hoạt động" : "Đã khoá" }}
                </span>
              </template>
            </Column>
            <Column v-if="canManage" header="" style="width: 110px">
              <template #body="{ data }">
                <div
                  v-if="data.roleCode !== 'OWNER'"
                  class="flex items-center justify-end gap-1"
                  @click.stop
                >
                  <!-- Toggle = khoá/mở membership workspace tổng -->
                  <ToggleSwitch
                    v-model="data.accountActive"
                    :aria-label="
                      data.accountActive ? 'Khoá tài khoản' : 'Mở tài khoản'
                    "
                    v-tooltip.top="
                      data.accountActive ? 'Khoá tài khoản' : 'Mở tài khoản'
                    "
                    @update:model-value="toggleAccountActive(data)"
                  />
                  <Button
                    icon="pi pi-trash"
                    text
                    rounded
                    severity="danger"
                    aria-label="Xoá khỏi workspace"
                    v-tooltip.top="'Xoá khỏi workspace'"
                    @click="confirmRemoveMember(data)"
                  />
                </div>
              </template>
            </Column>
            <template #empty>
              <AppEmptyState
                icon="pi pi-users"
                message="Chưa có thành viên"
                description="Thêm thành viên để cùng làm việc trong workspace này."
              />
            </template>
          </DataTable>
        </div>
      </section>
    </div>

    <!-- DIALOG CHI TIẾT THÀNH VIÊN -->
    <Dialog
      :visible="showMemberDetail"
      :header="selectedMember?.fullName ?? 'Chi tiết thành viên'"
      modal
      class="w-[min(520px,calc(100vw-32px))]"
      @update:visible="showMemberDetail = $event"
    >
      <div v-if="selectedMember" class="flex flex-col gap-5">
        <div class="flex items-center gap-3">
          <span class="fd-avatar fd-avatar--lg !w-12 !h-12">{{
            selectedMember.fullName?.charAt(0).toUpperCase()
          }}</span>
          <div class="min-w-0">
            <p class="font-semibold text-sm text-fd-ink">
              {{ selectedMember.fullName }}
            </p>
            <p class="text-13 text-fd-muted truncate">
              {{ selectedMember.email }}
            </p>
          </div>
        </div>

        <div>
          <p class="fd-eyebrow mb-2.5">Thành viên tại</p>
          <ul class="flex flex-col gap-2" role="list">
            <li
              v-for="m in selectedMember.memberships"
              :key="m.id"
              class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-fd-md bg-fd-subtle border border-fd-border"
            >
              <div class="flex items-center gap-2 min-w-0">
                <i
                  :class="m.branchName ? 'pi pi-sitemap' : 'pi pi-briefcase'"
                  class="text-xs text-fd-muted"
                  aria-hidden="true"
                />
                <span class="text-sm font-medium text-fd-ink truncate">
                  {{ m.branchName ?? "Workspace tổng" }}
                </span>
                <AppRoleBadge :code="m.roleCode" :label="m.roleName" />
              </div>
              <ToggleSwitch
                v-if="canManage && m.roleCode !== 'OWNER'"
                v-model="m.isActive"
                :aria-label="m.isActive ? 'Tắt tại đây' : 'Bật tại đây'"
                v-tooltip.top="m.isActive ? 'Tắt tại đây' : 'Bật tại đây'"
                @update:model-value="toggleMembershipActive(m)"
              />
              <span
                v-else-if="m.roleCode !== 'OWNER'"
                :class="[
                  'fd-badge',
                  m.isActive ? 'fd-badge--success' : 'fd-badge--danger',
                ]"
                >{{ m.isActive ? "Hoạt động" : "Đã tắt" }}</span
              >
            </li>
          </ul>
        </div>
      </div>
      <template #footer>
        <Button
          label="Đóng"
          severity="secondary"
          outlined
          @click="showMemberDetail = false"
        />
      </template>
    </Dialog>

    <WorkspaceEditDialog
      v-model:visible="showEditWorkspace"
      :workspace="workspace ? { id: workspaceId, name: workspace.name } : null"
      @updated="
        (name) => {
          workspace = { ...workspace, name };
        }
      "
    />

    <WorkspaceBranchForm
      v-model:visible="showBranchDialog"
      :workspace-id="workspaceId"
      :branch="editingBranch"
      @saved="
        () => {
          closeBranchDialog();
          fetchBranches();
        }
      "
    />

    <WorkspaceAddMember
      v-model:visible="showAddMemberDialog"
      :workspace-id="workspaceId"
      :is-owner="!!canManage"
      :branches="branches"
      :all-members="allMembers"
      @added="fetchAllMembers"
    />
  </div>
</template>

<script setup lang="ts">

definePageMeta({ middleware: "auth" });

const route = useRoute();
const api = useApi();
const authStore = useAuthStore();
const confirm = useAppConfirm();
const toast = useAppToast();

const workspaceId = computed(() => route.params.id as string);

const workspace = ref<any>(null);
const branches = ref<any[]>([]);
// BE trả về grouped: mỗi phần tử = 1 user { userId, fullName, email, roleCode,
// accountActive, workspaceMemberId, workspaceId, branchLabels, memberships[] }
const allMembers = ref<any[]>([]);
const loadingBranches = ref(false);
const loadingMembers = ref(false);

const canManage = computed(() => {
  if (authStore.isSuperAdmin) return true;
  const mine = authStore.currentUser?.workspaces?.find(
    (w: any) =>
      w.workspaceId === Number(workspaceId.value) && w.parentId === null,
  );
  return mine?.roleCode === "OWNER";
});

// ── Edit workspace ──────────────────────────────────────────────────
const showEditWorkspace = ref(false);
function openEditWorkspace() {
  showEditWorkspace.value = true;
}

// ── Branches ────────────────────────────────────────────────────────
const showBranchDialog = ref(false);
const editingBranch = ref<any>(null);

function openCreateBranch() {
  editingBranch.value = null;
  showBranchDialog.value = true;
}
function openEditBranch(branch: any) {
  editingBranch.value = branch;
  showBranchDialog.value = true;
}
function closeBranchDialog() {
  showBranchDialog.value = false;
  editingBranch.value = null;
}

function confirmDeleteBranch(branch: any) {
  confirm.require({
    message: `Xóa chi nhánh "${branch.name}"?`,
    header: "Xác nhận xóa",
    icon: "pi pi-exclamation-triangle",
    rejectLabel: "Hủy",
    acceptLabel: "Xóa",
    acceptProps: { severity: "danger" },
    accept: async () => {
      try {
        await api.delete(
          `/api/workspaces/${workspaceId.value}/branches/${branch.id}`,
        );
        toast.add({
          severity: "success",
          summary: "Đã xóa",
          detail: branch.name,
          life: 3000,
        });
        fetchBranches();
        fetchAllMembers();
      } catch {
        toast.add({
          severity: "error",
          summary: "Lỗi",
          detail: "Không thể xóa chi nhánh",
          life: 3000,
        });
      }
    },
  });
}

// ── Members ─────────────────────────────────────────────────────────
const showAddMemberDialog = ref(false);
function openAddMember() {
  showAddMemberDialog.value = true;
}

// Toggle membership workspace tổng = khoá/mở tài khoản trong workspace
async function toggleAccountActive(row: any) {
  if (!row.workspaceMemberId) return;
  try {
    await api.patch(
      `/api/workspaces/${row.workspaceId}/members/${row.workspaceMemberId}/toggle-active`,
    );
    fetchAllMembers();
  } catch {
    row.accountActive = !row.accountActive;
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể cập nhật trạng thái",
      life: 3000,
    });
  }
}

// Toggle membership tại 1 chi nhánh cụ thể (trong dialog chi tiết)
async function toggleMembershipActive(membership: any) {
  try {
    await api.patch(
      `/api/workspaces/${membership.workspaceId}/members/${membership.id}/toggle-active`,
    );
    fetchAllMembers();
  } catch {
    membership.isActive = !membership.isActive;
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể cập nhật trạng thái",
      life: 3000,
    });
  }
}

function confirmRemoveMember(row: any) {
  if (!row.workspaceMemberId) return;
  confirm.require({
    message: `Xóa "${row.fullName}" khỏi workspace?`,
    header: "Xác nhận",
    icon: "pi pi-exclamation-triangle",
    rejectLabel: "Hủy",
    acceptLabel: "Xóa",
    acceptProps: { severity: "danger" },
    accept: async () => {
      try {
        await api.delete(
          `/api/workspaces/${row.workspaceId}/members/${row.workspaceMemberId}`,
        );
        toast.add({
          severity: "success",
          summary: "Đã xóa",
          detail: row.fullName,
          life: 3000,
        });
        fetchAllMembers();
      } catch {
        toast.add({
          severity: "error",
          summary: "Lỗi",
          detail: "Không thể xóa",
          life: 3000,
        });
      }
    },
  });
}

// ── Member detail dialog ─────────────────────────────────────────────
const showMemberDetail = ref(false);
const selectedMember = ref<any>(null);

function openMemberDetail(event: any) {
  // Deep copy để thay đổi toggle trong dialog không ảnh hưởng trực tiếp table
  selectedMember.value = JSON.parse(JSON.stringify(event.data));
  showMemberDetail.value = true;
}

// ── Fetch ────────────────────────────────────────────────────────────
async function fetchWorkspace() {
  try {
    const url = authStore.isSuperAdmin
      ? `/api/admin/workspaces/${workspaceId.value}`
      : `/api/workspaces/${workspaceId.value}`;
    const res = await api.get(url);
    workspace.value = res.data.data;
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể tải workspace",
      life: 3000,
    });
  }
}

async function fetchBranches() {
  loadingBranches.value = true;
  try {
    const res = await api.get(`/api/workspaces/${workspaceId.value}/branches`, {
      params: { limit: 10, page: 1 },
    });
    branches.value = getPageItems(res.data.data);
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể tải chi nhánh",
      life: 3000,
    });
  } finally {
    loadingBranches.value = false;
  }
}

// 1 API — BE trả về grouped sẵn
async function fetchAllMembers() {
  loadingMembers.value = true;
  try {
    const res = await api.get(
      `/api/workspaces/${workspaceId.value}/all-members`,
      { params: { limit: 10, page: 1 } },
    );
    allMembers.value = getPageItems(res.data.data);
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể tải thành viên",
      life: 3000,
    });
  } finally {
    loadingMembers.value = false;
  }
}

onMounted(async () => {
  if (!authStore.currentUser) await authStore.fetchMe();
  await fetchWorkspace();
  await Promise.all([fetchBranches(), fetchAllMembers()]);
});
</script>
