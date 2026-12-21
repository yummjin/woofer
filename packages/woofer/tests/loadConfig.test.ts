import { describe, it, expect, vi, beforeEach } from 'vitest';
import path from 'node:path';

vi.mock('../../packages/woofer/src/config/defineConfig', () => ({
  defineConfig: (c: unknown) => c,
}));

describe('loadConfig', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('프로젝트 루트에 woofer.config.ts가 존재하면 설정 객체를 반환해야 한다', async () => {
    // given
    const configFixture = {
      name: 'My App',
      slug: 'my-app',
      version: '1.0.0',
      scheme: 'myapp',
      webUrl: 'https://my-app.vercel.app',
      icon: './assets/icon.png',
      splash: { image: './assets/splash.png', backgroundColor: '#ffffff', resizeMode: 'contain' as const },
      ios: { bundleIdentifier: 'com.example.myapp', deploymentTarget: '15.0', buildNumber: '1' },
      android: { package: 'com.example.myapp', minSdkVersion: 26, versionCode: 1 },
    };

    vi.doMock(
      path.resolve('/project/woofer.config.ts'),
      () => ({ default: configFixture }),
    );

    const { loadConfig } = await import('../../packages/woofer/src/config/loadConfig');

    // when
    const result = await loadConfig('/project');

    // then
    expect(result).toEqual(configFixture);
  });

  it('woofer.config.ts가 없으면 에러를 던져야 한다', async () => {
    // given
    // woofer.config.ts 미존재 - import 실패 유도
    vi.doMock(
      path.resolve('/empty-project/woofer.config.ts'),
      () => { throw new Error('Cannot find module'); },
    );

    const { loadConfig } = await import('../../packages/woofer/src/config/loadConfig');

    // when / then
    await expect(loadConfig('/empty-project')).rejects.toThrow(
      'woofer.config.ts를 찾을 수 없어요. 프로젝트 루트에서 실행해 주세요.',
    );
  });
});
