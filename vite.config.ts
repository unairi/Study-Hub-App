import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { electronConfig } from 'vite-plugin-electron/vite-config';
export default defineConfig(({ mode }) => {
  return {
    plugins: [react(), electronConfig({})],
    resolve: { alias: { '@': '/src' } }
  };
});