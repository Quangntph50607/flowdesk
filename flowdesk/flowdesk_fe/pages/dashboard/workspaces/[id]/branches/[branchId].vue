<template>
  <div class="fd-page">
    <AppPageHeader
      :title="branch?.name ?? 'Chi nhánh'"
      :subtitle="branch?.slug ? `/${branch.slug}` : undefined"
      breadcrumb="Chi nhánh"
      back
    >
      <Button
        v-if="canManage"
        label="Sửa chi nhánh"
        icon="pi pi-pencil"
        severity="secondary"
        outlined
        @click="openEditBranch"
      />
    </AppPageHeader>

    <!-- Quan hệ: workspace tổng → chi nhánh -->
    <nav
      class="flex flex-wrap items-center gap-2 mb-6 text-13"
      aria-label="Cấu trúc workspace"
    >
      <NuxtLink
        :to="`/dashboard/workspaces/${workspaceId}`"
        class="fd-badge fd-badge--neutral !h-7 !px-3 no-underline hover:border-fd-border-strong"
      >
        <i class="pi pi-briefcase text-[11px]" aria-hidden="true" />
        {{ parentWorkspaceName }}
      </NuxtLink>
      <i class="pi pi-angle-right text-[10px] text-fd-disabled" aria-hidden="true" />
      <span class="fd-badge fd-badge--sage !h-7 !px-3">
        <i class="pi pi-sitemap text-[11px]" aria-hidden="true" />
        {{ branch?.name ?? "Chi nhánh" }}
      </span>
    </nav>

    <dl v-if="branch" class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
      <div class="fd-meta-tile border border-fd-border">
        <dt class="fd-eyebrow">Slug</dt>
        <dd class="mt-2 text-sm font-semibold text-fd-ink">
          {{ branch.slug ?? "—" }}
        </dd>
      </div>
      <div class="fd-meta-tile border border-fd-border">
        <dt class="fd-eyebrow">Nhân viên</dt>
        <dd class="mt-1 fd-serif fd-num text-2xl text-fd-ink">
          {{ members.length }}
        </dd>
      </div>
      <div class="fd-meta-tile border border-fd-border">
        <dt class="fd-eyebrow">Trạng thái</dt>
        <dd class="mt-2">
          <AppStatusTag :active="!!branch.isActive" />
        </dd>
      </div>
    </dl>

    <section class="fd-card">
      <div class="fd-card-header flex items-center justify-between gap-3">
        <div>
          <h2 class="fd-card-title">Nhân viên chi nhánh</h2>
          <p class="fd-card-desc">Nhân viên được phân bổ vào chi nhánh này</p>
        </div>
        <Button
          v-if="canManage"
          label="Thêm nhân viên"
          icon="pi pi-user-plus"
          size="small"
          @click="openAddMember"
        />
      </div>
      <div class="overflow-x-auto">
        <DataTable
          :value="members"
          :loading="loadingMembers"
          data-key="id"
          row-hover
          table-style="min-width: 600px"
        >
          <Column header="Nhân viên">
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
          <Column header="Trạng thái" style="width: 140px">
            <template #body="{ data }">
              <span
                :class="[
                  'fd-badge',
                  data.isActive ? 'fd-badge--success' : 'fd-badge--danger',
                ]"
              >
                <span class="fd-dot" aria-hidden="true" />
                {{ data.isActive ? "Hoạt động" : "Đã khoá" }}
              </span>
            </template>
          </Column>
          <Column v-if="canManage" header="" style="width: 110px">
            <template #body="{ data }">
              <div class="flex items-center justify-end gap-1">
                <ToggleSwitch
                  v-model="data.isActive"
                  :aria-label="data.isActive ? 'Khoá tại chi nhánh' : 'Mở tại chi nhánh'"
                  @update:model-value="toggleMember(data)"
                />
                <Button
                  icon="pi pi-trash"
                  text
                  rounded
                  severity="danger"
                  aria-label="Xoá khỏi chi nhánh"
                  v-tooltip.top="'Xoá khỏi chi nhánh'"
                  @click="confirmRemoveMember(data)"
                />
              </div>
            </template>
          </Column>
          <template #empty>
            <AppEmptyState
              icon="pi pi-users"
              message="Chưa có nhân viên nào"
              description="Phân bổ thành viên của workspace tổng vào chi nhánh này."
            >
              <Button
                v-if="canManage"
                label="Thêm nhân viên"
                icon="pi pi-user-plus"
                @click="openAddMember"
              />
            </AppEmptyState>
          </template>
        </DataTable>
      </div>
    </section>

    <WorkspaceBranchEdit
      v-model:visible="showEditDialog"
      :workspace-id="workspaceId"
      :branch-id="branchId"
      :branch-name="branch?.name ?? ''"
      @updated="
        (name) => {
          branch = { ...branch, name };
        }
      "
    />

    <WorkspaceAddMemberToBranch
      v-model:visible="showAddMemberDialog"
      :workspace-id="workspaceId"
      :branch-id="branchId"
      :parent-workspace-name="parentWorkspaceName"
      :is-owner="isOwner"
      :available-members="availableMembers"
      :loading-available="loadingAvailable"
      @added="fetchMembers"
      @filter="handleAvailableMembersFilter"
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
const branchId = computed(() => route.params.branchId as string);

const branch = ref<any>(null);
const parentWorkspaceName = ref("...");
const members = ref<any[]>([]);
const loadingMembers = ref(false);

const isOwner = computed(() => {
  if (authStore.isSuperAdmin) return true;
  const mine = authStore.currentUser?.workspaces?.find(
    (w: any) =>
      w.workspaceId === Number(workspaceId.value) && w.parentId === null,
  );
  return mine?.roleCode === "OWNER";
});

const canManage = computed(() => {
  if (authStore.isSuperAdmin) return true;
  const mine = authStore.currentUser?.workspaces?.find(
    (w: any) =>
      w.workspaceId === Number(workspaceId.value) && w.parentId === null,
  );
  return mine?.roleCode === "OWNER" || mine?.roleCode === "ADMIN";
});

// ── Edit branch ──────────────────────────────────────────────────────
const showEditDialog = ref(false);
function openEditBranch() {
  showEditDialog.value = true;
}

// ── Add member ───────────────────────────────────────────────────────
const showAddMemberDialog = ref(false);
const loadingAvailable = ref(false);
const availableMembers = ref<any[]>([]);
let availableMembersSearchTimer: ReturnType<typeof setTimeout> | undefined;

async function openAddMember() {
  showAddMemberDialog.value = true;
  await fetchAvailableMembers();
}

async function fetchAvailableMembers(search = "") {
  loadingAvailable.value = true;
  try {
    const res = await api.get(`/api/workspaces/${workspaceId.value}/members`, {
      params: { search: search.trim() || undefined, limit: 20, page: 1 },
    });
    const currentMemberIds = new Set(members.value.map((m: any) => m.userId));
    availableMembers.value = getPageItems(res.data.data)
      .filter((m: any) => !currentMemberIds.has(m.userId))
      .map((m: any) => ({
        userId: m.userId,
        fullName: m.fullName,
        email: m.email,
        roleCode: m.roleCode,
      }));
  } catch {
    availableMembers.value = [];
  } finally {
    loadingAvailable.value = false;
  }
}

function handleAvailableMembersFilter(search: string) {
  if (availableMembersSearchTimer) clearTimeout(availableMembersSearchTimer);
  availableMembersSearchTimer = setTimeout(
    () => fetchAvailableMembers(search),
    400,
  );
}

async function toggleMember(member: any) {
  try {
    await api.patch(
      `/api/workspaces/${branchId.value}/members/${member.id}/toggle-active`,
    );
    fetchMembers();
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể cập nhật trạng thái",
      life: 3000,
    });
  }
}

function confirmRemoveMember(member: any) {
  confirm.require({
    message: `Xóa "${member.fullName}" khỏi chi nhánh này?`,
    header: "Xác nhận",
    icon: "pi pi-exclamation-triangle",
    rejectLabel: "Hủy",
    acceptLabel: "Xóa",
    acceptProps: { severity: "danger" },
    accept: async () => {
      try {
        await api.delete(
          `/api/workspaces/${branchId.value}/members/${member.id}`,
        );
        toast.add({
          severity: "success",
          summary: "Đã xóa",
          detail: member.fullName,
          life: 3000,
        });
        fetchMembers();
      } catch {
        toast.add({
          severity: "error",
          summary: "Lỗi",
          detail: "Không thể xóa nhân viên",
          life: 3000,
        });
      }
    },
  });
}

// ── Fetch ─────────────────────────────────────────────────────────────
async function fetchBranch() {
  try {
    const res = await api.get(`/api/workspaces/${branchId.value}`);
    branch.value = res.data.data;
    // parentName được trả thẳng từ WorkspaceResponse.parentName — không cần gọi thêm API
    parentWorkspaceName.value = res.data.data?.parentName ?? "Workspace tổng";
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể tải chi nhánh",
      life: 3000,
    });
  }
}

async function fetchMembers() {
  loadingMembers.value = true;
  try {
    const res = await api.get(`/api/workspaces/${branchId.value}/members`, {
      params: { limit: 10, page: 1 },
    });
    members.value = getPageItems(res.data.data);
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không thể tải nhân viên",
      life: 3000,
    });
  } finally {
    loadingMembers.value = false;
  }
}

onMounted(async () => {
  if (!authStore.currentUser) await authStore.fetchMe();
  await Promise.all([fetchBranch(), fetchMembers()]);
});
</script>
