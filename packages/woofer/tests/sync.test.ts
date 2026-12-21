import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return { ...actual, existsSync: vi.fn() };
});

vi.mock('../../packages/woofer/src/config/loadConfig', () => ({
  loadConfig: vi.fn(),
}));

vi.mock('../../packages/woofer/src/sync/validateAssets', () => ({
  validateAssets: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/ios/syncIosInfoPlist', () => ({
  syncIosInfoPlist: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/ios/syncIosPbxproj', () => ({
  syncIosPbxproj: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/ios/syncIosIcons', () => ({
  syncIosIcons: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/ios/syncIosSplash', () => ({
  syncIosSplash: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/android/syncAndroidStrings', () => ({
  syncAndroidStrings: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/android/syncAndroidBuildGradle', () => ({
  syncAndroidBuildGradle: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/android/syncAndroidIcons', () => ({
  syncAndroidIcons: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../packages/woofer/src/sync/android/syncAndroidSplash', () => ({
  syncAndroidSplash: vi.fn().mockResolvedValue(undefined),
}));

const baseConfig = {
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

describe('sync', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('ios/ 디렉터리가 없으면 에러 메시지를 출력하고 종료해야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    const { loadConfig } = await import('../../packages/woofer/src/config/loadConfig');
    vi.mocked(loadConfig).mockResolvedValue(baseConfig);
    vi.mocked(existsSync).mockImplementation((p) => !String(p).endsWith('/ios'));

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const processSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

    const { sync } = await import('../../packages/woofer/src/sync/sync');

    // when
    await sync('/project');

    // then
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('create-woofer로 먼저 생성하세요'));
    expect(processSpy).toHaveBeenCalledWith(1);
  });

  it('android/ 디렉터리가 없으면 에러 메시지를 출력하고 종료해야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    const { loadConfig } = await import('../../packages/woofer/src/config/loadConfig');
    vi.mocked(loadConfig).mockResolvedValue(baseConfig);
    vi.mocked(existsSync).mockImplementation((p) => !String(p).endsWith('/android'));

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const processSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

    const { sync } = await import('../../packages/woofer/src/sync/sync');

    // when
    await sync('/project');

    // then
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('create-woofer로 먼저 생성하세요'));
    expect(processSpy).toHaveBeenCalledWith(1);
  });

  it('config에 ios 블록이 없으면 iOS sync 함수들이 호출되지 않아야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    const { loadConfig } = await import('../../packages/woofer/src/config/loadConfig');
    const { ios: _ios, ...configWithoutIos } = baseConfig;
    vi.mocked(loadConfig).mockResolvedValue(configWithoutIos);
    vi.mocked(existsSync).mockReturnValue(true);

    const { syncIosInfoPlist } = await import('../../packages/woofer/src/sync/ios/syncIosInfoPlist');
    const { syncIosPbxproj } = await import('../../packages/woofer/src/sync/ios/syncIosPbxproj');
    const { syncIosIcons } = await import('../../packages/woofer/src/sync/ios/syncIosIcons');
    const { syncIosSplash } = await import('../../packages/woofer/src/sync/ios/syncIosSplash');
    const { sync } = await import('../../packages/woofer/src/sync/sync');

    // when
    await sync('/project');

    // then
    expect(syncIosInfoPlist).not.toHaveBeenCalled();
    expect(syncIosPbxproj).not.toHaveBeenCalled();
    expect(syncIosIcons).not.toHaveBeenCalled();
    expect(syncIosSplash).not.toHaveBeenCalled();
  });

  it('config에 android 블록이 없으면 Android sync 함수들이 호출되지 않아야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    const { loadConfig } = await import('../../packages/woofer/src/config/loadConfig');
    const { android: _android, ...configWithoutAndroid } = baseConfig;
    vi.mocked(loadConfig).mockResolvedValue(configWithoutAndroid);
    vi.mocked(existsSync).mockReturnValue(true);

    const { syncAndroidStrings } = await import('../../packages/woofer/src/sync/android/syncAndroidStrings');
    const { syncAndroidBuildGradle } = await import('../../packages/woofer/src/sync/android/syncAndroidBuildGradle');
    const { syncAndroidIcons } = await import('../../packages/woofer/src/sync/android/syncAndroidIcons');
    const { syncAndroidSplash } = await import('../../packages/woofer/src/sync/android/syncAndroidSplash');
    const { sync } = await import('../../packages/woofer/src/sync/sync');

    // when
    await sync('/project');

    // then
    expect(syncAndroidStrings).not.toHaveBeenCalled();
    expect(syncAndroidBuildGradle).not.toHaveBeenCalled();
    expect(syncAndroidIcons).not.toHaveBeenCalled();
    expect(syncAndroidSplash).not.toHaveBeenCalled();
  });

  it('sync 완료 후 변경된 파일 목록을 출력해야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    const { loadConfig } = await import('../../packages/woofer/src/config/loadConfig');
    vi.mocked(loadConfig).mockResolvedValue(baseConfig);
    vi.mocked(existsSync).mockReturnValue(true);

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { sync } = await import('../../packages/woofer/src/sync/sync');

    // when
    await sync('/project');

    // then
    const output = consoleSpy.mock.calls.map(([msg]) => msg as string).join('\n');
    expect(output).toMatch(/Info\.plist|strings\.xml|icon|splash/i);
  });
});
