<template>
  <div class="fd-auth-shell">
    <!-- Cột form -->
    <main class="fd-auth-form-col">
      <slot />
      <p class="mt-12 text-center text-xs text-fd-muted">
        © {{ year }} FlowDesk · Nền tảng làm việc cho doanh nghiệp
      </p>
    </main>

    <!-- Cột thương hiệu -->
    <aside class="fd-auth-art" aria-hidden="true">
      <!-- Hoạ tiết hình học tối giản -->
      <svg
        class="absolute inset-0 w-full h-full"
        viewBox="0 0 600 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="currentColor" stroke-opacity="0.14" stroke-width="1">
          <circle cx="470" cy="170" r="150" />
          <circle cx="470" cy="170" r="230" />
          <circle cx="470" cy="170" r="310" />
          <line x1="0" y1="560" x2="600" y2="560" />
          <line x1="0" y1="600" x2="600" y2="600" />
          <line x1="80" y1="0" x2="80" y2="800" />
        </g>
        <circle cx="470" cy="170" r="70" fill="currentColor" fill-opacity="0.08" />
        <rect
          x="80"
          y="560"
          width="140"
          height="40"
          fill="currentColor"
          fill-opacity="0.06"
        />
        <line
          x1="80"
          y1="520"
          x2="200"
          y2="520"
          class="fd-auth-art__accent"
          stroke-width="1.5"
        />
      </svg>

      <div class="relative flex items-center gap-3">
        <span class="fd-brand-mark fd-auth-art__mark">F</span>
        <span class="fd-serif text-xl font-semibold">FlowDesk</span>
      </div>

      <div class="relative max-w-md">
        <p class="fd-serif text-[34px] leading-[1.2] font-medium">
          Một nơi điềm tĩnh để đội ngũ, chi nhánh và khách hàng cùng vận hành.
        </p>
        <p class="mt-5 text-sm opacity-80">
          Workspace · Chi nhánh · CRM · Chat nội bộ theo thời gian thực
        </p>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<style scoped>
.fd-auth-art__accent {
  stroke: rgb(var(--fd-champagne));
}
.fd-auth-art__mark {
  background: rgb(var(--fd-on-primary));
  color: rgb(var(--fd-primary));
}
:global(.dark) .fd-auth-art__mark {
  background: rgb(var(--fd-primary));
  color: rgb(var(--fd-on-primary));
}
</style>
