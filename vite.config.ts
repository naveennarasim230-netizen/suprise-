import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('Page3HeartArrowReveal')) return 'page3';
          if (id.includes('Page4FeelingTree')) return 'page4';
          if (id.includes('Page5Balloons')) return 'page5';
          if (id.includes('Page6CakeMagic')) return 'page6';
          if (id.includes('Page7ParticlePortrait')) return 'page7';
          if (id.includes('Page8SpecialVideo')) return 'page8';
          if (id.includes('Page9SecondVideo')) return 'page9';
          if (id.includes('Page10FinalLetter')) return 'page10';
          if (id.includes('node_modules/three')) return 'three';
        }
      }
    }
  }
});
