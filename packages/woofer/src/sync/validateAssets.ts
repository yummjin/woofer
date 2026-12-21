import path from 'node:path';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import type { WooferConfig } from '../config/defineConfig';

export async function validateAssets(config: WooferConfig, projectDir: string): Promise<void> {
  const iconPath = path.resolve(projectDir, config.icon);
  const splashPath = path.resolve(projectDir, config.splash.image);

  if (!existsSync(iconPath)) {
    throw new Error('icon 파일을 찾을 수 없어요');
  }

  const iconMeta = await sharp(iconPath).metadata();

  if (iconMeta.format !== 'png') {
    throw new Error('icon은 PNG 형식이어야 해요');
  }

  if ((iconMeta.width ?? 0) < 1024 || (iconMeta.height ?? 0) < 1024) {
    console.warn('icon 크기가 1024x1024 미만이에요. 품질이 저하될 수 있어요.');
  }

  if (!existsSync(splashPath)) {
    throw new Error('splash 파일을 찾을 수 없어요');
  }

  await sharp(splashPath).metadata();
}
