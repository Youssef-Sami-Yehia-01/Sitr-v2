import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build works from any static host or subfolder.
  base: './',
  build: {
    target: 'es2020',
    cssMinify: true,
    rollupOptions: {
      output: {
        // Split vendor libs into stable, cacheable chunks.
        manualChunks: {
          three: ['three'],
          motion: ['gsap', 'lenis'],
        },
      },
    },
  },
});
