import path from 'node:path';
import { readdir, readFile, writeFile } from 'node:fs/promises';

interface SyncIosPbxprojOptions {
  projectDir: string;
  bundleIdentifier: string;
}

async function readPbxproj(projectDir: string): Promise<{ pbxPath: string; content: string } | null> {
  const candidates = [
    path.join(projectDir, 'ios', 'Runner.xcodeproj', 'project.pbxproj'),
    path.join(projectDir, 'ios', 'project.pbxproj'),
  ];

  try {
    const entries = await readdir(path.join(projectDir, 'ios'), { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.endsWith('.xcodeproj')) {
        candidates.push(path.join(projectDir, 'ios', entry.name, 'project.pbxproj'));
      }
    }
  } catch {
    // Try the known project paths below.
  }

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
