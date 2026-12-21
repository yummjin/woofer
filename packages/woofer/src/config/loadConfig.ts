import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { WooferConfig } from './defineConfig';

export async function loadConfig(projectDir: string): Promise<WooferConfig> {
  const configPath = path.resolve(projectDir, 'woofer.config.ts');

  try {
    const mod = await import(pathToFileURL(configPath).href);
    return mod.default as WooferConfig;
  } catch {
    throw new Error('woofer.config.ts를 찾을 수 없어요. 프로젝트 루트에서 실행해 주세요.');
  }
}
