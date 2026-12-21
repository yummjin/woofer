import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

interface SyncAndroidIconsOptions {
  projectDir: string;
  iconPath: string;
  adaptiveIconForeground?: string;
}

const DENSITIES: Array<{ name: string; size: number }> = [
  { name: 'mipmap-mdpi', size: 48 },
  { name: 'mipmap-hdpi', size: 72 },
  { name: 'mipmap-xhdpi', size: 96 },
  { name: 'mipmap-xxhdpi', size: 144 },
  { name: 'mipmap-xxxhdpi', size: 192 },
];

export async function syncAndroidIcons(options: SyncAndroidIconsOptions): Promise<void> {
  const { projectDir, iconPath, adaptiveIconForeground } = options;
  const resDir = path.join(projectDir, 'android', 'app', 'src', 'main', 'res');

  for (const { name, size } of DENSITIES) {
    const mipmapDir = path.join(resDir, name);
    await mkdir(mipmapDir, { recursive: true });

    await sharp(iconPath)
      .resize(size, size)
      .png()
      .toFile(path.join(mipmapDir, 'ic_launcher.png'));

    if (adaptiveIconForeground) {
      await sharp(adaptiveIconForeground)
        .resize(size, size)
        .png()
        .toFile(path.join(mipmapDir, 'ic_launcher_foreground.png'));
    }
  }
}
