import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockSharpInstance = {
  resize: vi.fn().mockReturnThis(),
  png: vi.fn().mockReturnThis(),
  toFile: vi.fn().mockResolvedValue(undefined),
};

vi.mock('sharp', () => ({
  default: () => mockSharpInstance,
}));

vi.mock('node:fs/promises', () => ({
  readFile: vi.fn(),
  writeFile: vi.fn().mockResolvedValue(undefined),
  mkdir: vi.fn().mockResolvedValue(undefined),
  copyFile: vi.fn().mockResolvedValue(undefined),
}));

describe('syncAndroidStrings', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockSharpInstance.resize.mockReturnThis();
    mockSharpInstance.png.mockReturnThis();
    mockSharpInstance.toFile.mockResolvedValue(undefined);
  });

  it('strings.xml의 app_name을 config.name으로 교체해야 한다', async () => {
    // given
    const { readFile, writeFile } = await import('node:fs/promises');
    vi.mocked(readFile).mockResolvedValue(Buffer.from(
      `<resources>\n    <string name="app_name">OldName</string>\n</resources>`,
    ));

    const { syncAndroidStrings } = await import('../../packages/woofer/src/sync/android/syncAndroidStrings');

    // when
    await syncAndroidStrings({ projectDir: '/project', appName: 'My App' });

    // then
    const written = vi.mocked(writeFile).mock.calls[0][1] as string;
    expect(written).toContain('<string name="app_name">My App</string>');
    expect(written).not.toContain('OldName');
  });
});

describe('syncAndroidBuildGradle', () => {
  it('build.gradle.kts의 applicationId, versionName, versionCode를 업데이트해야 한다', async () => {
    // given
    const { readFile, writeFile } = await import('node:fs/promises');
    vi.mocked(readFile).mockResolvedValue(Buffer.from(`
android {
    defaultConfig {
        applicationId = "com.old.app"
        versionCode = 1
        versionName = "0.0.1"
    }
}`));

    const { syncAndroidBuildGradle } = await import('../../packages/woofer/src/sync/android/syncAndroidBuildGradle');

    // when
    await syncAndroidBuildGradle({
      projectDir: '/project',
      applicationId: 'com.example.myapp',
      versionCode: 2,
      versionName: '1.0.0',
    });

    // then
    const written = vi.mocked(writeFile).mock.calls[0][1] as string;
    expect(written).toContain('"com.example.myapp"');
    expect(written).toContain('versionCode = 2');
    expect(written).toContain('"1.0.0"');
    expect(written).not.toContain('com.old.app');
  });
});

describe('syncAndroidIcons', () => {
  it('mipmap-mdpi ~ mipmap-xxxhdpi 각 폴더에 ic_launcher.png가 생성되어야 한다', async () => {
    // given
    const { syncAndroidIcons } = await import('../../packages/woofer/src/sync/android/syncAndroidIcons');

    // when
    await syncAndroidIcons({ projectDir: '/project', iconPath: '/project/assets/icon.png' });

    // then
    const toFileCalls = mockSharpInstance.toFile.mock.calls.map(([p]) => p as string);
    const densities = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
    for (const density of densities) {
      expect(toFileCalls.some((p) => p.includes(density) && p.includes('ic_launcher.png'))).toBe(true);
    }
  });

  it('adaptiveIcon foregroundImage가 있으면 각 mipmap 폴더에 ic_launcher_foreground.png가 생성되어야 한다', async () => {
    // given
    const { syncAndroidIcons } = await import('../../packages/woofer/src/sync/android/syncAndroidIcons');

    // when
    await syncAndroidIcons({
      projectDir: '/project',
      iconPath: '/project/assets/icon.png',
      adaptiveIconForeground: '/project/assets/icon-foreground.png',
    });

    // then
    const toFileCalls = mockSharpInstance.toFile.mock.calls.map(([p]) => p as string);
    expect(toFileCalls.some((p) => p.includes('ic_launcher_foreground.png'))).toBe(true);
  });
});

describe('syncAndroidSplash', () => {
  it('스플래시 이미지를 res/drawable/splash.png에 저장해야 한다', async () => {
    // given
    const { copyFile } = await import('node:fs/promises');
    const { syncAndroidSplash } = await import('../../packages/woofer/src/sync/android/syncAndroidSplash');

    // when
    await syncAndroidSplash({
      projectDir: '/project',
      splashPath: '/project/assets/splash.png',
    });

    // then
    const dest = vi.mocked(copyFile).mock.calls[0][1] as string;
    expect(dest).toContain('res/drawable');
    expect(dest).toContain('splash.png');
  });
});
