<template>
  <div class="fd-page">
    <!-- Header -->
    <header
      class="flex flex-col gap-4 mb-8 md:flex-row md:items-end md:justify-between"
    >
      <div>
        <div class="flex items-center gap-3 mb-2">
          <span class="fd-breadcrumb">Tổng quan</span>
          <span class="fd-live-badge">
            <span class="fd-live-dot" aria-hidden="true" />
            Trực tuyến
          </span>
        </div>
        <h1 class="fd-page-title">
          Xin chào, {{ authStore.currentUser?.fullName ?? "bạn" }}
        </h1>
        <p class="fd-page-subtitle">
          Quản lý workspace, thành viên và khách hàng của bạn tại một nơi.
        </p>
      </div>
    </header>

    <!-- Stat cards -->
    <section
      class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8"
      aria-label="Số liệu"
    >
      <article
        v-for="stat in stats"
        :key="stat.label"
        :class="['fd-stat-card', stat.trend === 'Sắp ra mắt' && 'fd-stat-card--soon']"
      >
        <span class="fd-stat-icon" aria-hidden="true">
          <i :class="stat.icon" />
        </span>
        <span class="fd-stat-label">{{ stat.label }}</span>

        <template v-if="stat.trend === 'Đang tải'">
          <span class="fd-skeleton h-9 w-20 mt-1" aria-hidden="true" />
          <span class="fd-skeleton h-3 w-28 mt-3" aria-hidden="true" />
          <span class="sr-only">Đang tải</span>
        </template>
        <template v-else>
          <p class="fd-stat-value mt-1">{{ stat.value }}</p>
          <span class="fd-badge fd-badge--champagne self-start mt-3">
            <i :class="stat.trendIcon" class="text-[10px]" aria-hidden="true" />
            {{ stat.trend }}
          </span>
        </template>
      </article>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-4">
      <!-- Truy cập nhanh -->
      <section class="fd-card lg:col-span-3">
        <div class="fd-card-header">
          <h2 class="fd-card-title">Truy cập nhanh</h2>
          <p class="fd-card-desc">Đi đến các trang quản lý chính</p>
        </div>
        <div class="fd-card-body grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NuxtLink
            v-for="link in quickLinks"
            :key="link.to"
            :to="link.to"
            class="fd-list-row group"
          >
            <span
              class="flex items-center justify-center w-10 h-10 rounded-full shrink-0"
              :style="{ backgroundColor: link.bg, color: link.color }"
              aria-hidden="true"
            >
              <i :class="link.icon" class="text-base" />
            </span>
            <span class="flex-1 min-w-0">
              <span class="block text-sm font-semibold text-fd-ink">
                {{ link.label }}
              </span>
              <span class="block text-13 text-fd-muted truncate">
                {{ link.desc }}
              </span>
            </span>
            <i
              class="pi pi-arrow-right text-xs text-fd-disabled transition-transform duration-fast ease-fd group-hover:translate-x-0.5 group-hover:text-fd-primary"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>
      </section>

      <!-- Thông tin tài khoản -->
      <section class="fd-card lg:col-span-2">
        <div class="fd-card-header">
          <h2 class="fd-card-title">Thông tin tài khoản</h2>
          <p class="fd-card-desc">Phiên đăng nhập hiện tại</p>
        </div>
        <div class="fd-card-body">
          <div class="flex items-center gap-4 mb-6">
            <span class="fd-avatar fd-avatar--lg">{{ userInitial }}</span>
            <div class="min-w-0">
              <p class="text-base font-semibold text-fd-ink truncate">
                {{ authStore.currentUser?.fullName }}
              </p>
              <p class="text-sm text-fd-muted truncate">
                {{ authStore.currentUser?.email }}
              </p>
            </div>
          </div>
          <dl class="grid grid-cols-2 gap-3">
            <div class="fd-meta-tile">
              <dt class="fd-eyebrow">Vai trò</dt>
              <dd class="mt-1.5">
                <span
                  :class="[
                    'fd-badge',
                    ['SUPER_ADMIN', 'OWNER'].includes(
                      authStore.currentUser?.systemRole ??
                        authStore.primaryWorkspaceRole ??
                        '',
                    )
                      ? 'fd-badge--champagne'
                      : 'fd-badge--sage',
                  ]"
                >
                  {{
                    authStore.currentUser?.systemRole ??
                    authStore.primaryWorkspaceRole ??
                    "—"
                  }}
                </span>
              </dd>
            </div>
            <div class="fd-meta-tile">
              <dt class="fd-eyebrow">Trạng thái</dt>
              <dd class="mt-1.5">
                <span class="fd-badge fd-badge--success">
                  <span class="fd-dot" aria-hidden="true" />
                  Hoạt động
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: "auth" });

const authStore = useAuthStore();

const userInitial = computed(
  () => authStore.currentUser?.fullName?.charAt(0).toUpperCase() ?? "U",
);

const stats = [
  {
    label: "Workspace",
    value: "—",
    icon: "pi pi-briefcase",
    trend: "Đang tải",
    trendIcon: "pi pi-minus",
    trendClass: "fd-trend-badge--neutral",
  },
  {
    label: "Thành viên",
    value: "—",
    icon: "pi pi-users",
    trend: "Đang tải",
    trendIcon: "pi pi-minus",
    trendClass: "fd-trend-badge--neutral",
  },
  {
    label: "Công việc",
    value: "—",
    icon: "pi pi-check-square",
    trend: "Sắp ra mắt",
    trendIcon: "pi pi-clock",
    trendClass: "fd-trend-badge--neutral",
  },
];

const quickLinks = computed(() => {
  const links = [
    {
      to: "/dashboard/workspaces",
      label: "Workspace",
      desc: "Quản lý và tạo workspace mới",
      icon: "pi pi-briefcase",
      bg: "rgb(var(--fd-sage-200) / 0.6)",
      color: "rgb(var(--fd-primary))",
    },
    {
      to: "/dashboard/customers",
      label: "Khách hàng",
      desc: "Theo dõi và chăm sóc khách hàng",
      icon: "pi pi-id-card",
      bg: "rgb(var(--fd-info-bg))",
      color: "rgb(var(--fd-info))",
    },
    {
      to: "/dashboard/chat",
      label: "Tin nhắn",
      desc: "Trao đổi nội bộ theo thời gian thực",
      icon: "pi pi-comments",
      bg: "rgb(var(--fd-champagne-bg))",
      color: "rgb(var(--fd-champagne-ink))",
    },
  ];
  if (authStore.isSuperAdmin) {
    links.push({
      to: "/dashboard/users",
      label: "Người dùng",
      desc: "Quản lý người dùng hệ thống",
      icon: "pi pi-users",
      bg: "rgb(var(--fd-success-bg))",
      color: "rgb(var(--fd-success))",
    });
  }
  return links;
});
</script>
