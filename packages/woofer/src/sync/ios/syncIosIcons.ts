import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

interface SyncIosIconsOptions {
  projectDir: string;
  iconPath: string;
}

// pt 기준 사이즈와 배율 조합 - iOS 아이콘 규격
const ICON_SIZES: Array<{ size: number; scale: number }> = [
  { size: 20, scale: 1 },
  { size: 20, scale: 2 },
  { size: 20, scale: 3 },
  { size: 29, scale: 1 },
  { size: 29, scale: 2 },
  { size: 29, scale: 3 },
  { size: 40, scale: 1 },
  { size: 40, scale: 2 },
  { size: 40, scale: 3 },
  { size: 60, scale: 2 },
  { size: 60, scale: 3 },
  { size: 76, scale: 1 },
  { size: 76, scale: 2 },
  { size: 83.5, scale: 2 },
  { size: 1024, scale: 1 },
];

export async function syncIosIcons(options: SyncIosIconsOptions): Promise<void> {
  const { projectDir, iconPath } = options;

  const appiconsetDir = path.join(projectDir, 'ios', 'Assets.xcassets', 'AppIcon.appiconset');
  await mkdir(appiconsetDir, { recursive: true });

  for (const { size, scale } of ICON_SIZES) {
    const px = Math.round(size * scale);
    const filename = scale === 1
      ? `icon-${size}.png`
      : `icon-${size}@${scale}x.png`;

    await sharp(iconPath)
      .resize(px, px)
      .png()
      .toFile(path.join(appiconsetDir, filename));
  }
}
