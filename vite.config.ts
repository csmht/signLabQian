import { defineConfig, loadEnv, type PluginOption } from "vite";
import vue from "@vitejs/plugin-vue";
import VueRouter from "unplugin-vue-router/vite";
import Components from "unplugin-vue-components/vite";
import { PrimeVueResolver } from "@primevue/auto-import-resolver";
import tailwindcss from "@tailwindcss/vite";
import { visualizer } from "rollup-plugin-visualizer";

const PRIMEVUE_OPTIMIZE_DEPS = [
  "primevue/accordion",
  "primevue/accordioncontent",
  "primevue/accordionheader",
  "primevue/accordionpanel",
  "primevue/avatar",
  "primevue/badge",
  "primevue/button",
  "primevue/card",
  "primevue/checkbox",
  "primevue/column",
  "primevue/confirmdialog",
  "primevue/confirmationservice",
  "primevue/config",
  "primevue/datatable",
  "primevue/datepicker",
  "primevue/dialog",
  "primevue/divider",
  "primevue/fileupload",
  "primevue/floatlabel",
  "primevue/inputnumber",
  "primevue/inputtext",
  "primevue/menu",
  "primevue/message",
  "primevue/multiselect",
  "primevue/password",
  "primevue/popover",
  "primevue/progressspinner",
  "primevue/radiobutton",
  "primevue/radiobuttongroup",
  "primevue/ripple",
  "primevue/select",
  "primevue/tab",
  "primevue/tablist",
  "primevue/tabpanel",
  "primevue/tabpanels",
  "primevue/tabs",
  "primevue/tag",
  "primevue/textarea",
  "primevue/toast",
  "primevue/toastservice",
  "primevue/tooltip",
  "primevue/useconfirm",
  "primevue/usetoast",
] as const;

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 加载环境变量
  const env = loadEnv(mode, process.cwd(), '');
  console.log(env.VITE_PROXY_PREFIX, env.VITE_PROXY_TARGET);
  return {
    base: (env.VITE_PREFIX_PATH || '') + '/',
    plugins: [
      tailwindcss(),
      VueRouter({
        routesFolder: "./src/pages",
        extensions: [".page.vue"],
        dts: "./typed-router.d.ts",
      }),
      // ⚠️ Vue 必须放在 VueRouter() 之后
      vue(),
      Components({
        resolvers: [PrimeVueResolver()],
      }),
      // Bundle 分析工具（仅在 analyze 模式下启用）
      mode === 'analyze' && visualizer({
        open: true,
        gzipSize: true,
        brotliSize: true,
        filename: 'dist/stats.html',
      }) as PluginOption,
    ].filter(Boolean),
    // 开发环境下生成 sourcemap，便于调试
    build: {
      sourcemap: mode === 'development',
    },
    optimizeDeps: {
      include: [...PRIMEVUE_OPTIMIZE_DEPS, 'vxe-table', 'vxe-pc-ui'],
    },
    server: {
      proxy: {
        [env.VITE_PROXY_PREFIX || '/api']: {
          target: env.VITE_PROXY_TARGET || 'http://localhost:8085',
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp(`^${env.VITE_PROXY_PREFIX || '/api'}`), ''),
        },
      }
    },
    resolve: {
      alias: {
        "@": "/src",
      },
    },

  };
});
