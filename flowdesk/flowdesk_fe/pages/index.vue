<template>
  <div class="lx-landing">
    <!-- ═══ Thanh đầu trang ═══ -->
    <header class="lx-header">
      <div class="lx-container flex items-center gap-6 h-16">
        <NuxtLink :to="ROUTES.home" aria-label="Lynvexa — Trang chủ" class="shrink-0">
          <AppLogo :height="34" :tagline="false" />
        </NuxtLink>

        <nav class="hidden lg:flex items-center gap-1 ml-4" aria-label="Điều hướng trang">
          <a href="#tinh-nang" class="lx-navlink">Tính năng</a>
          <a href="#cach-hoat-dong" class="lx-navlink">Cách hoạt động</a>
          <a href="#vai-tro" class="lx-navlink">Phân quyền</a>
        </nav>

        <div class="ml-auto flex items-center gap-2">
          <template v-if="loggedIn">
            <NuxtLink :to="ROUTES.dashboard" class="lx-btn lx-btn--primary">
              Vào trang quản trị
            </NuxtLink>
          </template>
          <template v-else>
            <NuxtLink :to="ROUTES.login" class="lx-btn lx-btn--ghost">Đăng nhập</NuxtLink>
            <span class="hidden sm:inline-flex">
              <NuxtLink :to="ROUTES.register" class="lx-btn lx-btn--primary">Tạo tài khoản</NuxtLink>
            </span>
          </template>
        </div>
      </div>
    </header>

    <main id="noi-dung">
      <!-- ═══ Hero ═══ -->
      <section class="lx-hero">
        <div class="lx-container grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center">
          <div>
            <p class="fd-eyebrow text-fd-champagne-ink">Nền tảng làm việc cho doanh nghiệp</p>
            <h1 class="lx-h1 mt-4">
              Một nơi điềm tĩnh để đội ngũ, chi nhánh và khách hàng cùng vận hành.
            </h1>
            <p class="mt-5 text-base text-fd-ink-2 max-w-xl">
              Lynvexa gom workspace, chi nhánh, thành viên, khách hàng và chat nội bộ
              vào một chỗ. Mỗi người chỉ thấy đúng phần việc của mình.
            </p>
            <div class="mt-8 flex flex-col sm:flex-row gap-3">
              <NuxtLink
                :to="loggedIn ? ROUTES.dashboard : ROUTES.register"
                class="lx-btn lx-btn--primary lx-btn--lg"
              >
                {{ loggedIn ? "Vào trang quản trị" : "Bắt đầu với Lynvexa" }}
                <i class="pi pi-arrow-right text-sm" aria-hidden="true" />
              </NuxtLink>
              <a href="#tinh-nang" class="lx-btn lx-btn--outline lx-btn--lg">Xem tính năng</a>
            </div>
          </div>

          <!-- Minh hoạ giao diện sản phẩm (dựng bằng HTML, không phải ảnh) -->
          <div class="lx-mock" aria-hidden="true">
            <div class="lx-mock__bar">
              <span /><span /><span />
            </div>
            <div class="lx-mock__body">
              <aside class="lx-mock__side">
                <AppLogoMark :size="22" />
                <i class="pi pi-home lx-mock__nav lx-mock__nav--on" />
                <i class="pi pi-briefcase lx-mock__nav" />
                <i class="pi pi-id-card lx-mock__nav" />
                <i class="pi pi-comments lx-mock__nav" />
              </aside>
              <div class="lx-mock__main">
                <p class="font-serif text-lg text-fd-ink">Khách hàng</p>
                <div class="mt-3 grid grid-cols-3 gap-2">
                  <div v-for="s in mockStats" :key="s.label" class="lx-mock__stat">
                    <span class="text-[10px] text-fd-muted">{{ s.label }}</span>
                    <span class="lx-mock__line" :style="{ width: s.w }" />
                  </div>
                </div>
                <ul class="mt-3 space-y-1.5">
                  <li v-for="r in mockRows" :key="r.name" class="lx-mock__row">
                    <span class="lx-mock__avatar">{{ r.name[0] }}</span>
                    <span class="flex-1 min-w-0">
                      <span class="block text-xs font-medium text-fd-ink truncate">{{ r.name }}</span>
                      <span class="block text-[10px] text-fd-muted truncate">{{ r.branch }}</span>
                    </span>
                    <span :class="['lx-mock__tag', `lx-mock__tag--${r.tone}`]">{{ r.status }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ Tính năng ═══ -->
      <section id="tinh-nang" class="lx-section">
        <div class="lx-container">
          <p class="fd-eyebrow text-fd-muted">Tính năng</p>
          <h2 class="lx-h2 mt-3">Đủ cho việc hằng ngày, không thừa</h2>
          <div class="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
            <article v-for="f in features" :key="f.title" class="lx-card">
              <span class="lx-card__icon"><i :class="f.icon" aria-hidden="true" /></span>
              <h3 class="mt-5 text-base font-semibold text-fd-ink">{{ f.title }}</h3>
              <p class="mt-2 text-sm text-fd-ink-2">{{ f.text }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- ═══ Cách hoạt động ═══ -->
      <section id="cach-hoat-dong" class="lx-section lx-section--subtle">
        <div class="lx-container">
          <p class="fd-eyebrow text-fd-muted">Cách hoạt động</p>
          <h2 class="lx-h2 mt-3">Bắt đầu trong ba bước</h2>
          <ol class="mt-10 grid md:grid-cols-3 gap-6 md:gap-8">
            <li v-for="(s, i) in steps" :key="s.title" class="lx-step">
              <span class="lx-step__num">{{ i + 1 }}</span>
              <h3 class="mt-4 text-base font-semibold text-fd-ink">{{ s.title }}</h3>
              <p class="mt-2 text-sm text-fd-ink-2">{{ s.text }}</p>
            </li>
          </ol>
        </div>
      </section>

      <!-- ═══ Vai trò ═══ -->
      <section id="vai-tro" class="lx-section">
        <div class="lx-container grid lg:grid-cols-[1fr_1.2fr] gap-10 lg:gap-16 items-start">
          <div>
            <p class="fd-eyebrow text-fd-muted">Phân quyền</p>
            <h2 class="lx-h2 mt-3">Mỗi vai trò thấy đúng phần của mình</h2>
            <p class="mt-4 text-sm text-fd-ink-2 max-w-md">
              Dữ liệu được tách theo workspace và chi nhánh. Nhân viên chi nhánh không
              nhìn thấy khách hàng của chi nhánh khác.
            </p>
          </div>
          <ul class="grid gap-3">
            <li v-for="r in roles" :key="r.name" class="lx-role">
              <span :class="['lx-role__badge', r.owner && 'lx-role__badge--owner']">{{ r.name }}</span>
              <p class="text-sm text-fd-ink-2">{{ r.text }}</p>
            </li>
          </ul>
        </div>
      </section>

      <!-- ═══ Kêu gọi ═══ -->
      <section class="lx-container pb-16 lg:pb-24">
        <div class="lx-cta">
          <AppLogo :height="56" tone="dark" />
          <p class="lx-cta__title">Đưa đội ngũ của bạn về một nơi.</p>
          <NuxtLink
            :to="loggedIn ? ROUTES.dashboard : ROUTES.register"
            class="lx-btn lx-btn--light lx-btn--lg"
          >
            {{ loggedIn ? "Vào trang quản trị" : "Tạo tài khoản" }}
          </NuxtLink>
        </div>
      </section>
    </main>

    <footer class="lx-footer">
      <div class="lx-container flex flex-col sm:flex-row items-center justify-between gap-3 py-8">
        <AppLogo :height="26" :tagline="false" />
        <p class="text-xs text-fd-muted">© {{ year }} Lynvexa · Nền tảng làm việc cho doanh nghiệp</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false });
useHead({ title: "Lynvexa — Nền tảng làm việc cho doanh nghiệp" });

const accessToken = useAccessTokenCookie();
const loggedIn = computed(() => !!accessToken.value);
const year = new Date().getFullYear();

const features = [
  {
    icon: "pi pi-sitemap",
    title: "Workspace và chi nhánh",
    text: "Một workspace tổng, nhiều chi nhánh bên dưới. Thêm thành viên vào đúng nơi họ làm việc.",
  },
  {
    icon: "pi pi-id-card",
    title: "Quản lý khách hàng",
    text: "Theo dõi khách từ lúc mới liên hệ đến khi chốt, gắn tag, giao người phụ trách và xem lịch sử.",
  },
  {
    icon: "pi pi-comments",
    title: "Chat nội bộ",
    text: "Nhắn riêng hoặc theo nhóm, có trạng thái đã xem, đang soạn tin và gửi tệp ngay trong cuộc trò chuyện.",
  },
  {
    icon: "pi pi-shield",
    title: "Phân quyền rõ ràng",
    text: "Chủ sở hữu, quản trị viên và nhân viên có quyền khác nhau, tách dữ liệu theo chi nhánh.",
  },
];

const steps = [
  { title: "Tạo workspace", text: "Đăng ký tài khoản và đặt tên cho workspace của doanh nghiệp." },
  { title: "Thêm chi nhánh và thành viên", text: "Mời đồng nghiệp, chia họ vào từng chi nhánh với vai trò phù hợp." },
  { title: "Làm việc cùng nhau", text: "Quản lý khách hàng và trao đổi qua chat nội bộ ngay trong một nơi." },
];

const roles = [
  { name: "OWNER", owner: true, text: "Toàn quyền với workspace: chi nhánh, thành viên, khách hàng và cài đặt." },
  { name: "ADMIN", owner: false, text: "Quản lý chi nhánh, thành viên và khách hàng thay chủ sở hữu." },
  { name: "AGENT", owner: false, text: "Chăm sóc khách hàng của chi nhánh mình và tham gia chat nội bộ." },
];

// Dữ liệu minh hoạ cho khung giao diện ở hero
const mockStats = [
  { label: "Mới", w: "60%" },
  { label: "Tiềm năng", w: "80%" },
  { label: "Đã chốt", w: "45%" },
];
const mockRows = [
  { name: "Nguyễn Minh Anh", branch: "Chi nhánh Hà Nội", status: "Tiềm năng", tone: "sage" },
  { name: "Trần Quốc Bảo", branch: "Chi nhánh Đà Nẵng", status: "Đã báo giá", tone: "warning" },
  { name: "Lê Thu Hà", branch: "Chi nhánh TP.HCM", status: "Đã chốt", tone: "success" },
];
</script>

<style scoped>
.lx-landing {
  min-height: 100dvh;
  overflow-x: clip;
  background: rgb(var(--fd-bg));
  color: rgb(var(--fd-ink));
}
:global(html:has(.lx-landing)) {
  scroll-behavior: smooth;
  scroll-padding-top: 80px;
}

.lx-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding-left: max(16px, env(safe-area-inset-left));
  padding-right: max(16px, env(safe-area-inset-right));
}
@media (min-width: 768px) {
  .lx-container { padding-left: 24px; padding-right: 24px; }
}
@media (min-width: 1024px) {
  .lx-container { padding-left: 32px; padding-right: 32px; }
}

/* ── Header ── */
.lx-header {
  position: sticky;
  top: 0;
  z-index: 20;
  padding-top: env(safe-area-inset-top);
  background: rgb(var(--fd-bg) / 0.85);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgb(var(--fd-border));
}
.lx-navlink {
  padding: 8px 12px;
  white-space: nowrap;
  border-radius: var(--fd-radius-sm);
  font-size: 14px;
  color: rgb(var(--fd-ink-secondary));
  transition: color 150ms var(--fd-ease), background 150ms var(--fd-ease);
}
.lx-navlink:hover { color: rgb(var(--fd-ink)); background: rgb(var(--fd-surface-subtle)); }

/* ── Nút ── */
.lx-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: var(--fd-radius-md);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 150ms var(--fd-ease), color 150ms var(--fd-ease), border-color 150ms var(--fd-ease);
}
.lx-btn--lg { min-height: 48px; padding: 0 22px; font-size: 15px; }
.lx-btn--primary { background: rgb(var(--fd-primary)); color: rgb(var(--fd-on-primary)); }
.lx-btn--primary:hover { background: rgb(var(--fd-primary-hover)); }
.lx-btn--ghost { color: rgb(var(--fd-ink)); }
.lx-btn--ghost:hover { background: rgb(var(--fd-surface-subtle)); }
.lx-btn--outline { border: 1px solid rgb(var(--fd-border-strong)); color: rgb(var(--fd-ink)); background: rgb(var(--fd-surface)); }
.lx-btn--outline:hover { background: rgb(var(--fd-surface-subtle)); }
.lx-btn--light { background: rgb(var(--fd-bg)); color: rgb(var(--fd-ink)); }
.lx-btn--light:hover { background: rgb(var(--fd-surface)); }
.lx-btn:focus-visible,
.lx-navlink:focus-visible {
  outline: 2px solid rgb(var(--fd-primary));
  outline-offset: 2px;
}

/* ── Chữ ── */
.lx-h1 {
  font-family: var(--fd-font-serif);
  font-weight: 500;
  font-size: 34px;
  line-height: 1.15;
  letter-spacing: -0.015em;
  color: rgb(var(--fd-ink));
  text-wrap: balance;
}
@media (min-width: 1024px) { .lx-h1 { font-size: 52px; } }
.lx-h2 {
  font-family: var(--fd-font-serif);
  font-weight: 500;
  font-size: 26px;
  line-height: 1.25;
  color: rgb(var(--fd-ink));
  text-wrap: balance;
}
@media (min-width: 1024px) { .lx-h2 { font-size: 36px; } }

/* ── Section ── */
.lx-hero { padding: 48px 0 64px; }
@media (min-width: 1024px) { .lx-hero { padding: 88px 0 104px; } }
.lx-section { padding: 64px 0; }
@media (min-width: 1024px) { .lx-section { padding: 96px 0; } }
.lx-section--subtle {
  background: rgb(var(--fd-surface-subtle));
  border-top: 1px solid rgb(var(--fd-border));
  border-bottom: 1px solid rgb(var(--fd-border));
}

/* ── Thẻ tính năng ── */
.lx-card {
  padding: 24px;
  border-radius: var(--fd-radius-lg);
  background: rgb(var(--fd-surface));
  border: 1px solid rgb(var(--fd-border));
}
.lx-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  background: rgb(var(--fd-primary-soft));
  color: rgb(var(--fd-primary));
  font-size: 18px;
}

/* ── Bước ── */
.lx-step { padding-top: 20px; border-top: 1px solid rgb(var(--fd-border-strong)); }
.lx-step__num {
  font-family: var(--fd-font-serif);
  font-size: 32px;
  line-height: 1;
  color: rgb(var(--fd-champagne-ink));
  font-variant-numeric: tabular-nums;
}

/* ── Vai trò ── */
.lx-role {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  border-radius: var(--fd-radius-lg);
  background: rgb(var(--fd-surface));
  border: 1px solid rgb(var(--fd-border));
}
@media (min-width: 640px) {
  .lx-role { flex-direction: row; align-items: center; gap: 20px; }
}
.lx-role__badge {
  flex-shrink: 0;
  align-self: flex-start;
  min-width: 76px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgb(var(--fd-border-strong));
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-align: center;
  color: rgb(var(--fd-ink-secondary));
}
@media (min-width: 640px) { .lx-role__badge { align-self: center; } }
.lx-role__badge--owner {
  border-color: rgb(var(--fd-champagne));
  background: rgb(var(--fd-champagne-bg));
  color: rgb(var(--fd-champagne-ink));
}

/* ── Khối kêu gọi (luôn nền xanh rêu đậm ở cả 2 theme) ── */
.lx-cta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
  padding: 32px 24px;
  border-radius: var(--fd-radius-xl);
  background: #1f3326; /* màu nền của logo ngang · nền xanh */
}
@media (min-width: 768px) { .lx-cta { padding: 48px; } }
.lx-cta__title {
  font-family: var(--fd-font-serif);
  font-size: 26px;
  line-height: 1.25;
  color: #f6f3ec;
}
@media (min-width: 1024px) { .lx-cta__title { font-size: 34px; } }

.lx-footer { border-top: 1px solid rgb(var(--fd-border)); padding-bottom: env(safe-area-inset-bottom); }

/* ── Khung minh hoạ giao diện ── */
.lx-mock {
  border-radius: var(--fd-radius-xl);
  background: rgb(var(--fd-surface));
  border: 1px solid rgb(var(--fd-border));
  box-shadow: var(--fd-shadow-lg);
  overflow: hidden;
}
.lx-mock__bar {
  display: flex;
  gap: 6px;
  padding: 12px 14px;
  border-bottom: 1px solid rgb(var(--fd-border));
}
.lx-mock__bar span { width: 9px; height: 9px; border-radius: 999px; background: rgb(var(--fd-border-strong)); }
.lx-mock__body { display: flex; min-height: 300px; }
.lx-mock__side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 52px;
  padding: 14px 0;
  background: rgb(var(--fd-surface-subtle));
  border-right: 1px solid rgb(var(--fd-border));
}
.lx-mock__nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: var(--fd-radius-sm);
  font-size: 13px;
  color: rgb(var(--fd-ink-muted));
}
.lx-mock__nav--on { background: rgb(var(--fd-primary-soft)); color: rgb(var(--fd-primary)); }
.lx-mock__main { flex: 1; min-width: 0; padding: 16px; }
.lx-mock__stat {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: var(--fd-radius-md);
  border: 1px solid rgb(var(--fd-border));
}
.lx-mock__line { height: 8px; border-radius: 999px; background: rgb(var(--fd-sage-200)); }
.lx-mock__row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--fd-radius-md);
  background: rgb(var(--fd-surface-subtle));
}
.lx-mock__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  background: rgb(var(--fd-primary-soft));
  color: rgb(var(--fd-primary));
  font-size: 11px;
  font-weight: 600;
}
.lx-mock__tag {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
}
.lx-mock__tag--sage { background: rgb(var(--fd-primary-soft)); color: rgb(var(--fd-primary)); }
.lx-mock__tag--warning { background: rgb(var(--fd-warning-bg)); color: rgb(var(--fd-warning)); }
.lx-mock__tag--success { background: rgb(var(--fd-success-bg)); color: rgb(var(--fd-success)); }
</style>
