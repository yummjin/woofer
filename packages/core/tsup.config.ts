import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'bridge/index': 'src/bridge/index.ts',
    'platform/index': 'src/platform/index.ts',
    'deeplink/index': 'src/deeplink/index.ts',
    'session/index': 'src/session/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
});
