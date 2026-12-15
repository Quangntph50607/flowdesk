import { FlowdeskPreset } from "./theme/preset";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: "vi" },
      title: "Lynvexa",
      meta: [
        // viewport-fit=cover để env(safe-area-inset-*) có giá trị trên iPhone
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: "#F5F7F2" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
      ],
      script: [
        {
          // Áp theme trước khi vẽ để không nháy sáng/tối
          innerHTML:
            "try{if(localStorage.getItem('fd-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}",
          tagPosition: "head",
        },
      ],
    },
  },

  // Đường dẫn cũ (trước khi gom khu quản trị vào /admin) — giữ cho bookmark/link cũ
  routeRules: {
    "/dashboard": { redirect: "/admin" },
    "/dashboard/**": { redirect: "/admin/**" },
    "/login": { redirect: "/admin/login" },
    "/register": { redirect: "/admin/register" },
    "/setup-workspace": { redirect: "/admin/setup-workspace" },
  },

  modules: ["@nuxtjs/tailwindcss", "@primevue/nuxt-module", "@pinia/nuxt"],

  imports: {
    dirs: ["utils/**"],
  },

  primevue: {
    options: {
      ripple: true,
      unstyled: false,
      theme: {
        preset: FlowdeskPreset,
        options: {
          prefix: "p",
          darkModeSelector: ".dark",
          cssLayer: false,
        },
      },
    },
    autoImport: true,
  },

  css: ["primeicons/primeicons.css", "~/assets/css/main.css"],

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "http://localhost:8080",
      primeuiLicenseKey: process.env.NUXT_PUBLIC_PRIMEUI_LICENSE || "",
    },
  },
});
