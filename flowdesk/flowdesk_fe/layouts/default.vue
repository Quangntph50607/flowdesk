<template>
  <div class="fd-shell">
    <!-- Backdrop drawer mobile -->
    <Transition name="fd-fade">
      <div
        v-if="ui.mobileOpen.value"
        class="fd-sidebar-backdrop md:hidden"
        aria-hidden="true"
        @click="ui.mobileOpen.value = false"
      />
    </Transition>

    <!-- Sidebar -->
    <aside
      id="fd-sidebar"
      :class="[
        'fd-sidebar',
        ui.collapsed.value && 'fd-sidebar--collapsed',
        ui.mobileOpen.value && 'fd-sidebar--mobile-open',
      ]"
      aria-label="Điều hướng chính"
    >
      <div class="fd-sidebar__brand">
        <NuxtLink
          to="/dashboard"
          class="flex items-center gap-2.5 no-underline min-w-0"
          aria-label="FlowDesk — Tổng quan"
        >
          <span class="fd-brand-mark">F</span>
          <span v-if="!isRail" class="fd-brand-word">FlowDesk</span>
        </NuxtLink>
        <button
          type="button"
          class="fd-icon-btn ml-auto md:hidden"
          aria-label="Đóng menu"
          @click="ui.mobileOpen.value = false"
        >
          <i class="pi pi-times" />
        </button>
      </div>

      <nav class="fd-sidebar__nav">
        <p class="fd-sidebar__section fd-eyebrow">Không gian làm việc</p>
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          v-tooltip.right="isRail ? { value: item.label, showDelay: 80 } : null"
          :class="['fd-nav-item', isActive(item.to) && 'fd-nav-item--active']"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          :aria-label="isRail ? item.label : undefined"
          @click="ui.mobileOpen.value = false"
        >
          <i :class="item.icon" aria-hidden="true" />
          <span class="fd-nav-label">{{ item.label }}</span>
          <span
            v-if="item.badge && item.badge > 0"
            class="fd-nav-badge"
            :aria-label="`${item.badge} tin chưa đọc`"
            >{{ item.badge > 99 ? "99+" : item.badge }}</span
          >
        </NuxtLink>
      </nav>

      <div class="fd-sidebar__footer">
        <button
          type="button"
          class="fd-icon-btn w-full mb-2 hidden md:inline-flex"
          :class="isRail ? '' : 'justify-start gap-3 px-3'"
          :aria-label="ui.collapsed.value ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'"
          :aria-expanded="!ui.collapsed.value"
          aria-controls="fd-sidebar"
          @click="ui.toggleCollapsed()"
        >
          <i
            :class="ui.collapsed.value ? 'pi pi-angle-double-right' : 'pi pi-angle-double-left'"
            aria-hidden="true"
          />
          <span v-if="!isRail" class="text-13 font-medium">Thu gọn</span>
        </button>

        <button
          type="button"
          class="fd-user-chip"
          aria-haspopup="true"
          aria-controls="user_menu"
          :aria-label="`Tài khoản: ${authStore.currentUser?.fullName ?? ''}`"
          @click="toggleUserMenu"
        >
          <span class="fd-avatar">
            <img
              v-if="authStore.currentUser?.avatarUrl"
              :src="authStore.currentUser.avatarUrl"
              :alt="authStore.currentUser.fullName"
            />
            <template v-else>{{ userInitial }}</template>
          </span>
          <span class="fd-user-chip__meta min-w-0 flex-1">
            <span class="block text-sm font-semibold text-fd-ink truncate">
              {{ authStore.currentUser?.fullName }}
            </span>
            <span class="block text-xs text-fd-muted truncate">
              {{ roleLabel }}
            </span>
          </span>
          <i
            class="fd-user-chip__caret pi pi-angle-up text-fd-muted text-xs"
            aria-hidden="true"
          />
        </button>

        <Menu
          ref="userMenu"
          id="user_menu"
          :model="userMenuItems"
          :popup="true"
          class="fd-user-menu"
        >
          <template #start>
            <div class="fd-user-menu-header">
              <span class="fd-avatar fd-avatar--lg !w-10 !h-10 !text-base">
                <img
                  v-if="authStore.currentUser?.avatarUrl"
                  :src="authStore.currentUser.avatarUrl"
                  :alt="authStore.currentUser.fullName"
                />
                <template v-else>{{ userInitial }}</template>
              </span>
              <div class="min-w-0">
                <p class="font-semibold text-sm truncate text-fd-ink">
                  {{ authStore.currentUser?.fullName }}
                </p>
                <p class="text-xs truncate text-fd-muted">
                  {{ authStore.currentUser?.email }}
                </p>
              </div>
            </div>
          </template>
        </Menu>

        <UserProfileDialog v-model:visible="showProfileDialog" />
      </div>
    </aside>

    <!-- Khu vực chính -->
    <div class="fd-main">
      <header class="fd-topbar">
        <button
          type="button"
          class="fd-icon-btn md:hidden -ml-2"
          aria-label="Mở menu"
          aria-controls="fd-sidebar"
          :aria-expanded="ui.mobileOpen.value"
          @click="ui.mobileOpen.value = true"
        >
          <i class="pi pi-bars" />
        </button>

        <nav class="fd-topbar__crumbs" aria-label="Breadcrumb">
          <template v-for="(c, i) in crumbs" :key="c.to">
            <i
              v-if="i > 0"
              class="pi pi-angle-right text-[10px] text-fd-disabled hidden sm:inline-block"
              aria-hidden="true"
            />
            <NuxtLink
              v-if="i < crumbs.length - 1"
              :to="c.to"
              class="truncate hidden sm:inline"
              >{{ c.label }}</NuxtLink
            >
            <span v-else class="is-current truncate" aria-current="page">{{
              c.label
            }}</span>
          </template>
        </nav>

        <div class="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            class="fd-search hidden lg:flex w-64 cursor-pointer text-left"
            aria-label="Mở tìm kiếm nhanh"
            @click="paletteOpen = true"
          >
            <i class="pi pi-search text-13" aria-hidden="true" />
            <span class="flex-1 text-fd-muted">Tìm kiếm…</span>
            <kbd class="fd-kbd">{{ modKey }} K</kbd>
          </button>
          <button
            type="button"
            class="fd-icon-btn lg:hidden"
            aria-label="Tìm kiếm"
            @click="paletteOpen = true"
          >
            <i class="pi pi-search" />
          </button>
          <button
            type="button"
            class="fd-icon-btn"
            :aria-label="ui.theme.value === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
            @click="ui.toggleTheme()"
          >
            <i :class="ui.theme.value === 'dark' ? 'pi pi-sun' : 'pi pi-moon'" />
          </button>
          <NuxtLink
            to="/dashboard/chat"
            class="fd-icon-btn"
            :aria-label="
              chatStore.globalUnread > 0
                ? `Thông báo: ${chatStore.globalUnread} tin chưa đọc`
                : 'Thông báo'
            "
          >
            <i class="pi pi-bell" />
            <span
              v-if="chatStore.globalUnread > 0"
              class="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-fd-danger ring-2 ring-fd-bg"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>
      </header>

      <main class="fd-content-shell">
        <slot />
      </main>
    </div>

    <!-- Bảng lệnh nhanh (⌘K / Ctrl K) -->
    <Dialog
      v-model:visible="paletteOpen"
      modal
      :show-header="false"
      dismissable-mask
      position="top"
      class="w-[min(560px,calc(100vw-32px))] !mt-24"
      :pt="{ content: { class: '!p-0' } }"
      @show="onPaletteShow"
    >
      <div class="flex items-center gap-3 px-4 h-14 border-b border-fd-border">
        <i class="pi pi-search text-fd-muted" aria-hidden="true" />
        <input
          ref="paletteInput"
          v-model="paletteQuery"
          type="text"
          class="flex-1 bg-transparent border-0 outline-none text-base text-fd-ink placeholder:text-fd-muted"
          placeholder="Tìm trang hoặc thao tác…"
          aria-label="Tìm trang hoặc thao tác"
          @keydown.down.prevent="movePalette(1)"
          @keydown.up.prevent="movePalette(-1)"
          @keydown.enter.prevent="runPalette(paletteResults[paletteIndex])"
        />
        <kbd class="fd-kbd">Esc</kbd>
      </div>
      <ul class="p-2 max-h-80 overflow-y-auto" role="listbox">
        <li
          v-for="(r, i) in paletteResults"
          :key="r.label"
          role="option"
          :aria-selected="i === paletteIndex"
        >
          <button
            type="button"
            class="w-full flex items-center gap-3 px-3 h-11 rounded-fd-md text-left text-sm transition-colors duration-fast"
            :class="
              i === paletteIndex
                ? 'bg-fd-primary-soft text-fd-primary font-medium'
                : 'text-fd-ink-2 hover:bg-fd-subtle'
            "
            @mouseenter="paletteIndex = i"
            @click="runPalette(r)"
          >
            <i :class="[r.icon, 'w-4 text-center']" aria-hidden="true" />
            <span class="flex-1">{{ r.label }}</span>
            <span class="text-xs text-fd-muted">{{ r.hint }}</span>
          </button>
        </li>
        <li
          v-if="!paletteResults.length"
          class="px-3 py-8 text-center text-sm text-fd-muted"
        >
          Không tìm thấy kết quả phù hợp
        </li>
      </ul>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useChatStore } from "../stores/chat";

const authStore = useAuthStore();
const chatStore = useChatStore();
const chatNotifier = useChatNotifier();
const route = useRoute();
const router = useRouter();
const ui = useUiPrefs();
const userMenu = ref();
const showProfileDialog = ref(false);

const navItems = computed(() => {
  const items: { to: string; label: string; icon: string; badge?: number }[] = [
    {
      to: "/dashboard",
      label: "Tổng quan",
      icon: "pi pi-home",
    },
    {
      to: "/dashboard/workspaces",
      label: "Workspace",
      icon: "pi pi-briefcase",
    },
    {
      to: "/dashboard/customers",
      label: "Khách hàng",
      icon: "pi pi-id-card",
    },
    {
      to: "/dashboard/chat",
      label: "Tin nhắn",
      icon: "pi pi-comments",
      badge: chatStore.globalUnread > 0 ? chatStore.globalUnread : undefined,
    },
  ];

  if (authStore.isSuperAdmin) {
    items.push({
      to: "/dashboard/users",
      label: "Người dùng",
      icon: "pi pi-users",
    });
  }

  return items;
});

const userInitial = computed(
  () => authStore.currentUser?.fullName?.charAt(0).toUpperCase() ?? "U",
);

const roleLabel = computed(() => {
  const role =
    authStore.currentUser?.systemRole ?? authStore.primaryWorkspaceRole;
  const map: Record<string, string> = {
    SUPER_ADMIN: "Quản trị hệ thống",
    OWNER: "Chủ sở hữu",
    ADMIN: "Quản trị viên",
    AGENT: "Nhân viên",
  };
  return role ? (map[role] ?? role) : "Thành viên";
});

const userMenuItems = computed(() => [
  {
    label: "Thông tin cá nhân",
    icon: "pi pi-user",
    command: () => {
      showProfileDialog.value = true;
    },
  },
  {
    label: "Đăng xuất",
    icon: "pi pi-sign-out",
    command: () => authStore.logout(),
  },
]);

function toggleUserMenu(event: Event) {
  userMenu.value?.toggle(event);
}

function isActive(to: string) {
  if (to === "/dashboard") return route.path === "/dashboard";
  if (to.includes("/customers")) return route.path.includes("/customers");
  return route.path.startsWith(to);
}

/* ── Giao diện: rail chỉ icon khi thu gọn ở desktop ── */
const isRail = computed(() => ui.collapsed.value && !ui.mobileOpen.value);

/* ── Breadcrumb suy ra từ đường dẫn ── */
const segmentLabels: Record<string, string> = {
  dashboard: "Tổng quan",
  workspaces: "Workspace",
  customers: "Khách hàng",
  chat: "Tin nhắn",
  users: "Người dùng",
  branches: "Chi nhánh",
};

const crumbs = computed(() => {
  const parts = route.path.split("/").filter(Boolean);
  const out: { label: string; to: string }[] = [];
  let acc = "";
  parts.forEach((p, i) => {
    acc += `/${p}`;
    if (p === "branches") return; // gộp vào mục chi nhánh phía sau
    const prev = parts[i - 1];
    const label =
      segmentLabels[p] ??
      (prev === "branches" ? "Chi nhánh" : prev === "workspaces" ? "Chi tiết" : p);
    out.push({ label, to: acc });
  });
  return out.length ? out : [{ label: "Tổng quan", to: "/dashboard" }];
});

/* ── Bảng lệnh nhanh ── */
const paletteOpen = ref(false);
const paletteQuery = ref("");
const paletteIndex = ref(0);
const paletteInput = ref<HTMLInputElement>();
const modKey = ref("Ctrl");

type PaletteItem = { label: string; icon: string; hint: string; run: () => void };

const paletteItems = computed<PaletteItem[]>(() => [
  ...navItems.value.map((n) => ({
    label: n.label,
    icon: n.icon,
    hint: "Trang",
    run: () => router.push(n.to),
  })),
  {
    label: "Thông tin cá nhân",
    icon: "pi pi-user",
    hint: "Tài khoản",
    run: () => (showProfileDialog.value = true),
  },
  {
    label: ui.theme.value === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối",
    icon: ui.theme.value === "dark" ? "pi pi-sun" : "pi pi-moon",
    hint: "Giao diện",
    run: () => ui.toggleTheme(),
  },
]);

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();

const paletteResults = computed(() => {
  const q = normalize(paletteQuery.value.trim());
  if (!q) return paletteItems.value;
  return paletteItems.value.filter((i) => normalize(i.label).includes(q));
});

function movePalette(step: number) {
  const n = paletteResults.value.length;
  if (!n) return;
  paletteIndex.value = (paletteIndex.value + step + n) % n;
}

function runPalette(item?: PaletteItem) {
  if (!item) return;
  paletteOpen.value = false;
  item.run();
}

function onPaletteShow() {
  paletteQuery.value = "";
  paletteIndex.value = 0;
  nextTick(() => paletteInput.value?.focus());
}

function onGlobalKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    paletteOpen.value = !paletteOpen.value;
  }
}

onMounted(async () => {
  ui.hydrate();
  modKey.value = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  window.addEventListener("keydown", onGlobalKey);

  await authStore.fetchMe();
  // Kết nối realtime dùng chung: badge unread, thông báo, trạng thái online
  if (authStore.currentUser) chatNotifier.start();
});

onUnmounted(() => {
  window.removeEventListener("keydown", onGlobalKey);
  chatNotifier.stop();
});
</script>

<style scoped>
.fd-fade-enter-active,
.fd-fade-leave-active {
  transition: opacity var(--fd-dur-base) var(--fd-ease);
}
.fd-fade-enter-from,
.fd-fade-leave-to {
  opacity: 0;
}
</style>
