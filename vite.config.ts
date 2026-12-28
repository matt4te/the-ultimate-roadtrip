import { defineConfig } from 'vite';

// GitHub Pages serves the site from /the-ultimate-roadtrip/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/the-ultimate-roadtrip/' : '/',
  // A session's worktree uses the packages of the main folder, three levels up (scripts/deps.mjs).
  server: { fs: { allow: ['.', '../../../node_modules'] } },
  build: { outDir: 'dist' },
}));
