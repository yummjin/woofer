import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm'],
    target: 'node22',
    dts: false,
    sourcemap: false,
    clean: true,
    banner: { js: '#!/usr/bin/env node' },
    external: ['sharp', '@clack/prompts'],
  },
  {
    entry: {
      'next/index': 'src/next/index.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: false,
    external: ['next', 'react', 'react-dom'],
  },
  {
    entry: {
      'react/index': 'src/react/index.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: false,
    external: ['next', 'react', 'react-dom'],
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
  },
]);
