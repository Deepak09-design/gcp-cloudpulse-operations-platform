import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,
    strictPort: true
  },

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'charts';
            }

            if (id.includes('lucide-react')) {
              return 'icons';
            }

            if (
              id.includes('react') ||
              id.includes('scheduler')
            ) {
              return 'react-vendor';
            }
          }
        }
      }
    }
  }
});
