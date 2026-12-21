import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'middleware/index': 'src/middleware/index.ts',
    'cookies/index': 'src/cookies/index.ts',
    'route/index': 'src/route/index.ts',
    'react/index': 'src/react/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['next', 'react', 'react-dom', '@woofer-kit/core'],
  async onSuccess() {
    const { readFileSync, writeFileSync } = await import('node:fs');
    const directive = "'use client';\n";
    for (const file of ['dist/react/index.js', 'dist/react/index.cjs']) {
      const content = readFileSync(file, 'utf8');
      if (!content.startsWith(directive)) {
        writeFileSync(file, directive + content);
      }
    }
  },
});
