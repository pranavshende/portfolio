import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('node_modules')) return;
          if (normalized.includes('react-dom') || normalized.includes('react-router') || normalized.includes('/react/')) {
            return 'react-vendor';
          }
          if (normalized.includes('framer-motion')) {
            return 'motion-vendor';
          }
          if (normalized.includes('recharts') || normalized.includes('d3-')) {
            return 'charts-vendor';
          }
          if (normalized.includes('lucide-react')) {
            return 'icons-vendor';
          }
          if (normalized.includes('react-markdown') || normalized.includes('remark-') || normalized.includes('unified') || normalized.includes('mdast') || normalized.includes('micromark')) {
            return 'markdown-vendor';
          }
          if (normalized.includes('@radix-ui')) {
            return 'ui-vendor';
          }
        },
      },
    },
  },
}));
