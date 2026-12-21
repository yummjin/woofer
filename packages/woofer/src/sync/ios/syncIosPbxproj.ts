import path from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';

interface SyncIosPbxprojOptions {
  projectDir: string;
  bundleIdentifier: string;
}

async function readPbxproj(projectDir: string): Promise<{ pbxPath: string; content: string } | null> {
  const candidates = [
    path.join(projectDir, 'ios', 'Runner.xcodeproj', 'project.pbxproj'),
    path.join(projectDir, 'ios', 'project.pbxproj'),
  ];

  for (const candidate of candidates) {
    try {
      const buf = await readFile(candidate);
      return { pbxPath: candidate, content: buf.toString() };
    } catch {
      // 다음 후보 시도
    }
  }

  return null;
}

export async function syncIosPbxproj(options: SyncIosPbxprojOptions): Promise<void> {
  const { projectDir, bundleIdentifier } = options;

  const result = await readPbxproj(projectDir);
  if (!result) {
    return;
  }

  const { pbxPath } = result;
  const content = result.content.replace(
    /PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g,
    `PRODUCT_BUNDLE_IDENTIFIER = ${bundleIdentifier};`,
  );

  await writeFile(pbxPath, content, 'utf-8');
}
