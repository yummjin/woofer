import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockSharpInstance = {
  resize: vi.fn().mockReturnThis(),
  png: vi.fn().mockReturnThis(),
  toFile: vi.fn().mockResolvedValue(undefined),
  metadata: vi.fn(),
};

vi.mock('sharp', () => ({
  default: () => mockSharpInstance,
}));

vi.mock('node:fs/promises', () => ({
  readFile: vi.fn(),
  writeFile: vi.fn().mockResolvedValue(undefined),
  mkdir: vi.fn().mockResolvedValue(undefined),
}));

describe('syncIosInfoPlist', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockSharpInstance.resize.mockReturnThis();
    mockSharpInstance.png.mockReturnThis();
    mockSharpInstance.toFile.mockResolvedValue(undefined);
  });

  it('Info.plist에 앱 이름, bundleId, 버전을 반영해야 한다', async () => {
    // given
    const { readFile, writeFile } = await import('node:fs/promises');
    vi.mocked(readFile).mockResolvedValue(Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDisplayName</key>
  <string>OldName</string>
  <key>CFBundleIdentifier</key>
  <string>com.old.app</string>
  <key>CFBundleShortVersionString</key>
  <string>0.0.1</string>
  <key>CFBundleVersion</key>
  <string>0</string>
</dict>
</plist>`));

    const { syncIosInfoPlist } = await import('../../packages/woofer/src/sync/ios/syncIosInfoPlist');

    // when
    await syncIosInfoPlist({
      projectDir: '/project',
      appName: 'My App',
      bundleIdentifier: 'com.example.myapp',
      version: '1.0.0',
      buildNumber: '2',
    });

    // then
    const written = vi.mocked(writeFile).mock.calls[0][1] as string;
    expect(written).toContain('<string>My App</string>');
    expect(written).toContain('<string>com.example.myapp</string>');
    expect(written).toContain('<string>1.0.0</string>');
    expect(written).toContain('<string>2</string>');
  });
});

describe('syncIosPbxproj', () => {
  it('project.pbxproj의 PRODUCT_BUNDLE_IDENTIFIER를 업데이트해야 한다', async () => {
    // given
    const { readFile, writeFile } = await import('node:fs/promises');
    vi.mocked(readFile).mockResolvedValue(Buffer.from(
      'PRODUCT_BUNDLE_IDENTIFIER = com.old.app;\nPRODUCT_BUNDLE_IDENTIFIER = com.old.app;',
    ));

    const { syncIosPbxproj } = await import('../../packages/woofer/src/sync/ios/syncIosPbxproj');

    // when
    await syncIosPbxproj({ projectDir: '/project', bundleIdentifier: 'com.example.myapp' });

    // then
    const written = vi.mocked(writeFile).mock.calls[0][1] as string;
    expect(written).not.toContain('com.old.app');
    expect(written.match(/com\.example\.myapp/g)?.length).toBe(2);
  });
});

describe('syncIosIcons', () => {
  it('AppIcon.appiconset 아래 각 해상도 PNG가 생성되어야 한다', async () => {
    // given - 각 해상도별 toFile 호출 확인
    const { syncIosIcons } = await import('../../packages/woofer/src/sync/ios/syncIosIcons');

    // when
    await syncIosIcons({ projectDir: '/project', iconPath: '/project/assets/icon.png' });

    // then
    const toFileCalls = mockSharpInstance.toFile.mock.calls.map(([p]) => p as string);
    const expectedSizes = [20, 29, 40, 60, 76, 1024];
    for (const size of expectedSizes) {
      expect(toFileCalls.some((p) => p.includes(`${size}`))).toBe(true);
    }
    expect(toFileCalls.every((p) => p.includes('AppIcon.appiconset'))).toBe(true);
  });
});

describe('syncIosSplash', () => {
  it('스플래시 이미지를 Assets.xcassets LaunchImage에 저장해야 한다', async () => {
    // given
    const { syncIosSplash } = await import('../../packages/woofer/src/sync/ios/syncIosSplash');

    // when
    await syncIosSplash({
      projectDir: '/project',
      splashPath: '/project/assets/splash.png',
      backgroundColor: '#ffffff',
      resizeMode: 'contain',
    });

    // then
    const toFileCalls = mockSharpInstance.toFile.mock.calls.map(([p]) => p as string);
    expect(toFileCalls.some((p) => p.includes('LaunchImage'))).toBe(true);
  });
});
