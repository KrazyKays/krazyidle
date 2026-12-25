import { defineConfig } from 'vitest/config';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Hash court du commit, affiché à côté de la version : permet de savoir quel déploiement tourne sur le téléphone.
function commitCourt(): string {
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().slice(0, 7);
  } catch {
    return process.env.GITHUB_SHA?.slice(0, 7) ?? 'dev';
  }
}

// base relative : fonctionne sur https://<user>.github.io/<repo>/ comme en local
export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(`${pkg.version} · ${commitCourt()}`) },
  build: { target: 'es2020', outDir: 'dist', assetsInlineLimit: 0 },
  // tests/e2e/ (*.spec.ts) appartient à Playwright.
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
