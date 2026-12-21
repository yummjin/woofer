import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { WooferConfig } from '../../packages/woofer/src/config/defineConfig';

const mockSharp = {
  metadata: vi.fn(),
};

vi.mock('sharp', () => ({
  default: () => mockSharp,
}));

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return { ...actual, existsSync: vi.fn() };
});

describe('validateAssets', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('icon 경로 파일이 없으면 에러를 던져야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    vi.mocked(existsSync).mockImplementation((p) =>
      !String(p).includes('icon.png'),
    );

    const { validateAssets } = await import('../../packages/woofer/src/sync/validateAssets');
    const config = {
      icon: './assets/icon.png',
      splash: { image: './assets/splash.png', backgroundColor: '#fff', resizeMode: 'contain' as const },
    } as WooferConfig;

    // when / then
    await expect(validateAssets(config, '/project')).rejects.toThrow(
      'icon 파일을 찾을 수 없어요',
    );
  });

  it('icon이 PNG가 아니면 에러를 던져야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    vi.mocked(existsSync).mockReturnValue(true);
    mockSharp.metadata.mockResolvedValue({ format: 'jpeg', width: 1024, height: 1024 });

    const { validateAssets } = await import('../../packages/woofer/src/sync/validateAssets');
    const config = {
      icon: './assets/icon.jpg',
      splash: { image: './assets/splash.png', backgroundColor: '#fff', resizeMode: 'contain' as const },
    } as WooferConfig;

    // when / then
    await expect(validateAssets(config, '/project')).rejects.toThrow(
      'icon은 PNG 형식이어야 해요',
    );
  });

  it('icon이 1024x1024 미만이면 경고를 출력하고 에러 없이 통과해야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    vi.mocked(existsSync).mockReturnValue(true);
    mockSharp.metadata
      .mockResolvedValueOnce({ format: 'png', width: 512, height: 512 }) // icon
      .mockResolvedValueOnce({ format: 'png', width: 1242, height: 2688 }); // splash

    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { validateAssets } = await import('../../packages/woofer/src/sync/validateAssets');
    const config = {
      icon: './assets/icon.png',
      splash: { image: './assets/splash.png', backgroundColor: '#fff', resizeMode: 'contain' as const },
    } as WooferConfig;

    // when
    await expect(validateAssets(config, '/project')).resolves.not.toThrow();

    // then
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('icon 크기가 1024x1024 미만'),
    );
  });

  it('splash 경로 파일이 없으면 에러를 던져야 한다', async () => {
    // given
    const { existsSync } = await import('node:fs');
    vi.mocked(existsSync).mockImplementation((p) =>
      !String(p).includes('splash.png'),
    );
    mockSharp.metadata.mockResolvedValue({ format: 'png', width: 1024, height: 1024 });

    const { validateAssets } = await import('../../packages/woofer/src/sync/validateAssets');
    const config = {
      icon: './assets/icon.png',
      splash: { image: './assets/splash.png', backgroundColor: '#fff', resizeMode: 'contain' as const },
    } as WooferConfig;

    // when / then
    await expect(validateAssets(config, '/project')).rejects.toThrow(
      'splash 파일을 찾을 수 없어요',
    );
  });
});
