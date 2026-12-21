import { cpSync } from 'node:fs';
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm'],
  dts: false,
  sourcemap: false,
  clean: true,
  banner: {
    js: '#!/usr/bin/env node',
  },
  async onSuccess() {
    // Template files are not bundled by tsup - copy them as-is to dist/
    cpSync('src/templates', 'dist/templates', { recursive: true });
  },
});
