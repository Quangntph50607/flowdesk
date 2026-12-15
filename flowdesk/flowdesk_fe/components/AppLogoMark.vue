<template>
  <svg
    :width="size"
    :height="size"
    viewBox="7 7 50 50"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
    class="fd-logo-mark"
  >
    <defs>
      <linearGradient :id="gA" x1="10" y1="6" x2="42" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#B5D1AC" />
        <stop offset="1" stop-color="#4B6447" />
      </linearGradient>
      <linearGradient :id="gB" x1="22" y1="9.5" x2="54" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#5E7D58" />
        <stop offset="1" stop-color="#D9A55E" />
      </linearGradient>
    </defs>
    <g transform="translate(0 3)">
      <path :d="leaf" :fill="`url(#${gA})`" />
      <path :d="leaf" transform="rotate(180 32 29)" :fill="`url(#${gB})`" fill-opacity="0.94" />
    </g>
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 32 });

// Biểu tượng Lynvexa — lấy từ canvas "FlowDesk – Logo & Login Banner"
const leaf =
  "M10 24C10 21 11 19.5 14 18L35 8C39 6 42 8 42 12V20C42 22.5 41 23.5 39 24.5L20 34V44C20 47 17.5 48.5 15 47L12.5 45.5C11 44.6 10 43.5 10 41.5Z";

// id gradient riêng cho mỗi lần dùng, tránh trùng khi có nhiều logo trên trang
const uid = useId();
const gA = `lx-a-${uid}`;
const gB = `lx-b-${uid}`;
</script>

<style scoped>
.fd-logo-mark {
  display: block;
  flex-shrink: 0;
}
</style>
