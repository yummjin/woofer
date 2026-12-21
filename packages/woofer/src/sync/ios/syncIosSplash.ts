import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

interface SyncIosSplashOptions {
  projectDir: string;
  splashPath: string;
  backgroundColor: string;
  resizeMode: 'contain' | 'cover';
}

const SPLASH_SIZES = [
  { width: 1242, height: 2688, suffix: '@3x' },
  { width: 828, height: 1792, suffix: '@2x' },
  { width: 414, height: 896, suffix: '' },
];

export async function syncIosSplash(options: SyncIosSplashOptions): Promise<void> {
  const { projectDir, splashPath } = options;

  const launchImageDir = path.join(
    projectDir,
    'ios',
    'Assets.xcassets',
    'LaunchImage.imageset',
  );
  await mkdir(launchImageDir, { recursive: true });

  for (const { width, height, suffix } of SPLASH_SIZES) {
    const filename = `LaunchImage${suffix}.png`;
    await sharp(splashPath)
      .resize(width, height)
      .png()
      .toFile(path.join(launchImageDir, filename));
  }
}
