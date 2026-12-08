import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API = 'http://127.0.0.1:7493';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development the Express API runs separately (cd server && npm run dev)
    proxy: { '/api': API, '/uploads': API, '/sitemap.xml': API },
  },
  preview: { proxy: { '/api': API, '/uploads': API, '/sitemap.xml': API } },
});
