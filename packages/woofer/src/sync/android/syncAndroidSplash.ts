import path from 'node:path';
import { mkdir, copyFile } from 'node:fs/promises';

interface SyncAndroidSplashOptions {
  projectDir: string;
  splashPath: string;
}

export async function syncAndroidSplash(options: SyncAndroidSplashOptions): Promise<void> {
  const { projectDir, splashPath } = options;
  const drawableDir = path.join(projectDir, 'android', 'app', 'src', 'main', 'res', 'drawable');

  await mkdir(drawableDir, { recursive: true });
  await copyFile(splashPath, path.join(drawableDir, 'splash.png'));
}
