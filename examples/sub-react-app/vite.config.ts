import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteMicroQiankunPlugin } from 'vite-plugin-micro-qiankun';
// import legacy from '@vitejs/plugin-legacy';
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // legacy({
    //   targets: ['defaults', 'not IE 11']
    // }),
    viteMicroQiankunPlugin({
      name: 'sub-react-app',
      enable: true,
      debug: true
    })
  ],
  server: {
    port: 3001
  }/* ,
  build: {
    rollupOptions: {
      output: {
        format: 'system'
      }
    }
  } */
});
