import { FlowdeskPreset } from "./theme/preset";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: "vi" },
      title: "FlowDesk",
      link: [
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
