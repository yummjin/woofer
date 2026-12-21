import { defineConfig } from 'vitest/config';
import path from 'node:path';

// 테스트가 ../../packages/woofer/src/ 형태로 import하므로
// packages/ 를 root로 설정해야 vi.mock 경로가 올바르게 resolve됨
const packagesRoot = path.resolve(__dirname, '..');

export default defineConfig({
  root: packagesRoot,
  resolve: {
    // packages/ root에서는 sharp를 찾지 못하므로 woofer의 node_modules를 직접 지정
    alias: {
      sharp: path.resolve(__dirname, 'node_modules/sharp'),
    },
  },
  test: {
    globals: false,
    include: ['tests/**/*.test.ts'],
    // 각 테스트 전에 mock.calls를 초기화 (implementation은 유지)
    // syncIosPbxproj, syncAndroidBuildGradle 테스트에서 beforeEach가 없어도
    // 이전 테스트의 writeFile 호출이 남지 않게 함
    clearMocks: true,
  },
});
