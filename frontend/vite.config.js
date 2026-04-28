import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  server: {
    port: 5173,
  },
  optimizeDeps: {
    include: ['jwt-decode', 'react', 'react-dom', 'react-chartjs-2', 'chart.js']
  },
  resolve: {
    dedupe: ['react', 'react-dom']
  }
});

