import { execFileSync } from 'node:child_process';
import { defineConfig } from 'vite';

// Shown on the title screen, to tell which version a phone has. From the commit, so it's the same wherever it's built.
const git = (format: string) => execFileSync('git', ['log', '-1', `--format=${format}`], { encoding: 'utf8' }).trim();
const when = new Date(Number(git('%ct')) * 1000).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// GitHub Pages serves the site from /the-ultimate-roadtrip/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/the-ultimate-roadtrip/' : '/',
  define: { __BUILD__: JSON.stringify(command === 'build' ? `${when} · ${git('%h').slice(0, 7)}` : 'in progress') },
  // A session's worktree uses the packages of the main folder, three levels up (scripts/deps.mjs).
  server: { fs: { allow: ['.', '../../../node_modules'] } },
  build: { outDir: 'dist', chunkSizeWarningLimit: 2000 },
}));
